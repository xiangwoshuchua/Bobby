import * as THREE from 'three';

/**
 * 把一张精灵图采样成点云。
 * 像素本身就等于「一个个点」，所以按网格抽样、抖动一下，就得到一版
 * 与源图轮廓、配色完全一致的粒子形象；透明像素直接丢弃。
 */
function sampleToPoints(img, { targetPoints, worldW, worldH, depth, seed }) {
  const w = img.width;
  const h = img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);

  // 先数不透明像素，反推保留概率，保证总点数精确接近目标（不再按整数步长，
  // 步长会把密度锁死在 1/4、1/9…，人一放大就看出网格空隙）
  let opaque = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 110) opaque++;
  if (opaque === 0) return null;
  const keep = Math.min(1, targetPoints / opaque);

  let rnd = seed >>> 0;
  const rand = () => {
    rnd = (rnd + 0x6d2b79f5) >>> 0;
    let t = rnd;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const pos = [];
  const col = [];
  const size = [];
  const phase = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const a = data[o + 3] / 255;
      if (a < 0.42) continue;
      if (rand() > keep) continue;

      // 抖动半像素，避免点阵落在整像素格子上
      const sx = x + (rand() - 0.5);
      const sy = y + (rand() - 0.5);
      pos.push(
        (sx / w - 0.5) * worldW,
        (1 - sy / h) * worldH,
        (rand() - 0.5) * depth,
      );

      // 边缘半透明像素按 alpha 压暗，保留原图的柔边；
      // 同时给暗部垫一点亮度——纯黑的衣服在夜空里会直接消失，
      // 角色放大之后只剩浅色的几块，看着像「缺了一块」
      const k = 0.62 + 0.46 * a;
      const lift = (v) => Math.pow(v, 0.82) * k + 0.035;
      col.push(lift(data[o] / 255), lift(data[o + 1] / 255), lift(data[o + 2] / 255));
      size.push(0.0135 + rand() * 0.0095);
      phase.push(rand() * Math.PI * 2);
    }
  }
  return { pos, col, size, phase };
}

const VERTEX_SHADER = /* glsl */ `
uniform float u_time;
uniform float u_pixelScale;
uniform float u_opacity;
uniform float u_facing;
uniform float u_bob;
uniform float u_sizeScale;

attribute vec3 aColor;
attribute float aSize;
attribute float aPhase;

varying vec3 v_color;
varying float v_alpha;

void main() {
  vec3 p = position;
  p.x *= u_facing;
  p.y += u_bob * 0.012;
  p.x += sin(u_time * 2.4 + aPhase * 3.1) * 0.005;
  p.y += sin(u_time * 2.9 + aPhase * 5.3) * 0.005;
  p.z += sin(u_time * 1.7 + aPhase * 4.7) * 0.035;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  gl_Position = clip;
  gl_PointSize = clamp(aSize * u_sizeScale * u_pixelScale / max(clip.w, 0.1), 1.0, 26.0);

  v_color = aColor;
  v_alpha = u_opacity * (0.84 + 0.16 * sin(u_time * 2.1 + aPhase * 6.283));
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform float u_time;

varying vec3 v_color;
varying float v_alpha;

void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;

  float soft = 1.0 - smoothstep(0.55, 1.0, r2);
  vec3 c = v_color * 1.06; // 微微提亮，暗部在夜空里也留得住轮廓
  gl_FragColor = vec4(c, soft * v_alpha);
}
`;

/**
 * 像素粒子演员：每个序列帧一组点云，换帧时两组点云交叉溶解，
 * 看上去像星尘自己重组成下一个姿势。
 */
