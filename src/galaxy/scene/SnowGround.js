import * as THREE from 'three';

// 雪地贴图分两张：
// 1) color：只有颜色（坡面明暗 + 雪粒），整张铺满，不靠 alpha 做任何事
// 2) mask：黑白蒙版，专门控制“哪里是雪”，远处渐隐成黑
// 分开是因为这条 photoScene 渲染路径上 map 自带的 alpha 不会被采样，
// 只有 alphaMap 的绿通道稳定生效。

const SEED_BASE = 20241224;

function makeRnd(seed = SEED_BASE) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

// 颜色贴图：一块有起伏的月光雪面（正方形，随雪岛比例拉伸）
function snowColorTexture(size = 1024) {
  const w = size;
  const h = size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rnd = makeRnd();

  ctx.fillStyle = '#aebfd8';
  ctx.fillRect(0, 0, w, h);

  // 球冠贴图：贴图顶部（圆心）亮，底部（外缘）略暗，自然形成一层薄薄的坡度感
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.16)');
  grad.addColorStop(0.3, 'rgba(245,250,255,0.07)');
  grad.addColorStop(0.62, 'rgba(170,192,226,0.12)');
  grad.addColorStop(0.85, 'rgba(128,152,196,0.24)');
  grad.addColorStop(1, 'rgba(104,128,172,0.32)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 雪粒高光：细、暗，只做质感不做花纹
  for (let i = 0; i < 900; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.4 + rnd() * 1.0;
    ctx.fillStyle = `rgba(255,255,255,${(0.12 + rnd() * 0.22).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// 蒙版：一块四边都化进星空的圆形雪岛，贴图用正方形，随平面比例自然拉成椭圆
function snowMaskTexture(size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // 球冠的 v：贴图顶部是圆心，底部是外缘。所以做成上下渐变，
  // 就让「中心实、边缘化掉」变成一圈同心圆，不会出现条纹。
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.24, '#ffffff');
  g.addColorStop(0.32, '#ededed');
  g.addColorStop(0.45, '#b6b6b6');
  g.addColorStop(0.58, '#6e6e6e');
  g.addColorStop(0.70, '#282828');
  g.addColorStop(0.80, '#080808');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function shadowTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(20,12,32,0.55)');
  g.addColorStop(0.55, 'rgba(20,12,32,0.28)');
  g.addColorStop(1, 'rgba(20,12,32,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 角色站的那一片雪地
export class SnowGround {
  constructor({ width = 28, depth = 24, center = new THREE.Vector3(0, 0, 2.5), ground = false } = {}) {
    this.group = new THREE.Group();
    this.group.position.copy(center);
    this.mesh = null;

    // ground=false：不铺那块雪面（白盘和绿树不搭，整块地面交给星空），
    // 只保留脚下软阴影，道具和角色靠阴影落地。
    if (ground) {
      // 用一块很扁的球冠当地形，而不是一张平面：
      // 平面在转动相机时永远是一块平板，球冠有弧度，边缘也会顺着消失。
      const R = Math.max(width, depth) * 0.5;
      const flatten = 0.075;
      const geo = new THREE.SphereGeometry(R, 96, 28, 0, Math.PI * 2, 0, Math.PI * 0.5);
      this.mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          map: snowColorTexture(),
          alphaMap: snowMaskTexture(),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          color: 0xa8bcd8,
          opacity: 0.44,
        }),
      );
      this.mesh.scale.set(1, flatten, depth / width);
      this.mesh.position.y = -R * flatten;
      this.mesh.renderOrder = -10;
      this.group.add(this.mesh);
    }

    this.shadowTex = shadowTexture();
  }

  // 每个角色脚下的一块软阴影，返回可移动的 mesh
  createSpot(width = 1.25, depth = 0.42) {
    const mat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.5,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = -8;
    return mesh;
  }

  get visible() {
    return this.group.visible;
  }

  setOpacity(o) {
    if (this.mesh) this.mesh.material.opacity = 0.44 * o;
    this.group.visible = Boolean(this.mesh) && o > 0.02;
  }
}


