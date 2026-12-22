import * as THREE from 'three'
import { seededRng } from './rng'

export function makeCanvas(w: number, h = w) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true })! }
}

/** Tileable smooth value noise in 0..1. */
export function valueNoise(size: number, cells: number, seed: number) {
  const r = seededRng(seed)
  const lattice = Float32Array.from({ length: cells * cells }, () => r())
  const out = new Float32Array(size * size)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const xi = new Int32Array(size), xt = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    const g = (i / size) * cells
    xi[i] = Math.floor(g)
    xt[i] = smooth(g - xi[i])
  }
  for (let y = 0; y < size; y++) {
    const y0 = xi[y] * cells, y1 = ((xi[y] + 1) % cells) * cells, ty = xt[y]
    for (let x = 0; x < size; x++) {
      const x0 = xi[x], x1 = (x0 + 1) % cells, tx = xt[x]
      const a = lattice[y0 + x0] + (lattice[y0 + x1] - lattice[y0 + x0]) * tx
      const b = lattice[y1 + x0] + (lattice[y1 + x1] - lattice[y1 + x0]) * tx
      out[y * size + x] = a + (b - a) * ty
    }
  }
  return out
}

export function fbm(size: number, cells: number, octaves: number, seed: number) {
  const out = new Float32Array(size * size)
  let amp = 0.5, total = 0
  for (let o = 0; o < octaves; o++) {
    const n = valueNoise(size, Math.min(cells << o, size), seed + o * 101)
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp
    total += amp
    amp *= 0.5
  }
  for (let i = 0; i < out.length; i++) out[i] /= total
  return out
}

interface TexOptions { srgb?: boolean; repeat?: [number, number]; clamp?: boolean }

export function toTexture(canvas: HTMLCanvasElement, { srgb = false, repeat, clamp = false }: TexOptions = {}) {
  const tex = new THREE.CanvasTexture(canvas)
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
  if (repeat) tex.repeat.set(...repeat)
  tex.anisotropy = 8
  return tex
}

export function heightFromCanvas(canvas: HTMLCanvasElement) {
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  return Float32Array.from({ length: data.length / 4 }, (_, i) => data[i * 4] / 255)
}

export function normalTexture(height: Float32Array, w: number, strength: number, options?: TexOptions) {
  const h = height.length / w
  const { canvas, ctx } = makeCanvas(w, h)
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const up = ((y - 1 + h) % h) * w, down = ((y + 1) % h) * w, row = y * w
    for (let x = 0; x < w; x++) {
      const dx = (height[row + ((x - 1 + w) % w)] - height[row + ((x + 1) % w)]) * strength
      const dy = (height[down + x] - height[up + x]) * strength
      const inv = 1 / Math.hypot(dx, dy, 1), i = (row + x) * 4
      img.data[i] = (dx * inv * 0.5 + 0.5) * 255
      img.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255
      img.data[i + 2] = (inv * 0.5 + 0.5) * 255
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(canvas, options)
}

export function grayTexture(field: Float32Array, w: number, lo: number, hi: number, options?: TexOptions) {
  const h = field.length / w
  const { canvas, ctx } = makeCanvas(w, h)
  const img = ctx.createImageData(w, h)
  for (let i = 0; i < field.length; i++) {
    const v = (lo + (hi - lo) * field[i]) * 255
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(canvas, options)
}

/** Multiplies per-pixel light/dark variation over whatever is already painted. */
export function mottle(ctx: CanvasRenderingContext2D, field: Float32Array, fieldSize: number, amount: number) {
  const { width, height } = ctx.canvas
  const img = ctx.getImageData(0, 0, width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const k = 1 + (field[(y % fieldSize) * fieldSize + (x % fieldSize)] - 0.5) * 2 * amount
      const i = (y * width + x) * 4
      img.data[i] *= k
      img.data[i + 1] *= k
      img.data[i + 2] *= k
    }
  }
  ctx.putImageData(img, 0, 0)
}

export function once<T>(make: () => T) {
  let value: T | undefined
  return () => (value ??= make())
}

export const softDot = once(() => {
  const { canvas, ctx } = makeCanvas(128)
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.62)')
  g.addColorStop(0.7, 'rgba(255,255,255,0.16)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return toTexture(canvas, { clamp: true })
})
