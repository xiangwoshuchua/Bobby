import {
  drawRagdollCat,
  drawSkierGirl,
  drawSnowman,
  type CatState,
  type SkierState,
} from './characters'
import {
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
  private t = 0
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
    armAngle: 0,
  }
  private tree = new ParticleTree()
  private throwCooldown = 1.4
  private groundY = 0
  private running = false
  private raf = 0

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
    this.canvas.addEventListener('pointerdown', this.onPointer)
    this.running = true
    this.last = performance.now()
    this.loop(this.last)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    this.canvas.removeEventListener('pointerdown', this.onPointer)
  }

  private onResize = () => this.resize()

  private onPointer = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * this.w
    const y = ((e.clientY - rect.top) / rect.height) * this.h
    this.sparks.push(...burstSparks(x, y, 36))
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

    this.groundY = this.h * 0.78
    const count = Math.round((cssW * cssH) / 11000)
    this.flakes = createSnow(Math.max(80, Math.min(200, count)), this.w, this.h)

    // Tree is the hero — large, centered
    const treeH = Math.min(this.h * 0.72, this.w * 0.85)
    this.tree.rebuild(this.w * 0.52, this.groundY - 8, treeH)

    if (this.cat.x === 0) {
      this.cat.x = this.w * 0.28
      this.cat.y = this.groundY - 4
      this.skier.x = this.w * 0.14
      this.skier.y = this.groundY - 14
    } else {
      this.cat.y = this.groundY - 4
      this.skier.y = this.groundY - 14
    }
  }

  private loop = (now: number) => {
    if (!this.running) return
    const dt = Math.min(2, (now - this.last) / 16.666)
    this.last = now
    this.t = now
    this.update(dt)
    this.draw()
    this.raf = requestAnimationFrame(this.loop)
  }

  private update(dt: number) {
    stepSnow(this.flakes, this.w, this.h, this.t)
    stepSparks(this.sparks, dt)

    // patrol in front of the tree (left half)
    const catSpeed = 0.75 * dt
    this.cat.x += catSpeed * this.cat.facing
    this.cat.walkPhase += 0.15 * dt
    this.cat.bob += 0.09 * dt
    const left = this.w * 0.1
    const right = this.w * 0.42
    if (this.cat.x > right) this.cat.facing = -1
    if (this.cat.x < left) this.cat.facing = 1

    const targetX = this.cat.x - this.cat.facing * 72
    this.skier.x += (targetX - this.skier.x) * 0.055 * dt
    this.skier.facing = this.cat.x >= this.skier.x ? 1 : -1
    this.skier.walkPhase += 0.17 * dt

    this.throwCooldown -= dt / 60
    if (this.skier.throwT > 0) {
      this.skier.throwT = Math.max(0, this.skier.throwT - 0.04 * dt)
      this.skier.armAngle = Math.sin((1 - this.skier.throwT) * Math.PI) * 1.3
    } else {
      this.skier.armAngle *= 0.88
    }

    if (this.throwCooldown <= 0) {
      this.throwCooldown = 1.6 + Math.random() * 1.1
      this.skier.throwT = 1
      const dir = this.skier.facing
      const aimX = this.cat.x - this.skier.x
      const aimY = this.cat.y - 18 - (this.skier.y - 40)
      const dist = Math.max(36, Math.hypot(aimX, aimY))
      this.balls.push({
        x: this.skier.x + dir * 28,
        y: this.skier.y - 48,
        vx: (aimX / dist) * (4.4 + Math.random()),
        vy: (aimY / dist) * 3 - 2.4,
        life: 1,
      })
      this.sparks.push(...burstSparks(this.skier.x + dir * 20, this.skier.y - 50, 10))
    }

    const charScale = Math.min(this.w, this.h) / 760
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i]!
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.vy += 0.13 * dt
      b.life -= 0.011 * dt
      const hit = Math.hypot(b.x - this.cat.x, b.y - (this.cat.y - 12)) < 34 * charScale
      if (hit || b.life <= 0 || b.y > this.groundY + 16) {
        this.sparks.push(...burstSparks(b.x, Math.min(b.y, this.groundY), hit ? 18 : 12))
        this.balls.splice(i, 1)
      }
    }
  }

  private draw() {
    const { ctx, w, h, groundY: gy } = this
    ctx.clearRect(0, 0, w, h)

    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#060e18')
    sky.addColorStop(0.4, '#0d2030')
    sky.addColorStop(0.7, '#163444')
    sky.addColorStop(1, '#1f3c4a')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)

    // stars
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 173) % w)
      const sy = ((i * 97) % (h * 0.45))
      ctx.globalAlpha = 0.25 + (i % 5) * 0.12
      ctx.beginPath()
      ctx.arc(sx, sy, 0.8 + (i % 3) * 0.4, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const aurora = ctx.createLinearGradient(0, h * 0.05, w, h * 0.35)
    aurora.addColorStop(0, 'rgba(56, 140, 120, 0)')
    aurora.addColorStop(0.4, 'rgba(56, 140, 120, 0.1)')
    aurora.addColorStop(0.7, 'rgba(80, 120, 180, 0.08)')
    aurora.addColorStop(1, 'rgba(56, 140, 120, 0)')
    ctx.fillStyle = aurora
    ctx.fillRect(0, 0, w, h * 0.45)

    // moon
    ctx.fillStyle = 'rgba(255, 245, 220, 0.88)'
    ctx.shadowColor = 'rgba(255, 230, 180, 0.5)'
    ctx.shadowBlur = 26
    ctx.beginPath()
    ctx.arc(w * 0.86, h * 0.12, Math.min(w, h) * 0.038, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    // hills
    ctx.fillStyle = '#132836'
    ctx.beginPath()
    ctx.moveTo(0, gy - 50)
    ctx.quadraticCurveTo(w * 0.3, gy - 120, w * 0.55, gy - 55)
    ctx.quadraticCurveTo(w * 0.8, gy - 130, w, gy - 40)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    const ground = ctx.createLinearGradient(0, gy - 40, 0, h)
    ground.addColorStop(0, '#eaf3f8')
    ground.addColorStop(0.4, '#d5e4ef')
    ground.addColorStop(1, '#b7ccdb')
    ctx.fillStyle = ground
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.quadraticCurveTo(w * 0.35, gy - 16, w * 0.6, gy + 6)
    ctx.quadraticCurveTo(w * 0.85, gy + 20, w, gy - 4)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    // HERO: particle tree
    this.tree.draw(ctx, this.t)

    const decorScale = Math.min(w, h) / 980
    drawSnowman(ctx, w * 0.9, gy - 6, 0.75 * decorScale)

    const charScale = Math.min(w, h) / 720
    drawRagdollCat(ctx, this.cat, this.photos, charScale)
    drawSkierGirl(ctx, this.skier, this.photos, charScale)

    for (const b of this.balls) {
      ctx.fillStyle = `rgba(240, 248, 255, ${Math.max(0, b.life)})`
      ctx.beginPath()
      ctx.arc(b.x, b.y, 6.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(140,170,195,0.4)'
      ctx.stroke()
    }

    drawSnow(ctx, this.flakes)
    drawSparks(ctx, this.sparks)

    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.4,
      Math.min(w, h) * 0.2,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78,
    )
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(4, 10, 18, 0.4)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, w, h)
  }
}
