import './style.css';
import { Experience } from './scene/Experience.js';
import { Controls } from './ui/Controls.js';
import { SnowScene } from './ui/SnowScene.js';
import { SnowHint } from './ui/SnowHint.js';
import { setupMobileLandscape } from './ui/MobileLandscape.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { PhotoStore } from './storage/PhotoStore.js';
import { BobCast } from './scene/BobCast.js';

const canvas = document.getElementById('scene');
const errorOverlay = document.getElementById('webgl-error');
const errorText = document.getElementById('webgl-error-text');

function showFatalError(msg) {
  errorText.textContent = msg;
  errorOverlay.classList.remove('hidden');
}

export async function startGalaxy() {
  const sound = new SoundEngine({ deferStart: true });
  const tryUnlockAudio = (e) => {
    if (e.target?.closest?.('#btn-sound, #btn-music-next')) return;
    sound.unlock({ fromGesture: true });
  };
  for (const evt of ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click', 'keydown']) {
    window.addEventListener(evt, tryUnlockAudio, { capture: true, passive: true });
  }
  const unlockInWeChat = () => sound.unlock({ fromGesture: true });
  if (typeof window.WeixinJSBridge?.invoke === 'function') {
    window.WeixinJSBridge.invoke('getNetworkType', {}, unlockInWeChat);
  } else {
    document.addEventListener('WeixinJSBridgeReady', unlockInWeChat, { once: true });
  }
  document.addEventListener('visibilitychange', () => sound.setPageHidden(document.hidden));

  let controls = null;
  let landscape;
  const syncPlayback = () => landscape?.setPlaying(
    !experience.introCompleted || Boolean(controls?.openingPlaying) || experience.photoFireworks.playing
  );

  const photoStore = new PhotoStore();

  const experience = new Experience(canvas, {
    onStatus: (info) => controls?.updateStatus(info),
    onError: (msg) => showFatalError(msg),
    onSpark: () => sound.playSpark((experience._ndc?.x || 0) * 0.65),
    onFireworkSound: (type, detail) => sound.playFireworkEvent(type, detail),
    onFirstFrame: () => {
      sound.markSceneReady();
      setTimeout(() => {
        if (sound.isPendingUnlock) controls?.showAutoplayHint();
      }, 180);
    },
    onIntroStart: () => {
      document.body.classList.add('intro-pending');
      controls?.cancelIntroPoetry();
      syncPlayback();
    },
    onIntroReveal: () => document.body.classList.remove('intro-pending'),
    onIntroComplete: () => {
      controls?.playIntroPoetry();
      syncPlayback();
    },
    onFocusChange: (photoId) => {
      controls?.syncModeUI();
      if (photoId) sound.playSfx('flip');
    },
    onCanvasTap: () => landscape?.toggleControls(),
    onPhotoFireworksChange: (playing, failed) => {
      controls?.syncPhotoFireworksUI(playing, failed);
      syncPlayback();
    },
    playFireworksWithoutPhotos: (complete) => controls.playFireworksWithoutPhotos(complete),
  });

  const bobCast = new BobCast(experience);
  experience.bobCast = bobCast;
  if (import.meta.env.VITE_DEBUG_CAST) {
    const dbg = document.createElement('pre');
    dbg.id = '__dbg';
    dbg.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99999;font:11px/1.4 monospace;color:#7fffbf;pointer-events:none;white-space:pre';
    document.body.appendChild(dbg);
    setInterval(() => {
      if (location.search.includes('skip')) {
        experience.introElapsed = Math.max(experience.introElapsed, experience.introDuration * 1.05);
      }
      const zm = /zoom=([\d.]+)/.exec(location.search);
      if (zm) {
        experience.distance = +zm[1];
        experience.targetDistance = +zm[1];
        experience.pitch = 0.16;
        experience.targetPitch = 0.16;
        experience.autoRotate = false;
      }
      if (location.search.includes('bare')) {
        experience.treeParticles.group.visible = false;
        experience.ribbonMesh.mesh.visible = false;
      }
      if (location.search.includes('up')) {
        bobCast.girl.mesh.position.y = 4.6;
        bobCast.cat.mesh.position.y = 3.9;
      }
      const cam = experience.camera;
      const g = bobCast.girl.mesh;
      const c = bobCast.cat.mesh;
      const V = g.position.constructor;
      const pg = new V(g.position.x, g.position.y + 1.1, g.position.z).project(cam);
      const pc = new V(c.position.x, c.position.y + 0.5, c.position.z).project(cam);
      dbg.textContent = JSON.stringify({
        intro: +experience.introProgress.toFixed(2),
        mode: experience.mode,
        scat: +experience.scatterFactor.toFixed(2),
        mobile: experience.mobile,
        aspect: +cam.aspect.toFixed(2),
        castV: bobCast.visible,
        grpV: bobCast.group.visible,
        op: +bobCast.opacity.toFixed(2),
        cam: [cam.position.x, cam.position.y, cam.position.z].map((v) => +v.toFixed(1)),
        girl: [g.position.x, g.position.y, g.position.z].map((v) => +v.toFixed(2)),
        gScale: [+g.scale.x.toFixed(2), +g.scale.y.toFixed(2)],
        gMap: g.material.map?.image ? `${g.material.map.image.width}x${g.material.map.image.height}` : 'none',
        gOp: +g.material.opacity.toFixed(2),
        gFrame: bobCast.girl.frame,
        gLoaded: bobCast.girl.loaded,
        gNdc: [+pg.x.toFixed(2), +pg.y.toFixed(2), +pg.z.toFixed(3)],
        cNdc: [+pc.x.toFixed(2), +pc.y.toFixed(2), +pc.z.toFixed(3)],
        snow: bobCast.snow.group.visible,
        charms: bobCast.charms.visible,
      });
    }, 400);
  }

  controls = new Controls({
    experience,
    photoStore,
    sharedTree: null,
    sound,
    onOpeningPlaybackChange: syncPlayback,
  });

  landscape = setupMobileLandscape(
    document.getElementById('btn-landscape'),
    document.getElementById('btn-toolbar-landscape'),
    experience.mobile,
    () => controls.setToolbarHidden(true)
  );
  syncPlayback();
  controls.updateStatus({
    count: experience.treeParticles.particleCount,
    mode: experience.mode,
    theme: experience.targetTheme.name,
  });

  // 第三个场景入口：像素雪地（?snow=1 可直接落地）
  const snowScene = new SnowScene({ experience });
  const snowHint = new SnowHint(experience);
  experience.snowHint = snowHint;
  snowHint.onActivate = () => snowScene.open();
  if (new URLSearchParams(location.search).has('snow')) {
    window.setTimeout(() => snowScene.open(), 600);
  }

  if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) {
    window.__porket = { experience, controls, snowScene, snowHint };
    // 帧率读数只在带 ?debug=1 时显示，正常浏览不出现
    if (new URLSearchParams(location.search).has('debug')) {
      const hud = document.createElement('div');
      hud.style.cssText =
        'position:fixed;left:8px;bottom:8px;z-index:99;font:12px/1.5 ui-monospace,monospace;' +
        'color:#ffe6b0;background:rgba(0,0,0,.45);padding:4px 8px;border-radius:8px;pointer-events:none';
      document.body.appendChild(hud);
      window.setInterval(() => {
        const b = experience.bobCast;
        hud.textContent =
          `fps ${experience.currentFps} | frame ${b?.girl?.cur} | throw ${(b?.throwT || 0).toFixed(2)} | phi ${(b?.phi || 0).toFixed(2)} | op ${(b?.opacity || 0).toFixed(2)}`;
      }, 400);
    }
  }

  return { experience, controls, bobCast, snowScene, snowHint };
}

export function bootGalaxy() {
  return startGalaxy().catch((err) => {
    console.error(err);
    showFatalError(err?.message || '初始化 WebGL 渲染环境失败，请检查浏览器硬件加速设置。');
  });
}
