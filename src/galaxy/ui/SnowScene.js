/**
 * 像素雪地场景入口。
 *
 * 雪地是纯 2D Canvas 的独立页面（public/snow/index.html），这里只负责：
 * - 工具栏按钮开合、ESC / 返回按钮退出；
 * - 打开时停掉 3D 渲染循环（省 GPU、避免两套动画抢帧）；
 * - 关闭时卸载 iframe，避免它在后台继续跑动画。
 */
export class SnowScene {
  constructor({ experience }) {
    this.experience = experience;
    this.isOpen = false;
    this.loaded = false;

    this.btn = document.getElementById('btn-snow');
    this.layer = document.getElementById('snow-layer');
    this.frame = document.getElementById('snow-frame');
    this.btnClose = document.getElementById('btn-snow-close');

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
    // 捕获阶段拦下 ESC，避免同时触发星河的其它 Esc 行为
    document.addEventListener('keydown', this._onKeyDown, true);

    // iframe 内也能用 ESC 退出：雪地页同源，直接挂监听
    this.frame?.addEventListener('load', () => this._bindFrameKeys());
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

  open() {
    if (this.isOpen) return;
    this.isOpen = true;

    if (this.layer) {
      this.layer.classList.remove('hidden', 'is-open');
      // 强制一次重排，让淡入过渡生效
      void this.layer.offsetWidth;
      this.layer.classList.add('is-open');
      this.layer.setAttribute('aria-hidden', 'false');
    }
    if (this.frame && !this.loaded) {
      this.frame.src = this._src();
      this.loaded = true;
    }

    this.btn?.classList.add('active');
    this.btn?.setAttribute('aria-pressed', 'true');

    document.body.classList.add('snow-open');
    this.experience?.pause?.();
    this.btnClose?.focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;

    if (this.layer) {
      this.layer.classList.remove('is-open');
      this.layer.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        if (this.isOpen) return;
        this.layer.classList.add('hidden');
        // 卸载 iframe，停掉雪地页里的 rAF
        if (this.frame) {
          this.frame.src = 'about:blank';
          this.loaded = false;
        }
      }, 320);
    }

    this.btn?.classList.remove('active');
    this.btn?.setAttribute('aria-pressed', 'false');
    document.body.classList.remove('snow-open');
    this.experience?.resume?.();
    this.btn?.focus({ preventScroll: true });
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }
}
