import * as THREE from 'three';

// 一张空白透明贴图，等真实贴图加载完成前占位
function blankTexture() {
  const data = new Uint8Array([0, 0, 0, 0]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 序列帧 billboard 演员：一个永远朝向相机的 plane，
 * 画布锚点固定在底边中点，所以只要 position.y 一致，脚底就对齐。
 */
export class SpriteActor {
  constructor({ count, height, aspect, basePath }) {
    this.height = height;
    this.aspect = aspect; // 画布宽/高
    this.frames = new Array(count).fill(null);
    this.placeholder = blankTexture();
    this.loaded = 0;

    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0); // 底边中点为原点

    this.material = new THREE.MeshBasicMaterial({
      map: this.placeholder,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide, // 翻转朝向时用负缩放，需要双面渲染
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;

    this.frame = -1;
    this.facing = 1;
    this.opacity = 1;
    this._applySize();

    const loader = new THREE.TextureLoader();
    for (let i = 0; i < count; i++) {
      loader.load(
        `${basePath}-${String(i).padStart(2, '0')}.webp`,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = 4;
          this.frames[i] = tex;
          this.loaded++;
          if (this.frame === i) this.material.map = tex;
        },
        undefined,
        () => {
          // 单帧失败不影响其余帧
          this.loaded++;
        },
      );
    }
  }

  _applySize() {
    const w = this.height * this.aspect;
    this.mesh.scale.set(w * this.facing, this.height, 1);
  }

  setHeight(h) {
    this.height = h;
    this._applySize();
  }

  setFacing(dir) {
    const next = dir >= 0 ? 1 : -1;
    if (next === this.facing) return;
    this.facing = next;
    this._applySize();
  }

  setFrame(index) {
    if (index === this.frame) return;
    this.frame = index;
    const tex = this.frames[index];
    if (tex) this.material.map = tex;
  }

  setOpacity(o) {
    this.opacity = o;
    this.material.opacity = o;
    this.mesh.visible = o > 0.01;
  }

  get position() {
    return this.mesh.position;
  }
}
