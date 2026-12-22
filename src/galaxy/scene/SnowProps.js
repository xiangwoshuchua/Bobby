import * as THREE from 'three';

/**
 * 树下与雪地周边的小道具：礼盒堆、两只灯串驯鹿、提灯。
 * 全部走 photoScene（和角色同一批），这样不会被上层加法混合的树体洗掉。
 * 造型统一用「暗底实色 + 暖金线框/灯点」的方式，跟粒子主角、灯串的语汇对齐。
 */

const GIFT_COLORS = [0x7d1b26, 0x18512e, 0x845a1c, 0x6d1b33, 0x1f455c];
const GOLD = 0xf2c46a;

function glowTexture(size = 64, inner = 'rgba(255,238,200,0.95)') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.34, 'rgba(255,214,150,0.42)');
  g.addColorStop(0.7, 'rgba(240,180,110,0.11)');
  g.addColorStop(1, 'rgba(220,160,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const GLOW = glowTexture();

// 一颗「小灯泡」的贴图：中心实、外圈柔光，用来画灯串驯鹿的灯点
const BULB_TEX = (() => {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,250,236,0.95)');
  g.addColorStop(0.42, 'rgba(255,222,160,0.42)');
  g.addColorStop(0.72, 'rgba(255,190,110,0.10)');
  g.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();

// 礼盒的包纸：底色 + 顶亮底暗的竖向渐变 + 一点细纹，避免一整块死色
function giftPaperTexture(base) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = new THREE.Color(base);

  ctx.fillStyle = `#${c.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, 'rgba(255,238,208,0.34)');
  g.addColorStop(0.45, 'rgba(255,238,208,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // 细斜纹
  ctx.strokeStyle = 'rgba(255,240,205,0.10)';
  ctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  // 极淡的烫金圆点
  ctx.fillStyle = 'rgba(255,226,170,0.10)';
  for (let y = 8; y < size; y += 22) {
    for (let x = 8; x < size; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 缎带：中间一道亮、两侧暗，像反光的缎面
function ribbonTexture(base = 0xd8a94f) {
  const w = 32;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const c = new THREE.Color(base);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, `#${c.clone().multiplyScalar(0.62).getHexString()}`);
  g.addColorStop(0.32, `#${c.clone().multiplyScalar(1.0).getHexString()}`);
  g.addColorStop(0.5, `#${c.clone().multiplyScalar(1.42).getHexString()}`);
  g.addColorStop(0.68, `#${c.clone().multiplyScalar(1.0).getHexString()}`);
  g.addColorStop(1, `#${c.clone().multiplyScalar(0.6).getHexString()}`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const RIBBON_TEX = ribbonTexture();

function glowPlane(size, color = 0xffd9a0, opacity = 0.8) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      map: GLOW,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  return mesh;
}

function lineMat(color = 0xffeec8, opacity = 1) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
}

// 道具脚下的一小片软阴影，避免礼盒/驯鹿像浮在星尘上
const SHADOW_TEX = (() => {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(10,8,18,0.55)');
  g.addColorStop(0.55, 'rgba(10,8,18,0.28)');
  g.addColorStop(1, 'rgba(10,8,18,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();

function groundShadow(w = 1.0, d = 0.36, opacity = 0.5) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: SHADOW_TEX,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  mesh.renderOrder = -4;
  return mesh;
}

/* ------------------------------------------------------------------ */
/* 灯串驯鹿：用一串小灯点在三维空间里搭出骨架，转视角是真立体的             */
/* ------------------------------------------------------------------ */

// 侧视骨架关键点（x 向前，y 向上，z 用来给四条腿错位，做出体积）
const DEER_POINTS = {
  nose: [0.62, 0.90, 0],
  headTop: [0.47, 1.00, 0],
  jaw: [0.56, 0.83, 0],
  neck: [0.35, 0.68, 0],
  shoulder: [0.27, 0.60, 0],
  chest: [0.32, 0.42, 0],
  belly: [0.20, 0.36, 0],
  hip: [-0.26, 0.38, 0],
  back: [-0.22, 0.64, 0],
  rump: [-0.35, 0.57, 0],
  tail: [-0.46, 0.50, 0],
};

const DEER_BONES = [
  // 躯干
  ['rump', 'back', 1.0],
  ['back', 'shoulder', 1.0],
  ['rump', 'hip', 1.0],
  ['hip', 'belly', 1.0],
  ['belly', 'chest', 1.0],
  ['chest', 'shoulder', 1.0],
  // 脖子与头
  ['shoulder', 'neck', 1.1],
  ['neck', 'jaw', 1.1],
  ['headTop', 'nose', 1.15],
  ['jaw', 'nose', 1.05],
  ['neck', 'headTop', 1.0],
  // 尾巴、耳朵
  ['rump', 'tail', 0.8],
  // 鹿角（三叉）
  ['headTop', 'ant1', 0.72],
  ['ant1', 'ant2', 0.66],
  ['ant1', 'ant3', 0.66],
  ['ant2', 'ant4', 0.6],
];

const DEER_EXTRA = {
  ant1: [0.40, 1.18, 0.02],
  ant2: [0.30, 1.32, 0.05],
  ant3: [0.55, 1.24, 0.04],
  ant4: [0.24, 1.42, 0.07],
};

// 四条腿：前腿从胸口下来，后腿从胯部下来，前后错开 z，形成纵深
const DEER_LEGS = [
  { top: [0.29, 0.44], knee: [0.33, 0.23], hoof: [0.33, 0.0], z: 0.115 },
  { top: [0.24, 0.42], knee: [0.27, 0.22], hoof: [0.27, 0.0], z: -0.115 },
  { top: [-0.24, 0.38], knee: [-0.30, 0.21], hoof: [-0.27, 0.0], z: 0.115 },
  { top: [-0.20, 0.36], knee: [-0.24, 0.20], hoof: [-0.20, 0.0], z: -0.115 },
];

function sampleBone(out, a, b, step, color, size) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0));
  const n = Math.max(1, Math.round(len / step));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    out.push({
      x: a[0] + (b[0] - a[0]) * k,
      y: a[1] + (b[1] - a[1]) * k,
      z: (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * k,
      c: color,
      s: size,
    });
  }
}

