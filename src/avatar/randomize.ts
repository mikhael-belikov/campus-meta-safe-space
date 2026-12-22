import { seededRng } from '../lib/rng'
import type { Accessory, AvatarState, BlobFinish, BlobPreset, Expression, HeldProp, MouthStyle } from '../types'

export const SEG_W = 28
export const SEG_H = 22
export const VERTEX_COUNT = (SEG_W + 1) * (SEG_H + 1)

export const SWATCHES = ['#F08DB8', '#8FD3C1', '#FFCF87', '#9DB4FF', '#E8705F', '#B89AD9', '#A9A24E', '#F2DEC4']
export const PRESETS: BlobPreset[] = ['round', 'drop', 'cube', 'star', 'tall']
export const FINISHES: BlobFinish[] = ['plush', 'jelly', 'clay']
export const EXPRESSIONS: Expression[] = ['happy', 'focused', 'giggly', 'sleepy', 'wink', 'starry']
export const MOUTHS: MouthStyle[] = ['smile', 'open', 'cat', 'line', 'surprised']
export const ACCESSORIES: Accessory[] = ['none', 'sprout', 'crown', 'glasses', 'beret', 'beanie', 'headphones', 'bowtie', 'halo']
export const HELD_PROPS: HeldProp[] = ['none', 'sketchbook', 'chai', 'laptop', 'cards']

export const DEFAULT_AVATAR: AvatarState = {
  preset: 'round', displacements: [], color: '#F08DB8', finish: 'plush',
  expression: 'happy', mouthStyle: 'smile', accessory: 'sprout', prop: 'none', hasBlush: true,
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)]

/** Direction of each vertex in THREE.SphereGeometry order, without importing three. */
function vertexDirection(i: number): [number, number, number] {
  const ix = i % (SEG_W + 1), iy = Math.floor(i / (SEG_W + 1))
  const phi = (ix / SEG_W) * Math.PI * 2, theta = (iy / SEG_H) * Math.PI
  return [-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)]
}

/** Broad, mirrored bumps so a random blob reads as designed rather than noisy. */
function softBumps(r: () => number, amount: number) {
  const bumps = Array.from({ length: 4 }, () => {
    const yaw = (r() - 0.5) * Math.PI, pitch = (r() - 0.35) * 1.9
    return {
      dir: [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch) * 0.4 - 0.3],
      amp: (r() - 0.32) * amount, width: 2.2 + r() * 3,
    }
  })
  return Array.from({ length: VERTEX_COUNT }, (_, i) => {
    const [x, y, z] = vertexDirection(i)
    let d = 0
    for (const { dir, amp, width } of bumps) {
      const len = Math.hypot(dir[0], dir[1], dir[2])
      for (const side of [-1, 1]) {
        const dot = (x * dir[0] * side + y * dir[1] + z * dir[2]) / len
        d += amp * 0.5 * Math.exp((dot - 1) * width)
      }
    }
    return Math.round(d * 10000) / 10000
  })
}

export function generateRandomAvatar(seed = Math.floor(Math.random() * 1e9)): AvatarState {
  const r = seededRng(seed)
  return {
    displacements: softBumps(r, 0.12),
    preset: pick(r, PRESETS),
    color: pick(r, SWATCHES),
    finish: pick(r, FINISHES),
    expression: pick(r, EXPRESSIONS),
    mouthStyle: pick(r, MOUTHS),
    accessory: pick(r, ACCESSORIES),
    prop: pick(r, HELD_PROPS),
    hasBlush: r() > 0.25,
  }
}

const has = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T)

/** Accepts avatars saved by the first release (matte/iridescent finishes, eyeStyle, hasSprout). */
export function migrateAvatar(raw: unknown): AvatarState {
  const a = (raw ?? {}) as Record<string, unknown>
  const finish = { matte: 'clay', iridescent: 'jelly' }[a.finish as string] ?? a.finish
  const expression = a.expression
    ?? { classic: 'happy', sparkle: 'starry', determined: 'focused' }[a.eyeStyle as string] ?? a.eyeStyle
  const wantsSprout = a.hasSprout === true && (a.accessory === 'none' || !a.accessory)
  return {
    preset: has(PRESETS, a.preset) ? a.preset : 'round',
    displacements: Array.isArray(a.displacements) && a.displacements.length === VERTEX_COUNT ? a.displacements : [],
    color: typeof a.color === 'string' ? a.color : DEFAULT_AVATAR.color,
    finish: has(FINISHES, finish) ? finish : 'plush',
    expression: has(EXPRESSIONS, expression) ? expression : 'happy',
    mouthStyle: has(MOUTHS, a.mouthStyle) ? a.mouthStyle : 'smile',
    accessory: wantsSprout ? 'sprout' : has(ACCESSORIES, a.accessory) ? a.accessory : 'none',
    prop: has(HELD_PROPS, a.prop) ? a.prop : 'none',
    hasBlush: a.hasBlush !== false,
  }
}
