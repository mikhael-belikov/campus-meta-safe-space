import { LOBBY_PEERS } from '../../data/mockCohort'
import type { V3 } from '../geometry'
import { POUFS, POUF_TOP, SETTEE, SINK_SLOTS, THRONE, banquetteSeat, setteePoint } from '../layout'

export interface Home { position: V3; facing: number }
const towards = (p: V3, x: number, z: number): Home => ({ position: p, facing: Math.atan2(x - p[0], z - p[2]) })

export const PLAYER_HOME: Home = towards([0.5, 0, 1.3], 0.2, 6)

/** Where each peer likes to hang out before the verdict. Same order as LOBBY_PEERS. */
const SPOTS: Home[] = [
  towards([POUFS[0].position[0], POUF_TOP - 0.015, POUFS[0].position[2]], 1.2, 4.5),
  banquetteSeat(3),
  towards([1.3, 0, -0.5], 0.4, 4),
  towards([POUFS[1].position[0], POUF_TOP - 0.015, POUFS[1].position[2]], 0.9, 5),
  banquetteSeat(1),
]
export const homeOf = (id: string): Home => {
  if (id === 'player') return PLAYER_HOME
  const i = LOBBY_PEERS.findIndex(p => p.id === id)
  return SPOTS[Math.max(0, i) % SPOTS.length]
}

export const throne = (): Home => { const s = banquetteSeat(THRONE); return { position: [s.position[0], s.position[1] + 0.03, s.position[2]], facing: s.facing } }
export const throneStep = (): V3 => { const s = banquetteSeat(THRONE).position; return [s[0] * 0.72, 0, s[2] * 0.72] }
export const sinkSlot = (i: number) => {
  const [x, z, sink, lean] = SINK_SLOTS[i % SINK_SLOTS.length]
  return { position: setteePoint(x, SETTEE.seatY + 0.02, z), facing: SETTEE.rotation - x * 0.22, sink, lean, x, z }
}
export const setteeStep = (i: number): V3 => setteePoint(SINK_SLOTS[i % SINK_SLOTS.length][0] * 0.9, 0, 0.95)
