/**
 * 星河画面内的「去雪地」粒子箭头。
 *
 * 设计要点：
 * - 真粒子（THREE.Points），沿「→」的轮廓撒点 + 少量内部填充，边缘有飘散感；
 * - 挂在 camera 下面，所以镜头怎么绕它都留在右侧同一位置，不会被树挡住或转走；
 * - 只在祝福语（blessing-finale）收尾之后才淡入，另有兜底计时器保证不会一直不出现；
 * - 命中判定走屏幕坐标半径，车机上给足手指尺寸。
 */
import * as THREE from 'three';

const DEPTH = 2.2; // 相机空间里的固定距离
const DEG = Math.PI / 180;

// 「→」多边形轮廓（x 向右、y 向上，整体高 1、宽 1.24）
const OUTLINE = [
  [-0.62, -0.105],
  [0.15, -0.105],
  [0.15, -0.46],
  [0.60, 0],
  [0.15, 0.46],
  [0.15, 0.105],
  [-0.62, 0.105],
];

const PALETTE = ['#ffdfa8', '#fff0cf', '#fffdf3', '#ffc98a'].map((c) => new THREE.Color(c));

function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function sampleOutline(count) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < OUTLINE.length; i++) {
    const a = OUTLINE[i];
    const b = OUTLINE[(i + 1) % OUTLINE.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ a, b, len });
    total += len;
  }
  const out = [];
  for (let i = 0; i < count; i++) {
    let t = Math.random() * total;
    let seg = segs[0];
    for (const s of segs) {
      if (t <= s.len) {
        seg = s;
        break;
      }
      t -= s.len;
    }
    const k = seg.len ? t / seg.len : 0;
    const x = seg.a[0] + (seg.b[0] - seg.a[0]) * k;
    const y = seg.a[1] + (seg.b[1] - seg.a[1]) * k;
    // 沿法线方向飘散：多数贴在轮廓上，少数飞出去一点
    const dx = seg.b[0] - seg.a[0];
    const dy = seg.b[1] - seg.a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const out_ = Math.random() < 0.26 ? 0.02 + Math.random() * 0.07 : (Math.random() - 0.5) * 0.035;
    out.push([x + nx * out_, y + ny * out_]);
  }
  return out;
}

function sampleFill(count) {
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 30) {
    guard++;
    const x = -0.6 + Math.random() * 1.2;
    const y = -0.48 + Math.random() * 0.96;
    if (!pointInPolygon(x, y, OUTLINE)) continue;
    if (Math.random() < 0.45) continue; // 内部留空，才像粒子而不是实心块
    out.push([x + (Math.random() - 0.5) * 0.02, y + (Math.random() - 0.5) * 0.02]);
  }
  return out;
}