export class PixelCloudActor {
  constructor({ count, height, aspect, basePath, targetPoints = 8000, depth = 0.14, seed = 1 }) {
    this.height = height;
    this.aspect = aspect;
    this.depth = depth;
    this.targetPoints = targetPoints;
    this.group = new THREE.Group();
    this.mesh = this.group;
    this.frames = new Array(count).fill(null);
    this.loaded = 0;

    this.shared = {
      u_time: { value: 0 },
      u_pixelScale: { value: 600 },
      u_bob: { value: 0 },
      u_facing: { value: 1 },
    };

    this.cur = 0;
    this.prev = -1;
    this.mix = 1;
    this.facing = 1;
    this.opacity = 0;
    this.bobAmount = 0;

    const loader = new THREE.ImageLoader();
    for (let i = 0; i < count; i++) {
      loader.load(
        `${basePath}-${String(i).padStart(2, '0')}.webp`,
        (img) => {
          const pts = this._build(img, seed + i * 977);
          if (pts) this.frames[i] = pts;
          this.loaded++;
        },
        undefined,
        () => {
          this.loaded++;
        },
      );
    }
  }

  _build(img, seed) {
    const data = sampleToPoints(img, {
      targetPoints: this.targetPoints,
      worldW: this.height * this.aspect,
      worldH: this.height,
      depth: this.depth,
      seed,
    });
    if (!data) return null;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(data.pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(data.col, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(data.size, 1));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(data.phase, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...this.shared,
        u_sizeScale: { value: 1 },
        u_opacity: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    points.visible = false;

    // 同一批点的外层辉光：加法混合、点更大、透明度低，让角色融进星河的星尘里
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        ...this.shared,
        u_sizeScale: { value: 1.65 },
        u_opacity: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Points(geo, glowMaterial);
    glow.frustumCulled = false;
    glow.visible = false;

    this.group.add(glow, points);
    return { points, glow, material, glowMaterial, count: data.size.length };
  }

  get pointCount() {
    return this.frames.reduce((n, f) => n + (f ? f.count : 0), 0);
  }

  setHeight(h) {
    // 点云是按构建时的世界尺寸烘好的，等比例缩放即可
    const k = h / this.height;
    this.height = h;
    this.group.scale.setScalar(k);
  }

  setFacing(dir) {
    const next = dir >= 0 ? 1 : -1;
    if (next === this.facing) return;
    this.facing = next;
    this.shared.u_facing.value = next;
  }

  setFrame(index, fallback = null) {
    // 某一帧还没加载出来（或这一帧素材不存在）时退回 fallback，
    // 保证角色不会突然空掉
    if (!this.frames[index]) {
      if (fallback === null || !this.frames[fallback]) return;
      index = fallback;
    }
    if (index === this.cur && this.frames[this.cur]) return;
    this.prev = this.cur;
    this.cur = index;
    this.mix = 0;
    const cur = this.frames[index];
    if (cur) {
      cur.points.visible = this.opacity > 0.01;
      cur.glow.visible = this.opacity > 0.01;
    }
    const prev = this.frames[this.prev];
    if (prev) {
      prev.points.visible = this.opacity > 0.01;
      prev.glow.visible = this.opacity > 0.01;
    }
  }

  setBob(amount) {
    this.bobAmount = amount;
  }

  setOpacity(o) {
    this.opacity = o;
    this.mesh.visible = o > 0.01;
  }

  update(dt, elapsed, pixelScale) {
    this.shared.u_time.value = elapsed;
    if (pixelScale) this.shared.u_pixelScale.value = pixelScale;
    this.shared.u_bob.value = this.bobAmount * Math.sin(elapsed * 7.4);

    if (this.mix < 1) this.mix = Math.min(1, this.mix + dt / 0.045);
    const cur = this.frames[this.cur];
    const prev = this.mix < 1 ? this.frames[this.prev] : null;

    if (cur) {
      cur.material.uniforms.u_opacity.value = this.opacity * this.mix;
      cur.glowMaterial.uniforms.u_opacity.value = this.opacity * this.mix * 0.07;
      cur.points.visible = this.opacity > 0.01;
      cur.glow.visible = this.opacity > 0.01;
    }
    if (prev) {
      prev.material.uniforms.u_opacity.value = this.opacity * (1 - this.mix);
      prev.glowMaterial.uniforms.u_opacity.value = this.opacity * (1 - this.mix) * 0.07;
      prev.points.visible = this.opacity > 0.01;
      prev.glow.visible = this.opacity > 0.01;
    } else if (this.prev >= 0) {
      const old = this.frames[this.prev];
      if (old) {
        old.points.visible = false;
        old.glow.visible = false;
      }
      this.prev = -1;
    }
  }
}


