import * as THREE from 'three'
import { fbm, grayTexture, heightFromCanvas, makeCanvas, mottle, normalTexture, once, toTexture, valueNoise } from '../lib/procedural'
import { seededRng } from '../lib/rng'

type Ctx = CanvasRenderingContext2D
type P = [number, number]

export interface Surface { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture }

const TAU = Math.PI * 2

function leaf(ctx: Ctx, x: number, y: number, angle: number, len: number, wide: number, fill: string, vein?: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(len * 0.28, -wide, len * 0.72, -wide * 0.8, len, 0)
  ctx.bezierCurveTo(len * 0.72, wide * 0.55, len * 0.28, wide * 0.7, 0, 0)
  ctx.fillStyle = fill
  ctx.fill()
  if (vein) {
    ctx.strokeStyle = vein
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(len * 0.06, 0)
    ctx.quadraticCurveTo(len * 0.5, -wide * 0.16, len * 0.92, 0)
    ctx.stroke()
  }
  ctx.restore()
}

function curve(ctx: Ctx, pts: P[]) {
  ctx.beginPath()
  ctx.moveTo(...pts[0])
  for (let i = 1; i < pts.length - 1; i++) {
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
  }
  ctx.lineTo(...pts[pts.length - 1])
  ctx.stroke()
}

/* Floor */

export const terrazzo = once((): Surface => {
  const S = 1024
  const { canvas, ctx } = makeCanvas(S)
  const rough = makeCanvas(S)
  const r = seededRng(77)
  ctx.fillStyle = '#E3A3B3'
  ctx.fillRect(0, 0, S, S)
  mottle(ctx, fbm(512, 4, 5, 3), 512, 0.085)
  rough.ctx.fillStyle = '#5c5c5c'
  rough.ctx.fillRect(0, 0, S, S)
  const inks = ['#F6E7D8', '#F2C9CE', '#C97F95', '#A76C8B', '#FBF3E6', '#8E9E7B', '#D9A95C', '#7D5680']
  const chip = (x: number, y: number, size: number, ink: string, shine: number) => {
    const n = 5 + Math.floor(r() * 3), a0 = r() * TAU, stretch = 0.6 + r() * 0.5
    const pts = Array.from({ length: n }, (_, i): P => {
      const a = (i / n) * TAU + (r() - 0.5) * 0.7, l = size * (0.62 + r() * 0.5)
      const px = Math.cos(a) * l, py = Math.sin(a) * l * stretch
      return [px * Math.cos(a0) - py * Math.sin(a0), px * Math.sin(a0) + py * Math.cos(a0)]
    })
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      if (x + ox < -20 || x + ox > S + 20 || y + oy < -20 || y + oy > S + 20) continue
      for (const [c, style] of [[ctx, ink], [rough.ctx, `rgb(${shine},${shine},${shine})`]] as const) {
        c.fillStyle = style
        c.beginPath()
        pts.forEach(([px, py], i) => (i ? c.lineTo(x + ox + px, y + oy + py) : c.moveTo(x + ox + px, y + oy + py)))
        c.closePath()
        c.fill()
      }
    }
  }
  for (let i = 0; i < 2600; i++) chip(r() * S, r() * S, 0.8 + r() * 2, inks[Math.floor(r() * 5)], 70)
  for (let i = 0; i < 620; i++) chip(r() * S, r() * S, 3 + r() ** 3 * 13, inks[Math.floor(r() * inks.length)], 40 + r() * 45)
  const wear = fbm(256, 5, 4, 19)
  const opt = { repeat: [4, 4] as P }
  return {
    map: toTexture(canvas, { srgb: true, ...opt }),
    normalMap: normalTexture(wear, 256, 1.2, opt),
    roughnessMap: (mottle(rough.ctx, fbm(512, 5, 4, 8), 512, 0.35), toTexture(rough.canvas, opt)),
  }
})

/* Walls */

