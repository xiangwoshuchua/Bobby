import * as THREE from 'three';

const COLORS = {
  skin: 0xf3d2c4,
  hair: 0x6a422c,
  bow: 0xd32f3a,
  helmet: 0xf2f5f8,
  helmetInner: 0xf3b4c2,
  goggle: 0x2d6aa8,
  lens: 0x6ad4ff,
  sweater: 0x1b1d24,
  overall: 0xd2b48a,
  overallDark: 0xc4a574,
  bear: 0x8a5a32,
  warmer: 0xf3a3b6,
  glove: 0xf7f7f7,
  boot: 0x2b2420,
  snow: 0xf7fbff,
  snowShade: 0xd7e6f4,
  cream: 0xf6f0e6,
  white: 0xfbf8f3,
  seal: 0x6a5142,
  sealDark: 0x4e3b31,
  eye: 0x3b8fd4,
  nose: 0xe39aaa,
  coat: 0xc62828,
  coatTrim: 0xf4efe6,
  holly: 0x2f8a4e,
  gold: 0xe2b65a,
  shadow: 0x1a1020,
};

function segs(mobile, high = 16, low = 10) {
  return mobile ? low : high;
}

function lambert(color, extras = {}) {
  return new THREE.MeshLambertMaterial({ color, ...extras });
}

function mesh(geo, color, extras) {
  const m = new THREE.Mesh(geo, lambert(color, extras));
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}

function charmMesh(geo, color) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
}

function sphere(r, color, mobile, extras) {
  const s = segs(mobile);
  return mesh(new THREE.SphereGeometry(r, s, s), color, extras);
}

function capsule(r, len, color, mobile) {
  const s = segs(mobile, 8, 6);
  return mesh(new THREE.CapsuleGeometry(r, len, 4, s), color);
}

