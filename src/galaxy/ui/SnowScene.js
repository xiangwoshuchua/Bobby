/**
 * 像素雪地场景入口 + 转场。
 *
 * 雪地是纯 2D Canvas 的独立页面（public/snow/index.html），这里负责：
 * - 工具栏按钮开合、ESC / 返回按钮退出；
 * - 进雪地时先抓一张 3D 冻结帧盖在 iframe 上（C），等雪地跑起来再用
 *   从雪花按钮位置扩散的圆孔（D，mask-image）把它化开；
 * - 打开时停掉 3D 渲染循环（省 GPU、避免两套动画抢帧）；
 * - 关闭时卸载 iframe，避免它在后台继续跑动画。
 */
import { transitionFx } from './transitionFx.js';

const MASK_SUPPORTED =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  (CSS.supports('mask-image', 'radial-gradient(circle, #000, transparent)') ||
    CSS.supports('-webkit-mask-image', 'radial-gradient(circle, #000, transparent)'));

export class SnowScene {
  constructor({ experience }) {
    this.experience = experience;
    this.isOpen = false;
    this.loaded = false;
    this.frameReady = false;
    this.snapEl = null;
    this.irisRAF = 0;
    this.prefetched = false;

    this.btn = document.getElementById('btn-snow');
    this.layer = document.getElementById('snow-layer');
    this.frame = document.getElementById('snow-frame');
    this.btnClose = document.getElementById('btn-snow-close');
    this.arrow = document.getElementById('snow-arrow');
    this.shakeTimer = 0;
    this._frostTimers = [];

    this._onKeyDown = (e) => {
      if (!this.isOpen) {
        const tag = document.activeElement?.tagName;
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
        if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          this.open();
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      }
    };

    this.btn?.addEventListener('click', () => this.open());
    this.btnClose?.addEventListener('click', () => this.close());
    this.arrow?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.shakeAndClose();
    });
    // 捕获阶段拦下 ESC，避免同时触发星河的其它 Esc 行为
    document.addEventListener('keydown', this._onKeyDown, true);

    // iframe 内也能用 ESC 退出：雪地页同源，直接挂监听
    this.frame?.addEventListener('load', () => this._bindFrameKeys());

    this._prefetchSoon();
  }

  /** 只把雪地 HTML 拉进 HTTP 缓存，不真的跑 iframe（省电也省 GPU） */
  _prefetchSoon() {
    const run = () => {
      if (this.prefetched || this.loaded) return;
      this.prefetched = true;
      fetch(this._src(), { cache: 'force-cache', credentials: 'same-origin' }).catch(() => {});
    };
    const idle = window.requestIdleCallback;
    if (typeof idle === 'function') idle(run, { timeout: 4500 });
    else window.setTimeout(run, 2200);
  }

  _bindFrameKeys() {
    const doc = this.frame?.contentDocument;
    if (!this.isOpen || !doc || doc.location.href === 'about:blank') return;
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    }, true);
  }

  _src() {
    const base = import.meta.env.BASE_URL || '/';
    return `${base.replace(/\/$/, '')}/snow/index.html?embed=1`;
  }

  /** 点击积雪箭头：先抖一抖把雪抖掉，再回星河 */
  shakeAndClose() {
    if (!this.isOpen || this._closing) return;
    const arrow = this.arrow;
    if (arrow) {
      arrow.classList.add('is-shaking');
      this._spawnPuffs();
    }
    window.clearTimeout(this.shakeTimer);
    this.shakeTimer = window.setTimeout(() => {
      arrow?.classList.remove('is-shaking');
      this.close();
    }, 430);
  }

  _spawnPuffs() {
    const arrow = this.arrow;
    if (!arrow) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const count = 9;
    for (let i = 0; i < count; i++) {
      const puff = document.createElement('span');
      puff.className = 'snow-puff';
      const spread = 0.1 + Math.random() * 0.8;
      puff.style.left = `${spread * 100}%`;
      puff.style.top = `${8 + Math.random() * 34}%`;
      puff.style.setProperty('--dx', `${(Math.random() - 0.4) * 26}px`);
      puff.style.setProperty('--dy', `${20 + Math.random() * 34}px`);
      puff.style.animationDelay = `${Math.random() * 0.12}s`;
      puff.style.transform = `scale(${0.7 + Math.random() * 0.9})`;
      arrow.appendChild(puff);
      window.setTimeout(() => puff.remove(), 900);
    }
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;

    this._closing = false;
    // 取消上一次转场残留的收尾定时器，免得把刚打开的这一层撤掉
    this._frostTimers.forEach((t) => window.clearTimeout(t));
    this._frostTimers.length = 0;
    const frostEl = document.getElementById('frost-wipe');
    frostEl?.classList.remove('is-in', 'is-out');
    if (frostEl) frostEl.style.transformOrigin = '';
    this.experience?.snowHint?.hide();

    this.btn?.classList.add('active');
    this.btn?.setAttribute('aria-pressed', 'true');
    document.body.classList.add('snow-open');
    this.btnClose?.focus({ preventScroll: true });

    const framePromise = this._ensureFrame();
    let revealed = false;

    // 有冻结帧：先盖上去，等雪地自己画出两帧，再开孔化开
    const revealWithSnapshot = async () => {
      const ok = await framePromise;
      if (!this.isOpen || revealed) return;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (!this.isOpen || revealed) return;
      revealed = true;
      if (ok) this._irisOut();
    };

    // 没抢到冻结帧：退回原来的淡入（等 iframe 真出画面再淡，避免黑屏）
    const revealWithFade = async () => {
      await framePromise;
      if (!this.isOpen || revealed) return;
      revealed = true;
      this._showLayer(true);
      this.experience?.pause?.();
    };

    this._snapshot(1500).then((snap) => {
      if (!this.isOpen || revealed) return;
      if (snap) {
        this._mountSnapshot(snap);
        // 冻结帧已经拿在手上，3D 可以停了，把 GPU 让给雪地
        this.experience?.pause?.();
        void revealWithSnapshot();
      } else {
        void revealWithFade();
      }
    });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;

    this._dropSnapshot();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frost = reduced ? null : this._frostOrigin();

    const teardown = () => {
      this._unmountLayer();
      this.experience?.resume?.();
      // 回到星河后，右侧「去雪地」粒子箭头重新浮现
      this.experience?.snowHint?.reveal();
    };

    if (frost) {
      // 雪花从箭头位置扑过来糊满整屏 → 满白那一瞬间切到星河 → 雪花继续放大散开
      if (this._startFrost(frost)) {
        const el = document.getElementById('frost-wipe');
        const flake = el?.querySelector('.frost-flake');
        let cut = false;
        const commit = () => {
          if (cut) return;
          cut = true;
          flake?.removeEventListener('transitionend', onEnd);
          // 屏幕已经糊白：雪地层直接撤掉，星河接着在雪花底下展开
          teardown();
          this._endFrost();
        };
        // 等「放大」这段过渡真的走完再切，低帧率设备上也不会半白露馅
        const onEnd = (ev) => {
          if (ev.target !== flake || ev.propertyName !== 'transform') return;
          commit();
        };
        flake?.addEventListener('transitionend', onEnd);
        this._frostTimers.push(window.setTimeout(commit, 780));
      } else {
        transitionFx().flash(0.3, 620);
        this.layer?.classList.remove('no-fade');
        this.layer?.classList.remove('is-open');
        window.setTimeout(teardown, 320);
      }
    } else {
      transitionFx().flash(0.3, 620);
      this.layer?.classList.remove('no-fade');
      this.layer?.classList.remove('is-open');
      window.setTimeout(teardown, 320);
    }

    this.btn?.classList.remove('active');
    this.btn?.setAttribute('aria-pressed', 'false');
    this.arrow?.classList.remove('is-shaking');
    document.body.classList.remove('snow-open');
    this.btn?.focus({ preventScroll: true });
  }

  /** 雪花起爆点：优先用光标点到的积雪箭头中心 */
  _frostOrigin() {
    const rect = this.arrow?.getBoundingClientRect();
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    if (!rect || !rect.width) return { x: 0.78, y: 0.5 };
    return {
      x: Math.min(1, Math.max(0, (rect.left + rect.width / 2) / w)),
      y: Math.min(1, Math.max(0, (rect.top + rect.height / 2) / h)),
    };
  }

  _startFrost(origin) {
    const el = document.getElementById('frost-wipe');
    if (!el) return false;
    el.style.setProperty('--fx', `${(origin.x * 100).toFixed(2)}%`);
    el.style.setProperty('--fy', `${(origin.y * 100).toFixed(2)}%`);
    el.classList.remove('is-in', 'is-out');
    void el.offsetWidth;
    el.classList.add('is-in');
    return true;
  }

  _endFrost() {
    const el = document.getElementById('frost-wipe');
    if (!el) return;
    el.classList.remove('is-in');
    el.classList.add('is-out');
    window.setTimeout(() => {
      el.classList.remove('is-in', 'is-out');
      el.style.transformOrigin = '';
    }, 640);
  }

  /** 把雪地层彻底撤掉（无淡出），供转场满白时调用 */
  _unmountLayer() {
    if (!this.layer) return;
    this.layer.classList.add('no-fade');
    this.layer.classList.remove('is-open');
    this.layer.classList.add('hidden');
    this.layer.setAttribute('aria-hidden', 'true');
    // 卸载 iframe，停掉雪地页里的 rAF
    if (this.frame) {
      this.frame.src = 'about:blank';
      this.loaded = false;
      this.frameReady = false;
    }
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  // —— 内部 ——

  _snapshot(timeout = 900) {
    const exp = this.experience;
    if (!exp?.requestSnapshot) return Promise.resolve(null);
    return Promise.race([
      exp.requestSnapshot().catch(() => null),
      new Promise((resolve) => window.setTimeout(() => resolve(null), timeout)),
    ]);
  }

  _ensureFrame(timeout = 1800) {
    if (this.frameReady) return Promise.resolve(true);
    const frame = this.frame;
    if (!frame) return Promise.resolve(false);
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        frame.removeEventListener('load', onLoad);
        resolve(ok);
      };
      const onLoad = () => {
        this.frameReady = true;
        this._bindFrameKeys();
        finish(true);
      };
      frame.addEventListener('load', onLoad);
      if (!this.loaded) {
        frame.src = this._src();
        this.loaded = true;
      }
      window.setTimeout(() => finish(this.frameReady), timeout);
    });
  }

  _showLayer(fade) {
    const layer = this.layer;
    if (!layer) return;
    layer.classList.remove('hidden', 'is-open');
    layer.classList.toggle('no-fade', !fade);
    void layer.offsetWidth;
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
  }

  _mountSnapshot(canvas) {
    if (!this.layer || !canvas) return;
    this._dropSnapshot();
    canvas.classList.add('snow-snap');
    canvas.setAttribute('aria-hidden', 'true');
    this.layer.appendChild(canvas);
    this.snapEl = canvas;
    this._showLayer(false);
  }

  _irisOut() {
    const snap = this.snapEl;
    const host = this.layer;
    if (!snap || !host) {
      this._fadeOutSnapshot(0);
      return;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!MASK_SUPPORTED || reduce) {
      this._fadeOutSnapshot(reduce ? 0 : 360);
      return;
    }

    const rect = host.getBoundingClientRect();
    // 开孔中心：优先用星河侧那支粒子箭头的屏幕位置，隐喻一致；没有就退回工具栏按钮
    const hintPoint = this.experience?.snowHint?.screenPoint?.();
    const btnRect = this.btn?.getBoundingClientRect();
    let ox;
    let oy;
    if (hintPoint?.visible) {
      ox = hintPoint.x * rect.width;
      oy = hintPoint.y * rect.height;
    } else if (btnRect && btnRect.width) {
      ox = btnRect.left + btnRect.width / 2 - rect.left;
      oy = btnRect.top + btnRect.height / 2 - rect.top;
    } else {
      ox = rect.width * 0.88;
      oy = rect.height * 0.12;
    }
    const maxR = Math.hypot(Math.max(ox, rect.width - ox), Math.max(oy, rect.height - oy)) + 24;
    const dur = rect.width > 1200 ? 720 : 640;
    const t0 = performance.now();
    const ease = (p) => 1 - Math.pow(1 - p, 3);

    const step = (now) => {
      this.irisRAF = 0;
      const p = Math.min(1, (now - t0) / dur);
      const r = maxR * ease(p);
      const grad = `radial-gradient(circle at ${ox}px ${oy}px, transparent ${r}px, #000 ${r + 1.5}px)`;
      snap.style.maskImage = grad;
      snap.style.webkitMaskImage = grad;
      snap.style.opacity = p > 0.82 ? String(1 - (p - 0.82) / 0.18) : '1';
      if (p < 1) this.irisRAF = requestAnimationFrame(step);
      else this._dropSnapshot();
    };
    this.irisRAF = requestAnimationFrame(step);
  }

  _fadeOutSnapshot(ms) {
    const snap = this.snapEl;
    if (!snap) return;
    snap.style.transition = ms > 0 ? `opacity ${ms}ms ease-out` : 'none';
    snap.style.opacity = '0';
    window.setTimeout(() => this._dropSnapshot(), ms + 40);
  }

  _dropSnapshot() {
    if (this.irisRAF) {
      cancelAnimationFrame(this.irisRAF);
      this.irisRAF = 0;
    }
    const snap = this.snapEl;
    if (!snap) return;
    this.snapEl = null;
    snap.style.maskImage = '';
    snap.style.webkitMaskImage = '';
    snap.remove();
  }
}
