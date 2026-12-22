import * as THREE from 'three';
import { PixelCloudActor } from './PixelCloudActor.js';
import { PawTrail } from './PawTrail.js';
import { SnowGround } from './SnowGround.js';
import { SnowProps } from './SnowProps.js';

const COLORS = {
  gold: 0xe2b65a,
  bow: 0xd32f3a,
  cream: 0xffe7c2,
  white: 0xfbf8f3,
  seal: 0x6a5142,
  eye: 0x3b8fd4,
  snow: 0xf7fbff,
};

// 与 TreeParticles 保持一致的树体参数，用来把挂饰贴到树上
const TREE = { height: 9.5, bottom: 0.88, baseR: 2.86 };

// 临时向量，判断猫在屏幕的哪一侧
const _rightVec = new THREE.Vector3();

// 序列帧索引
const GIRL_FRAMES = {
  front: 0,
  side: 1,
  walk: [2, 3, 4, 5],
  hold: 6,
  windup: 7,
  release: 8,
  follow: 9,
  back: 10,
  backWalk: 11,
};
const CAT_FRAMES = { stand: 0, walk: [1, 2, 3, 4], sit: 5, puff: 6, back: 7 };

function segs(mobile, high = 16, low = 10) {
  return mobile ? low : high;
}

// 雪球外层的光晕：没贴图的 Sprite 会渲染成一个白方块，这里给张径向渐变
const GLOW_TEX = (() => {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(214,240,255,0.45)');
  g.addColorStop(0.7, 'rgba(160,205,255,0.12)');
  g.addColorStop(1, 'rgba(120,170,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();

function charmMesh(geo, color) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
}

function add(parent, child, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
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
    add(g, charmMesh(new THREE.SphereGeometry(0.11, s, s), COLORS.cream), 0, -0.02, 0).scale.set(1.1, 0.85, 0.55);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), COLORS.cream), -0.09, 0.09, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), COLORS.cream), 0, 0.12, 0);
    add(g, charmMesh(new THREE.SphereGeometry(0.045, s, s), COLORS.cream), 0.09, 0.09, 0);
  } else {
    // 猫头：白脸 + 深色重点色耳朵，一眼是布偶猫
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

/**
 * 场景主角：厚涂 billboard 女生 + 布偶猫。
 * 负责走路、投雪球（命中树触发星火）、猫爪脚印、雪地软阴影，以及挂在树上的挂饰。
 */
export class BobCast {
  constructor(experience) {
    this.experience = experience;
    this.group = new THREE.Group();
    this.visible = false;
    this.mobile = Boolean(experience.mobile);

    // ---- 角色（星尘点云：每帧一组粒子，换帧交叉溶解） ----
    this.girl = new PixelCloudActor({
      count: 12,
      height: this.mobile ? 3.05 : 3.55,
      aspect: 530 / 622,
      basePath: './sprites/girl',
      targetPoints: this.mobile ? 16000 : 46000,
      depth: 0.42,
      seed: 1207,
    });
    this.cat = new PixelCloudActor({
      count: 8,
      height: this.mobile ? 1.2 : 1.42,
      aspect: 526 / 372,
      basePath: './sprites/cat',
      targetPoints: this.mobile ? 4500 : 11000,
      depth: 0.18,
      seed: 3311,
    });
    this.girlZ = this.mobile ? -3.1 : -2.9;
    this.catZ = this.girlZ - 0.45;
    this.girl.mesh.position.set(0, 0, this.girlZ);
    this.cat.mesh.position.set(0, 0, this.catZ);

    // 绕着圣诞树走：以树心为半径 5.9 的一整圈。
    // 走到树背面（相对镜头）时按遮挡关系淡出，看起来就像被树挡住了。
    this.orbitR = this.mobile ? 4.9 : 5.9;
    this.orbitSpeed = -0.058; // rad/s，逆着镜头自转方向绕树走：一圈约 108 秒，但相对镜头的转角 ~0.14 rad/s
    this.phi = -2.35; // 起始位置：树的左前方
    this.girlYaw = 0;
    this.catYaw = 0;

    // ---- 雪地与阴影 ----
    // 不再铺雪面（白盘和绿色树体不搭），只留脚下软阴影把角色/道具压在地上。
    this.snow = new SnowGround({
      width: this.mobile ? 15 : 18,
      depth: this.mobile ? 13 : 16,
      center: new THREE.Vector3(0, 0, 2.6),
      ground: false,
    });
    this.girlSpot = this.snow.createSpot(1.5, 0.52);
    this.catSpot = this.snow.createSpot(1.7, 0.58);
    this.girlSpot.position.set(0, 0.02, this.girlZ + 0.03);
    this.catSpot.position.set(0, 0.02, this.catZ + 0.03);

    // ---- 树下礼盒、驯鹿、提灯与雪人 ----
    this.props = new SnowProps({ mobile: this.mobile });

    // ---- 猫爪脚印 ----
    this.paws = new PawTrail();

    // ---- 雪球 ----
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 12),
      new THREE.MeshBasicMaterial({ color: COLORS.snow, toneMapped: false }),
    );
    // 光晕用朝向相机的平面，不用 Sprite（这条 photoScene 渲染路径上
    // 没贴图的 Sprite 会直接画成一个白方块）
    this.ballGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.62),
      new THREE.MeshBasicMaterial({
        map: GLOW_TEX,
        color: 0xbfe6ff,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
      }),
    );
    this.ball.add(this.ballGlow);
    this.ball.visible = false;

    // ---- 挂在树上的挂饰 ----
    this.charms = new THREE.Group();
    const kinds = ['bell', 'paw', 'bow', 'cat', 'bell', 'paw', 'bow'];
    kinds.forEach((kind, i) => {
      const charm = makeCharm(kind, this.mobile);
      charm.scale.setScalar(this.mobile ? 1.05 : 1.2);
      const y = 2.55 + i * 0.58;
      const r = TREE.baseR * (1 - (y - TREE.bottom) / (TREE.height - TREE.bottom)) + 0.09;
      const a = 0.9 + i * 1.08;
      charm.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      charm.userData.baseY = y;
      charm.userData.phase = i * 0.7;
      charm.userData.dir = new THREE.Vector2(Math.cos(a), Math.sin(a)).normalize();
      // 树体整棵树都是 depthTest:false 的加法混合，
      // 挂饰放进 photoScene 后没法靠深度遮挡，只能靠朝向手动淡出背面
      const mats = [];
      charm.traverse((child) => {
        if (!child.material) return;
        child.material.transparent = true;
        child.material.depthWrite = false;
        mats.push(child.material);
      });
      charm.userData.mats = mats;
      this.charms.add(charm);
    });

    this.group.add(
      this.girlSpot,
      this.catSpot,
      this.girl.mesh,
      this.cat.mesh,
      this.ball,
      this.paws.group,
      this.charms,
    );
    // 雪地、角色、挂饰全部走 photoScene：树体是 depthTest:false 的加法混合，
    // 放在主场景里雪地会被上万颗粒子洗掉，看不见地面
    experience.photoScene.add(this.snow.group);
    experience.photoScene.add(this.props.group);
    experience.photoScene.add(this.group);

    this._reset();

    this._target = new THREE.Vector3(0.85, 3.45, -2.1);
    this._impacted = false;
  }

  _reset() {
    this.t = 0.4;
    this.walkClock = 0;
    this.throwT = 0;
    this.throwCooldown = 2.6;
    this.flight = null;
    this.hopT = 0;
    this.puffT = 0;
    this.pawClock = 0;
    this.opacity = 0;
  }

  // 圆环上的一点：位置 + 沿圆周前进方向的朝向（yaw，0=朝 z 正方向）
  _ringPoint(phi) {
    const dir = this.orbitSpeed >= 0 ? 1 : -1;
    return {
      x: Math.sin(phi) * this.orbitR,
      z: Math.cos(phi) * this.orbitR,
      yaw: Math.atan2(dir * Math.cos(phi), -dir * Math.sin(phi)),
    };
  }

  _place() {
    // 女生在前、猫跟在后面一点，两个小家伙在圆环上错开
    const dir = this.orbitSpeed >= 0 ? 1 : -1;
    const g = this._ringPoint(this.phi - 0.20 * dir);
    const c = this._ringPoint(this.phi + 0.30 * dir);

    this.girlZ = g.z;
    this.catZ = c.z;
    this.girlYaw = g.yaw;
    this.catYaw = c.yaw;

    this.girl.mesh.position.set(g.x, 0, g.z);
    this.cat.mesh.position.set(
      c.x,
      this.hopT > 0 ? Math.sin(this.hopT * Math.PI) * 0.34 : 0,
      c.z,
    );

    this.girlSpot.position.set(g.x, 0.02, g.z + 0.03);
    this.catSpot.position.set(c.x, 0.02, c.z + 0.03);
    const spotScale = 1 - Math.min(0.45, this.cat.mesh.position.y * 0.6);
    this.catSpot.scale.setScalar(spotScale);
    return { girl: g, cat: c };
  }

  // 点云始终正向对着相机（不然会看到一张侧过去的「纸片」），
  // 但「用哪一套帧」由角色自己的朝向和相机方位决定：正对、侧面、背面。
  _faceCamera(actor, camera) {
    if (!camera) return;
    const { x, z } = actor.mesh.position;
    actor.mesh.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z);
  }

  _camYaw(actor, camera) {
    if (!camera) return this.girlYaw;
    const { x, z } = actor.mesh.position;
    return Math.atan2(camera.position.x - x, camera.position.z - z);
  }

  // 角色朝向与「镜头方向」的夹角：0 = 正对镜头，±π = 完全背对
  _relAngle(actor, yaw, camera) {
    if (!camera) return 0;
    const rel = this._camYaw(actor, camera) - yaw;
    return Math.atan2(Math.sin(rel), Math.cos(rel));
  }

  // 被圣诞树挡住的程度：0 = 完全露着，1 = 正好在树后面
  _occluded(actor, camera) {
    if (!camera) return 0;
    const cam = camera.position;
    const ax = actor.mesh.position.x;
    const az = actor.mesh.position.z;
    const dx = ax - cam.x;
    const dz = az - cam.z;
    const la = Math.hypot(dx, dz) || 1;
    const tx = -cam.x;
    const tz = -cam.z;
    const lt = Math.hypot(tx, tz) || 1;
    const ux = dx / la;
    const uz = dz / la;
    const projT = tx * ux + tz * uz; // 树在视线方向上的距离
    const perp = Math.abs(tx * uz - tz * ux); // 树离这条视线的横向距离
    if (la <= projT) return 0; // 角色比树更靠前，不可能被挡
    const k = Math.max(0, 1 - perp / 3.1);
    return Math.min(1, k * 1.25);
  }

  update(dt, elapsed, camera, mode, introProgress, scatterFactor, pixelScale) {
    const wantShow = introProgress > 0.68 && mode !== 'FOCUS' && scatterFactor < 0.82;
    const targetOpacity = wantShow ? 1 : 0;
    this.opacity += (targetOpacity - this.opacity) * (1 - Math.exp(-dt * 4.2));
    const show = this.opacity > 0.03;

    this.charms.visible = introProgress > 0.78 && mode === 'TREE' && scatterFactor < 0.35;
    this.group.visible = show || this.charms.visible;
    this.visible = this.group.visible || this.snow.visible;

    this.snow.setOpacity(this.opacity);
    this.props.setOpacity(this.opacity);
    this.props.update(dt, elapsed, camera);
    this.paws.setOpacity(this.opacity);
    const girlFade = 1 - this._occluded(this.girl, camera) * 0.94;
    const catFade = 1 - this._occluded(this.cat, camera) * 0.94;
    this.girlSpot.material.opacity = 0.36 * this.opacity * girlFade;
    this.catSpot.material.opacity = 0.36 * this.opacity * catFade;

    if (!this.group.visible) return;

    this.girl.setOpacity(this.opacity * girlFade);
    this.cat.setOpacity(this.opacity * catFade);
    this.ball.visible = this.opacity > 0.5 && (this.flight !== null);

    this.girl.setBob(this.throwT <= 0 && this.opacity > 0.5 ? 1 : 0);
    this.cat.setBob(0);
    this._faceCamera(this.girl, camera);
    this._faceCamera(this.cat, camera);
    if (this.ball.visible && camera) {
      const bp = this.ball.position;
      this.ballGlow.rotation.y = Math.atan2(camera.position.x - bp.x, camera.position.z - bp.z);
    }
    this.girl.update(dt, elapsed, pixelScale);
    this.cat.update(dt, elapsed, pixelScale);

    if (show) {
      // 角色自己的时间步用真实时间，不再吃 Experience 里那个 0.08s 的 dt 上限。
      // 否则一旦掉到 10fps 以下，她会按 40% 甚至 20% 的速度挪，看着就是「站着不走」。
      const nowMs = performance.now();
      let rawDt = this._lastMs > 0 ? (nowMs - this._lastMs) / 1000 : 0.016;
      this._lastMs = nowMs;
      rawDt = Math.max(rawDt, 0);
      // rdt 管动作节奏（太大会跳帧），pdt 管绕树位移（只关心走了多远，允许一次补更多）
      const rdt = Math.min(rawDt, 0.12);
      const pdt = Math.min(rawDt, 0.5);
      this.catClock = (this.catClock || 0) + rdt;

      // 投掷过程中原地不动
      const moving = this.throwT <= 0;
      if (moving) this.phi += pdt * this.orbitSpeed;
      const { girl: gp, cat: cp } = this._place();

      // ---- 女生：走路 / 投掷 状态机 ----
      if (this.throwCooldown > 0) this.throwCooldown -= rdt;
      const girlRel = this._relAngle(this.girl, this.girlYaw, camera);
      // 只在她大致朝着镜头的时候出手：投掷帧本身是「正面朝观众」的，
      // 如果背对/侧对镜头还硬放正面帧，球就会朝观众反方向飞，看着像倒着扔
      const canThrow = Math.abs(girlRel) < 1.15 && girlFade > 0.55;
      if (this.throwT <= 0 && this.throwCooldown <= 0 && !this.flight && canThrow) {
        this.throwT = 0.0001;
        this._impacted = false;
      }

      if (this.throwT > 0) {
        this.throwT += rdt;
        const p = this.throwT;
        // 投掷帧本身是「侧身往画面右边扔」，所以按猫在屏幕的哪一侧决定要不要镜像，
        // 不然她朝右扔、球往左飞，看着就是反着丢
        this.girl.setFacing(this._throwFacing(camera));
        // 投掷帧是静态的，给一点起伏，免得站在那儿像被按了暂停
        this.girl.setBob(0.7);
        // 只要过了引手就出手，不靠「某一帧的时间窗口」触发：掉帧/慢机器上窗口会被整段跳过，
        // 结果就是动作演了、雪球没出去，然后卡在冷却里再也不扔
        if (p >= 0.34 && !this.flight && !this._impacted) this._startFlight(gp);
        if (p < 0.13) this.girl.setFrame(GIRL_FRAMES.hold);
        else if (p < 0.3) this.girl.setFrame(GIRL_FRAMES.windup);
        else if (p < 0.42) this.girl.setFrame(GIRL_FRAMES.release);
        else if (p < 0.6) this.girl.setFrame(GIRL_FRAMES.follow);
        else if (p < 0.72) this.girl.setFrame(GIRL_FRAMES.hold);
        else {
          this.throwT = 0;
          this.throwCooldown = 5.2;
        }
        // 保险：万一某帧被吞（标签页切走、极低帧率），别让她永远停在投掷状态里不动
        if (this.throwT > 1.4) {
          this.throwT = 0;
          this.throwCooldown = 5.2;
          this.flight = null;
          this.ball.visible = false;
        }
      } else if (moving) {
        this.walkClock += Math.min(rawDt, 0.2);
        const step = Math.floor(this.walkClock * 4.6) % GIRL_FRAMES.walk.length;
        const abs = Math.abs(girlRel);
        // 素材是「一张平面图」，镜头转到哪个方位就得换哪一套画。
        // 正/背面的判定窗口给宽一点：绕树走的时候绝大部份时间都能看到她的正脸，
        // 只有镜头真的绕到她背后那一小段（约 8%）才换成背影
        if (abs > 2.62) {
          // 背对镜头：只有一张背面走姿，靠「站姿 / 迈步」两帧交替 + 身体起伏凑出走路的节奏
          this.girl.setFacing(1);
          this.girl.setFrame(
            step % 2 === 0 ? GIRL_FRAMES.backWalk : GIRL_FRAMES.back,
            GIRL_FRAMES.backWalk,
          );
        } else if (abs > 2.05) {
          // 侧身
          this.girl.setFacing(girlRel > 0 ? -1 : 1);
          this.girl.setFrame(GIRL_FRAMES.side);
        } else {
          this.girl.setFacing(girlRel > 0 ? -1 : 1);
          this.girl.setFrame(GIRL_FRAMES.walk[step]);
        }
      } else {
        this.girl.setFrame(GIRL_FRAMES.side);
      }

      // ---- 布偶猫：走路 / 炸毛 / 坐 ----
      const catStep = Math.floor(this.catClock * 4.6) % CAT_FRAMES.walk.length;
      const catRel = this._relAngle(this.cat, this.catYaw, camera);
      if (this.puffT > 0) {
        this.puffT -= rdt;
        this.cat.setFrame(CAT_FRAMES.puff);
      } else if (this.hopT > 0) {
        this.cat.setFrame(CAT_FRAMES.puff);
      } else if (moving) {
        this.cat.setFacing(catRel > 0 ? -1 : 1);
        this.cat.setFrame(CAT_FRAMES.walk[catStep]);
      } else if (Math.abs(catRel) > 2.5) {
        // 蹲着的时候镜头在它背后：给背影，正好呼应「猫背对着坐着」
        this.cat.setFacing(1);
        this.cat.setFrame(CAT_FRAMES.back, CAT_FRAMES.sit);
      } else {
        this.cat.setFrame(CAT_FRAMES.sit);
      }

      // ---- 猫爪脚印 ----
      this.pawClock += rdt;
      if (moving && this.pawClock > 0.19) {
        this.pawClock = 0;
        this.paws.spawn(cp.x, this.catZ + 0.16, catRel > 0 ? -1 : 1, 1);
      }
      this.paws.update(dt);

      // ---- 雪球飞行 ----
      if (this.flight) {
        this.flight.t += rdt * 1.55;
        const k = Math.min(1, this.flight.t);
        this.ball.position.lerpVectors(this.flight.from, this._target, k);
        this.ball.position.y += Math.sin(k * Math.PI) * 0.85;
        if (k >= 1 && !this._impacted) {
          this._impacted = true;
          this._onImpact();
        }
        // 命中后再飞一小段余势就收球（以前这里拿 clamp 后的 k 判 >=1.08 永远不成立，球卡在原地不消失）
        if (this.flight.t >= 1.09) {
          this.flight = null;
          this.ball.visible = false;
        }
      }

      // ---- 猫被吓到跳一下 ----
      if (this.hopT > 0) {
        this.hopT += rdt * 2.4;
        if (this.hopT >= 1) this.hopT = 0;
      }
    }

    if (this.charms.visible) {
      // 相机在水平面上的朝向：z 越小越靠前
      const camLen = Math.hypot(camera?.position?.x || 0, camera?.position?.z || 1) || 1;
      const camX = (camera?.position?.x || 0) / camLen;
      const camZ = (camera?.position?.z || 1) / camLen;

      for (const charm of this.charms.children) {
        charm.position.y = charm.userData.baseY + Math.sin(elapsed * 1.1 + charm.userData.phase) * 0.05;
        charm.rotation.y = elapsed * 0.25 + charm.userData.phase;
        // 轻微摆动，像挂在丝带上
        charm.rotation.z = Math.sin(elapsed * 0.9 + charm.userData.phase) * 0.16;

        // 朝向：与相机方向同侧才可见，绕到树背面的挂饰淡出
        const facing = charm.userData.dir.x * camX + charm.userData.dir.y * camZ;
        const fade = Math.min(1, Math.max(0, (facing + 0.12) / 0.55));
        for (const mat of charm.userData.mats) mat.opacity = fade;
      }
    }
  }

  // 投掷帧画的是「侧身往画面右方扔」。猫在屏幕右侧就原样用，在左侧就镜像，
  // 这样她扔出去的方向和球飞的方向永远一致
  _throwFacing(camera) {
    if (!camera) return 1;
    _rightVec.setFromMatrixColumn(camera.matrixWorld, 0);
    const dx = this.cat.mesh.position.x - this.girl.mesh.position.x;
    const dz = this.cat.mesh.position.z - this.girl.mesh.position.z;
    return dx * _rightVec.x + dz * _rightVec.z >= 0 ? 1 : -1;
  }

  _startFlight(girl) {
    // 砸猫，不是砸树：目标点取猫当下的身体位置，让她「冲猫扔过去」
    const cp = this.cat.mesh.position;
    this._target.set(cp.x, cp.y + 0.62, cp.z);
    // 出手点放在「她与猫之间的那一侧」，球看起来是从靠猫的那只手飞出去的
    const dx = cp.x - girl.x;
    const dz = cp.z - girl.z;
    const d = Math.hypot(dx, dz) || 1;
    this.flight = {
      t: 0,
      from: new THREE.Vector3(girl.x + (dx / d) * 0.26, 1.5, girl.z + (dz / d) * 0.26),
    };
    this.ball.position.copy(this.flight.from);
    this.ball.visible = true;
  }

  _onImpact() {
    const exp = this.experience;
    // 砸的是猫：只出雪雾 + 猫炸毛跳开，别再给整棵树发脉冲（以前会把整棵树炸成放射状）
    exp.sparkBurst?.trigger?.(this._target, exp.targetTheme?.sparkColors || [0xfff0c0]);
    this.puffT = 0.55;
    this.hopT = 0.001;
    exp.onBobImpact?.(this._target);
  }
}







