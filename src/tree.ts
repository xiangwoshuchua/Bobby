/**
 * Ported from 豆包 christmas-canvas.html — particle spiral tree
 * with burst morph (tight helix ↔ exploded form).
 */

type TreeParticle = {
  t: number
  angle: number
  phase: number
  size: number
  gold: boolean
  dirX: number
  dirY: number
  spread: number
}

type Ornament = {
  t: number
  angle: number
  size: number
  color: string
  phase: number
}

const ORN_COLORS = ['#ff5a5a', '#ffd369', '#7ec8ff', '#ff8fb1']

export class ParticleTree {
  private particles: TreeParticle[] = []
  private ornaments: Ornament[] = []
  private cx = 0
  private baseY = 0
  private topY = 0
  private treeH = 0
  private maxR = 0
  private built = false

  /** 0 = tight spiral, 1 = burst/spread (豆包两种形态) */
  private burst = 0
  private burstTarget = 0
  private autoTimer = 0
  private clickPulse = 0
  private rot = 0
  private targetRot = 0

  getGeom() {
    return {
      cx: this.cx,
      baseY: this.baseY,
      topY: this.topY,
      treeH: this.treeH,
      maxR: this.maxR,
    }
  }

  hitTest(x: number, y: number): boolean {
    if (!this.built) return false
    return Math.abs(x - this.cx) < this.maxR && y > this.topY && y < this.baseY
  }

  /** Click tree → pulse + flip morph target (豆包行为) */
  onTreeClick() {
    this.clickPulse = 1
    this.burstTarget = this.burstTarget > 0.5 ? 0 : 1
    this.autoTimer = 0
  }

  toggle() {
    this.onTreeClick()
  }

  setDragRot(clientX: number, canvasW: number) {
    this.targetRot = ((clientX - canvasW / 2) / canvasW) * 0.9
  }

  rebuild(cx: number, baseY: number, height: number, canvasW: number) {
    this.cx = cx
    this.baseY = baseY
    this.treeH = height
    this.topY = baseY - height
    this.maxR = Math.min(canvasW * 0.32, 150)

    const TREE_COUNT = Math.round(Math.min(320, canvasW * 0.65 + 130))
    const particles: TreeParticle[] = []
    for (let i = 0; i < TREE_COUNT; i++) {
      const t = i / TREE_COUNT
      particles.push({
        t,
        angle: t * Math.PI * 12,
        phase: Math.random() * Math.PI * 2,
        size: Math.random() * 1.8 + 0.8,
        gold: Math.random() > 0.82,
        dirX: (Math.random() - 0.5) * 2,
        dirY: (Math.random() - 0.5) * 2,
        spread: Math.random() * 60 + 30,
      })
    }
    this.particles = particles

    const ORN_COUNT = Math.round(Math.min(16, canvasW / 22 + 6))
    const ornaments: Ornament[] = []
    for (let i = 0; i < ORN_COUNT; i++) {
      ornaments.push({
        t: Math.random() * 0.85 + 0.08,
        angle: Math.random() * Math.PI * 2,
        size: Math.random() * 3.5 + 4,
        color: ORN_COLORS[i % ORN_COLORS.length]!,
        phase: Math.random() * Math.PI * 2,
      })
    }
    this.ornaments = ornaments
    this.built = true
  }

  /** dt in seconds (≈0.016 per frame) */
  update(dt: number) {
    if (!this.built) return
    this.autoTimer += dt
    if (this.autoTimer > 6) {
      this.autoTimer = 0
      this.burstTarget = this.burstTarget > 0.5 ? 0 : 1
    }
    this.burst += (this.burstTarget - this.burst) * 0.03
    this.clickPulse *= 0.95
    this.rot += (this.targetRot - this.rot) * 0.05
  }

  draw(ctx: CanvasRenderingContext2D, time: number) {
    if (!this.built) return
    const G = this
    const effBurst = Math.min(1, this.burst + this.clickPulse * 0.4)

    const glow = ctx.createRadialGradient(G.cx, G.baseY, 10, G.cx, G.baseY, G.maxR * 1.4)
    glow.addColorStop(0, 'rgba(92,255,177,.18)')
    glow.addColorStop(1, 'rgba(92,255,177,0)')
    ctx.fillStyle = glow
    ctx.fillRect(G.cx - G.maxR * 1.5, G.topY - 40, G.maxR * 3, G.treeH + 80)

    drawStar(ctx, G.cx, G.topY - 12, 15 * (1 + Math.sin(time * 2.5) * 0.12))

    for (const p of this.particles) {
      const y = G.baseY - p.t * G.treeH
      const radius = (1 - p.t) * G.maxR
      const a = p.angle + time * 0.5 + this.rot
      const hx = G.cx + Math.cos(a) * radius
      const hy = y
      const sx = hx + p.dirX * p.spread * effBurst
      const sy = hy + p.dirY * p.spread * effBurst
      const twinkle = 0.55 + Math.sin(time * 2.2 + p.phase) * 0.45
      ctx.beginPath()
      if (p.gold) {
        ctx.fillStyle = `rgba(255,226,138,${twinkle})`
        ctx.shadowColor = '#ffd369'
      } else {
        ctx.fillStyle = `rgba(120,255,190,${twinkle})`
        ctx.shadowColor = '#5cffb1'
      }
      ctx.shadowBlur = 8
      ctx.arc(sx, sy, p.size, 0, Math.PI * 2)
      ctx.fill()
    }

    for (const o of this.ornaments) {
      const y = G.baseY - o.t * G.treeH
      const radius = (1 - o.t) * G.maxR
      const a = o.angle + time * 0.5 + this.rot
      const x = G.cx + Math.cos(a) * radius
      const bob = Math.sin(time * 2 + o.phase) * 1.5
      ctx.beginPath()
      ctx.fillStyle = o.color
      ctx.shadowColor = o.color
      ctx.shadowBlur = 12
      ctx.arc(x, y + bob, o.size, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(255,255,255,.55)'
      ctx.beginPath()
      ctx.arc(x - o.size * 0.3, y + bob - o.size * 0.3, o.size * 0.28, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.shadowBlur = 0
    ctx.fillStyle = 'rgba(150,100,60,.75)'
    ctx.fillRect(G.cx - 7, G.baseY, 14, 22)
  }
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5
    const a2 = a + Math.PI / 5
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    ctx.lineTo(Math.cos(a2) * r * 0.45, Math.sin(a2) * r * 0.45)
  }
  ctx.closePath()
  ctx.fillStyle = '#ffe28a'
  ctx.shadowColor = '#ffd369'
  ctx.shadowBlur = 25
  ctx.fill()
  ctx.restore()
}
