import * as THREE from 'three';

const GIRL_W = 48;
const GIRL_H = 64;
const CAT_W = 56;
const CAT_H = 40;

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function drawGirl(ctx, frame, action) {
  ctx.clearRect(0, 0, GIRL_W, GIRL_H);
  const walk = frame % 4;
  const leg = walk === 1 ? 1 : walk === 3 ? -1 : 0;
  const bob = walk === 1 || walk === 3 ? 1 : 0;
  const throwArm = action === 'throw' ? 1 : 0;

  // shadow
  px(ctx, 14, 60, 20, 2, 'rgba(20,40,70,0.35)');

  // boots
  px(ctx, 14 + leg, 54 - bob, 8, 6, '#3a2418');
  px(ctx, 26 - leg, 54 - bob, 8, 6, '#3a2418');
  px(ctx, 14 + leg, 54 - bob, 8, 2, '#5a3a28');
  px(ctx, 26 - leg, 54 - bob, 8, 2, '#5a3a28');

  // legs + pink warmers
  px(ctx, 16 + leg, 42 - bob, 6, 12, '#c9a878');
  px(ctx, 26 - leg, 42 - bob, 6, 12, '#c9a878');
  px(ctx, 15 + leg, 44 - bob, 8, 6, '#f2a9b6');
  px(ctx, 25 - leg, 44 - bob, 8, 6, '#f2a9b6');

  // overalls
  px(ctx, 14, 30 - bob, 20, 14, '#c9a878');
  px(ctx, 16, 28 - bob, 4, 8, '#c9a878');
  px(ctx, 28, 28 - bob, 4, 8, '#c9a878');
  px(ctx, 21, 34 - bob, 6, 5, '#d4b896');
  px(ctx, 22, 35 - bob, 1, 1, '#3a2a22');
  px(ctx, 25, 35 - bob, 1, 1, '#3a2a22');

  // torso
  px(ctx, 15, 24 - bob, 18, 8, '#1a1d22');

  // arms
  px(ctx, 10, 26 - bob, 5, 10, '#1a1d22');
  px(ctx, 9, 34 - bob, 6, 4, '#f4f4f4');
  if (throwArm) {
    px(ctx, 33, 18 - bob, 5, 10, '#1a1d22');
    px(ctx, 34, 14 - bob, 6, 4, '#f4f4f4');
    px(ctx, 36, 10 - bob, 6, 6, '#ffffff');
  } else {
    px(ctx, 33, 26 - bob, 5, 10, '#1a1d22');
    px(ctx, 33, 34 - bob, 6, 4, '#f4f4f4');
    px(ctx, 18, 32 - bob, 12, 6, '#ffffff');
  }

  // braids
  px(ctx, 12, 16 - bob, 3, 14, '#6b4a2f');
  px(ctx, 33, 16 - bob, 3, 14, '#6b4a2f');
  px(ctx, 12, 28 - bob, 3, 2, '#d6303a');
  px(ctx, 33, 28 - bob, 3, 2, '#d6303a');

  // face
  px(ctx, 17, 14 - bob, 14, 10, '#f6e2d5');
  px(ctx, 20, 18 - bob, 2, 2, '#3a2418');
  px(ctx, 26, 18 - bob, 2, 2, '#3a2418');
  px(ctx, 22, 21 - bob, 4, 1, '#c9505f');

  // goggles
  px(ctx, 16, 14 - bob, 16, 5, '#3f7fb8');
  px(ctx, 18, 15 - bob, 12, 3, '#7ad7ff');
  px(ctx, 19, 15 - bob, 3, 1, '#ffffff');

  // helmet + cat ears
  px(ctx, 15, 6 - bob, 18, 9, '#f4f6f8');
  px(ctx, 14, 10 - bob, 20, 5, '#f4f6f8');
  px(ctx, 16, 2 - bob, 5, 5, '#f4f6f8');
  px(ctx, 27, 2 - bob, 5, 5, '#f4f6f8');
  px(ctx, 17, 3 - bob, 3, 3, '#f2a9b6');
  px(ctx, 28, 3 - bob, 3, 3, '#f2a9b6');
  px(ctx, 13, 8 - bob, 2, 2, '#ffd369');
}

function drawCat(ctx, frame, action) {
  ctx.clearRect(0, 0, CAT_W, CAT_H);
  const walk = frame % 4;
  const step = walk === 1 ? 1 : walk === 3 ? -1 : 0;
  const hop = action === 'hop' || walk === 2 ? 1 : 0;
  const tail = walk === 1 ? -2 : walk === 3 ? 2 : 0;

  px(ctx, 12, 36, 28, 2, 'rgba(20,40,70,0.35)');

  // tail
  px(ctx, 42, 18 - hop + tail, 8, 4, '#5a4030');
  px(ctx, 48, 16 - hop + tail, 6, 4, '#5a4030');
  px(ctx, 50, 14 - hop + tail, 4, 3, '#efe9e2');

  // body
  px(ctx, 14, 18 - hop, 28, 14, '#efe9e2');
  px(ctx, 16, 16 - hop, 24, 12, '#d6303a');
  px(ctx, 16, 16 - hop, 24, 2, '#ffffff');
  px(ctx, 16, 26 - hop, 24, 2, '#ffffff');
  px(ctx, 26, 18 - hop, 4, 4, '#3f9d63');

  // legs
  px(ctx, 18 + step, 30 - hop, 4, 6, '#efe9e2');
  px(ctx, 26 - step, 30 - hop, 4, 6, '#efe9e2');
  px(ctx, 32 + step, 30 - hop, 4, 6, '#efe9e2');
  px(ctx, 18 + step, 35 - hop, 4, 2, '#4a352a');
  px(ctx, 26 - step, 35 - hop, 4, 2, '#4a352a');
  px(ctx, 32 + step, 35 - hop, 4, 2, '#4a352a');

  // head
  px(ctx, 8, 10 - hop, 16, 14, '#efe9e2');
  px(ctx, 10, 12 - hop, 12, 10, '#4a352a');
  px(ctx, 12, 18 - hop, 8, 5, '#efe9e2');
  px(ctx, 8, 6 - hop, 5, 6, '#4a352a');
  px(ctx, 18, 6 - hop, 5, 6, '#4a352a');
  px(ctx, 12, 14 - hop, 3, 3, '#7ec8ff');
  px(ctx, 13, 15 - hop, 1, 1, '#1a2733');
  px(ctx, 16, 18 - hop, 2, 2, '#ffb3c1');

  // santa hat
  px(ctx, 8, 6 - hop, 16, 5, '#d6303a');
  px(ctx, 10, 2 - hop, 12, 5, '#d6303a');
  px(ctx, 8, 10 - hop, 16, 2, '#ffffff');
  px(ctx, 20, 1 - hop, 4, 4, '#ffffff');
}

