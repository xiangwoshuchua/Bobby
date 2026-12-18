export type Snowflake = {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  alpha: number
}

export type Spark = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  hue: number
  size: number
  kind?: 'spark' | 'snow'
}

export function createSnow(count: number, w: number, h: number): Snowflake[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.6 + Math.random() * 2.4,
    speed: 0.35 + Math.random() * 1.1,
    drift: (Math.random() - 0.5) * 0.6,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.55,
  }))
}

export function stepSnow(flakes: Snowflake[], w: number, h: number, t: number) {
  for (const f of flakes) {
    f.y += f.speed
    f.x += f.drift + Math.sin(t * 0.001 + f.phase) * 0.25
    if (f.y > h + 8) {
      f.y = -8
      f.x = Math.random() * w
    }
    if (f.x < -10) f.x = w + 10
    if (f.x > w + 10) f.x = -10
  }
}

export function drawSnow(ctx: CanvasRenderingContext2D, flakes: Snowflake[]) {
  for (const f of flakes) {
    ctx.beginPath()
    ctx.fillStyle = `rgba(255,255,255,${f.alpha})`
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function burstSparks(x: number, y: number, count = 28): Spark[] {
  const sparks: Spark[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
    const speed = 1.2 + Math.random() * 4.2
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      life: 1,
      maxLife: 0.55 + Math.random() * 0.7,
      hue: [38, 48, 12, 200, 350][i % 5]!,
      size: 1.4 + Math.random() * 2.6,
      kind: 'spark',
    })
  }
  return sparks
}

/** White snowflake / soft snow puff when a snowball hits the cat */
export function burstSnowflakes(x: number, y: number, count = 28): Spark[] {
  const flakes: Spark[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.55
    const speed = 0.6 + Math.random() * 3.8
    flakes.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.8,
      life: 1,
      maxLife: 0.75 + Math.random() * 0.85,
      hue: -1, // marker: never draw as colored spark
      size: 2 + Math.random() * 4.5,
      kind: 'snow',
    })
  }
  return flakes
}

export function stepSparks(sparks: Spark[], dt: number) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]
    s.life -= dt / (s.maxLife * 60)
    s.x += s.vx
    s.y += s.vy
    s.vy += 0.045
    s.vx *= 0.985
    if (s.life <= 0) sparks.splice(i, 1)
  }
}

export function drawSparks(ctx: CanvasRenderingContext2D, sparks: Spark[]) {
  for (const s of sparks) {
    const a = Math.max(0, s.life)
    const isSnow = s.kind === 'snow' || s.hue < 0
    ctx.save()
    ctx.translate(s.x, s.y)
    if (isSnow) {
      // pure white soft snow — never colored stars
      ctx.rotate(s.life * 3 + s.size)
      ctx.fillStyle = `rgba(255,255,255,${a})`
      ctx.shadowColor = `rgba(255,255,255,${a * 0.9})`
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(0, 0, s.size * 0.55, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = `rgba(255,255,255,${a})`
      ctx.lineWidth = Math.max(1, s.size * 0.18)
      ctx.lineCap = 'round'
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(ang) * s.size, Math.sin(ang) * s.size)
        ctx.stroke()
      }
      ctx.shadowBlur = 0
    } else {
      ctx.rotate(s.life * 6)
      ctx.fillStyle = `hsla(${s.hue}, 95%, 68%, ${a})`
      ctx.shadowColor = `hsla(${s.hue}, 100%, 70%, ${a * 0.9})`
      ctx.shadowBlur = 12
      drawStarPath(ctx, 0, 0, 5, s.size, s.size * 0.42)
      ctx.fill()
    }
    ctx.restore()
  }
}

function drawStarPath(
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