function add(parent, child, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

function makeShadow(mobile) {
  const shadow = mesh(
    new THREE.CircleGeometry(mobile ? 0.42 : 0.5, segs(mobile, 18, 12)),
    COLORS.shadow,
    { transparent: true, opacity: 0.28, depthWrite: false }
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  return shadow;
}

function makeSnowball(r, mobile) {
  const ball = sphere(r, COLORS.snow, mobile);
  const shade = sphere(r * 0.42, COLORS.snowShade, mobile);
  shade.position.set(r * 0.18, r * 0.12, r * 0.16);
  ball.add(shade);
  return ball;
}

function makeGirl(mobile) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.add(makeShadow(mobile));

  const leftBoot = add(body, capsule(0.11, 0.16, COLORS.boot, mobile), -0.16, 0.18, 0.02);
  const rightBoot = add(body, capsule(0.11, 0.16, COLORS.boot, mobile), 0.16, 0.18, 0.02);
  const leftLeg = add(body, capsule(0.09, 0.28, COLORS.overall, mobile), -0.15, 0.46, 0);
  const rightLeg = add(body, capsule(0.09, 0.28, COLORS.overall, mobile), 0.15, 0.46, 0);
  add(body, capsule(0.12, 0.12, COLORS.warmer, mobile), -0.15, 0.4, 0.01);
  add(body, capsule(0.12, 0.12, COLORS.warmer, mobile), 0.15, 0.4, 0.01);

  add(body, capsule(0.28, 0.34, COLORS.overall, mobile), 0, 0.86, 0);
  add(body, mesh(new THREE.BoxGeometry(0.42, 0.16, 0.28), COLORS.overallDark), 0, 0.78, 0.02);
  add(body, sphere(0.07, COLORS.bear, mobile), 0, 0.9, 0.2);
  add(body, capsule(0.26, 0.22, COLORS.sweater, mobile), 0, 1.18, 0);
  add(body, mesh(new THREE.BoxGeometry(0.08, 0.34, 0.06), COLORS.overall), -0.14, 1.16, 0.16);
  add(body, mesh(new THREE.BoxGeometry(0.08, 0.34, 0.06), COLORS.overall), 0.14, 1.16, 0.16);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.22, 0.04);
  body.add(leftArm);
  add(leftArm, capsule(0.075, 0.26, COLORS.sweater, mobile), 0, -0.16, 0);
  add(leftArm, sphere(0.1, COLORS.glove, mobile), 0.02, -0.34, 0.08);
  leftArm.rotation.z = 0.55;
  leftArm.rotation.x = -0.85;

  const pile = new THREE.Group();
  pile.position.set(0.16, -0.3, 0.28);
  leftArm.add(pile);
  const pileOffsets = [
    [0, 0, 0],
    [0.11, 0.02, 0.02],
    [-0.1, 0.03, 0.03],
    [0.02, 0.12, 0.01],
    [0.08, 0.1, -0.05],
  ];
  for (const [x, y, z] of pileOffsets) {
    add(pile, makeSnowball(0.12, mobile), x, y, z);
  }

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 1.22, 0.04);
  body.add(rightArm);
  add(rightArm, capsule(0.075, 0.26, COLORS.sweater, mobile), 0, -0.16, 0);
  const rightHand = add(rightArm, sphere(0.1, COLORS.glove, mobile), 0, -0.34, 0.04);
  const heldBall = makeSnowball(0.11, mobile);
  heldBall.visible = false;
  add(rightHand, heldBall, 0, -0.02, 0.08);

  const head = new THREE.Group();
  head.position.set(0, 1.52, 0.02);
  body.add(head);
  add(head, sphere(0.28, COLORS.skin, mobile), 0, 0.08, 0.02);
  add(head, sphere(0.045, 0x3a2418, mobile), -0.09, 0.08, 0.24);
  add(head, sphere(0.045, 0x3a2418, mobile), 0.09, 0.08, 0.24);
  add(head, mesh(new THREE.BoxGeometry(0.08, 0.018, 0.02), 0xc45b68), 0, -0.02, 0.25);

  add(head, sphere(0.3, COLORS.hair, mobile), 0, 0.1, -0.06);
  const leftBraid = add(head, capsule(0.055, 0.34, COLORS.hair, mobile), -0.26, -0.12, -0.02);
  const rightBraid = add(head, capsule(0.055, 0.34, COLORS.hair, mobile), 0.26, -0.12, -0.02);
  leftBraid.rotation.z = 0.18;
  rightBraid.rotation.z = -0.18;
  add(head, sphere(0.05, COLORS.bow, mobile), -0.26, -0.32, 0);
  add(head, sphere(0.05, COLORS.bow, mobile), 0.26, -0.32, 0);

  add(head, sphere(0.32, COLORS.helmet, mobile), 0, 0.18, -0.02);
  add(head, mesh(new THREE.ConeGeometry(0.09, 0.18, segs(mobile, 8, 6)), COLORS.helmet), -0.16, 0.46, 0);
  add(head, mesh(new THREE.ConeGeometry(0.09, 0.18, segs(mobile, 8, 6)), COLORS.helmet), 0.16, 0.46, 0);
  add(head, mesh(new THREE.ConeGeometry(0.05, 0.1, segs(mobile, 8, 6)), COLORS.helmetInner), -0.16, 0.46, 0.02);
  add(head, mesh(new THREE.ConeGeometry(0.05, 0.1, segs(mobile, 8, 6)), COLORS.helmetInner), 0.16, 0.46, 0.02);
  add(head, sphere(0.045, COLORS.gold, mobile), -0.28, 0.22, 0.08);

  const goggles = add(head, mesh(new THREE.TorusGeometry(0.2, 0.035, 8, segs(mobile, 16, 10)), COLORS.goggle), 0, 0.3, 0.08);
  goggles.rotation.x = 0.35;
  const lens = add(head, sphere(0.2, COLORS.lens, mobile, { transparent: true, opacity: 0.72 }), 0, 0.3, 0.12);
  lens.scale.set(1.05, 0.42, 0.45);

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftBoot,
    rightBoot,
    leftArm,
    rightArm,
    rightHand,
    heldBall,
    pile,
    head,
  };
}