function makeSprite(draw, w, h, worldH) {
  const { canvas, ctx } = makeCanvas(w, h);
  draw(ctx, 0, 'idle');
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(material);
  const aspect = w / h;
  sprite.scale.set(worldH * aspect, worldH, 1);
  sprite.center.set(0.5, 0);
  return { canvas, ctx, texture, sprite, draw, w, h };
}

export class PixelCast {
  constructor(experience) {
    this.experience = experience;
    this.group = new THREE.Group();
    this.visible = true;
    this.girl = makeSprite(drawGirl, GIRL_W, GIRL_H, 2.15);
    this.cat = makeSprite(drawCat, CAT_W, CAT_H, 1.35);
    const ballTex = new THREE.CanvasTexture((() => {
      const c = document.createElement('canvas');
      c.width = 8;
      c.height = 8;
      const g = c.getContext('2d');
      g.fillStyle = '#ffffff';
      g.fillRect(1, 1, 6, 6);
      g.fillStyle = '#dceaf6';
      g.fillRect(2, 2, 2, 2);
      return c;
    })());
    ballTex.magFilter = THREE.NearestFilter;
    ballTex.minFilter = THREE.NearestFilter;
    this.ball = new THREE.Sprite(new THREE.SpriteMaterial({
      map: ballTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }));
    this.ball.scale.set(0.22, 0.22, 1);
    this.ball.visible = false;
    this.group.add(this.girl.sprite, this.cat.sprite, this.ball);
    experience.photoScene.add(this.group);

    this.girlX = -2.4;
    this.catX = -0.7;
    this.dir = 1;
    this.girlFrame = 0;
    this.catFrame = 0;
    this.girlTick = 0;
    this.catTick = 0;
    this.throwT = 0;
    this.throwCooldown = 1.6;
    this.snowball = null;
    this._place();
  }

  _place() {
    this.girl.sprite.position.set(this.girlX, 0.02, 4.4);
    this.cat.sprite.position.set(this.catX, 0.02, 4.7);
    this.girl.sprite.scale.x = Math.abs(this.girl.sprite.scale.x) * this.dir;
    this.cat.sprite.scale.x = Math.abs(this.cat.sprite.scale.x) * this.dir;
  }

  _paint(actor, frame, action) {
    actor.draw(actor.ctx, frame, action);
    actor.texture.needsUpdate = true;
  }

  update(dt, _elapsed, _camera, mode, introProgress, scatterFactor) {
    const show = introProgress > 0.55 && mode !== 'FOCUS' && scatterFactor < 0.85;
    this.group.visible = show;
    this.visible = show;
    if (!show) return;

    this.girlTick += dt;
    this.catTick += dt;
    if (this.girlTick > 0.12) {
      this.girlTick = 0;
      this.girlFrame = (this.girlFrame + 1) % 4;
    }
    if (this.catTick > 0.1) {
      this.catTick = 0;
      this.catFrame = (this.catFrame + 1) % 4;
    }

    const speed = 0.55;
    this.catX += this.dir * speed * dt;
    this.girlX += (this.catX - this.dir * 1.55 - this.girlX) * Math.min(1, dt * 3.2);

    if (this.catX > 2.6) this.dir = -1;
    if (this.catX < -2.8) this.dir = 1;

    this.throwCooldown -= dt;
    if (this.throwCooldown <= 0 && this.throwT <= 0) {
      this.throwT = 0.7;
      this.throwCooldown = 2.4;
    }
    let girlAction = 'idle';
    if (this.throwT > 0) {
      this.throwT -= dt;
      girlAction = 'throw';
      if (!this.snowball && this.throwT < 0.38) {
        this.snowball = { x: this.girlX + this.dir * 0.35, y: 1.15, z: 4.5, vx: this.dir * 2.4, vy: 1.1 };
      }
    }

    if (this.snowball) {
      this.snowball.x += this.snowball.vx * dt;
      this.snowball.y += this.snowball.vy * dt;
      this.snowball.vy -= 3.2 * dt;
      const hit = Math.hypot(this.snowball.x - this.catX, this.snowball.y - 0.7) < 0.45;
      if (hit || this.snowball.y < 0.05) this.snowball = null;
    }
    this.ball.visible = Boolean(this.snowball);
    if (this.snowball) this.ball.position.set(this.snowball.x, this.snowball.y, this.snowball.z);

    this._paint(this.girl, this.girlFrame, girlAction);
    this._paint(this.cat, this.catFrame, this.snowball ? 'hop' : 'idle');
    this._place();
  }
}
