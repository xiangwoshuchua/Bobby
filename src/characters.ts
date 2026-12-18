import type { PhotoPack } from './photos'

const CREAM = '#f6efe6'
const SEAL = '#4a3228'
const SEAL_DEEP = '#2a1a14'
const KHAKI = '#c9ad78'
const KHAKI_DARK = '#8f7550'
const PINK_PAD = '#f5a9c0'
const HELMET = '#f7f8fb'

export type CatState = {
  x: number
  y: number
  /** 1 = moving/looking right, -1 = left */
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
  armAngle: number
}

/**
 * Fig.4 style: seal-point ragdoll, blue eyes, red cape + bow/bell.
 * Sprite faces RIGHT by default (head on +x).
 */
export function drawRagdollCat(
  ctx: CanvasRenderingContext2D,
  cat: CatState,
  _photos: PhotoPack,
  scale = 1,
) {
  const { x, y, facing, walkPhase, bob } = cat
  ctx.save()
  ctx.translate(x, y + Math.sin(bob) * 2)
  // facing 1 → right; sprite is drawn facing right
  ctx.scale(facing * scale, scale)

  ctx.fillStyle = 'rgba(8, 16, 28, 0.2)'
  ctx.beginPath()
  ctx.ellipse(2, 22, 42, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  const swing = Math.sin(walkPhase) * 0.28
  drawCatLeg(ctx, -16, 8, swing)
  drawCatLeg(ctx, -4, 8, -swing * 0.9)
  drawCatLeg(ctx, 10, 8, swing * 0.85)
  drawCatLeg(ctx, 22, 8, -swing)

  // fluffy body (cream) — drawn first, cape sits on top cleanly
  const body = ctx.createRadialGradient(-4, -4, 6, 0, 2, 40)
  body.addColorStop(0, '#fffaf5')
  body.addColorStop(0.55, CREAM)
  body.addColorStop(1, '#e5d4c0')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.ellipse(0, 2, 34, 24, 0, 0, Math.PI * 2)
  ctx.fill()

  // chest ruff
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.beginPath()
  ctx.ellipse(10, 6, 14, 13, 0.15, 0, Math.PI * 2)
  ctx.fill()

  // red CAPE (behind head, over body — no sweater clipping into fur)
  ctx.save()
  ctx.translate(-4, -6)
  ctx.fillStyle = '#e53935'
  ctx.beginPath()
  ctx.moveTo(-6, -4)
  ctx.quadraticCurveTo(-28, 4, -30, 28)
  ctx.quadraticCurveTo(-4, 34, 22, 26)
  ctx.quadraticCurveTo(26, 8, 8, -2)
  ctx.closePath()
  ctx.fill()

  // white fur trim on cape hem
  ctx.strokeStyle = '#f8f4ee'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-28, 26)
  ctx.quadraticCurveTo(-4, 34, 20, 24)
  ctx.stroke()

  // green tree patch
  ctx.fillStyle = '#2e8b4f'
  ctx.beginPath()
  ctx.moveTo(-8, 4)
  ctx.lineTo(0, 18)
  ctx.lineTo(-16, 18)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#8b5a2b'
  ctx.fillRect(-10, 17, 4, 5)
  ctx.restore()

  // seal-point tail (behind, left)
  ctx.save()
  ctx.translate(-30, 4)
  ctx.rotate(0.6 + Math.sin(walkPhase * 0.8) * 0.25)
  const tail = ctx.createLinearGradient(0, 0, -40, 0)
  tail.addColorStop(0, CREAM)
  tail.addColorStop(0.45, '#c9a888')
  tail.addColorStop(1, SEAL_DEEP)
  ctx.strokeStyle = tail
  ctx.lineWidth = 13
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-16, -14, -38, -4)
  ctx.stroke()
  ctx.restore()

  // head (on the RIGHT — facing right)
  ctx.save()
  ctx.translate(28, -20)

  drawSealEar(ctx, -12, -14, -0.25)
  drawSealEar(ctx, 10, -14, 0.3)

  const head = ctx.createRadialGradient(-2, 0, 4, 0, 2, 20)
  head.addColorStop(0, '#fffaf4')
  head.addColorStop(0.5, CREAM)
  head.addColorStop(1, '#dfceb9')
  ctx.fillStyle = head
  ctx.beginPath()
  ctx.ellipse(0, 0, 19, 17, 0, 0, Math.PI * 2)
  ctx.fill()

  // seal mask
  ctx.fillStyle = SEAL
  ctx.beginPath()
  ctx.ellipse(-6, -1, 9, 8.5, -0.1, 0, Math.PI * 2)
  ctx.ellipse(6, -1, 9, 8.5, 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 0.55
  ctx.beginPath()
  ctx.ellipse(0, -2, 13, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  // white blaze / muzzle
  ctx.fillStyle = '#fff8f2'
  ctx.beginPath()
  ctx.moveTo(0, -1)
  ctx.quadraticCurveTo(-7, 5, -7, 10)
  ctx.quadraticCurveTo(0, 14, 7, 10)
  ctx.quadraticCurveTo(7, 5, 0, -1)
  ctx.fill()

  // bright blue eyes (fig.4)
  drawBlueEye(ctx, -6, -1)
  drawBlueEye(ctx, 6, -1)

  // nose + mouth
  ctx.fillStyle = '#e89aa8'
  ctx.beginPath()
  ctx.moveTo(0, 5)
  ctx.lineTo(-2.2, 7.2)
  ctx.lineTo(2.2, 7.2)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#6b4a3a'
  ctx.lineWidth = 1.15
  ctx.beginPath()
  ctx.moveTo(0, 7.2)
  ctx.quadraticCurveTo(-3.5, 10, -6, 8)
  ctx.moveTo(0, 7.2)
  ctx.quadraticCurveTo(3.5, 10, 6, 8)
  ctx.stroke()

  // snow flecks
  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  for (const [dx, dy, r] of [
    [-9, -9, 1.2],
    [5, -11, 1],
    [10, 2, 1.1],
  ] as const) {
    ctx.beginPath()
    ctx.arc(dx, dy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // red bow + gold bell at neck (over cape collar, under chin)
  ctx.save()
  ctx.translate(14, -6)
  ctx.fillStyle = '#c62828'
  // left loop
  ctx.beginPath()
  ctx.ellipse(-7, 0, 7, 5, -0.3, 0, Math.PI * 2)
  ctx.fill()
  // right loop
  ctx.beginPath()
  ctx.ellipse(7, 0, 7, 5, 0.3, 0, Math.PI * 2)
  ctx.fill()
  // knot
  ctx.beginPath()
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2)
  ctx.fill()
  // tails
  ctx.beginPath()
  ctx.moveTo(-2, 2)
  ctx.lineTo(-6, 12)
  ctx.lineTo(0, 6)
  ctx.lineTo(6, 12)
  ctx.lineTo(2, 2)
  ctx.fill()
  // bell
  ctx.fillStyle = '#e6b422'
  ctx.beginPath()
  ctx.arc(0, 10, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c4921a'
  ctx.fillRect(-1.2, 5, 2.4, 3)
  ctx.beginPath()
  ctx.arc(0, 11.5, 1.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.restore()
}

function drawBlueEye(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#7ec8f5'
  ctx.beginPath()
  ctx.ellipse(x, y, 3.4, 4.2, 0, 0, Math.PI * 2)
  ctx.fill()
  const iris = ctx.createRadialGradient(x - 0.5, y - 0.5, 0.5, x, y, 3)
  iris.addColorStop(0, '#e8f7ff')
  iris.addColorStop(0.45, '#4aa3e0')
  iris.addColorStop(1, '#1a5f9a')
  ctx.fillStyle = iris
  ctx.beginPath()
  ctx.ellipse(x, y, 2.4, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a120e'
  ctx.beginPath()
  ctx.ellipse(x, y, 1.1, 1.6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x - 0.9, y - 1.2, 0.85, 0, Math.PI * 2)
  ctx.fill()
}

function drawCatLeg(ctx: CanvasRenderingContext2D, x: number, y: number, swing: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(swing)
  const g = ctx.createLinearGradient(0, 0, 0, 22)
  g.addColorStop(0, CREAM)
  g.addColorStop(0.55, '#e8d5c2')
  g.addColorStop(1, SEAL_DEEP)
  ctx.fillStyle = g
  roundRect(ctx, -5, 0, 10, 20, 5)
  ctx.fill()
  ctx.fillStyle = SEAL_DEEP
  ctx.beginPath()
  ctx.ellipse(0, 19, 5.5, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawSealEar(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.fillStyle = SEAL_DEEP
  ctx.beginPath()
  ctx.moveTo(0, 9)
  ctx.lineTo(-7.5, -9)
  ctx.lineTo(7.5, -9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d9a090'
  ctx.beginPath()
  ctx.moveTo(0, 5)
  ctx.lineTo(-3.2, -4)
  ctx.lineTo(3.2, -4)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/**
 * Fig.5 style: anime skier girl, big smile, cat-ear helmet,
 * khaki overalls + bear patch, hugging snowballs + throwing arm.
 * Sprite faces RIGHT by default.
 */
export function drawSkierGirl(
  ctx: CanvasRenderingContext2D,
  skier: SkierState,
  _photos: PhotoPack,
  scale = 1,
) {
  const { x, y, facing, walkPhase, throwT, armAngle } = skier
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facing * scale, scale)

  ctx.fillStyle = 'rgba(8, 16, 28, 0.18)'
  ctx.beginPath()
  ctx.ellipse(0, 50, 34, 9, 0, 0, Math.PI * 2)
  ctx.fill()

  const leg = Math.sin(walkPhase) * 0.28
  drawLeg(ctx, -10, 22, leg)
  drawLeg(ctx, 10, 22, -leg)

  // black shirt
  ctx.fillStyle = '#1c1f25'
  roundRect(ctx, -16, -18, 32, 30, 11)
  ctx.fill()

  // khaki overalls
  ctx.fillStyle = KHAKI
  roundRect(ctx, -15, -2, 30, 28, 8)
  ctx.fill()
  ctx.fillStyle = KHAKI_DARK
  ctx.fillRect(-3, -18, 6, 18)
  ctx.beginPath()
  ctx.arc(-10, -16, 3.5, 0, Math.PI * 2)
  ctx.arc(10, -16, 3.5, 0, Math.PI * 2)
  ctx.fill()

  // small bear patch on pocket
  drawBearPatch(ctx, 0, 10)

  drawKneePad(ctx, -12, 34)
  drawKneePad(ctx, 11, 34)

  // snowball pile in arms
  const hug = 1 - Math.min(1, throwT)
  ctx.save()
  ctx.globalAlpha = 0.45 + hug * 0.55
  ctx.translate(-6, 6)
  for (const [dx, dy, r] of [
    [-6, 2, 8],
    [5, -2, 7],
    [2, 10, 6.5],
    [-8, 11, 6],
    [0, 4, 5.5],
  ] as const) {
    ctx.fillStyle = '#f3f8fc'
    ctx.beginPath()
    ctx.arc(dx, dy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(140,170,195,0.4)'
    ctx.stroke()
  }
  ctx.restore()

  // hug arm (front) + raised throw arm
  drawArm(ctx, -18, -4, 0.85 + Math.sin(walkPhase) * 0.08, false)
  const throwAngle = -2.1 - armAngle * 0.9
  drawArm(ctx, 16, -12, throwAngle, true)

  // head
  ctx.save()
  ctx.translate(0, -34)

  drawBraid(ctx, -16, 10, -0.32 + Math.sin(walkPhase) * 0.06)
  drawBraid(ctx, 16, 10, 0.32 - Math.sin(walkPhase) * 0.06)

  ctx.fillStyle = '#f0c7b0'
  roundRect(ctx, -4.5, 12, 9, 8, 3)
  ctx.fill()

  // face
  ctx.fillStyle = '#f6d0bc'
  ctx.beginPath()
  ctx.ellipse(0, 4, 14, 15, 0, 0, Math.PI * 2)
  ctx.fill()

  // anime eyes (goggles sit higher on forehead so smile/eyes read)
  drawAnimeEye(ctx, -5.5, 2)
  drawAnimeEye(ctx, 5.5, 2)

  // brows
  ctx.strokeStyle = '#5a3a28'
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-8.5, -2)
  ctx.quadraticCurveTo(-5.5, -4, -2.5, -2.2)
  ctx.moveTo(2.5, -2.2)
  ctx.quadraticCurveTo(5.5, -4, 8.5, -2)
  ctx.stroke()

  // blush
  ctx.fillStyle = 'rgba(240, 130, 140, 0.42)'
  ctx.beginPath()
  ctx.ellipse(-9.5, 8, 3.6, 2.3, 0, 0, Math.PI * 2)
  ctx.ellipse(9.5, 8, 3.6, 2.3, 0, 0, Math.PI * 2)
  ctx.fill()

  // big smile (fig.5)
  ctx.strokeStyle = '#c45b6a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-5.5, 11)
  ctx.quadraticCurveTo(0, 17, 5.5, 11)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255, 180, 190, 0.35)'
  ctx.beginPath()
  ctx.moveTo(-4, 12)
  ctx.quadraticCurveTo(0, 16, 4, 12)
  ctx.quadraticCurveTo(0, 14, -4, 12)
  ctx.fill()

  // white cat-ear helmet
  ctx.fillStyle = HELMET
  ctx.beginPath()
  ctx.ellipse(0, -6, 17.5, 13.5, 0, Math.PI * 1.08, -0.08, true)
  ctx.quadraticCurveTo(17, 4, 12, 6)
  ctx.lineTo(-12, 6)
  ctx.quadraticCurveTo(-17, 4, -17, -6)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(180,190,205,0.7)'
  ctx.lineWidth = 1.1
  ctx.stroke()

  drawHelmetEar(ctx, -11, -17, -0.2)
  drawHelmetEar(ctx, 11, -17, 0.2)

  // gold bells
  ctx.fillStyle = '#e6b422'
  ctx.beginPath()
  ctx.arc(-11, -24, 2.3, 0, Math.PI * 2)
  ctx.arc(11, -24, 2.3, 0, Math.PI * 2)
  ctx.fill()

  // goggles resting on forehead (above eyes)
  ctx.fillStyle = 'rgba(25, 40, 60, 0.9)'
  roundRect(ctx, -12, -8, 24, 8, 3.5)
  ctx.fill()
  const lens = ctx.createLinearGradient(-10, -8, 10, 0)
  lens.addColorStop(0, '#9be7ff')
  lens.addColorStop(0.45, '#3aa0d8')
  lens.addColorStop(1, '#4fd0a8')
  ctx.fillStyle = lens
  roundRect(ctx, -10.5, -7, 9, 6, 2.5)
  ctx.fill()
  roundRect(ctx, 1.5, -7, 9, 6, 2.5)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.fillRect(-9.5, -6, 3, 1.8)
  ctx.fillRect(2.5, -6, 3, 1.8)

  // purple strap
  ctx.strokeStyle = '#6b4a9a'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-15, -4)
  ctx.quadraticCurveTo(0, -10, 15, -4)
  ctx.stroke()

  ctx.restore()
  ctx.restore()
}

function drawAnimeEye(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.ellipse(x, y, 3.6, 4.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5b3a28'
  ctx.beginPath()
  ctx.ellipse(x, y + 0.4, 2.4, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a120e'
  ctx.beginPath()
  ctx.ellipse(x, y + 0.6, 1.2, 1.8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x - 0.9, y - 1, 0.9, 0, Math.PI * 2)
  ctx.arc(x + 1.1, y + 0.8, 0.45, 0, Math.PI * 2)
  ctx.fill()
}

function drawBearPatch(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = '#d4b896'
  ctx.beginPath()
  ctx.ellipse(0, 0, 7, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-5, -4.5, 2.6, 0, Math.PI * 2)
  ctx.arc(5, -4.5, 2.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a2a20'
  ctx.beginPath()
  ctx.arc(-2.2, -0.5, 0.9, 0, Math.PI * 2)
  ctx.arc(2.2, -0.5, 0.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0e6d8'
  ctx.beginPath()
  ctx.ellipse(0, 2.2, 3, 2.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a2a20'
  ctx.beginPath()
  ctx.ellipse(0, 1.6, 1.2, 0.8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawLeg(ctx: CanvasRenderingContext2D, x: number, y: number, swing: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(swing)
  ctx.fillStyle = KHAKI
  roundRect(ctx, -7, 0, 14, 26, 6)
  ctx.fill()
  ctx.fillStyle = '#2a3340'
  roundRect(ctx, -8, 22, 17, 14, 5)
  ctx.fill()
  ctx.fillStyle = '#3f7fb8'
  ctx.fillRect(-8, 30, 17, 3)
  ctx.restore()
}

function drawKneePad(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = PINK_PAD
  ctx.beginPath()
  ctx.ellipse(0, 1, 8.5, 7.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-6, -3)
  ctx.lineTo(-10, -12)
  ctx.lineTo(-1, -5)
  ctx.closePath()
  ctx.moveTo(6, -3)
  ctx.lineTo(10, -12)
  ctx.lineTo(1, -5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#fff0f5'
  ctx.beginPath()
  ctx.moveTo(-6.5, -5)
  ctx.lineTo(-8.5, -10)
  ctx.lineTo(-3, -6)
  ctx.closePath()
  ctx.moveTo(6.5, -5)
  ctx.lineTo(8.5, -10)
  ctx.lineTo(3, -6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a3a28'
  ctx.beginPath()
  ctx.arc(-2.8, 0, 1.1, 0, Math.PI * 2)
  ctx.arc(2.8, 0, 1.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e88aa0'
  ctx.beginPath()
  ctx.ellipse(0, 3, 2, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  holdingBall: boolean,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = '#1c1f25'
  roundRect(ctx, -5, 0, 10, 22, 5)
  ctx.fill()
  ctx.fillStyle = '#f4f6f8'
  ctx.beginPath()
  ctx.ellipse(0, 26, 7, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  if (holdingBall) {
    ctx.fillStyle = '#eef5fb'
    ctx.beginPath()
    ctx.arc(0, 14, 7.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(140,170,195,0.5)'
    ctx.stroke()
  }
  ctx.restore()
}

function drawBraid(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.fillStyle = '#7a5336'
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.ellipse(Math.sin(i * 1.1) * 1.2, i * 6.2, 4.2 - i * 0.2, 4.4, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#d6303a'
  ctx.beginPath()
  ctx.arc(0, 36, 3.2, 0, Math.PI * 2)
  ctx.fill()
  // bow tails
  ctx.beginPath()
  ctx.moveTo(-2, 36)
  ctx.lineTo(-7, 42)
  ctx.lineTo(-1, 38)
  ctx.lineTo(6, 42)
  ctx.lineTo(2, 36)
  ctx.fill()
  ctx.restore()
}

function drawHelmetEar(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.fillStyle = HELMET
  ctx.beginPath()
  ctx.moveTo(0, 8)
  ctx.lineTo(-7.5, -9)
  ctx.lineTo(7.5, -9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#f7b3c2'
  ctx.beginPath()
  ctx.moveTo(0, 3)
  ctx.lineTo(-3.2, -4.5)
  ctx.lineTo(3.2, -4.5)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function roundRect(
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

export function drawSnowman(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = 'rgba(8,16,28,0.16)'
  ctx.beginPath()
  ctx.ellipse(0, 48, 32, 9, 0, 0, Math.PI * 2)
  ctx.fill()

  for (const layer of [
    { cy: 26, r: 24 },
    { cy: 0, r: 18 },
    { cy: -22, r: 13 },
  ]) {
    const g = ctx.createRadialGradient(-5, layer.cy - 5, 3, 0, layer.cy, layer.r)
    g.addColorStop(0, '#fff')
    g.addColorStop(1, '#d9e4ef')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, layer.cy, layer.r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = '#2a2a2a'
  for (const by of [16, 26, 36]) {
    ctx.beginPath()
    ctx.arc(0, by, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(-4.5, -24, 1.8, 0, Math.PI * 2)
  ctx.arc(4.5, -24, 1.8, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#e8712e'
  ctx.beginPath()
  ctx.moveTo(0, -20)
  ctx.lineTo(12, -18)
  ctx.lineTo(0, -16)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#c62828'
  roundRect(ctx, -14, -12, 28, 7, 3)
  ctx.fill()
  ctx.fillRect(9, -8, 7, 18)

  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(-11, -44, 22, 5)
  ctx.fillRect(-7, -56, 14, 14)
  ctx.fillStyle = '#c62828'
  ctx.fillRect(-7, -46, 14, 3)
  ctx.restore()
}