function makeCat(mobile) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.add(makeShadow(mobile));

  add(body, sphere(0.4, COLORS.cream, mobile), 0, 0.5, 0).scale.set(1.2, 0.95, 1.35);
  add(body, sphere(0.28, COLORS.white, mobile), 0, 0.4, 0.2).scale.set(1.0, 0.85, 0.75);
  add(body, sphere(0.26, COLORS.seal, mobile), 0, 0.62, -0.14).scale.set(1.15, 0.62, 0.95);

  const coat = add(body, sphere(0.42, COLORS.coat, mobile), 0, 0.52, 0.06);
  coat.scale.set(1.34, 0.82, 1.18);
  add(body, mesh(new THREE.TorusGeometry(0.34, 0.045, 8, segs(mobile, 14, 10)), COLORS.coatTrim), 0, 0.34, 0.05).rotation.x = Math.PI / 2;
  add(body, sphere(0.055, COLORS.holly, mobile), 0.12, 0.58, 0.32);
  add(body, sphere(0.042, COLORS.gold, mobile), 0.12, 0.48, 0.34);

  const fl = add(body, capsule(0.085, 0.2, COLORS.white, mobile), -0.16, 0.18, 0.18);
  const fr = add(body, capsule(0.085, 0.2, COLORS.white, mobile), 0.16, 0.18, 0.18);
  const bl = add(body, capsule(0.085, 0.2, COLORS.white, mobile), -0.16, 0.18, -0.18);
  const br = add(body, capsule(0.085, 0.2, COLORS.white, mobile), 0.16, 0.18, -0.18);

  const head = new THREE.Group();
  head.position.set(0, 0.86, 0.34);
  body.add(head);
  add(head, sphere(0.32, COLORS.white, mobile), 0, 0.05, 0.02);
  add(head, sphere(0.2, COLORS.seal, mobile), -0.18, 0.1, 0.0).scale.set(0.78, 0.95, 0.62);
  add(head, sphere(0.2, COLORS.seal, mobile), 0.18, 0.1, 0.0).scale.set(0.78, 0.95, 0.62);
  add(head, mesh(new THREE.ConeGeometry(0.12, 0.22, segs(mobile, 8, 6)), COLORS.seal), -0.16, 0.34, -0.02);
  add(head, mesh(new THREE.ConeGeometry(0.12, 0.22, segs(mobile, 8, 6)), COLORS.seal), 0.16, 0.34, -0.02);
  add(head, sphere(0.065, COLORS.eye, mobile), -0.1, 0.07, 0.26);
  add(head, sphere(0.065, COLORS.eye, mobile), 0.1, 0.07, 0.26);
  add(head, sphere(0.028, 0x13202c, mobile), -0.1, 0.07, 0.31);
  add(head, sphere(0.028, 0x13202c, mobile), 0.1, 0.07, 0.31);
  add(head, sphere(0.042, COLORS.nose, mobile), 0, -0.02, 0.3);

  const tail = new THREE.Group();
  tail.position.set(0, 0.5, -0.42);
  body.add(tail);
  add(tail, capsule(0.11, 0.42, COLORS.seal, mobile), 0, 0.1, -0.2).rotation.x = 0.9;
  add(tail, sphere(0.13, COLORS.sealDark, mobile), 0, 0.22, -0.44);

  return { root, body, head, tail, fl, fr, bl, br };
}

function makeCharm(kind, mobile) {
  const g = new THREE.Group();
  const hook = charmMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), COLORS.gold);
  hook.position.y = 0.16;
  g.add(hook);
  const s = segs(mobile, 12, 8);
  if (kind === 'bell') {
    add(g, charmMesh(new THREE.SphereGeometry(0.13, s, s), COLORS.gold), 0, 0, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.035, s, s), 0x8a6230), 0, -0.09, 0);
  } else if (kind === 'bow') {
    const left = add(g, charmMesh(new THREE.SphereGeometry(0.11, s, s), COLORS.bow), -0.09, 0, 0);
    const right = add(g, charmMesh(new THREE.SphereGeometry(0.11, s, s), COLORS.bow), 0.09, 0, 0);
    left.scale.set(1.1, 0.7, 0.45);
    right.scale.set(1.1, 0.7, 0.45);
    add(g, charmMesh(new THREE.SphereGeometry(0.05, s, s), 0xa61f2b), 0, 0, 0.02);
  } else if (kind === 'paw') {
    add(g, charmMesh(new THREE.SphereGeometry(0.11, s, s), 0xffe7c2), 0, -0.02, 0).scale.set(1.1, 0.85, 0.55);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), 0xffe7c2), -0.09, 0.09, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), 0xffe7c2), 0, 0.12, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), 0xffe7c2), 0.09, 0.09, 0);
  } else {
    add(g, charmMesh(new THREE.SphereGeometry(0.14, s, s), COLORS.white), 0, 0, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.08, s, s), COLORS.seal), -0.08, 0.02, 0.04).scale.set(0.7, 0.8, 0.45);
    add(g, charmMesh(new THREE.SphereGeometry(0.08, s, s), COLORS.seal), 0.08, 0.02, 0.04).scale.set(0.7, 0.8, 0.45);
    add(g, charmMesh(new THREE.ConeGeometry(0.05, 0.09, 6), COLORS.seal), -0.08, 0.13, 0);
    add(g, charmMesh(new THREE.ConeGeometry(0.05, 0.09, 6), COLORS.seal), 0.08, 0.13, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.028, s, s), COLORS.eye), -0.04, 0.01, 0.12);
    add(g, charmMesh(new THREE.SphereGeometry(0.028, s, s), COLORS.eye), 0.04, 0.01, 0.12);
  }
  return g;
}

