/**
 * 转场特效层（B）：暖白曝光 + 加速雪雾。
 *
 * 目的：把「场景替换的那一帧」藏进一次短促的曝光/落雪里，
 * 让封面→星河、星河→雪地的切换不再是硬切。
 *
 * 实现上用一条 requestAnimationFrame 自己算包络，不依赖 CSS transition
 * （transition 在「父层刚从 visibility:hidden 变可见」时常常不触发）。
 *
 * 车机 / 手机优先：
 * - 只改 opacity 与 2D 画布，不做全屏 filter；
 * - 画布 DPR 封顶 1.5，3K 屏也不会过绘；
 * - prefers-reduced-motion 时整层由 CSS 隐藏，这里也直接跳过。
 */

const FLAKE_COUNT_TOUCH = 130;
const FLAKE_COUNT_DESKTOP = 220;

class TransitionFx {
  constructor() {
    this.root = null;
    this.flashEl = null;
    this.canvas = null;
    this.ctx = null;
    this.flakes = [];
    this.flashStart = 0;
    this.flashDur = 0;
    this.flashPeak = 0;
    this.burstStart = 0;
    this.burstDur = 0;
    this.rafId = 0;
    this.enabled = true;
    this.coarse = false;
    this.dpr = 1;
    this._tick = this._tick.bind(this);
  }

  _ensure() {
    if (this.root) return this.enabled;
    this.root = document.getElementById('transition-fx');
    if (!this.root) {
      this.enabled = false;
      return false;
    }
    this.flashEl = this.root.querySelector('.tf-flash');
    this.canvas = this.root.querySelector('.tf-snow');
    this.ctx = this.canvas?.getContext('2d') || null;
    this.coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.enabled = !reduce;
    return this.enabled;
  }

  _run() {
    if (!this.rafId) this.rafId = requestAnimationFrame(this._tick);
  }

  /** 暖白曝光：peak 不透明度峰值，dur 整段时长（ms），delay 延迟起播 */
  flash(peak = 0.5, dur = 700, delay = 0) {
    if (!this._ensure() || !this.flashEl) return;
    const now = performance.now();
    this.flashStart = now + Math.max(0, delay);
    this.flashDur = Math.max(180, dur);
    this.flashPeak = peak;
    this._run();
  }

  /** 加速落雪：dur 毫秒内雪片铺满并滑过屏幕，和 flash 一起当「雪雾过门」 */
  burst(dur = 900, delay = 0) {
    if (!this._ensure() || !this.ctx) return;
    const now = performance.now();
    this.burstStart = now + Math.max(0, delay);
    this.burstDur = Math.max(200, dur);
    this._spawn();
    this._run();
  }

  _spawn() {
    const w = this.root?.clientWidth || window.innerWidth;
    const h = this.root?.clientHeight || window.innerHeight;
    const count = this.coarse ? FLAKE_COUNT_TOUCH : FLAKE_COUNT_DESKTOP;
    this.flakes.length = 0;
    for (let i = 0; i < count; i += 1) {
      this.flakes.push({
        // 一开场就铺满整屏，上方更密，保证第一帧就有雪而不是等它落下来
        x: Math.random() * w,
        y: Math.random() * h * 1.2 - h * 0.2,
        r: 1.2 + Math.random() * 3,
        s: 240 + Math.random() * 640,
        a: 0.3 + Math.random() * 0.55,
        drift: (Math.random() - 0.5) * 90,
      });
    }
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
    }
    this.dpr = dpr;
  }

  _tick(now) {
    this.rafId = 0;
    const dt = this.lastNow ? Math.min(0.05, (now - this.lastNow) / 1000) : 0.016;
    this.lastNow = now;
    let alive = false;

    // 1. 曝光包络
    if (this.flashEl && this.flashDur > 0) {
      const p = (now - this.flashStart) / this.flashDur;
      if (p >= 0 && p < 1) {
        const env = p < 0.26 ? p / 0.26 : Math.max(0, 1 - (p - 0.26) / 0.74);
        this.flashEl.style.opacity = (this.flashPeak * env).toFixed(3);
        alive = true;
      } else if (p >= 1 && this.flashEl.style.opacity !== '0') {
        this.flashEl.style.opacity = '0';
        this.flashDur = 0;
      }
    }

    // 2. 落雪
    if (this.ctx && this.burstDur > 0) {
      const p = (now - this.burstStart) / this.burstDur;
      if (p >= 0 && p < 1) {
        this._drawSnow(p, dt);
        alive = true;
      } else if (p >= 1) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.burstDur = 0;
      }
    }

    this.root.classList.toggle('is-active', alive);
    if (alive) this._run();
  }

  _drawSnow(progress, dt) {
    this._resize();
    const dpr = this.dpr || 1;
    const w = this.canvas.width / dpr;
    const h = this.canvas.height / dpr;
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // 结尾 25% 逐渐淡掉，避免突然消失
    const fade = progress > 0.75 ? Math.max(0, 1 - (progress - 0.75) / 0.25) : 1;
    for (const f of this.flakes) {
      f.y += f.s * dt;
      f.x += f.drift * dt;
      if (f.y > h + 6) {
        f.y = -8;
        f.x = Math.random() * w;
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${(f.a * fade).toFixed(3)})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

let instance = null;

export function transitionFx() {
  if (!instance) instance = new TransitionFx();
  return instance;
}
