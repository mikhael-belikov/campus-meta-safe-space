import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { poke } from '../../avatar/BlobCharacter'
import { sfx } from '../../lib/sound'
import { useHubStore } from '../../store/hubStore'
import { SETTEE, setteePoint } from '../layout'
import { ambience } from '../ambience'
import { laser } from '../room/Cctv'
import { tarRipples } from '../room/Settee'
import { actors, leapTo, place, walkTo } from './actors'
import { cameraman } from './CameraRig'
import { homeOf, setteeStep, sinkSlot, throne, throneStep } from './cast'

export type Fate = 'winner' | 'fainted' | null

interface Props {
  cast: string[]
  winnerId?: string
  /** True once today's result is in and no show is running. */
  settled: boolean
  setFate: (id: string, fate: Fate) => void
  resetFates: () => void
}

interface Beat { at: number; run: (seconds: number) => void }

const FIRST_HIT = 4.2, GAP = 1.05

function sinkNow(id: string, slot: number) {
  const a = actors.get(id)
  if (!a) return
  const s = sinkSlot(slot)
  a.wantSink = s.sink
  a.wantLean = s.lean
  a.wantSize = 0.84
}

/** Runs the verdict as a cue sheet: seat everyone, sweep the laser, sink the losers, crown the winner. */
export function RevealDirector({ cast, winnerId, settled, setFate, resetFates }: Props) {
  const reveal = useHubStore(s => s.reveal)
  const beats = useRef<Beat[]>([])
  const elapsed = useRef(0)
  const lit = useRef(false)

  // Already decided (page reload, or coming back from Home): start in the final pose.
  const settledFor = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (reveal) return
    if (settled && winnerId) {
      if (settledFor.current === winnerId) return
      settledFor.current = winnerId
      ambience.crowned = true
      let slot = 0
      for (const id of cast) {
        const a = actors.get(id)
        if (!a) continue
        if (id === winnerId) { const t = throne(); place(a, t.position, t.facing); setFate(id, 'winner') } else {
          const s = sinkSlot(slot)
          place(a, s.position, s.facing)
          sinkNow(id, slot++)
          a.sink = a.wantSink
          a.lean = a.wantLean
          a.size = a.wantSize
          setFate(id, 'fainted')
        }
      }
    } else if (settledFor.current) {
      // New round: everyone climbs out and goes back to their spot.
      settledFor.current = undefined
      ambience.crowned = false
      resetFates()
      cast.forEach(id => {
        const a = actors.get(id)
        if (!a) return
        a.wantSink = a.wantLean = 0
        a.wantSize = 1
        const h = homeOf(id)
        a.queue = []
        leapTo(a, h.position, 1, () => { a.wantFacing = h.facing })
      })
    }
  }, [cast, winnerId, settled, reveal, setFate, resetFates])

  useEffect(() => {
    laser.on = 0
    lit.current = false
    if (reveal) ambience.crowned = false
    if (!reveal) { beats.current = []; return }
    resetFates()
    elapsed.current = 0
    cameraman.manual = false
    const hub = useHubStore.getState()
    const losers = cast.filter(id => id !== reveal.winnerId)
    const cue: Beat[] = [{ at: 0.05, run: () => hub.look('reveal') }]
    const end = FIRST_HIT + losers.length * GAP

    cue.push({
      at: 0.7, run: () => {
        const a = actors.get(reveal.winnerId)
        if (!a) return
        a.wantSink = a.wantLean = 0
        a.wantSize = 1
        const step = throneStep(), t = throne()
        walkTo(a, step[0], step[2], () => leapTo(a, t.position, 0.75, () => { a.wantFacing = t.facing }))
      },
    })
    losers.forEach((id, i) => {
      cue.push({
        at: 0.5 + i * 0.34, run: () => {
          const a = actors.get(id)
          if (!a) return
          a.wantSink = a.wantLean = 0
          const step = setteeStep(i), s = sinkSlot(i)
          walkTo(a, step[0], step[2], () => leapTo(a, s.position, 0.7, () => { a.wantFacing = s.facing }))
        },
      })
      const hit = FIRST_HIT + i * GAP
      cue.push({ at: hit - 0.45, run: () => { const s = sinkSlot(i); laser.target.set(...setteePoint(s.x, SETTEE.seatY + 0.5, s.z + 0.2)); lit.current = true } })
      cue.push({
        at: hit, run: () => {
          const a = actors.get(id)
          if (!a) return
          // Anyone still en route gets put in their seat so the hit always lands.
          const s = sinkSlot(i)
          if (a.hop || a.queue.length) place(a, s.position, s.facing)
          a.shake = 1
          poke(a.rig, 3.5)
          sfx.zap()
        },
      })
      cue.push({
        at: hit + 0.55, run: seconds => {
          const s = sinkSlot(i), a = actors.get(id)
          setFate(id, 'fainted')
          if (a) poke(a.rig, 5)
          sinkNow(id, i)
          tarRipples.push({ at: seconds, x: s.x, z: s.z }, { at: seconds + 0.5, x: s.x, z: s.z })
          sfx.gulp()
        },
      })
    })
    cue.push({ at: end + 0.5, run: () => { lit.current = false } })
    cue.push({ at: end + 1.5, run: () => { hub.look('banquette'); ambience.crowned = true } })
    cue.push({ at: end + 2.9, run: () => { setFate(reveal.winnerId, 'winner'); const a = actors.get(reveal.winnerId); if (a) poke(a.rig, 5.5); sfx.chime() } })
    cue.push({ at: end + 6.2, run: () => hub.look('overview') })
    cue.push({ at: end + 6.6, run: () => { settledFor.current = reveal.winnerId; hub.finishReveal(); if (reveal.preview) setTimeout(() => useHubStore.getState().clearReveal(), 2600) } })
    beats.current = cue.sort((a, b) => a.at - b.at)
  }, [reveal]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.1)
    laser.on += ((lit.current ? 1 : 0) - laser.on) * (1 - Math.exp(-step * 12))
    if (!beats.current.length) return
    elapsed.current += step
    while (beats.current.length && beats.current[0].at <= elapsed.current) beats.current.shift()!.run(clock.elapsedTime)
  })
  return null
}
