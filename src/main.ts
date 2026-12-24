import './style.css'
import { greeting } from './config'
import { transitionFx } from './galaxy/ui/transitionFx.js'

const cover = document.querySelector<HTMLElement>('#cover')!
const coverArt = document.querySelector<HTMLImageElement>('#cover-art')!
const coverBg = document.querySelector<HTMLImageElement>('#cover-bg')!
const coverCta = document.querySelector<HTMLElement>('.cover-cta')!
const snowCanvas = document.querySelector<HTMLCanvasElement>('#cover-snow')!
const galaxyRoot = document.querySelector<HTMLElement>('#galaxy-root')!

let started = false
let coverRaf = 0
let lastSnow = 0

type Flake = { x: number; y: number; r: number; s: number; a: number }
const flakes: Flake[] = []

function pickCoverSrc() {
  const w = window.innerWidth
  const h = window.innerHeight
  if (h >= w) return './cover.webp'
  const ratio = w / h
  const d10 = Math.abs(ratio - 16 / 10)
  const d9 = Math.abs(ratio - 16 / 9)
  return d10 <= d9 ? './cover-wide-16x10.webp' : './cover-wide-16x9.webp'
}

function applyCoverArt() {
  const src = pickCoverSrc()
  if (coverArt.getAttribute('src') !== src) coverArt.src = src
  if (coverBg.getAttribute('src') !== src) coverBg.src = src
  cover.classList.toggle('is-wide', !src.endsWith('cover.webp'))
}

function ensureFlakes(w: number, h: number) {
  const need = Math.round((w * h) / 18000)
  while (flakes.length < need) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      s: 28 + Math.random() * 70,
      a: 0.35 + Math.random() * 0.5,
    })
  }
  while (flakes.length > need) flakes.pop()
}

function paintSnow(now: number) {
  const ctx = snowCanvas.getContext('2d')
  if (!ctx || started) return
  const dt = lastSnow ? Math.min(0.05, (now - lastSnow) / 1000) : 0.016
  lastSnow = now
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = cover.clientWidth
  const h = cover.clientHeight
  if (snowCanvas.width !== Math.floor(w * dpr) || snowCanvas.height !== Math.floor(h * dpr)) {
    snowCanvas.width = Math.floor(w * dpr)
    snowCanvas.height = Math.floor(h * dpr)
    snowCanvas.style.width = `${w}px`
    snowCanvas.style.height = `${h}px`
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ensureFlakes(w, h)

  for (const f of flakes) {
    f.y += f.s * dt
    f.x += Math.sin(now * 0.001 + f.y * 0.01) * 18 * dt
    if (f.y > h + 4) {
      f.y = -4
      f.x = Math.random() * w
    }
    ctx.beginPath()
    ctx.fillStyle = `rgba(255,255,255,${f.a})`
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
  }

  coverRaf = requestAnimationFrame(paintSnow)
}

applyCoverArt()
paintSnow(performance.now())
window.addEventListener('resize', () => {
  if (started) return
  applyCoverArt()
  paintSnow(performance.now())
})

// —— 星河预热：点开之前就把模块和 WebGL 备好，避免淡出后看到空画面 ——
let galaxyBoot: Promise<typeof import('./galaxy/main.js')> | null = null

function prewarmGalaxy() {
  if (!galaxyBoot) galaxyBoot = import('./galaxy/main.js')
  return galaxyBoot
}

function prewarmSoon() {
  const idle = (window as any).requestIdleCallback as
    | ((cb: () => void, opts?: { timeout: number }) => number)
    | undefined
  if (typeof idle === 'function') idle(() => void prewarmGalaxy(), { timeout: 2200 })
  else window.setTimeout(() => void prewarmGalaxy(), 600)
}

/** 等首帧真正画出来，最多等 timeout 毫秒；期间把开场生长按在起点 */
function waitForFirstFrame(api: any, timeout = 2600) {
  const exp = api?.experience
  if (!exp) return Promise.resolve(null)
  exp.holdIntro?.()
  if (exp._firstFrameRendered) return Promise.resolve(exp)
  const t0 = performance.now()
  return new Promise((resolve) => {
    const check = () => {
      if (exp._firstFrameRendered || performance.now() - t0 > timeout) {
        resolve(exp)
        return
      }
      requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  })
}

function revealScene(api: any) {
  // 封面开始淡出的同一拍，树开始从底部生长 —— 两者叠在一起，就没有断层
  api?.experience?.releaseIntro?.()
  transitionFx().flash(0.45, 1100)
  transitionFx().burst(1500)
  cover.classList.add('is-leaving')
  window.setTimeout(() => {
    cover.hidden = true
    cover.classList.remove('is-entering')
    document.body.classList.remove('cover-active')
  }, 940)
}

function failScene(err: unknown) {
  console.error(err)
  const overlay = document.getElementById('webgl-error')
  const text = document.getElementById('webgl-error-text')
  if (text) text.textContent = err instanceof Error ? err.message : '星河场景启动失败'
  cover.classList.add('is-leaving')
  window.setTimeout(() => {
    cover.hidden = true
    document.body.classList.remove('cover-active')
  }, 320)
  overlay?.classList.remove('hidden')
}

async function enterScene() {
  if (started) return
  started = true
  cancelAnimationFrame(coverRaf)
  cover.classList.add('is-entering')
  document.body.classList.add('intro-pending')

  // 星河先藏在封面下面点亮（封面 z 更高，用户此刻还看不到）
  galaxyRoot.hidden = false

  // 启动稍慢时给个反馈，别让人以为没点上
  const slowTimer = window.setTimeout(() => {
    if (coverCta) coverCta.textContent = '正在点亮星河…'
  }, 380)

  let api: any = null
  try {
    const mod = await prewarmGalaxy()
    api = await mod.bootGalaxy()
  } catch (err) {
    window.clearTimeout(slowTimer)
    failScene(err)
    return
  }
  await waitForFirstFrame(api)
  window.clearTimeout(slowTimer)
  if (coverCta) coverCta.textContent = '轻点进入星河'
  revealScene(api)
}

cover.addEventListener('pointerdown', enterScene)
cover.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    void enterScene()
  }
})

// 带 ?auto=1 时跳过封面直接进星河（方便调试与固定屏保式入口）
if (new URLSearchParams(location.search).has('auto')) {
  window.setTimeout(() => void enterScene(), 300)
} else {
  prewarmSoon()
}

coverArt.alt = `${greeting.title} — to ${greeting.to}`
