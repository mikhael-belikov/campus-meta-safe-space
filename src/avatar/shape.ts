import type { BlobPreset } from '../types'

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Maps a unit direction to a point on the preset body (radius 0.38). Shared by the 3D mesh and the 2D glyph. */
export function shapePoint(preset: BlobPreset, x: number, y: number, z: number): [number, number, number] {
  let p: [number, number, number] = [x, y, z]
  switch (preset) {
    case 'round': {
      const belly = 1 + 0.1 * smoothstep(0.5, -0.6, y)
      p = [x * belly, y * 0.95, z * belly * 0.97]
      break
    }
    case 'drop': {
      const taper = 1.06 - 0.5 * smoothstep(0, 1, y), tip = Math.max(0, y) ** 4
      p = [x * taper + tip * 0.1, y + tip * 0.3, z * taper]
      break
    }
    case 'cube': {
      const n = 3.4
      const k = 0.93 / (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (1 / n)
      p = [x * k, y * k * 0.96, z * k * 0.94]
      break
    }
    case 'star': {
      const rim = Math.sqrt(Math.max(0, 1 - z * z))
      const k = 1.04 + 0.2 * Math.cos(5 * (Math.atan2(y, x) - Math.PI / 2)) * rim ** 3
      p = [x * k, y * k, z * 0.82]
      break
    }
    case 'tall': {
      const waist = 0.86 + 0.08 * smoothstep(0.4, -0.7, y)
      p = [x * waist, y > 0 ? y * 1.42 : y, z * waist]
      break
    }
  }
  p = [p[0] * 0.38, p[1] * 0.38, p[2] * 0.38]
  // Ease the underside into a flat base so every silhouette sits rather than rolls.
  if (p[1] < -0.2) p[1] = -0.2 - (1 - Math.exp((p[1] + 0.2) / 0.12)) * 0.12
  return p
}