function buildDeer({ scale = 1, scarf = false } = {}) {
  const pts = [];
  const warm = [0.94, 0.76, 0.48];
  const bright = [1.0, 0.93, 0.78];

  for (const [aName, bName, gain] of DEER_BONES) {
    const a = DEER_POINTS[aName] || DEER_EXTRA[aName];
    const b = DEER_POINTS[bName] || DEER_EXTRA[bName];
    const c = warm.map((v) => v * gain);
    sampleBone(pts, a, b, 0.034, c, 1.0);
  }

  // 给躯干补一层「侧面厚度」：±z 各一条暗线，转视角时才不是一张纸片
  const SHELL = [
    ['rump', 'back'],
    ['back', 'shoulder'],
    ['shoulder', 'neck'],
    ['neck', 'jaw'],
    ['rump', 'hip'],
    ['hip', 'belly'],
    ['belly', 'chest'],
  ];
  for (const [an, bn] of SHELL) {
    for (const dz of [0.085, -0.085]) {
      const a = DEER_POINTS[an];
      const b = DEER_POINTS[bn];
      sampleBone(
        pts,
        [a[0], a[1], (a[2] || 0) + dz],
        [b[0], b[1], (b[2] || 0) + dz],
        0.045,
        warm.map((v) => v * 0.6),
        0.78,
      );
    }
  }

  for (const leg of DEER_LEGS) {
    const a = [leg.top[0], leg.top[1], leg.z];
    const b = [leg.knee[0], leg.knee[1], leg.z];
    const c = [leg.hoof[0], leg.hoof[1], leg.z];
    sampleBone(pts, a, b, 0.04, warm.map((v) => v * 0.82), 0.95);
    sampleBone(pts, b, c, 0.04, warm.map((v) => v * 0.72), 0.9);
  }

  // 关节大灯 + 鼻头 + 眼睛
  const joints = ['nose', 'headTop', 'shoulder', 'chest', 'rump', 'hip', 'tail'];
  for (const key of joints) {
    const p = DEER_POINTS[key];
    pts.push({ x: p[0], y: p[1], z: p[2] || 0, c: bright, s: 1.75 });
  }
  pts.push({ x: 0.50, y: 0.93, z: 0.12, c: [1.0, 0.95, 0.8], s: 1.5 });
  pts.push({ x: 0.50, y: 0.93, z: -0.12, c: [1.0, 0.95, 0.8], s: 1.5 });

  // 红围巾：脖子上绕一圈红灯
  if (scarf) {
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      const x = 0.40 - k * 0.10;
      const y = 0.74 - k * 0.10;
      pts.push({ x, y, z: 0.16 - k * 0.02, c: [1.0, 0.28, 0.24], s: 1.9 });
      pts.push({ x, y, z: -0.16 + k * 0.02, c: [1.0, 0.28, 0.24], s: 1.9 });
    }
    // 飘下来的一截
    for (let i = 0; i <= 5; i++) {
      const k = i / 5;
      pts.push({ x: 0.30 - k * 0.02, y: 0.62 - k * 0.16, z: 0.19, c: [0.95, 0.22, 0.2], s: 1.5 });
    }
  }

  const count = pts.length;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  pts.forEach((p, i) => {
    pos[i * 3] = p.x;
    pos[i * 3 + 1] = p.y;
    pos[i * 3 + 2] = p.z;
    col[i * 3] = p.c[0];
    col[i * 3 + 1] = p.c[1];
    col[i * 3 + 2] = p.c[2];
    sizes[i] = p.s;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const makePoints = (sizeMul, opacity) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        u_map: { value: BULB_TEX },
        u_size: { value: 0.075 * sizeMul },
        u_pxScale: { value: 1086 },
        u_opacity: { value: opacity },
      },
      vertexShader: /* glsl */ `
        attribute vec3 color;
        attribute float aSize;
        uniform float u_size;
        uniform float u_pxScale;
        varying vec3 v_color;
        void main() {
          v_color = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(u_size * aSize * u_pxScale / max(-mv.z, 1.0), 1.0, 42.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D u_map;
        uniform float u_opacity;
        varying vec3 v_color;
        void main() {
          vec4 t = texture2D(u_map, gl_PointCoord);
          gl_FragColor = vec4(v_color * t.rgb, t.a * u_opacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    return p;
  };

  const group = new THREE.Group();
  group.add(makePoints(1, 0.85), makePoints(2.7, 0.15));

  const shadow = groundShadow(1.15, 0.34, 0.5);
  group.add(shadow);
  group.scale.setScalar(scale);
  return group;
}

/* ------------------------------------------------------------------ */
/* 礼盒                                                                */
/* ------------------------------------------------------------------ */

/** 一个礼盒：包纸盒身 + 双色缎带 + 蝴蝶结（两个环 + 结 + 两条飘带） */
function buildGift(w, h, d, color) {
  const g = new THREE.Group();

  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ map: giftPaperTexture(color), toneMapped: false }),
  );
  paper.position.y = h / 2;
  g.add(paper);

  // 盒沿的细细金线，暗场景里先把盒子轮廓「点亮」
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
    lineMat(GOLD, 0.34),
  );
  edges.position.y = h / 2;
  g.add(edges);

  const ribbonMat = new THREE.MeshBasicMaterial({ map: RIBBON_TEX, toneMapped: false });
  const rw = Math.min(w, d) * 0.15;
  // 缎带比盒面高一线，读起来是「包在上面」而不是嵌进去
  const v = new THREE.Mesh(new THREE.BoxGeometry(rw, h * 1.012, d * 1.012), ribbonMat);
  v.position.y = h / 2;
  g.add(v);
  const hz = new THREE.Mesh(new THREE.BoxGeometry(w * 1.012, h * 1.012, rw), ribbonMat);
  hz.position.y = h / 2;
  g.add(hz);

  // 蝴蝶结：两个立起来的环（不是趴在盖上的两个圈）+ 结心
  const loopGeo = new THREE.TorusGeometry(rw * 1.18, rw * 0.34, 8, 20);
  const l1 = new THREE.Mesh(loopGeo, ribbonMat);
  l1.position.set(-rw * 1.02, h + rw * 0.58, 0);
  l1.rotation.set(0.12, 0.46, 0.52);
  l1.scale.set(1, 0.82, 0.6);
  const l2 = new THREE.Mesh(loopGeo, ribbonMat);
  l2.position.set(rw * 1.02, h + rw * 0.58, 0);
  l2.rotation.set(0.12, -0.46, -0.52);
  l2.scale.set(1, 0.82, 0.6);
  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(rw * 0.46, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xf6d38a, toneMapped: false }),
  );
  knot.position.y = h + rw * 0.6;
  // 两条飘带
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.34, rw * 1.9, rw * 0.1), ribbonMat);
  t1.position.set(-rw * 0.32, h - rw * 0.55, rw * 0.05);
  t1.rotation.z = 0.22;
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.34, rw * 1.6, rw * 0.1), ribbonMat);
  t2.position.set(rw * 0.3, h - rw * 0.42, rw * 0.08);
  t2.rotation.z = -0.3;
  g.add(l1, l2, knot, t1, t2);

  return g;
}

/* ------------------------------------------------------------------ */
/* 提灯                                                                */
/* ------------------------------------------------------------------ */

function buildLantern() {
  const g = new THREE.Group();
  const gold = lineMat(GOLD, 0.85);

  // 顶盖 + 提梁
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.13, 6),
    new THREE.MeshBasicMaterial({ color: 0x6a4a22, toneMapped: false }),
  );
  cap.position.y = 0.82;
  g.add(cap);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI),
    gold,
  );
  handle.position.y = 0.9;
  g.add(handle);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.42, 0.26),
    new THREE.MeshBasicMaterial({ color: 0xffd79a, toneMapped: false, transparent: true, opacity: 0.9 }),
  );
  body.position.y = 0.55;
  g.add(body);
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.28, 0.44, 0.28)),
    gold,
  );
  cage.position.y = 0.55;
  g.add(cage);

  const glow = glowPlane(2.3, 0xffcf8a, 0.9);
  glow.position.y = 0.55;
  g.add(glow);
  // 十字副光片：绕过 90° 从侧面看也不会变成一条无光的边
  const glow2 = glowPlane(2.15, 0xffc175, 0.75);
  glow2.position.y = 0.55;
  glow2.rotation.y = Math.PI / 2;
  g.add(glow2);

  // 灯下一圈落在雪面上的暖光
  const pool = glowPlane(2.6, 0xffab5e, 0.3);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.045;
  g.add(pool);

  // 立杆
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.42, 6),
    new THREE.MeshBasicMaterial({ color: 0x54381c, toneMapped: false }),
  );
  pole.position.y = 0.21;
  g.add(pole);
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 0.06, 8),
    new THREE.MeshBasicMaterial({ color: 0x3d2a16, toneMapped: false }),
  );
  foot.position.y = 0.03;
  g.add(foot);

  g.userData.glow = glow;
  return g;
}

export class SnowProps {
  constructor({ mobile = false } = {}) {
    this.mobile = mobile;
    this.group = new THREE.Group();

    // ---- 树下礼盒堆 ----
    const gifts = new THREE.Group();
    const layout = [
      // x, z, 旋转, 宽, 高, 深, 颜色索引
      [-1.55, -2.35, 0.22, 0.72, 0.60, 0.66, 0],
      [-0.55, -2.72, -0.18, 0.86, 0.74, 0.80, 1],
      [0.62, -2.50, 0.32, 0.66, 0.56, 0.62, 2],
      [1.62, -2.20, -0.28, 0.58, 0.50, 0.56, 0],
      [-0.05, -2.05, 0.10, 0.44, 0.40, 0.44, 3],
    ];
    layout.forEach(([x, z, rot, w, h, d, ci], i) => {
      const box = buildGift(w, h, d, GIFT_COLORS[ci % GIFT_COLORS.length]);
      box.position.set(x, 0, z);
      box.rotation.y = rot;
      box.userData.phase = i * 1.3;
      gifts.add(box);
    });
    // 叠在上面的小盒子
    const top = buildGift(0.42, 0.38, 0.42, GIFT_COLORS[4]);
    top.position.set(-0.55, 0.76, -2.72);
    top.rotation.y = 0.5;
    gifts.add(top);
    this.gifts = gifts;
    this.group.add(gifts);
    const giftShadow = groundShadow(3.6, 1.3, 0.42);
    giftShadow.position.set(0, 0.012, -2.35);
    gifts.add(giftShadow);

    // ---- 两只灯串驯鹿（三维灯点骨架，转视角不会变成纸片） ----
    // 位置都收在角色绕树的那一圈（半径 5.9）里面，免得人物走过去撞上
    this.bigDeer = buildDeer({ scale: mobile ? 0.95 : 1.75, scarf: true });
    this.bigDeer.position.set(-4.55, 0.02, -1.35);
    this.bigDeer.rotation.y = 0.45;
    this.smallDeer = buildDeer({ scale: mobile ? 0.58 : 1.05, scarf: false });
    this.smallDeer.position.set(-2.55, 0.02, -3.55);
    this.smallDeer.rotation.y = -0.55;
    this.group.add(this.bigDeer, this.smallDeer);

    // ---- 提灯 ----
    this.lantern = buildLantern();
    this.lantern.position.set(4.45, 0.02, -1.55);
    this.lantern.rotation.y = -0.5;
    this.lantern.scale.setScalar(1.55);
    this.group.add(this.lantern);

    this._baseY = { big: this.bigDeer.position.y, small: this.smallDeer.position.y };
    this._basePos = { big: this.bigDeer.position.clone(), small: this.smallDeer.position.clone() };

    // 这些道具都在树的正面，转到树背面时靠朝向淡出（树体是 depthTest:false 的加法混合，
    // 没法用深度遮挡），否则会出现「礼盒浮在树上」的穿帮
    this._o = 0;
    const dir2 = (x, z) => {
      const l = Math.hypot(x, z) || 1;
      return new THREE.Vector2(x / l, z / l);
    };
    this._fadeNodes = [
      [this.gifts, dir2(0, -2.4)],
      [this.bigDeer, dir2(this.bigDeer.position.x, this.bigDeer.position.z)],
      [this.smallDeer, dir2(this.smallDeer.position.x, this.smallDeer.position.z)],
      [this.lantern, dir2(this.lantern.position.x, this.lantern.position.z)],
    ];
  }

  update(dt, elapsed, camera) {
    // 灯点的像素尺度：跟着视口高度和 fov 走，保证远近都还是「小灯泡」
    if (camera) {
      const bufH = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
      const pxScale = bufH / (2 * Math.tan((camera.fov * Math.PI) / 360));
      for (const deer of [this.bigDeer, this.smallDeer]) {
        deer.traverse((child) => {
          const u = child.material && child.material.uniforms;
          if (u && u.u_pxScale) u.u_pxScale.value = pxScale;
        });
      }
    }

    // 驯鹿轻轻上下浮动，大鹿沿着雪面慢慢踱步，小鹿原地小跳
    const walk = Math.sin(elapsed * 0.17);
    this.bigDeer.position.set(
      this._basePos.big.x + walk * 0.55,
      this._baseY.big + Math.sin(elapsed * 2.4) * 0.02,
      this._basePos.big.z + Math.cos(elapsed * 0.17) * 0.30,
    );
    this.bigDeer.rotation.y = 0.45 + Math.sin(elapsed * 0.17) * 0.1;
    this.smallDeer.position.y = this._baseY.small
      + Math.abs(Math.sin(elapsed * 1.35)) * 0.09
      - 0.02;
    this.smallDeer.rotation.y = -0.55 + Math.sin(elapsed * 0.5) * 0.16;

    // 转到树背面就淡出，避免道具浮在树体上
    const camLen = Math.hypot(camera?.position?.x || 0, camera?.position?.z || 1) || 1;
    const camX = (camera?.position?.x || 0) / camLen;
    const camZ = (camera?.position?.z || 1) / camLen;
    let lanternFade = 1;
    for (const [node, dir] of this._fadeNodes) {
      const fade = dir.lengthSq() < 1e-6 ? 1 : Math.min(1, Math.max(0, (dir.x * camX + dir.y * camZ + 0.24) / 0.58));
      if (node === this.lantern) lanternFade = fade;
      node.traverse((child) => {
        const m = child.material;
        if (!m) return;
        if (m.uniforms && m.uniforms.u_opacity) {
          const base = m.userData.baseOpacity ?? m.uniforms.u_opacity.value;
          m.userData.baseOpacity = base;
          m.uniforms.u_opacity.value = base * this._o * fade;
          return;
        }
        if (!('opacity' in m)) return;
        if (child.userData.baseOpacity === undefined) child.userData.baseOpacity = m.opacity;
        m.opacity = child.userData.baseOpacity * this._o * fade;
      });
    }

    // 提灯的光晕呼吸
    const glow = this.lantern.userData.glow;
    if (glow) {
      const base = glow.userData.baseOpacity ?? 0.9;
      glow.material.opacity = base * this._o * lanternFade
        * (0.72 + 0.16 * Math.sin(elapsed * 2.1) + 0.06 * Math.sin(elapsed * 5.7));
      if (camera) glow.rotation.y = Math.atan2(camera.position.x - this.lantern.position.x, camera.position.z - this.lantern.position.z) - this.lantern.rotation.y;
    }
  }

  setOpacity(o) {
    this._o = o;
    this.group.visible = o > 0.02;
  }
}
