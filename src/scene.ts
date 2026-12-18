import {
  drawRagdollCat,
  drawSkierGirl,
  drawSnowman,
  type CatState,
  type SkierState,
} from './characters'
import {
  burstSnowflakes,
  burstSparks,
  createSnow,
  drawSnow,
  drawSparks,
  stepSnow,
  stepSparks,
  type Snowflake,
  type Spark,
} from './particles'
import { loadPhotos, type PhotoPack } from './photos'
import { ParticleTree } from './tree'

type Snowball = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
}

export class ChristmasScene {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private dpr = 1
  /** seconds, matching 豆包 time */
  private time = 0
  private last = 0
  private flakes: Snowflake[] = []
  private sparks: Spark[] = []
  private balls: Snowball[] = []
  private photos: PhotoPack = { person: null, cat: null }
  private cat: CatState = { x: 0, y: 0, facing: 1, walkPhase: 0, bob: 0 }
  private skier: SkierState = {
    x: 0,
    y: 0,
    facing: 1,
    walkPhase: 0,
    throwT: 0,
    holdingBall: false,
  }
  private tree = new ParticleTree()
  private throwCooldown = 1.8
  private ballReleased = false
  private groundY = 0
  private running = false
  private raf = 0
  private dragging = false

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')
    this.canvas = canvas
    this.ctx = ctx
  }

  async start() {
    this.photos = await loadPhotos()
    this.resize()
    window.addEventListener('resize', this.onResize)
    this.canvas.addEventListener('pointerdown', this.onPointerDown)
    this.canvas.addEventListener('pointermove', this.onPointerMove)
    this.canvas.addEventListener('pointerup', this.onPointerUp)
    this.canvas.addEventListener('pointercancel', this.onPointerUp)
    this.running = true
    this.last = performance.now()
    this.loop(this.last)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    this.canvas.removeEventListener('pointerdown', this.onPointerDown)
    this.canvas.removeEventListener('pointermove', this.onPointerMove)
    this.canvas.removeEventListener('pointerup', this.onPointerUp)
    this.canvas.removeEventListener('pointercancel', this.onPointerUp)
  }

  private onResize = () => this.resize()

  private pointerXY(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.w,
      y: ((e.clientY - rect.top) / rect.height) * this.h,
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    this.dragging = true
    const { x, y } = this.pointerXY(e)
    if (this.tree.hitTest(x, y)) {
      this.tree.onTreeClick()
      this.sparks.push(...burstSparks(x, y, 26))
    } else {
      this.sparks.push(...burstSparks(x, y, 16))
    }
    this.tree.setDragRot(x, this.w)
  }

  private onPointerMove = (e: PointerEvent) => {
    if (!this.dragging) return
    const { x } = this.pointerXY(e)
    this.tree.setDragRot(x, this.w)
  }

  private onPointerUp = () => {
    this.dragging = false
  }

  private snowY(x: number) {
    return this.groundY + Math.sin(x * 0.012) * 8 + Math.sin(x * 0.03 + 1.5) * 5
  }

  private resize() {
    const parent = this.canvas.parentElement ?? document.body
    const cssW = parent.clientWidth || window.innerWidth
    const cssH = parent.clientHeight || window.innerHeight
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = cssW
    this.h = cssH
    this.canvas.width = Math.floor(cssW * this.dpr)
    this.canvas.height = Math.floor(cssH * this.dpr)
    this.canvas.style.width = `${cssW}px`
    this.canvas.style.height = `${cssH}px`
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)

    this.groundY = this.h * 0.86
    const count = Math.round((cssW * cssH) / 11000)
    this.flakes = createSnow(Math.max(80, Math.min(200, count)), this.w, this.h)

    // tree base sits in the snow (no dark gap under the spiral)
    const baseY = this.snowY(this.w / 2) + 2
    // leave room under title + "--to …" so the star doesn't overlap text
    const topY = this.h * 0.28
    this.tree.rebuild(this.w / 2, baseY, baseY - topY, this.w, this.h)

    if (this.cat.x === 0) {
      this.cat.x = this.w * 0.2
      this.skier.x = this.w * 0.3
    }
    this.cat.y = this.snowY(this.cat.x)
    this.skier.y = this.snowY(this.skier.x)
  }

  private loop = (now: number) => {
    if (!this.running) return
    const dtSec = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.time += dtSec
    this.update(dtSec)
    this.draw()
    this.raf = requestAnimationFrame(this.loop)
  }

  private update(dt: number) {
    const frameDt = dt * 60
    stepSnow(this.flakes, this.w, this.h, this.time * 1000)
    stepSparks(this.sparks, frameDt)
    this.tree.update(dt)

    this.cat.walkPhase += 0.22
    this.cat.bob += 0.08
    const catSpeed = this.w * 0.04 * dt
    this.cat.x += catSpeed * this.cat.facing
    const left = this.w * 0.06
    const right = this.w * 0.36
    if (this.cat.x > right) {
      this.cat.x = right
      this.cat.facing = -1
    }
    if (this.cat.x < left) {
      this.cat.x = left
      this.cat.facing = 1
    }
    this.cat.y = this.snowY(this.cat.x)

    const offset = this.w * 0.12
    const targetX = Math.max(0, Math.min(this.w * 0.55, this.cat.x - this.cat.facing * offset))
    this.skier.x += (targetX - this.skier.x) * 0.12
    this.skier.facing = this.cat.facing
    this.skier.walkPhase = this.cat.walkPhase
    this.skier.y = this.snowY(this.skier.x)

    this.throwCooldown -= dt

    if (this.skier.throwT > 0) {
      const prev = this.skier.throwT
      this.skier.throwT = Math.max(0, this.skier.throwT - 0.028 * frameDt)
      this.skier.holdingBall = this.skier.throwT <= 0.72 && this.skier.throwT > 0.2

      if (!this.ballReleased && prev > 0.38 && this.skier.throwT <= 0.38) {
        this.ballReleased = true
        this.skier.holdingBall = false
        const dir = this.skier.facing
        const aimX = this.cat.x - this.skier.x
        const aimY = this.cat.y - 10 - (this.skier.y - 66)
        const dist = Math.max(36, Math.hypot(aimX, aimY))
        this.balls.push({
          x: this.skier.x + dir * 24,
          y: this.skier.y - 66,
          vx: (aimX / dist) * (4.6 + Math.random()),
          vy: (aimY / dist) * 3.1 - 2.2,
          life: 1,
        })
        this.sparks.push(...burstSnowflakes(this.skier.x + dir * 22, this.skier.y - 66, 8))
      }

      if (this.skier.throwT <= 0) {
        this.skier.holdingBall = false
        this.ballReleased = false
      }
    }

    if (this.throwCooldown <= 0 && this.skier.throwT <= 0) {
      this.throwCooldown = 2.0 + Math.random() * 1.2
      this.skier.throwT = 1
      this.skier.holdingBall = false
      this.ballReleased = false
    }

    const charScale = Math.min(1.25, this.w / 330)
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i]!
      b.x += b.vx * frameDt * 0.55
      b.y += b.vy * frameDt * 0.55
      b.vy += 0.13 * frameDt * 0.55
      b.life -= 0.011 * frameDt
      const hit = Math.hypot(b.x - this.cat.x, b.y - (this.cat.y - 12)) < 30 * charScale
      if (hit || b.life <= 0 || b.y > this.groundY + 16) {
        if (hit) {
          this.sparks.push(...burstSnowflakes(b.x, Math.min(b.y, this.groundY), 26))
        } else {
          this.sparks.push(...burstSnowflakes(b.x, Math.min(b.y, this.groundY), 10))
        }
        this.balls.splice(i, 1)
      }
    }
  }

  private draw() {
    const { ctx, w, h } = this
    ctx.clearRect(0, 0, w, h)

    // match 豆包 page bg so clear doesn't flash
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.28, 0, w * 0.5, h * 0.28, Math.max(w, h) * 0.75)
    bg.addColorStop(0, '#0d2436')
    bg.addColorStop(1, '#030a12')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // sky stars (豆包)
    for (let i = 0; i < 36; i++) {
      const x = (i * 73.3) % w
      const y = (i * 41.7) % (h * 0.7)
      ctx.globalAlpha = 0.2 + Math.sin(this.time * 1.5 + i) * 0.18
      ctx.fillStyle = '#cfe8ff'
      ctx.fillRect(x, y, 1.2, 1.2)
    }
    ctx.globalAlpha = 1

    // soft sky tint
    const sky = ctx.createRadialGradient(w * 0.5, h * 0.28, 0, w * 0.5, h * 0.28, h * 0.7)
    sky.addColorStop(0, 'rgba(13,36,54,0.35)')
    sky.addColorStop(1, 'rgba(3,10,18,0)')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)

    // moon
    ctx.fillStyle = 'rgba(255, 245, 220, 0.88)'
    ctx.shadowColor = 'rgba(255, 230, 180, 0.5)'
    ctx.shadowBlur = 26
    ctx.beginPath()
    ctx.arc(w * 0.86, h * 0.12, Math.min(w, h) * 0.038, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    // snow first, then tree on top — tree grows out of the snow
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(0, this.snowY(0))
    for (let x = 0; x <= w; x += 12) ctx.lineTo(x, this.snowY(x))
    ctx.lineTo(w, h)
    ctx.closePath()
    const ground = ctx.createLinearGradient(0, h * 0.82, 0, h)
    ground.addColorStop(0, '#eef4fb')
    ground.addColorStop(1, '#cfe0ee')
    ctx.fillStyle = ground
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.8)'
    for (let i = 0; i < 24; i++) {
      const x = (i * 97) % w
      const y = this.snowY(x) - ((i * 13) % 4)
      ctx.beginPath()
      ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2)
      ctx.fill()
    }

    this.tree.draw(ctx, this.time)

    const snowScale = Math.min(1.15, w / 360)
    drawSnowman(ctx, w * 0.82, this.snowY(w * 0.82), snowScale, this.time)

    const charScale = Math.min(1.25, w / 330)
    drawSkierGirl(ctx, this.skier, this.photos, charScale)
    drawRagdollCat(ctx, this.cat, this.photos, charScale)

    for (const b of this.balls) {
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, b.life)})`
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.arc(b.x, b.y, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    drawSnow(ctx, this.flakes)
    drawSparks(ctx, this.sparks)
  }
}