function setOpacity(root, opacity) {
  root.traverse((obj) => {
    if (!obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      mat.transparent = opacity < 0.98;
      mat.opacity = opacity;
      mat.depthWrite = opacity > 0.9;
    }
  });
}

export class BobCast {
  constructor(experience) {
    this.experience = experience;
    this.group = new THREE.Group();
    this.visible = false;
    this.mobile = Boolean(experience.mobile);

    this.hemi = new THREE.HemisphereLight(0xffe8f4, 0x2a1830, 1.15);
    this.key = new THREE.DirectionalLight(0xffe1b0, 1.45);
    this.key.position.set(2.4, 8.5, -3.2);
    this.fill = new THREE.DirectionalLight(0xb9d7ff, 0.42);
    this.fill.position.set(-4.2, 3.2, -2.4);
    experience.photoScene.add(this.hemi, this.key, this.fill);

    this.girl = makeGirl(this.mobile);
    this.cat = makeCat(this.mobile);
    this.girl.root.scale.setScalar(this.mobile ? 1.45 : 1.72);
    this.cat.root.scale.setScalar(this.mobile ? 1.35 : 1.62);
    this.thrown = makeSnowball(0.14, this.mobile);
    this.thrown.visible = false;

    this.charms = new THREE.Group();
    const charmKinds = ['bell', 'bow', 'paw', 'cat', 'bell', 'paw', 'bow'];
    charmKinds.forEach((kind, i) => {
      const charm = makeCharm(kind, this.mobile);
      charm.scale.setScalar(this.mobile ? 1.55 : 1.95);
      const a = (i / charmKinds.length) * Math.PI * 2 + 0.35;
      const y = 2.15 + (i % 3) * 1.2;
      const r = 2.55 + (i % 2) * 0.45;
      charm.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      charm.userData.baseY = y;
      charm.userData.phase = i * 0.7;
      this.charms.add(charm);
    });

    this.group.add(this.girl.root, this.cat.root, this.thrown, this.charms);
    experience.photoScene.add(this.group);

    this.t = 0.4;
    this.throwT = 0;
    this.throwCooldown = 1.8;
    this.flight = null;
    this.hopT = 0;
    this.opacity = 0;
  }

  _placeActors() {
    const dir = Math.cos(this.t) >= 0 ? 1 : -1;
    const catX = Math.sin(this.t) * 2.35;
    const catZ = -4.85;
    const girlX = catX - dir * 2.05;
    const girlZ = -4.35;

    this.cat.root.position.set(catX, this.hopT > 0 ? Math.sin(this.hopT * Math.PI) * 0.32 : 0, catZ);
    this.girl.root.position.set(girlX, 0, girlZ);
    this.cat.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    this.girl.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  }

