/**
 * Ported from 豆包 christmas-canvas.html — ragdoll cat + skier girl.
 */

export type CatState = {
  x: number
  y: number
  facing: 1 | -1
  walkPhase: number
  bob: number
}

export type SkierState = {
  x: number
  y: number
  facing: 1 | -1
  walkPhase: number
  throwT: number
  holdingBall: boolean
}

const CAT_DARK = '#4a352a'
const CAT_FUR = '#efe9e2'
const CAT_RED = '#d6303a'
const CAT_WHITE = '#ffffff'

/** 豆包布偶猫 — faces RIGHT when facing=1 */
export function drawRagdollCat(
  ctx: CanvasRenderingContext2D,
  cat: CatState,
  _photos: unknown,
  scale = 1,
) {
  const c = cat
  const walk = Math.sin(c.walkPhase)
  const bob = Math.abs(walk) * 2
  const bodyW = 54 * scale
  const bodyH = bodyW * 0.52
  const y = c.y - bob

  ctx.save()
  ctx.translate(c.x, y)
  ctx.scale(c.facing, 1)

  ctx.save()
  ctx.strokeStyle = CAT_DARK
  ctx.lineWidth = bodyW * 0.18
  ctx.lineCap = 'round'
  const tailWag = Math.sin(c.bob) * 0.18
  ctx.beginPath()
  ctx.moveTo(-bodyW * 0.42, -bodyH * 0.2)
  ctx.quadraticCurveTo(
    -bodyW * 0.72,
    -bodyH * 0.6 + tailWag * 20,
    -bodyW * 0.82,
    -bodyH * 0.12 + tailWag * 26,
  )
  ctx.stroke()
  ctx.strokeStyle = CAT_FUR
  ctx.beginPath()
  ctx.moveTo(-bodyW * 0.82, -bodyH * 0.12 + tailWag * 26)
  ctx.lineTo(-bodyW * 0.88, -bodyH * 0.08 + tailWag * 30)
  ctx.stroke()
  ctx.restore()

  ctx.strokeStyle = CAT_FUR
  ctx.lineWidth = bodyW * 0.11
  ctx.lineCap = 'round'
  const legSwing = walk * bodyW * 0.12
  ;(
    [
      [-bodyW * 0.3, legSwing],
      [-bodyW * 0.1, -legSwing],
      [bodyW * 0.15, legSwing],
      [bodyW * 0.35, -legSwing],
    ] as const
  ).forEach(([lx, sw]) => {
    ctx.beginPath()
    ctx.moveTo(lx, -bodyH * 0.3)
    ctx.lineTo(lx + sw, 0)
    ctx.stroke()
    ctx.fillStyle = CAT_DARK
    ctx.beginPath()
    ctx.arc(lx + sw, 0, bodyW * 0.055, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.fillStyle = CAT_RED
  ctx.beginPath()
  ctx.ellipse(0, -bodyH * 0.5, bodyW * 0.5, bodyH * 0.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = CAT_WHITE
  ctx.lineWidth = bodyW * 0.1
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-bodyW * 0.42, -bodyH * 0.8)
  ctx.quadraticCurveTo(0, -bodyH * 0.98, bodyW * 0.42, -bodyH * 0.8)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-bodyW * 0.46, -bodyH * 0.26)
  ctx.quadraticCurveTo(0, -bodyH * 0.1, bodyW * 0.46, -bodyH * 0.26)
  ctx.stroke()
  ctx.fillStyle = '#3f9d63'
  ctx.beginPath()
  ctx.moveTo(bodyW * 0.05, -bodyH * 0.86)
  ctx.lineTo(bodyW * 0.2, -bodyH * 0.55)
  ctx.lineTo(-bodyW * 0.1, -bodyH * 0.55)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = CAT_WHITE
  ctx.beginPath()
  ctx.arc(bodyW * 0.02, -bodyH * 0.66, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(bodyW * 0.1, -bodyH * 0.6, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-bodyW * 0.02, -bodyH * 0.58, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8a5a3a'
  ctx.beginPath()
  ctx.arc(-bodyW * 0.22, -bodyH * 0.5, 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-bodyW * 0.16, -bodyH * 0.42, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.85)'
  ctx.beginPath()
  ctx.arc(-bodyW * 0.2, -bodyH * 0.7, 1.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(bodyW * 0.24, -bodyH * 0.4, 1.3, 0, Math.PI * 2)
  ctx.fill()

  const headR = bodyW * 0.27
  const hx = bodyW * 0.38
  const hy = -bodyH * 0.88
  ctx.fillStyle = CAT_DARK
  ctx.beginPath()
  ctx.moveTo(hx - headR * 0.7, hy - headR * 0.5)
  ctx.lineTo(hx - headR * 0.25, hy - headR * 1.25)
  ctx.lineTo(hx + headR * 0.1, hy - headR * 0.6)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(hx + headR * 0.2, hy - headR * 0.6)
  ctx.lineTo(hx + headR * 0.6, hy - headR * 1.2)
  ctx.lineTo(hx + headR * 0.85, hy - headR * 0.45)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = CAT_FUR
  ctx.beginPath()
  ctx.arc(hx, hy, headR, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = CAT_DARK
  ctx.beginPath()
  ctx.arc(hx + headR * 0.15, hy + headR * 0.02, headR * 0.64, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = CAT_FUR
  ctx.beginPath()
  ctx.arc(hx + headR * 0.1, hy + headR * 0.48, headR * 0.42, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#7ec8ff'
  ctx.beginPath()
  ctx.arc(hx + headR * 0.28, hy - headR * 0.1, headR * 0.16, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a2733'
  ctx.beginPath()
  ctx.arc(hx + headR * 0.28, hy - headR * 0.1, headR * 0.07, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffb3c1'
  ctx.beginPath()
  ctx.arc(hx + headR * 0.55, hy + headR * 0.18, headR * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,.7)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(hx + headR * 0.4, hy + headR * 0.25)
  ctx.lineTo(hx + headR * 0.8, hy + headR * 0.2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(hx + headR * 0.4, hy + headR * 0.3)
  ctx.lineTo(hx + headR * 0.78, hy + headR * 0.34)
  ctx.stroke()
  ctx.restore()
}

/** 豆包滑雪女生 */
export function drawSkierGirl(
  ctx: CanvasRenderingContext2D,
  skier: SkierState,
  _photos: unknown,
  scale = 1,
) {
  const g = skier
  const s = scale * 1.05
  const walk = g.walkPhase
  const bob = Math.abs(Math.sin(walk)) * 2
  const faceDir = g.facing

  ctx.save()
  ctx.translate(g.x, g.y - bob)
  ctx.scale(faceDir * s, s)

  ctx.strokeStyle = '#cfd8e0'
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-28, -2)
  ctx.lineTo(28, -2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-28, 3)
  ctx.lineTo(28, 3)
  ctx.stroke()
  ctx.fillStyle = '#23262b'
  ctx.fillRect(-11, -9, 9, 8)
  ctx.fillRect(3, -9, 9, 8)
  ctx.fillStyle = '#3f7fb8'
  ctx.fillRect(-11, -9, 9, 3)
  ctx.fillRect(3, -9, 9, 3)

  ctx.strokeStyle = '#3f9d63'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-12, -40)
  ctx.lineTo(-26, -4)
  ctx.stroke()

  ctx.strokeStyle = '#c9a878'
  ctx.lineWidth = 11
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-8, -32)
  ctx.lineTo(-9, -10)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(8, -32)
  ctx.lineTo(9, -10)
  ctx.stroke()
  ctx.fillStyle = '#f2a9b6'
  ctx.beginPath()
  ctx.arc(-9, -18, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -18, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a4636'
  ctx.beginPath()
  ctx.arc(-11, -19, 1.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-7, -19, 1.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(7, -19, 1.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(11, -19, 1.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#23262b'
  ctx.beginPath()
  ctx.moveTo(-14, -58)
  ctx.lineTo(14, -58)
  ctx.lineTo(16, -28)
  ctx.lineTo(-16, -28)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#c9a878'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-8, -58)
  ctx.lineTo(-8, -28)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(8, -58)
  ctx.lineTo(8, -28)
  ctx.stroke()
  ctx.fillStyle = '#e8d9bf'
  ctx.beginPath()
  ctx.ellipse(0, -40, 10, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a2a22'
  ctx.beginPath()
  ctx.arc(-3, -41, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(3, -41, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c98a6a'
  ctx.beginPath()
  ctx.arc(0, -38, 1.2, 0, Math.PI * 2)
  ctx.fill()

  // snowballs at chest
  ctx.fillStyle = '#fff'
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = 6
  ctx.beginPath()
  ctx.arc(-3, -34, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(6, -32, 6.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(1, -41, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // hug arm
  ctx.strokeStyle = '#23262b'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-12, -46)
  ctx.lineTo(-4, -34)
  ctx.stroke()
  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.arc(-4, -34, 4.5, 0, Math.PI * 2)
  ctx.fill()

  // throw arm pose from throwT
  const t = g.throwT
  let throwX = 22
  let throwY = -64
  if (t > 0.72) {
    const g2 = (t - 0.72) / 0.28
    throwX = -4 + g2 * 8
    throwY = -34 - g2 * 8
  } else if (t > 0.38) {
    const w = (t - 0.38) / 0.34
    throwX = 8 + (1 - w) * 18
    throwY = -50 - (1 - w) * 28
  } else if (t > 0) {
    const r = t / 0.38
    throwX = 26 - (1 - r) * 10
    throwY = -70 + (1 - r) * 40
  }

  ctx.strokeStyle = '#23262b'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(10, -52)
  ctx.lineTo(throwX, throwY)
  ctx.stroke()
  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.arc(throwX + 1, throwY - 1, 5, 0, Math.PI * 2)
  ctx.fill()
  if (g.holdingBall || (t > 0.38 && t <= 0.72)) {
    ctx.fillStyle = '#fff'
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc(throwX + 3, throwY - 2, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }

  // braids
  ctx.strokeStyle = '#6b4a2f'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-12, -76)
  ctx.quadraticCurveTo(-16.5, -60, -11.5, -46)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(12.5, -76)
  ctx.quadraticCurveTo(17, -60, 11.5, -46)
  ctx.stroke()
  ctx.fillStyle = '#6b4a2f'
  ctx.beginPath()
  ctx.arc(-13, -60, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-11, -50, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(13, -60, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(11, -50, 3, 0, Math.PI * 2)
  ctx.fill()

  // face
  ctx.fillStyle = '#f6e2d5'
  ctx.beginPath()
  ctx.moveTo(-9.5, -76)
  ctx.quadraticCurveTo(-11.8, -62, 2, -52.5)
  ctx.quadraticCurveTo(15.8, -62, 13.5, -76)
  ctx.quadraticCurveTo(2, -81, -9.5, -76)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#f0d8c8'
  ctx.fillRect(-2, -55, 9, 5)

  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.moveTo(-13, -73.5)
  ctx.quadraticCurveTo(-14, -89, 2, -89)
  ctx.quadraticCurveTo(18, -89, 17, -73.5)
  ctx.quadraticCurveTo(2, -79, -13, -73.5)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(198,204,214,.95)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(-13, -73.5)
  ctx.quadraticCurveTo(2, -79, 17, -73.5)
  ctx.stroke()

  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.arc(-8.5, -87, 5.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -87, 5.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f2a9b6'
  ctx.beginPath()
  ctx.arc(-8.5, -87, 2.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -87, 2.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffd369'
  ctx.beginPath()
  ctx.arc(-13, -83, 2, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#3f7fb8'
  ctx.beginPath()
  ctx.ellipse(2, -71.5, 11, 5.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(120,220,255,.75)'
  ctx.beginPath()
  ctx.ellipse(6, -72.5, 4.5, 2.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.6)'
  ctx.beginPath()
  ctx.ellipse(-2, -73, 3, 1.6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#2c5c8a'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.ellipse(2, -71.5, 11, 5.2, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#5a4680'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(-9, -71.5)
  ctx.lineTo(-13, -72.5)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(13, -71.5)
  ctx.lineTo(16, -72.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(222,176,156,.5)'
  ctx.beginPath()
  ctx.ellipse(2.5, -64.5, 1.4, 1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c9505f'
  ctx.beginPath()
  ctx.moveTo(-1.8, -61.4)
  ctx.quadraticCurveTo(2.5, -57.6, 7, -61.4)
  ctx.quadraticCurveTo(2.5, -60.2, -1.8, -61.4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(-0.8, -61.1)
  ctx.quadraticCurveTo(2.5, -59.2, 6.1, -61.1)
  ctx.quadraticCurveTo(2.5, -60.4, -0.8, -61.1)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(255,150,160,.45)'
  ctx.beginPath()
  ctx.ellipse(-5.5, -64, 2.2, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(10, -64, 2.2, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/** 豆包雪人 */
export function drawSnowman(ctx: CanvasRenderingContext2D, x: number, groundY: number, scale = 1) {
  const s = Math.min(1.05, scale)
  ctx.save()
  ctx.translate(x, groundY)
  ctx.scale(s, s)
  ctx.fillStyle = '#f4f8fc'
  ctx.beginPath()
  ctx.arc(0, -22, 26, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -62, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d63a3a'
  ctx.beginPath()
  ctx.arc(0, -52, 18, Math.PI * 0.1, Math.PI * 0.9)
  ctx.fill()
  ctx.fillRect(-4, -50, 8, 14)
  ctx.fillStyle = '#222'
  ctx.beginPath()
  ctx.arc(-6, -66, 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(6, -66, 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ff8a3a'
  ctx.beginPath()
  ctx.moveTo(0, -62)
  ctx.lineTo(12, -60)
  ctx.lineTo(0, -58)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#222'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(0, -56, 5, Math.PI * 0.15, Math.PI * 0.85)
  ctx.stroke()
  ctx.fillStyle = '#222'
  ctx.beginPath()
  ctx.arc(0, -26, 2.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -16, 2.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#7a5a3a'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-22, -28)
  ctx.lineTo(-38, -42)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(22, -28)
  ctx.lineTo(38, -42)
  ctx.stroke()
  ctx.fillStyle = '#2b2b2b'
  ctx.fillRect(-10, -88, 20, 18)
  ctx.beginPath()
  ctx.ellipse(0, -70, 16, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d63a3a'
  ctx.fillRect(-10, -74, 20, 4)
  ctx.restore()
}
