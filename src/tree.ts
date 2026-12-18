type TreeParticle = {
  /** Parametric progress along the spiral (0 top → 1 bottom). */
  u: number
  angle: number
  r: number
  size: number
  hue: number
  phase: number
  kind: 'leaf' | 'glow' | 'ornament' | 'star' | 'spark'
  orbit: number
}

/**
 * Large spiral particle Christmas tree — the scene hero.
 * Inspired by the Doubao particle-tree composition.
 */
export class ParticleTree {
  private particles: TreeParticle[] = []
  private cx = 0
  private cy = 0
  private height = 400
  private built = false

  rebuild(cx: number, baseY: number, height: number) {
    this.cx = cx
    this.cy = baseY
    this.height = height
    const particles: TreeParticle[] = []
    const turns = 5.2
    const leafCount = 520

    for (let i = 0; i < leafCount; i++) {
      const u = i / leafCount
      const angle = u * turns * Math.PI * 2
      const radius = (8 + u * u * height * 0.42) * (0.75 + Math.random() * 0.35)
      const kindRoll = Math.random()
      particles.push({
        u,
        angle,
        r: radius,
        size: 1.2 + Math.random() * 2.4 + (1 - u) * 0.6,
        hue: 105 + Math.random() * 45,
        phase: Math.random() * Math.PI * 2,
        kind: kindRoll > 0.92 ? 'glow' : kindRoll > 0.97 ? 'spark' : 'leaf',
        orbit: 0.6 + Math.random() * 0.8,
      })
    }

    const ornamentHues = [0, 12, 38, 48, 200, 320, 280]
    for (let i = 0; i < 28; i++) {
      const u = 0.12 + Math.random() * 0.78
      const angle = u * turns * Math.PI * 2 + Math.random() * 0.8
      const radius = (10 + u * u * height * 0.4) * (0.55 + Math.random() * 0.35)
      particles.push({
        u,
        angle,
        r: radius,
        size: 4 + Math.random() * 3.5,
        hue: ornamentHues[i % ornamentHues.length]!,
        phase: Math.random() * Math.PI * 2,
        kind: 'ornament',
        orbit: 0.5 + Math.random() * 0.5,
      })
    }

    particles.push({
      u: 0,
      angle: 0,
      r: 0,
      size: Math.max(14, height * 0.045),
      hue: 45,
      phase: 0,
      kind: 'star',
      orbit: 0,
    })

    this.particles = particles
    this.built = true
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    if (!this.built) return
    const { cx, cy, height, particles } = this
    const spin = t * 0.00055

    ctx.save()
    ctx.translate(cx, cy)

    // soft ground glow under tree
    const baseGlow = ctx.createRadialGradient(0, -height * 0.15, 10, 0, -height * 0.1, height * 0.55)
    baseGlow.addColorStop(0, 'rgba(60, 160, 110, 0.22)')
    baseGlow.addColorStop(0.55, 'rgba(40, 100, 80, 0.08)')
    baseGlow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = baseGlow
    ctx.beginPath()
    ctx.ellipse(0, -height * 0.12, height * 0.48, height * 0.55, 0, 0, Math.PI * 2)
    ctx.fill()

    // faint trunk suggestion
    ctx.fillStyle = 'rgba(70, 45, 28, 0.55)'
    ctx.fillRect(-6, -height * 0.08, 12, height * 0.1)

    // draw back-to-front by depth (angle)
    const sorted = particles.slice().sort((a, b) => {
      const za = Math.sin(a.angle + spin * a.orbit)
      const zb = Math.sin(b.angle + spin * b.orbit)
      return za - zb
    })

    for (const p of sorted) {
      const y = -height * 0.92 + p.u * height * 0.9
      const breathe = 1 + Math.sin(t * 0.002 + p.phase) * 0.04
      const ang = p.angle + spin * p.orbit
      const sway = Math.sin(t * 0.0018 + p.phase) * (3 + p.u * 4)
      const x = Math.cos(ang) * p.r * breathe + sway
      const depth = 0.55 + 0.45 * ((Math.sin(ang) + 1) / 2)
      const px = x
      const py = y + Math.cos(t * 0.0015 + p.phase) * 1.5

      if (p.kind === 'star') {
        ctx.save()
        ctx.translate(0, -height * 0.94)
        ctx.rotate(t * 0.0012)
        ctx.fillStyle = '#ffe08a'
        ctx.shadowColor = '#ffd369'
        ctx.shadowBlur = 28
        starPath(ctx, 0, 0, 5, p.size, p.size * 0.42)
        ctx.fill()
        ctx.shadowBlur = 40
        ctx.globalAlpha = 0.45
        starPath(ctx, 0, 0, 5, p.size * 1.55, p.size * 0.65)
        ctx.fill()
        ctx.restore()
        continue
      }

      if (p.kind === 'ornament') {
        const pulse = 0.7 + Math.sin(t * 0.005 + p.phase) * 0.3
        ctx.globalAlpha = 0.75 + depth * 0.25
        ctx.fillStyle = `hsla(${p.hue}, 92%, ${55 + pulse * 10}%, 1)`
        ctx.shadowColor = `hsla(${p.hue}, 100%, 60%, 0.95)`
        ctx.shadowBlur = 12 + pulse * 10
        ctx.beginPath()
        ctx.arc(px, py, p.size * pulse, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = 'rgba(255,255,255,0.65)'
        ctx.beginPath()
        ctx.arc(px - p.size * 0.3, py - p.size * 0.3, p.size * 0.28, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
        continue
      }

      if (p.kind === 'spark') {
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.004 + p.phase))
        ctx.fillStyle = `hsla(${40 + p.hue * 0.1}, 90%, 70%, 1)`
        ctx.shadowColor = '#ffe08a'
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
        continue
      }

      const light = p.kind === 'glow' ? 58 : 38 + depth * 18
      const alpha = (p.kind === 'glow' ? 0.45 : 0.55) * (0.65 + depth * 0.45)
      ctx.globalAlpha = alpha
      ctx.fillStyle = `hsla(${p.hue}, ${p.kind === 'glow' ? 70 : 55}%, ${light}%, 1)`
      if (p.kind === 'glow') {
        ctx.shadowColor = `hsla(${p.hue}, 80%, 50%, 0.7)`
        ctx.shadowBlur = 8
      }
      ctx.beginPath()
      ctx.arc(px, py, p.size * (0.85 + depth * 0.25), 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1
    }

    ctx.restore()
  }
}

function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
) {
  let rot = (Math.PI / 2) * 3
  const step = Math.PI / spikes
  ctx.beginPath()
  ctx.moveTo(cx, cy - outer)
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer)
    rot += step
    ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner)
    rot += step
  }
  ctx.closePath()
}
