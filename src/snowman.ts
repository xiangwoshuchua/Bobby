type SnowParticle = {
  lx: number
  ly: number
  r: number
  phase: number
  kind: 'snow' | 'coal' | 'carrot' | 'scarf' | 'hat' | 'spark'
}

/**
 * Particle snowman — three glowing snow orbs + accent particles.
 */
export class ParticleSnowman {
  private particles: SnowParticle[] = []
  private cx = 0
  private cy = 0
  private scale = 1
  private built = false

  rebuild(cx: number, baseY: number, scale: number) {
    this.cx = cx
    this.cy = baseY
    this.scale = scale
    const particles: SnowParticle[] = []
    const layers = [
      { cy: 28, r: 24, n: 90 },
      { cy: 2, r: 18, n: 70 },
      { cy: -22, r: 13, n: 55 },
    ]

    for (const layer of layers) {
      for (let i = 0; i < layer.n; i++) {
        const a = Math.random() * Math.PI * 2
        const rad = Math.sqrt(Math.random()) * layer.r
        particles.push({
          lx: Math.cos(a) * rad,
          ly: layer.cy + Math.sin(a) * rad * 0.92,
          r: 1.2 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          kind: 'snow',
        })
      }
    }

    // coal eyes + smile + buttons
    for (const [x, y, rr] of [
      [-4.5, -24, 2],
      [4.5, -24, 2],
      [-3, -18, 1.2],
      [0, -17, 1.2],
      [3, -18, 1.2],
      [0, 10, 2.2],
      [0, 20, 2.2],
      [0, 30, 2.2],
    ] as const) {
      particles.push({ lx: x, ly: y, r: rr, phase: Math.random() * 6, kind: 'coal' })
    }

    // carrot nose particles
    for (let i = 0; i < 10; i++) {
      particles.push({
        lx: 2 + i * 1.2,
        ly: -21 + Math.sin(i) * 0.6,
        r: 1.6 - i * 0.08,
        phase: i,
        kind: 'carrot',
      })
    }

    // scarf band + dangling end
    for (let i = 0; i < 28; i++) {
      const t = i / 27
      particles.push({
        lx: -14 + t * 28,
        ly: -10 + Math.sin(t * Math.PI) * 2,
        r: 2.2,
        phase: t * 4,
        kind: 'scarf',
      })
    }
    for (let i = 0; i < 16; i++) {
      particles.push({
        lx: 10 + Math.sin(i) * 1.5,
        ly: -6 + i * 1.5,
        r: 2,
        phase: i,
        kind: 'scarf',
      })
    }

    // top hat
    for (let i = 0; i < 24; i++) {
      particles.push({
        lx: -11 + (i % 12) * 2,
        ly: -44 + Math.floor(i / 12) * 3,
        r: 2.2,
        phase: i,
        kind: 'hat',
      })
    }
    for (let i = 0; i < 36; i++) {
      const col = i % 6
      const row = Math.floor(i / 6)
      particles.push({
        lx: -7 + col * 2.4,
        ly: -58 + row * 2.4,
        r: 2.1,
        phase: i,
        kind: 'hat',
      })
    }
    // hat band
    for (let i = 0; i < 10; i++) {
      particles.push({
        lx: -7 + i * 1.6,
        ly: -46,
        r: 2,
        phase: i,
        kind: 'scarf',
      })
    }

    // sparkle around body
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2
      particles.push({
        lx: Math.cos(a) * (18 + (i % 3) * 6),
        ly: Math.sin(a) * 22,
        r: 1.2,
        phase: i,
        kind: 'spark',
      })
    }

    this.particles = particles
    this.built = true
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    if (!this.built) return
    const { cx, cy, scale, particles } = this
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale, scale)

    ctx.fillStyle = 'rgba(8,16,28,0.16)'
    ctx.beginPath()
    ctx.ellipse(0, 48, 34, 9, 0, 0, Math.PI * 2)
    ctx.fill()

    // soft body glow
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 8, 55)
    glow.addColorStop(0, 'rgba(220, 240, 255, 0.18)')
    glow.addColorStop(1, 'rgba(220, 240, 255, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, 8, 55, 0, Math.PI * 2)
    ctx.fill()

    // stick arms (simple lines under particles)
    ctx.strokeStyle = '#6b4a2e'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-18, 4)
    ctx.lineTo(-38, -8)
    ctx.moveTo(-38, -8)
    ctx.lineTo(-44, -14)
    ctx.moveTo(-38, -8)
    ctx.lineTo(-46, -4)
    ctx.moveTo(18, 4)
    ctx.lineTo(40, -6)
    ctx.moveTo(40, -6)
    ctx.lineTo(48, -12)
    ctx.stroke()

    for (const p of particles) {
      const wobble = Math.sin(t * 0.0025 + p.phase) * 0.7
      const x = p.lx + wobble
      const y = p.ly + Math.cos(t * 0.002 + p.phase) * 0.5

      if (p.kind === 'snow') {
        const g = ctx.createRadialGradient(x - 1, y - 1, 0.5, x, y, p.r)
        g.addColorStop(0, '#ffffff')
        g.addColorStop(1, 'rgba(190, 210, 230, 0.85)')
        ctx.fillStyle = g
        ctx.shadowColor = 'rgba(200, 230, 255, 0.45)'
        ctx.shadowBlur = 4
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        continue
      }

      if (p.kind === 'coal') {
        ctx.fillStyle = '#1a1a1a'
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        continue
      }

      if (p.kind === 'carrot') {
        ctx.fillStyle = '#e8712e'
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        continue
      }

      if (p.kind === 'scarf') {
        ctx.fillStyle = `hsla(0, 72%, ${42 + Math.sin(t * 0.003 + p.phase) * 6}%, 0.95)`
        ctx.shadowColor = 'rgba(220, 60, 60, 0.35)'
        ctx.shadowBlur = 5
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        continue
      }

      if (p.kind === 'hat') {
        ctx.fillStyle = '#151515'
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        continue
      }

      // spark
      ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.004 + p.phase))
      ctx.fillStyle = '#e8f4ff'
      ctx.beginPath()
      ctx.arc(x, y, p.r * 0.7, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    ctx.restore()
  }
}