function makeDotTexture() {
  const size = 64;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SnowHint {
  constructor(experience) {
    this.experience = experience;
    this.revealed = false;
    this.fade = 0;
    this.hover = 0;
    this.introDoneAt = 0;
    this.fallbackDelay = /[?&]fast=1/.test(location.search) ? 2600 : 8000;
    this.onActivate = null;
    this._center = new THREE.Vector2();

    const outline = sampleOutline(700);
    const fill = sampleFill(350);
    const all = outline.concat(fill);
    const n = all.length;

    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const sizes = new Float32Array(n);
    const seeds = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      positions[i * 3] = all[i][0];
      positions[i * 3 + 1] = all[i][1];
      positions[i * 3 + 2] = 0;
      const c = PALETTE[(Math.random() * PALETTE.length) | 0];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      const big = Math.random() < 0.12;
      sizes[i] = big ? 0.024 + Math.random() * 0.018 : 0.010 + Math.random() * 0.010;
      seeds[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uScale: { value: 1 },
        uMap: { value: makeDotTexture() },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aSeed;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vec3 pos = position;
          float tw = 0.62 + 0.38 * sin(uTime * 1.6 + aSeed * 6.2832);
          pos.x += sin(uTime * 0.55 + aSeed * 11.0) * 0.011;
          pos.y += cos(uTime * 0.47 + aSeed * 8.0) * 0.011;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.0, aSize * uScale * (0.78 + 0.35 * tw));
          vAlpha = uOpacity * (0.55 + 0.45 * tw);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float a = texture2D(uMap, gl_PointCoord).a;
          if (a < 0.02) discard;
          gl_FragColor = vec4(vColor, a * vAlpha);
        }
      `,
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 40;
    this.points.visible = false;

    const scene = experience.scene;
    if (scene && !experience.camera.parent) scene.add(experience.camera);
    experience.camera.add(this.points);

    this._bindPointer();
  }

  _bindPointer() {
    const canvas = this.experience.canvas;
    if (!canvas) return;
    canvas.addEventListener('pointermove', (e) => {
      const hit = this.hitTest(e.clientX, e.clientY);
      canvas.style.cursor = hit ? 'pointer' : '';
      this.hoverTarget = hit ? 1 : 0;
    });
    canvas.addEventListener('pointerleave', () => {
      canvas.style.cursor = '';
      this.hoverTarget = 0;
    });
  }

  reveal() {
    if (this.revealed) return;
    this.revealed = true;
  }

  hide() {
    this.revealed = false;
  }

  /** 命中测试：屏幕坐标半径判定，返回是否点在这支箭头上 */
  hitTest(clientX, clientY, pad = 1.15) {
    if (!this.points.visible || this.fade < 0.35) return false;
    const rect = this.experience.canvas.getBoundingClientRect();
    const cx = rect.left + this._center.x * rect.width;
    const cy = rect.top + this._center.y * rect.height;
    const r = Math.max(30, this._hitRadius * pad);
    return Math.hypot(clientX - cx, clientY - cy) <= r;
  }

  /** 箭头中心在视口中的位置（0..1），给 iris 开孔用 */
  screenPoint() {
    return { x: this._center.x, y: this._center.y, visible: this.points.visible && this.fade > 0.3 };
  }

  activate() {
    if (typeof this.onActivate === 'function') this.onActivate();
  }

  update(dt) {
    const exp = this.experience;
    const cam = exp.camera;
    if (!cam) return;

    // 兜底：开场结束了但祝福语那条路径没触发 reveal，也要出现
    if (exp.introCompleted && !this.introDoneAt) this.introDoneAt = performance.now();
    if (!this.revealed && this.introDoneAt && performance.now() - this.introDoneAt > this.fallbackDelay) {
      this.revealed = true;
    }

    const target = this.revealed ? 1 : 0;
    this.fade += (target - this.fade) * (1 - Math.exp(-dt * 5.2));
    this.hover = (this.hover || 0) + ((this.hoverTarget || 0) - (this.hover || 0)) * (1 - Math.exp(-dt * 9));

    const visible = this.fade > 0.004;
    this.points.visible = visible;
    if (!visible) return;

    const tan = Math.tan(cam.fov * 0.5 * DEG);
    const h = tan * DEPTH; // 相机空间 DEPTH 处的半高
    const cw = exp.canvas?.clientWidth || window.innerWidth;
    const ch = exp.canvas?.clientHeight || window.innerHeight;
    const worldPerPx = (2 * h) / ch;

    // 跟雪地那支积雪箭头对齐：宽度用同一套算法 clamp(84px,13vh,148px)，
    // 位置也一致——右边距 3vw（最小 16px），垂直居中。
    // 积雪箭头素材 320x216，但画进去的箭头本体只占 0.95 宽、0.83 高，
    // 所以这里乘 0.88 让粒子的可见高度跟它的箭头本体对齐（否则粒子显得更大一圈）。
    const snowW = Math.max(84, Math.min(148, ch * 0.13)) * (1 + this.hover * 0.05);
    const snowH = snowW / 1.4815;
    let unit = (snowH * 0.88) / 0.92;
    let glyphW = 1.22 * unit;
    if (glyphW > cw * 0.28) {
      unit = (cw * 0.28) / 1.22;
      glyphW = 1.22 * unit;
    }

    const rightPad = Math.max(cw * 0.03, 16);
    const cxPx = cw - rightPad - glyphW / 2;
    const cyPx = ch * 0.5;
    const s = unit * worldPerPx;

    const w = h * cam.aspect;
    this.points.position.set(((cxPx / cw) * 2 - 1) * w, (1 - (cyPx / ch) * 2) * h, -DEPTH);
    this.points.scale.setScalar(s);

    const dpr = exp.renderer?.getPixelRatio?.() || 1;
    this.material.uniforms.uScale.value = (s * ch * dpr) / (2 * h);
    this.material.uniforms.uTime.value = exp.elapsed;
    this.material.uniforms.uOpacity.value = this.fade * (1 + this.hover * 0.16);

    // 记录屏幕位置（0..1），用于命中与 iris
    this._center.set(cxPx / cw, cyPx / ch);
    this._hitRadius = glyphW / 2;
  }
}
