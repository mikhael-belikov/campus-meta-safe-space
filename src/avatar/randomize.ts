import type { AvatarState, BlobPreset, EyeStyle, MouthStyle, Accessory, BlobFinish } from '../types'

function seededRng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

const COLORS = ['#f08db8','#8fd3c1','#ffcf87','#9db4ff','#e8705f','#b176c2','#9d9646','#e8a8b8','#c89b54','#7078B8','#9ACFC0','#ff9a76']
const PRESETS: BlobPreset[] = ['round','drop','cube','star','tall']
const EYES: EyeStyle[] = ['classic','sleepy','sparkle','wink','determined']
const MOUTHS: MouthStyle[] = ['smile','open','cat','line','surprised']
const ACCESSORIES: Accessory[] = ['none','sprout','crown','glasses','headphones','beret','bowtie','halo']
const FINISHES: BlobFinish[] = ['matte','jelly','iridescent']

export function generateRandomAvatar(seed?: number): AvatarState {
  const s = seed ?? Math.floor(Math.random() * 999999)
  const r = seededRng(s)
  const vertCount = 667
  const displacements = Array.from({ length: vertCount }, () => (r() - 0.5) * 0.1)

  return {
    preset: PRESETS[Math.floor(r() * PRESETS.length)],
    displacements,
    color: COLORS[Math.floor(r() * COLORS.length)],
    finish: FINISHES[Math.floor(r() * FINISHES.length)],
    eyeStyle: EYES[Math.floor(r() * EYES.length)],
    eyeColor: '#1a1a2e',
    mouthStyle: MOUTHS[Math.floor(r() * MOUTHS.length)],
    accessory: ACCESSORIES[Math.floor(r() * ACCESSORIES.length)],
    hasBlush: r() > 0.3,
    hasSprout: r() > 0.4,
  }
}
