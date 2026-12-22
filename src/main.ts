import './style.css'
import { greeting } from './config'

const cover = document.querySelector<HTMLElement>('#cover')!
const coverArt = document.querySelector<HTMLImageElement>('#cover-art')!
const coverBg = document.querySelector<HTMLImageElement>('#cover-bg')!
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

async function enterScene() {
  if (started) return
  started = true
  cancelAnimationFrame(coverRaf)
  cover.classList.add('is-leaving')
  window.setTimeout(async () => {
    cover.hidden = true
    document.body.classList.remove('cover-active')
    document.body.classList.add('intro-pending')
    galaxyRoot.hidden = false
    try {
      const { bootGalaxy } = await import('./galaxy/main.js')
      await bootGalaxy()
    } catch (err) {
      console.error(err)
      const overlay = document.getElementById('webgl-error')
      const text = document.getElementById('webgl-error-text')
      if (text) text.textContent = err instanceof Error ? err.message : '星河场景启动失败'
      overlay?.classList.remove('hidden')
    }
  }, 560)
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
}

coverArt.alt = `${greeting.title} — to ${greeting.to}`
