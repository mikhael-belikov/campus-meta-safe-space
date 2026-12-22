/** Tiny synthesiser for the lounge. Nothing is created until the user turns sound on. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let ambient: { stop: () => void } | null = null
let enabled = false

const now = () => ctx!.currentTime

function startAmbient() {
  const bus = ctx!.createGain()
  bus.gain.setValueAtTime(0, now())
  bus.gain.linearRampToValueAtTime(0.055, now() + 3)
  const filter = ctx!.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 620
  const sway = ctx!.createOscillator(), swayGain = ctx!.createGain()
  sway.frequency.value = 0.06
  swayGain.gain.value = 260
  sway.connect(swayGain).connect(filter.frequency)
  filter.connect(bus).connect(master!)
  // An open Eb major ninth, slightly detuned so it breathes.
  const oscillators = [155.56, 196, 233.08, 293.66, 349.23].map((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain()
    o.type = i % 2 ? 'triangle' : 'sine'
    o.frequency.value = f
    o.detune.value = (i - 2) * 4
    g.gain.value = 0.34 / (1 + i * 0.35)
    o.connect(g).connect(filter)
    o.start()
    return o
  })
  sway.start()
  ambient = {
    stop: () => {
      bus.gain.cancelScheduledValues(now())
      bus.gain.setTargetAtTime(0, now(), 0.25)
      for (const o of [...oscillators, sway]) o.stop(now() + 1.4)
    },
  }
}

export function setSound(on: boolean) {
  if (on === enabled) return
  enabled = on
  if (on) {
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(ctx.destination)
    }
    void ctx.resume()
    startAmbient()
  } else {
    ambient?.stop()
    ambient = null
  }
}

function tone(type: OscillatorType, from: number, to: number, seconds: number, volume: number, delay = 0) {
  if (!enabled || !ctx || !master) return
  const o = ctx.createOscillator(), g = ctx.createGain(), t = now() + delay
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + seconds)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(volume, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + seconds + 0.05)
}

export const sfx = {
  hop: () => tone('sine', 240, 420, 0.13, 0.07),
  land: () => tone('sine', 190, 92, 0.16, 0.1),
  squish: () => { tone('triangle', 420, 170, 0.2, 0.09); tone('sine', 260, 520, 0.16, 0.05, 0.09) },
  zap: () => tone('sawtooth', 900, 120, 0.32, 0.035),
  gulp: () => { tone('sine', 210, 58, 0.5, 0.13); tone('sine', 120, 210, 0.12, 0.05, 0.46) },
  chime: () => [622.25, 783.99, 932.33, 1244.5].forEach((f, i) => tone('sine', f, f * 0.998, 0.9, 0.06, i * 0.09)),
}