  update(dt, elapsed, _camera, mode, introProgress, scatterFactor) {
    const wantShow = introProgress > 0.68 && mode !== 'FOCUS' && scatterFactor < 0.82;
    const targetOpacity = wantShow ? 1 : 0;
    this.opacity += (targetOpacity - this.opacity) * (1 - Math.exp(-dt * 4.2));
    const show = this.opacity > 0.03;
    this.group.visible = show;
    this.charms.visible = introProgress > 0.78 && mode === 'TREE' && scatterFactor < 0.35;
    this.visible = show || this.charms.visible;
    if (!show && !this.charms.visible) return;

    if (show) {
      setOpacity(this.girl.root, this.opacity);
      setOpacity(this.cat.root, this.opacity);
      setOpacity(this.thrown, this.opacity);

      this.t += dt * 0.38;
      const walk = elapsed * 7.2;
      this.girl.leftLeg.rotation.x = Math.sin(walk) * 0.38;
      this.girl.rightLeg.rotation.x = Math.sin(walk + Math.PI) * 0.38;
      this.girl.leftBoot.rotation.x = this.girl.leftLeg.rotation.x * 0.4;
      this.girl.rightBoot.rotation.x = this.girl.rightLeg.rotation.x * 0.4;
      this.girl.body.position.y = Math.abs(Math.sin(walk)) * 0.035;
      this.cat.body.position.y = Math.abs(Math.sin(walk * 1.15)) * 0.03;
      this.cat.fl.rotation.x = Math.sin(walk) * 0.45;
      this.cat.fr.rotation.x = Math.sin(walk + Math.PI) * 0.45;
      this.cat.bl.rotation.x = Math.sin(walk + Math.PI) * 0.4;
      this.cat.br.rotation.x = Math.sin(walk) * 0.4;
      this.cat.tail.rotation.y = Math.sin(elapsed * 3.2) * 0.35;
      this.cat.head.rotation.y = Math.sin(elapsed * 1.4) * 0.08;

      this.throwCooldown -= dt;
      if (this.throwCooldown <= 0 && this.throwT <= 0 && !this.flight) {
        this.throwT = 0.001;
        this.throwCooldown = 2.7;
      }

      this.girl.heldBall.visible = false;
      this.girl.rightArm.rotation.x = 0.15;
      this.girl.rightArm.rotation.z = -0.12;
      if (this.throwT > 0) {
        this.throwT += dt;
        const p = this.throwT;
        if (p < 0.28) {
          const k = p / 0.28;
          this.girl.rightArm.rotation.x = -0.2 - k * 0.9;
          this.girl.rightArm.rotation.z = -0.12 - k * 0.55;
        } else if (p < 0.5) {
          this.girl.heldBall.visible = true;
          this.girl.rightArm.rotation.x = -1.1 + (p - 0.28) * 1.4;
          this.girl.rightArm.rotation.z = -0.67;
        } else if (p < 0.72) {
          this.girl.heldBall.visible = p < 0.58;
          this.girl.rightArm.rotation.x = -0.8 + (p - 0.5) * 3.4;
          this.girl.rightArm.rotation.z = -0.2;
          if (!this.flight && p >= 0.58) {
            const origin = new THREE.Vector3();
            this.girl.rightHand.getWorldPosition(origin);
            this.group.worldToLocal(origin);
            const target = this.cat.root.position.clone();
            target.y += 0.55;
            this.flight = {
              t: 0,
              from: origin,
              to: target,
            };
            this.thrown.visible = true;
          }
        } else if (p < 1) {
          this.girl.rightArm.rotation.x = 0.15;
        } else {
          this.throwT = 0;
        }
      }

      if (this.flight) {
        this.flight.t += dt * 1.7;
        const k = Math.min(1, this.flight.t);
        this.thrown.position.lerpVectors(this.flight.from, this.flight.to, k);
        this.thrown.position.y += Math.sin(k * Math.PI) * 0.55;
        if (k >= 1) {
          this.flight = null;
          this.thrown.visible = false;
          this.hopT = 0.001;
        }
      } else {
        this.thrown.visible = false;
      }

      if (this.hopT > 0) {
        this.hopT += dt * 2.4;
        if (this.hopT >= 1) this.hopT = 0;
      }

      this._placeActors();
    }

    if (this.charms.visible) {
      for (const charm of this.charms.children) {
        charm.position.y = charm.userData.baseY + Math.sin(elapsed * 1.3 + charm.userData.phase) * 0.06;
        charm.rotation.y = elapsed * 0.35 + charm.userData.phase;
      }
    }
  }
}
