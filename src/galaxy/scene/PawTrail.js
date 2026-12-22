import * as THREE from 'three';

const LIFE = 3.0;
const POOL = 28;

// 猫爪印贴图：一个肉垫 + 四个趾头，带一圈柔光
function pawTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const glow = ctx.createRadialGradient(size / 2, size * 0.56, 2, size / 2, size * 0.56, size * 0.48);
  glow.addColorStop(0, 'rgba(255,246,220,0.55)');
  glow.addColorStop(0.55, 'rgba(255,236,196,0.22)');
  glow.addColorStop(1, 'rgba(255,236,196,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(255,250,236,0.96)';
  ctx.beginPath();
  ctx.ellipse(64, 84, 26, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  const toes = [
    [30, 48, 12, 15, -0.4],
    [51, 33, 12, 16, -0.14],
    [77, 33, 12, 16, 0.14],
    [98, 48, 12, 15, 0.4],
  ];
  for (const [x, y, rx, ry, rot] of toes) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 猫爪脚印光轨：猫走过的地方留下一串发光爪印，3 秒淡出 */
export class PawTrail {
  constructor(parent) {
    this.group = new THREE.Group();
    const tex = pawTexture();
    const geo = new THREE.PlaneGeometry(1, 1);
    this.items = [];
    for (let i = 0; i < POOL; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      mesh.renderOrder = -6;
      this.group.add(mesh);
      this.items.push({ mesh, age: LIFE + 1, size: 0.3, baseOpacity: 0.85 });
    }
    this.cursor = 0;
    this.side = 1;
    if (parent) parent.add(this.group);
  }

  spawn(x, z, facing, scale = 1) {
    const item = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.items.length;
    this.side *= -1;

    // 左右后爪交错，稍微横向偏移
    const lateral = 0.11 * this.side * facing;
    item.mesh.position.set(x + lateral, 0.02 + Math.random() * 0.004, z + 0.05 * this.side);
    item.mesh.rotation.z = (this.side > 0 ? -0.22 : 0.22) + (Math.random() - 0.5) * 0.12;
    item.size = 0.26 * scale;
    item.baseOpacity = 0.7 + Math.random() * 0.2;
    item.age = 0;
    item.mesh.visible = true;
  }

  update(dt) {
    for (const item of this.items) {
      if (item.age > LIFE) continue;
      item.age += dt;
      const t = Math.min(1, item.age / LIFE);
      const fade = Math.pow(1 - t, 1.7);
      item.mesh.material.opacity = item.baseOpacity * fade;
      const s = item.size * (1 + t * 0.35);
      item.mesh.scale.set(s, s, 1);
      if (t >= 1) item.mesh.visible = false;
    }
  }

  setOpacity(o) {
    this.group.visible = o > 0.02;
  }
}