function lily(ctx: Ctx, x: number, y: number, angle: number, s: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.lineWidth = 2.6
  ctx.strokeStyle = '#C79A4E'
  for (const [a, fill, len] of [[-0.62, '#D98A9E', 1], [0.62, '#D98A9E', 1], [-0.3, '#EBAFB9', 1.12], [0.3, '#EBAFB9', 1.12], [0, '#F6D3CF', 1.2]] as const) {
    ctx.save()
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-s * 0.32, -s * 0.4, -s * 0.2, -s * 0.86 * len, 0, -s * len)
    ctx.bezierCurveTo(s * 0.2, -s * 0.86 * len, s * 0.32, -s * 0.4, 0, 0)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(0, 0, s * 0.13, s * 0.18, 0, 0, TAU)
  ctx.fillStyle = '#6E8A5C'
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

/** One 36-degree bay. Windows sit on the seam, so the lily tree grows up the pier between them. */
export const wallMural = once((): Surface => {
  const W = 1024, H = 1024
  const { canvas, ctx } = makeCanvas(W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#8D6699')
  g.addColorStop(0.45, '#A783AF')
  g.addColorStop(1, '#B794B8')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  mottle(ctx, fbm(512, 4, 5, 31), 512, 0.07)
  mottle(ctx, valueNoise(512, 256, 12), 512, 0.035)
  for (const m of [1, -1]) {
    ctx.save()
    ctx.translate(W / 2, 0)
    ctx.scale(m, 1)
    ctx.lineCap = 'round'
    for (const [color, extra] of [['#C79A4E', 4], ['#6E8A5C', 0]] as const) {
      ctx.strokeStyle = color
      const line = (w: number, pts: P[]) => { ctx.lineWidth = w + extra; curve(ctx, pts) }
      line(9, [[10, 840], [34, 720], [2, 610], [26, 480], [96, 360], [118, 240], [60, 150]])
      line(6, [[14, 640], [92, 590], [150, 510], [132, 430], [90, 440]])
      line(6, [[62, 400], [170, 330], [262, 210], [400, 120], [512, 96]])
      line(4, [[250, 226], [300, 236], [330, 214], [318, 190], [298, 200]])
      line(4, [[20, 750], [88, 730], [120, 690], [100, 660]])
    }
    ctx.lineWidth = 2
    for (const [x, y, a, l] of [[30, 700, -0.5, 84], [22, 560, 2.5, 60], [80, 590, 0.6, 74], [140, 480, 1.2, 60], [170, 326, 0.75, 86], [230, 246, 2.2, 66], [350, 148, 0.8, 74], [440, 108, 1.9, 58], [110, 300, 2.7, 62], [66, 740, 0.3, 64]] as const) {
      leaf(ctx, x, y, a, l, l * 0.24, '#7F9A69', '#C79A4E')
    }
    lily(ctx, 62, 160, -0.35, 92)
    lily(ctx, 92, 446, -0.95, 60)
    lily(ctx, 300, 204, -0.5, 48)
    lily(ctx, 100, 664, -0.6, 46)
    ctx.restore()
  }
  const plaster = fbm(512, 14, 4, 41)
  return {
    map: toTexture(canvas, { srgb: true, repeat: [10, 1] }),
    normalMap: normalTexture(plaster, 512, 2.2, { repeat: [20, 2] }),
    roughnessMap: grayTexture(plaster, 512, 0.68, 0.92, { repeat: [20, 2] }),
  }
})

/** Reeded plum timber used for the dado and the banquette plinth. One tile is eight reeds. */
export const reeding = once((): Surface => {
  const W = 256, H = 256
  const { canvas, ctx } = makeCanvas(W, H)
  const grain = fbm(W, 6, 4, 14)
  const height = new Float32Array(W * H)
  const img = ctx.createImageData(W, H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = ((x / W) * 8) % 1, i = y * W + x
    const round = Math.sqrt(Math.max(0, 1 - (f * 2 - 1) ** 2))
    const streak = grain[(((y >> 3) * W) + x) % (W * H)]
    height[i] = round * 0.92 + streak * 0.08
    const k = 0.42 + round * 0.52 + (streak - 0.5) * 0.34
    img.data.set([112 * k, 62 * k, 126 * k, 255], i * 4)
  }
  ctx.putImageData(img, 0, 0)
  return {
    map: toTexture(canvas, { srgb: true }),
    normalMap: normalTexture(height, W, 9),
    roughnessMap: grayTexture(grain, W, 0.38, 0.62),
  }
})

export const wood = once((): Surface => {
  const W = 512
  const { canvas, ctx } = makeCanvas(W)
  const warp = fbm(W, 3, 3, 90), fine = valueNoise(W, 256, 7)
  const height = new Float32Array(W * W)
  const img = ctx.createImageData(W, W)
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    const ring = Math.sin((x / W) * TAU * 7 + warp[i] * 13)
    const h = 0.5 + ring * 0.22 + (fine[((y >> 4) * W + x) % (W * W)] - 0.5) * 0.42
    height[i] = h
    const k = 0.64 + h * 0.52
    img.data.set([98 * k, 50 * k, 108 * k, 255], i * 4)
  }
  ctx.putImageData(img, 0, 0)
  return {
    map: toTexture(canvas, { srgb: true }),
    normalMap: normalTexture(height, W, 1.8),
    roughnessMap: grayTexture(height, W, 0.3, 0.52),
  }
})

/* Textiles */

const pile = once(() => {
  const S = 512
  const crush = fbm(S, 4, 4, 55), fuzz = valueNoise(S, 256, 21), fuzz2 = valueNoise(S, 128, 22)
  return { S, crush, height: crush.map((v, i) => v * 0.45 + fuzz[i] * 0.35 + fuzz2[i] * 0.2) }
})

/** Neutral crushed-velvet pile. Colour comes from the material. */
export const velvet = once((): Surface => {
  const { S, crush, height } = pile()
  return {
    map: grayTexture(crush, S, 0.72, 1.06, { srgb: true }),
    normalMap: normalTexture(height, S, 2.6),
    roughnessMap: grayTexture(crush, S, 0.72, 1),
  }
})

/** Olive velvet that has had a hard life: bald patches, stains, a darned square, exposed weave. */
export const wornVelvet = once((): Surface => {
  const S = 1024
  const { canvas, ctx } = makeCanvas(S)
  const bump = makeCanvas(S)
  const r = seededRng(404)
  ctx.fillStyle = '#8F8740'
  ctx.fillRect(0, 0, S, S)
  mottle(ctx, fbm(512, 5, 5, 60), 512, 0.26)
  bump.ctx.fillStyle = '#8c8c8c'
  bump.ctx.fillRect(0, 0, S, S)
  mottle(bump.ctx, pile().height, 512, 0.5)
  for (let i = 0; i < 16; i++) {
    const x = r() * S, y = r() * S, s = 40 + r() * 110
    const g = ctx.createRadialGradient(x, y, s * 0.2, x, y, s)
    const stain = r() > 0.55
    g.addColorStop(0, stain ? 'rgba(58,36,40,0.42)' : 'rgba(196,180,122,0.5)')
    g.addColorStop(0.8, stain ? 'rgba(58,36,40,0.22)' : 'rgba(196,180,122,0.2)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - s, y - s, s * 2, s * 2)
    if (stain) continue
    ctx.strokeStyle = 'rgba(226,212,166,0.34)'
    ctx.lineWidth = 1.2
    for (let k = -s * 0.6; k < s * 0.6; k += 5) {
      const half = Math.sqrt(Math.max(0, (s * 0.6) ** 2 - k * k))
      ctx.beginPath()
      ctx.moveTo(x - half, y + k)
      ctx.lineTo(x + half, y + k + r() * 2)
      ctx.stroke()
    }
  }
  for (let i = 0; i < 13; i++) {
    const x = r() * S, y = i < 8 ? S * (0.38 + r() * 0.24) : r() * S, len = 34 + r() * 74, a = r() * Math.PI
    ctx.save()
    bump.ctx.save()
    for (const c of [ctx, bump.ctx]) {
      c.translate(x, y)
      c.rotate(a)
      c.beginPath()
      c.moveTo(-len / 2, 0)
      c.bezierCurveTo(-len / 5, -7 - r() * 8, len / 5, -5, len / 2, 0)
      c.bezierCurveTo(len / 5, 8, -len / 5, 9, -len / 2, 0)
      c.fillStyle = c === ctx ? '#2A1730' : '#000'
      c.fill()
    }
    ctx.strokeStyle = '#DCCB9A'
    ctx.lineWidth = 1.5
    for (let k = 0; k < 13; k++) {
      const sx = -len / 2 + (k / 12) * len
      ctx.beginPath()
      ctx.moveTo(sx, (r() - 0.5) * 10)
      ctx.quadraticCurveTo(sx + 5, (r() - 0.5) * 22, sx + (r() - 0.5) * 18, (r() - 0.5) * 34)
      ctx.stroke()
    }
    ctx.restore()
    bump.ctx.restore()
  }
  ctx.save()
  ctx.translate(262, 520)
  ctx.rotate(0.14)
  ctx.fillStyle = '#B5574B'
  ctx.fillRect(-62, -62, 124, 124)
  ctx.fillStyle = 'rgba(245,236,224,0.26)'
  for (let k = -62; k < 62; k += 24) { ctx.fillRect(k, -62, 9, 124); ctx.fillRect(-62, k, 124, 9) }
  ctx.strokeStyle = '#F0DDB2'
  ctx.lineWidth = 4
  ctx.setLineDash([13, 9])
  ctx.strokeRect(-55, -55, 110, 110)
  ctx.restore()
  const height = heightFromCanvas(bump.canvas)
  return {
    map: toTexture(canvas, { srgb: true }),
    normalMap: normalTexture(height, S, 3.4),
    roughnessMap: grayTexture(pile().crush, 512, 0.78, 1),
  }
})

export const pillowPrint = once(() => {
  const S = 512
  const { canvas, ctx } = makeCanvas(S)
  ctx.fillStyle = '#33502F'
  ctx.fillRect(0, 0, S, S)
  mottle(ctx, fbm(256, 5, 4, 70), 256, 0.18)
  ctx.lineWidth = 2
  for (const [flip, ox] of [[1, 0], [-1, S]] as const) {
    ctx.save()
    ctx.translate(ox, 0)
    ctx.scale(flip, 1)
    ctx.strokeStyle = '#C6A95C'
    ctx.lineWidth = 5
    curve(ctx, [[40, 500], [90, 380], [60, 260], [150, 150], [230, 70]])
    ctx.lineWidth = 2
    for (const [x, y, a, l] of [[62, 440, -0.3, 120], [80, 350, -2.6, 70], [68, 280, 0.2, 130], [110, 190, -2.3, 96], [160, 140, 0.5, 100], [210, 88, -2.1, 70]] as const) leaf(ctx, x, y, a, l, l * 0.25, '#5F8150', '#D8C07C')
    ctx.restore()
  }
  return toTexture(canvas, { srgb: true, clamp: true })
})

export const rug = once((): Surface => {
  const S = 1024, c = S / 2
  const { canvas, ctx } = makeCanvas(S)
  ctx.fillStyle = '#64805C'
  ctx.fillRect(0, 0, S, S)
  mottle(ctx, fbm(512, 6, 4, 81), 512, 0.13)
  const cream = '#EADBBB'
  ctx.lineCap = 'round'
  ctx.strokeStyle = cream
  ctx.translate(c, c)
  const ring = (r: number, w: number, color = cream) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke() }
  ring(492, 26, '#4B6646')
  ring(470, 6)
  ring(452, 2.5, '#C9A25A')
  ring(178, 5)
  for (let k = 0; k < 8; k++) {
    ctx.save()
    ctx.rotate((k / 8) * TAU)
    ctx.strokeStyle = cream
    ctx.lineWidth = 8
    curve(ctx, [[0, -182], [66, -240], [30, -330], [110, -396], [200, -388], [214, -332], [176, -320]])
    ctx.lineWidth = 6
    curve(ctx, [[34, -300], [-30, -330], [-74, -400], [-30, -436], [4, -414]])
    ctx.lineWidth = 2
    for (const [x, y, a, l, fill] of [[50, -250, -0.4, 84, cream], [32, -318, -2.5, 78, '#C9D0A4'], [84, -380, -1.1, 62, cream], [160, -400, 0.9, 66, '#C9D0A4'], [-60, -380, 2.4, 60, cream], [40, -345, 0.5, 74, cream]] as const) leaf(ctx, x, y, a, l, l * 0.27, fill)
    for (const [x, y, s] of [[180, -326, 15], [4, -416, 13]] as const) {
      ctx.fillStyle = '#DD8FA0'
      for (let p = 0; p < 5; p++) { ctx.beginPath(); ctx.arc(x + Math.cos((p / 5) * TAU) * s * 0.75, y + Math.sin((p / 5) * TAU) * s * 0.75, s * 0.66, 0, TAU); ctx.fill() }
      ctx.fillStyle = '#E8BC4E'
      ctx.beginPath()
      ctx.arc(x, y, s * 0.45, 0, TAU)
      ctx.fill()
    }
    leaf(ctx, 0, -40, -Math.PI / 2, 124, 30, k % 2 ? cream : '#C9D0A4')
    ctx.restore()
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const design = heightFromCanvas(canvas)
  const jitter = valueNoise(S, 128, 33), soft = fbm(S, 8, 3, 34)
  // Rows of hand-tufted knots, nudged off the grid so they never read as a screen pattern.
  const loops = design.map((_, i) => {
    const x = i % S, y = Math.floor(i / S), j = jitter[i] * 2.4
    return (0.5 + 0.5 * Math.sin((x / 8) * TAU + j + (Math.floor(y / 6) % 2) * Math.PI)) * (0.35 + 0.65 * Math.abs(Math.sin((y / 6) * Math.PI)))
  })
  const height = design.map((v, i) => v * 0.5 + loops[i] * 0.34 + soft[i] * 0.2)
  mottle(ctx, loops, S, 0.15)
  mottle(ctx, soft, S, 0.12)
  return {
    map: toTexture(canvas, { srgb: true, clamp: true }),
    normalMap: normalTexture(height, S, 3.2, { clamp: true }),
    roughnessMap: grayTexture(soft, S, 0.88, 1, { clamp: true }),
  }
})

/* Stained glass */

function rose(ctx: Ctx, x: number, y: number, s: number, hue: number, r: () => number) {
  const tones = [['#B93E66', '#D7607F', '#EE93A5', '#FBC9CB'], ['#C85C74', '#E88A9A', '#F7B7BB', '#FFE0D8'], ['#A64A86', '#C870A2', '#E5A0C4', '#F8D3E2']][hue % 3]
  ctx.lineJoin = 'round'
  for (let ring = 0; ring < 4; ring++) {
    const n = 7 - ring, rad = s * (1 - ring * 0.24), turn = r() * TAU
    for (let p = 0; p < n; p++) {
      const a = turn + (p / n) * TAU
      ctx.beginPath()
      ctx.ellipse(x + Math.cos(a) * rad * 0.52, y + Math.sin(a) * rad * 0.52, rad * 0.56, rad * 0.44, a + 0.5, 0, TAU)
      ctx.fillStyle = tones[ring]
      ctx.fill()
      ctx.strokeStyle = '#5E3B24'
      ctx.lineWidth = Math.max(1.4, s * 0.055)
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#FFE9A8'
  ctx.beginPath()
  ctx.arc(x, y, s * 0.13, 0, TAU)
  ctx.fill()
}

function hydrangea(ctx: Ctx, x: number, y: number, s: number, r: () => number) {
  const tones = ['#8D7BD0', '#A99BE6', '#C9B8F2', '#7F9AD9', '#E3D3FA']
  for (let i = 0; i < 34; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * s, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.82, q = s * 0.17
    ctx.fillStyle = tones[Math.floor(r() * tones.length)]
    for (let p = 0; p < 4; p++) { ctx.beginPath(); ctx.arc(px + Math.cos((p / 4) * TAU + a) * q * 0.7, py + Math.sin((p / 4) * TAU + a) * q * 0.7, q * 0.66, 0, TAU); ctx.fill() }
    ctx.fillStyle = '#FFF2C4'
    ctx.beginPath()
    ctx.arc(px, py, q * 0.26, 0, TAU)
    ctx.fill()
  }
  ctx.strokeStyle = '#5E3B24'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.ellipse(x, y, s * 1.12, s * 0.95, 0, 0, TAU)
  ctx.stroke()
}

export function stainedGlass(variant: number) {
  const W = 512, H = 1024
  const { canvas, ctx } = makeCanvas(W, H)
  const r = seededRng(900 + variant * 77)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#A98BD8')
  g.addColorStop(0.32, '#D3B2E4')
  g.addColorStop(0.62, '#F6CFD3')
  g.addColorStop(0.86, '#FFE3B0')
  g.addColorStop(1, '#FFD592')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const bg = ['rgba(255,255,255,A)', 'rgba(120,90,190,A)', 'rgba(255,190,190,A)', 'rgba(255,236,180,A)', 'rgba(120,170,190,A)']
  const cols = 5, rows = 9
  const node = Array.from({ length: (cols + 1) * (rows + 1) }, (_, i): P => {
    const cx = i % (cols + 1), cy = Math.floor(i / (cols + 1))
    const edge = cx === 0 || cx === cols
    return [(cx / cols) * W + (edge ? 0 : (r() - 0.5) * 66), (cy / rows) * H + (cy === 0 || cy === rows ? 0 : (r() - 0.5) * 70)]
  })
  ctx.lineWidth = 3.4
  ctx.strokeStyle = 'rgba(88,56,40,0.75)'
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = node[y * (cols + 1) + x], b = node[y * (cols + 1) + x + 1], c = node[(y + 1) * (cols + 1) + x + 1], d = node[(y + 1) * (cols + 1) + x]
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 16, ...b)
    ctx.quadraticCurveTo((b[0] + c[0]) / 2 + 13, (b[1] + c[1]) / 2, ...c)
    ctx.quadraticCurveTo((c[0] + d[0]) / 2, (c[1] + d[1]) / 2 - 16, ...d)
    ctx.quadraticCurveTo((d[0] + a[0]) / 2 + 13, (d[1] + a[1]) / 2, ...a)
    ctx.fillStyle = bg[Math.floor(r() * bg.length)].replace('A', (0.06 + r() * 0.2).toFixed(2))
    ctx.fill()
    ctx.stroke()
  }
  const flip = variant % 2 ? -1 : 1
  ctx.save()
  ctx.translate(W / 2, 0)
  ctx.scale(flip, 1)
  ctx.lineCap = 'round'
  const stems: P[][] = [
    [[-60, H], [-100, 860], [10, 700], [-70, 540], [40, 380], [-10, 230], [0, 120]],
    [[70, H], [140, 880], [90, 720], [170, 590], [110, 450], [150, 340]],
    [[-20, 760], [-130, 700], [-190, 580], [-140, 480], [-170, 400]],
  ]
  for (const [color, w] of [['#4A3020', 15], ['#4C7A45', 10], ['#8DB66C', 3]] as const) {
    ctx.strokeStyle = color
    ctx.lineWidth = w
    for (const s of stems) curve(ctx, s)
  }
  ctx.lineWidth = 2.6
  const greens = ['#4F8150', '#6E9E57', '#9DBF6E', '#3F6B4C']
  for (const s of stems) for (let i = 1; i < s.length; i++) {
    for (const side of [-1, 1]) {
      const t = r(), x = s[i - 1][0] + (s[i][0] - s[i - 1][0]) * t, y = s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t
      leaf(ctx, x, y, side > 0 ? -0.5 - r() * 0.7 : Math.PI + 0.5 + r() * 0.7, 62 + r() * 34, 19 + r() * 8, greens[Math.floor(r() * 4)], '#4A3020')
    }
  }
  const blooms: [number, number, number][] = [[-10, 236, 62], [118, 430, 54], [-150, 452, 58], [30, 610, 68], [150, 760, 56], [-96, 834, 72], [70, 930, 46]]
  blooms.forEach(([x, y, s], i) => ((i + variant) % 3 === 2 ? hydrangea(ctx, x, y, s, r) : rose(ctx, x, y, s, i + variant, r)))
  ctx.restore()
  mottle(ctx, fbm(512, 7, 4, 200 + variant), 512, 0.12)
  return toTexture(canvas, { srgb: true, clamp: true })
}

/* Dome */

export const domeFresco = once(() => {
  const W = 512, H = 512
  const { canvas, ctx } = makeCanvas(W, H)
  const g = ctx.createLinearGradient(0, H, 0, 0)
  g.addColorStop(0, '#6A4478')
  g.addColorStop(0.5, '#8A5E90')
  g.addColorStop(0.82, '#D79AA4')
  g.addColorStop(1, '#F7D79C')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  mottle(ctx, fbm(512, 5, 4, 66), 512, 0.09)
  ctx.lineWidth = 3
  leaf(ctx, W / 2, H - 14, -Math.PI / 2, 400, 104, 'rgba(214,150,170,0.5)', '#D0A254')
  leaf(ctx, W / 2, H - 14, -Math.PI / 2, 270, 58, 'rgba(246,214,190,0.5)', '#D0A254')
  const r = seededRng(12)
  ctx.fillStyle = '#F3D48C'
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = H * 0.25 + r() * H * 0.7, s = 1.6 + r() * 3.4
    ctx.beginPath()
    for (let k = 0; k < 8; k++) { const l = k % 2 ? s * 0.34 : s * 1.6; ctx.lineTo(x + Math.cos((k / 8) * TAU) * l, y + Math.sin((k / 8) * TAU) * l) }
    ctx.fill()
  }
  return toTexture(canvas, { srgb: true, repeat: [10, 1] })
})

/* Pinned-up paper */

const poster = (w: number, h: number, bg: string, draw: (ctx: Ctx, w: number, h: number) => void) => {
  const { canvas, ctx } = makeCanvas(w, h)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  draw(ctx, w, h)
  mottle(ctx, fbm(256, 32, 3, w + h), 256, 0.06)
  return toTexture(canvas, { srgb: true, clamp: true })
}
const type = (ctx: Ctx, text: string, x: number, y: number, px: number, fill: string, italic = false) => {
  ctx.fillStyle = fill
  ctx.font = `${italic ? 'italic ' : ''}700 ${px}px Fraunces, Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

export const posters = once(() => [
  poster(384, 512, '#B64234', (ctx, w) => {
    ctx.fillStyle = '#F5ECE0'
    ctx.beginPath()
    ctx.moveTo(110, 300)
    ctx.bezierCurveTo(116, 430, 150, 446, 192, 446)
    ctx.bezierCurveTo(234, 446, 268, 430, 274, 300)
    ctx.fill()
    ctx.strokeStyle = '#E8BC4E'
    ctx.lineWidth = 15
    ctx.lineCap = 'round'
    for (const x of [148, 192, 236]) curve(ctx, [[x, 270], [x + 34, 236], [x - 26, 200], [x + 26, 158], [x, 126]])
    type(ctx, 'CHAI', w / 2, 66, 84, '#F5ECE0')
  }),
  poster(384, 512, '#EBD9BC', (ctx, w) => {
    const inks = ['#4A2458', '#B64234', '#E8BC4E', '#486043']
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
      ctx.save()
      ctx.translate(64 + x * 128, 60 + y * 104)
      ctx.rotate((((x * 7 + y * 5) % 4) * Math.PI) / 2)
      ctx.fillStyle = inks[(x + y * 2) % 4]
      ctx.beginPath()
      ctx.arc(-46, -46, 92, 0, Math.PI / 2)
      ctx.lineTo(-46, -46)
      ctx.fill()
      ctx.restore()
    }
    type(ctx, 'open crit', w / 2, 474, 50, '#2A1432', true)
  }),
  poster(384, 512, '#2F2450', (ctx, w) => {
    ctx.fillStyle = '#F2C766'
    ctx.beginPath()
    ctx.arc(w / 2, 214, 112, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#2F2450'
    ctx.beginPath()
    ctx.arc(w / 2 + 44, 186, 100, 0, TAU)
    ctx.fill()
    type(ctx, 'MIDNIGHT', w / 2, 396, 58, '#F5ECE0')
    type(ctx, 'jam', w / 2, 454, 58, '#E98A9C', true)
  }),
  poster(384, 512, '#F5ECE0', (ctx, w) => {
    type(ctx, 'A', w / 2, 238, 420, '#486043')
    type(ctx, 'A', w / 2 + 12, 230, 420, '#E98A9C')
    type(ctx, 'type and tea', w / 2, 474, 40, '#2A1432', true)
  }),
])

export const polaroids = once(() => ['#E8A15A', '#7FA9C9', '#C97F95', '#7F9A69'].map((tone, i) =>
  poster(160, 190, '#FBF6EC', ctx => {
    const g = ctx.createLinearGradient(0, 14, 0, 140)
    g.addColorStop(0, tone)
    g.addColorStop(1, '#3A2447')
    ctx.fillStyle = g
    ctx.fillRect(14, 14, 132, 126)
    ctx.fillStyle = ['#F3D3A0', '#F5ECE0', '#8FD3C1', '#F0B8C0'][i]
    ctx.beginPath()
    ctx.ellipse(56, 118, 28, 32, 0, 0, TAU)
    ctx.ellipse(104, 122, 24, 26, 0, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#FBF6EC'
    ctx.fillRect(0, 140, 160, 50)
    ctx.fillStyle = '#2A1432'
    for (const [x, y] of [[48, 112], [64, 112], [97, 118], [111, 118]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill() }
  }),
))

export const cork = once((): THREE.Texture => {
  const { canvas, ctx } = makeCanvas(256)
  ctx.fillStyle = '#B98A58'
  ctx.fillRect(0, 0, 256, 256)
  const r = seededRng(5)
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = ['#8E6238', '#D2A773', '#A87844', '#6F4A2A'][Math.floor(r() * 4)]
    ctx.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2.4)
  }
  return toTexture(canvas, { srgb: true, repeat: [2, 2] })
})

/** The brief propped up on the coffee table. */
export function taskCard(label: string, prompt: string) {
  const { canvas, ctx } = makeCanvas(512, 340)
  ctx.fillStyle = '#F8F0E3'
  ctx.fillRect(0, 0, 512, 340)
  ctx.strokeStyle = '#B88B44'
  ctx.lineWidth = 4
  ctx.strokeRect(18, 18, 476, 304)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#B64234'
  ctx.font = '700 33px Nunito, sans-serif'
  ctx.fillText(label, 256, 66)
  ctx.fillStyle = '#2A1432'
  ctx.font = '600 50px Fraunces, Georgia, serif'
  const lines: string[] = ['']
  for (const word of prompt.split(' ')) {
    const next = `${lines[lines.length - 1]} ${word}`.trim()
    if (ctx.measureText(next).width > 430) lines.push(word)
    else lines[lines.length - 1] = next
  }
  lines.forEach((line, i) => ctx.fillText(line, 256, 194 + (i - (lines.length - 1) / 2) * 56))
  return toTexture(canvas, { srgb: true, clamp: true })
}
