import './style.css'
import { greeting } from './config'
import { ChristmasScene } from './scene'

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <section class="cover" id="cover" role="button" tabindex="0" aria-label="进入圣诞雪地">
    <img class="cover-art-bg" src="./cover.png" alt="" draggable="false" aria-hidden="true" />
    <img
      class="cover-art"
      src="./cover.png"
      alt="${greeting.title} — to ${greeting.to}"
      draggable="false"
    />
    <canvas class="cover-snow-layer" id="cover-snow" aria-hidden="true"></canvas>
    <div class="cover-footer">
      <p class="cover-cta">轻点进入雪地</p>
    </div>
  </section>

  <div class="scene-root" id="scene-root" hidden>
    <div class="stage" aria-hidden="true">
      <canvas id="scene"></canvas>
    </div>
    <div class="overlay">
      <div class="text-box">
        <div class="title">${greeting.title}</div>
        <div class="sub">--to ${greeting.to}</div>
      </div>
      <div></div>
      <p class="hint">${greeting.hint}</p>
    </div>
  </div>
`

const cover = document.querySelector<HTMLElement>('#cover')!
const sceneRoot = document.querySelector<HTMLElement>('#scene-root')!
const snowCanvas = document.querySelector<HTMLCanvasElement>('#cover-snow')!
let started = false
let coverRaf = 0

type Flake = { x: number; y: number; r: number; s: number; a: number }
const flakes: Flake[] = []

function ensureFlakes(w: number, h: number) {
  const need = Math.round((w * h) / 18000)
  while (flakes.length < need) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      s: 0.35 + Math.random() * 1.1,
      a: 0.35 + Math.random() * 0.5,
    })
  }
  while (flakes.length > need) flakes.pop()
}

function paintSnow(now: number) {
  const ctx = snowCanvas.getContext('2d')
  if (!ctx || started) return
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
    f.y += f.s
    f.x += Math.sin(now * 0.001 + f.y * 0.01) * 0.35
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

paintSnow(performance.now())
window.addEventListener('resize', () => {
  if (!started) paintSnow(performance.now())
})

function enterScene() {
  if (started) return
  started = true
  cancelAnimationFrame(coverRaf)
  cover.classList.add('is-leaving')
  window.setTimeout(() => {
    cover.hidden = true
    sceneRoot.hidden = false
    sceneRoot.classList.add('is-in')
    const canvas = document.querySelector<HTMLCanvasElement>('#scene')!
    const scene = new ChristmasScene(canvas)
    scene.start().catch((err) => {
      console.error(err)
    })
  }, 560)
}

cover.addEventListener('pointerdown', enterScene)
cover.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    enterScene()
  }
})
