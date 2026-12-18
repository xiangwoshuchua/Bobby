import type { PhotoPack } from './photos'

/**
 * Ragdoll cat (豆包) + photo/cover skier girl.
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

/**
 * Photo/cover skier: white cat-ear beanie, blue goggles, twin braids,
 * black turtleneck + khaki overalls, pink knee pads, throw cycle.
 */
export function drawSkierGirl(
  ctx: CanvasRenderingContext2D,
  skier: SkierState,
  _photos: PhotoPack | null,
  scale = 1,
) {
  const g = skier
  const s = scale * 1.05
  const walk = g.walkPhase
  const bob = Math.abs(Math.sin(walk)) * 2
  const t = g.throwT

  ctx.save()
  ctx.translate(g.x, g.y - bob)
  ctx.scale(g.facing * s, s)

  // skis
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

  // khaki legs + pink knee pads (cover look)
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
  ctx.arc(-9, -18, 7.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -18, 7.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff0f5'
  ctx.beginPath()
  ctx.moveTo(-12, -22)
  ctx.lineTo(-15, -28)
  ctx.lineTo(-7, -23)
  ctx.closePath()
  ctx.moveTo(-6, -22)
  ctx.lineTo(-3, -28)
  ctx.lineTo(-8, -23)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(6, -22)
  ctx.lineTo(3, -28)
  ctx.lineTo(8, -23)
  ctx.closePath()
  ctx.moveTo(12, -22)
  ctx.lineTo(15, -28)
  ctx.lineTo(7, -23)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a4636'
  ctx.beginPath()
  ctx.arc(-11, -19, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-7, -19, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(7, -19, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(11, -19, 1.3, 0, Math.PI * 2)
  ctx.fill()

  // black turtleneck
  ctx.fillStyle = '#1a1d22'
  ctx.beginPath()
  ctx.moveTo(-15, -58)
  ctx.lineTo(15, -58)
  ctx.lineTo(17, -30)
  ctx.lineTo(-17, -30)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, -56, 12, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  // khaki bib overalls + straps
  ctx.fillStyle = '#c9a878'
  ctx.beginPath()
  ctx.moveTo(-15, -40)
  ctx.lineTo(15, -40)
  ctx.lineTo(16, -28)
  ctx.lineTo(-16, -28)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#a88858'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-8, -58)
  ctx.lineTo(-8, -32)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(8, -58)
  ctx.lineTo(8, -32)
  ctx.stroke()
  ctx.fillStyle = '#8f7550'
  ctx.beginPath()
  ctx.arc(-8, -56, 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(8, -56, 3.2, 0, Math.PI * 2)
  ctx.fill()

  // bear patch
  ctx.fillStyle = '#d4b896'
  ctx.beginPath()
  ctx.ellipse(0, -40, 8, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-5.5, -45, 2.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(5.5, -45, 2.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a2a22'
  ctx.beginPath()
  ctx.arc(-2.5, -41, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(2.5, -41, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0e6d8'
  ctx.beginPath()
  ctx.ellipse(0, -37, 3.2, 2.4, 0, 0, Math.PI * 2)
  ctx.fill()

  // snowball pile at chest
  const pileAlpha = t > 0.7 ? 0.45 : 0.95
  ctx.save()
  ctx.globalAlpha = pileAlpha
  ctx.fillStyle = '#fff'
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = 6
  ctx.beginPath()
  ctx.arc(-4, -34, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(5, -32, 6.2, 0, Math.PI * 2)
  ctx.fill()
  if (t <= 0.7) {
    ctx.beginPath()
    ctx.arc(0, -40, 5.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.shadowBlur = 0
  ctx.restore()

  // arm poses: grab → wind → throw
  let hugX = -4
  let hugY = -34
  let throwX = 18
  let throwY = -58
  let showHeld = g.holdingBall
  if (t > 0.72) {
    const k = (t - 0.72) / 0.28
    throwX = -2 + k * 10
    throwY = -36 - k * 6
    showHeld = false
  } else if (t > 0.38) {
    const k = (t - 0.38) / 0.34
    throwX = 10 + (1 - k) * 16
    throwY = -48 - (1 - k) * 26
    showHeld = true
  } else if (t > 0) {
    const k = t / 0.38
    throwX = 26 - (1 - k) * 8
    throwY = -72 + (1 - k) * 38
    showHeld = k > 0.55
  }

  // hug arm (black sleeve + white glove)
  ctx.strokeStyle = '#1a1d22'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-12, -50)
  ctx.lineTo(hugX, hugY)
  ctx.stroke()
  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.arc(hugX, hugY, 5, 0, Math.PI * 2)
  ctx.fill()

  // throw arm
  ctx.strokeStyle = '#1a1d22'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(11, -52)
  ctx.lineTo(throwX, throwY)
  ctx.stroke()
  ctx.fillStyle = '#f4f4f4'
  ctx.beginPath()
  ctx.arc(throwX + 1, throwY - 1, 5, 0, Math.PI * 2)
  ctx.fill()
  if (showHeld) {
    ctx.fillStyle = '#fff'
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc(throwX + 3, throwY - 2, 6.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }

  // twin braids + red bows
  ctx.strokeStyle = '#6b4a2f'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-12, -76)
  ctx.quadraticCurveTo(-17, -60, -12, -44)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(12, -76)
  ctx.quadraticCurveTo(17, -60, 12, -44)
  ctx.stroke()
  ctx.fillStyle = '#6b4a2f'
  for (const [bx, by] of [
    [-14, -62],
    [-12, -52],
    [14, -62],
    [12, -52],
  ] as const) {
    ctx.beginPath()
    ctx.arc(bx, by, 3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#d6303a'
  ctx.beginPath()
  ctx.arc(-12, -44, 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(12, -44, 3.2, 0, Math.PI * 2)
  ctx.fill()

  // face — hand-drawn only (photo crop of full ski shot looks muddy in the tiny oval)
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

  // white cat-ear beanie
  ctx.fillStyle = '#f4f6f8'
  ctx.beginPath()
  ctx.moveTo(-13, -73.5)
  ctx.quadraticCurveTo(-14, -90, 2, -91)
  ctx.quadraticCurveTo(18, -90, 17, -73.5)
  ctx.quadraticCurveTo(2, -79, -13, -73.5)
  ctx.closePath()
  ctx.fill()
  // cat ears
  ctx.beginPath()
  ctx.arc(-8.5, -88, 5.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -88, 5.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f2a9b6'
  ctx.beginPath()
  ctx.arc(-8.5, -88, 2.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9, -88, 2.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffd369'
  ctx.beginPath()
  ctx.arc(-13, -84, 2, 0, Math.PI * 2)
  ctx.fill()

  // blue reflective goggles
  ctx.fillStyle = '#3f7fb8'
  ctx.beginPath()
  ctx.ellipse(2, -71.5, 11.5, 5.4, 0, 0, Math.PI * 2)
  ctx.fill()
  const lens = ctx.createLinearGradient(-6, -74, 12, -68)
  lens.addColorStop(0, 'rgba(160,240,255,0.85)')
  lens.addColorStop(0.45, 'rgba(60,160,220,0.75)')
  lens.addColorStop(1, 'rgba(40,100,160,0.7)')
  ctx.fillStyle = lens
  ctx.beginPath()
  ctx.ellipse(2, -71.5, 9.5, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.55)'
  ctx.beginPath()
  ctx.ellipse(-2, -73, 3, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#5a4680'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(-9, -71.5)
  ctx.lineTo(-14, -72.5)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(13, -71.5)
  ctx.lineTo(17, -72.5)
  ctx.stroke()

  // smile (readable under goggles)
  ctx.fillStyle = '#c9505f'
  ctx.beginPath()
  ctx.moveTo(-1.5, -61.2)
  ctx.quadraticCurveTo(2.5, -57.4, 7, -61.2)
  ctx.quadraticCurveTo(2.5, -60, -1.5, -61.2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(255,150,160,.4)'
  ctx.beginPath()
  ctx.ellipse(-5.5, -64, 2.2, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(10, -64, 2.2, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/** 更可爱的雪人：大头、腮红、围巾飘带、轻晃 */
export function drawSnowman(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1,
  time = 0,
) {
  const s = Math.min(1.2, scale)
  const bounce = Math.sin(time * 2.2) * 1.6
  const sway = Math.sin(time * 1.4) * 0.04
  const armWave = Math.sin(time * 2.6) * 0.22

  ctx.save()
  ctx.translate(x, groundY + bounce)
  ctx.rotate(sway)
  ctx.scale(s, s)

  ctx.fillStyle = 'rgba(40, 70, 100, 0.16)'
  ctx.beginPath()
  ctx.ellipse(0, 4, 28, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.shadowColor = 'rgba(200, 230, 255, 0.55)'
  ctx.shadowBlur = 14

  const body = ctx.createRadialGradient(-6, -28, 4, 0, -22, 28)
  body.addColorStop(0, '#ffffff')
  body.addColorStop(1, '#d9e8f4')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(0, -22, 27, 0, Math.PI * 2)
  ctx.fill()

  const mid = ctx.createRadialGradient(-4, -54, 3, 0, -50, 20)
  mid.addColorStop(0, '#ffffff')
  mid.addColorStop(1, '#e2eef8')
  ctx.fillStyle = mid
  ctx.beginPath()
  ctx.arc(0, -50, 19, 0, Math.PI * 2)
  ctx.fill()

  const head = ctx.createRadialGradient(-3, -82, 2, 0, -78, 16)
  head.addColorStop(0, '#ffffff')
  head.addColorStop(1, '#e8f2fa')
  ctx.fillStyle = head
  ctx.beginPath()
  ctx.arc(0, -78, 15.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.strokeStyle = '#8a6238'
  ctx.lineWidth = 2.8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-17, -52)
  ctx.quadraticCurveTo(-28, -58 - armWave * 20, -40, -48 + armWave * 10)
  ctx.moveTo(-40, -48 + armWave * 10)
  ctx.lineTo(-46, -54 + armWave * 8)
  ctx.moveTo(-40, -48 + armWave * 10)
  ctx.lineTo(-47, -44)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(17, -52)
  ctx.quadraticCurveTo(30, -60 + armWave * 18, 42, -46 - armWave * 12)
  ctx.moveTo(42, -46 - armWave * 12)
  ctx.lineTo(48, -52)
  ctx.moveTo(42, -46 - armWave * 12)
  ctx.lineTo(49, -42)
  ctx.stroke()

  ctx.fillStyle = '#e74c4c'
  ctx.beginPath()
  ctx.ellipse(0, -64, 17, 5.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.translate(10, -60)
  ctx.rotate(0.25 + Math.sin(time * 2) * 0.12)
  ctx.fillStyle = '#e74c4c'
  snowRoundRect(ctx, -3, 0, 8, 22, 3)
  ctx.fill()
  ctx.fillStyle = '#fff'
  for (let i = 0; i < 3; i++) ctx.fillRect(-2 + i * 3, 18, 1.5, 5)
  ctx.restore()
  ctx.fillStyle = '#c0392b'
  ctx.beginPath()
  ctx.arc(6, -62, 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#2c2c2c'
  for (const [bx, by, br] of [
    [0, -48, 2.4],
    [0, -36, 2.2],
    [0, -24, 2],
  ] as const) {
    ctx.beginPath()
    ctx.arc(bx, by, br, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = 'rgba(255, 150, 170, 0.45)'
  ctx.beginPath()
  ctx.ellipse(-8, -76, 3.2, 2.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(8, -76, 3.2, 2.2, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.arc(-5, -80, 2.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(5, -80, 2.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(-4.2, -80.8, 0.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(5.8, -80.8, 0.9, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ff8f4a'
  ctx.beginPath()
  ctx.moveTo(0, -77)
  ctx.lineTo(11, -75.5)
  ctx.lineTo(0, -74)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#e87430'
  ctx.beginPath()
  ctx.arc(0, -75.5, 1.6, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#5a4038'
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(0, -73, 5.5, 0.2, Math.PI - 0.2)
  ctx.stroke()

  // hat sits ON TOP of head (head top ≈ -93.5), not over the face
  ctx.save()
  ctx.translate(0, -98)
  ctx.rotate(-0.1)
  ctx.fillStyle = '#2a2a2a'
  // brim
  ctx.beginPath()
  ctx.ellipse(0, 6, 16, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()
  // crown
  ctx.fillRect(-7.5, -14, 15, 18)
  ctx.beginPath()
  ctx.ellipse(0, -14, 7.5, 2.4, 0, 0, Math.PI * 2)
  ctx.fill()
  // red band
  ctx.fillStyle = '#e74c4c'
  ctx.fillRect(-7.5, -2, 15, 3.5)
  // holly
  ctx.fillStyle = '#3f9d63'
  ctx.beginPath()
  ctx.arc(-5.5, -1, 2.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-2.5, -3, 2.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e74c4c'
  ctx.beginPath()
  ctx.arc(-4, -1.5, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.globalAlpha = 0.4 + Math.abs(Math.sin(time * 3)) * 0.5
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.beginPath()
  ctx.arc(-22, -70, 1.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(20, -88, 1.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.restore()
}

function snowRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}
