import type { V3 } from './geometry'

const rad = (deg: number) => (deg * Math.PI) / 180
export const TAU = Math.PI * 2

/** Angles run from +z (behind the opening camera) towards +x, matching three's lathe and cylinder. */
export const polar = (angle: number, r: number, y = 0): V3 => [Math.sin(angle) * r, y, Math.cos(angle) * r]

export const ROOM = { radius: 6.6, wall: 4.35, dado: 0.92, crown: 7.3 }
export const BAYS = 10
/** Windows sit on bay seams; piers carry the mural between them. */
export const windowAngle = (i: number) => (i / BAYS) * TAU
export const pierAngle = (i: number) => ((i + 0.5) / BAYS) * TAU

export const RUG = { radius: 2.4, height: 0.034 }
export const TABLE = { radius: 0.74, height: 0.45 }

export const BANQUETTE = { mid: rad(235), span: rad(70), front: 3.2, depth: 0.86, seatY: 0.5, seats: 5 }
export const banquetteAngle = (seat: number) => BANQUETTE.mid + BANQUETTE.span * ((seat + 0.5) / BANQUETTE.seats - 0.5)
export const banquetteSeat = (seat: number) => ({ position: polar(banquetteAngle(seat), BANQUETTE.front + 0.4, BANQUETTE.seatY), facing: banquetteAngle(seat) + Math.PI })
/** The middle seat, under the tallest shell. */
export const THRONE = 2

export const SETTEE = { position: [2.75, 0, -1.35] as V3, rotation: -0.62, width: 2.4, depth: 0.94, seatY: 0.47 }
export function setteePoint(x: number, y: number, z: number): V3 {
  const c = Math.cos(SETTEE.rotation), s = Math.sin(SETTEE.rotation)
  return [SETTEE.position[0] + x * c + z * s, y, SETTEE.position[2] - x * s + z * c]
}
/** Where losers end up: local x, local z, how far they sink, sideways lean. */
export const SINK_SLOTS: [number, number, number, number][] = [
  [0.02, 0.1, 0.38, 0.1], [-0.76, 0.08, 0.25, -0.2], [0.78, 0.08, 0.31, 0.24], [-0.37, -0.14, 0.12, 0.14], [0.42, -0.14, 0.19, -0.16], [0, -0.16, 0.2, 0.05],
]

export const POUFS: { position: V3; color: string; radius: number }[] = [
  { position: [-1.95, 0, 1.5], color: '#E4A832', radius: 0.42 },
  { position: [2.2, 0, 1.75], color: '#C85A34', radius: 0.38 },
]
export const POUF_TOP = 0.35

/** Out in front of the settee on a long brass arm, so it can see faces. */
export const CCTV: V3 = [2.7, 3.02, 0]

export const ANCHORS: Record<'table' | 'banquette' | 'settee', V3> = {
  table: [0, 0.86, 0],
  banquette: polar(BANQUETTE.mid, BANQUETTE.front + 0.72, 1.62),
  settee: setteePoint(0, 1.42, -0.3),
}

export const VIEWS: Record<'overview' | 'banquette' | 'settee' | 'table' | 'cctv' | 'reveal', { position: V3; target: V3 }> = {
  overview: { position: [0, 2.2, 5.85], target: [0, 1.34, -0.7] },
  banquette: { position: [0.35, 1.75, 1.0], target: [-2.75, 0.82, -1.9] },
  settee: { position: [0.55, 1.75, 1.75], target: [2.65, 0.62, -1.2] },
  table: { position: [0.3, 1.75, 2.5], target: [0, 0.42, -0.05] },
  cctv: { position: [2.25, 3.0, 0.75], target: setteePoint(0, 0.4, 0) },
  reveal: { position: [-1.4, 1.95, 3.5], target: [2.2, 1.22, -1.0] },
}

const CIRCLES: [number, number, number][] = [
  [0, 0, TABLE.radius + 0.36],
  ...POUFS.map(p => [p.position[0], p.position[2], p.radius + 0.5] as [number, number, number]),
  ...[-0.95, 0, 0.95].map(x => { const p = setteePoint(x, 0, 0); return [p[0], p[2], 0.86] as [number, number, number] }),
]
const WALK_LIMIT = 5.2

/** Pushes a floor point out of the furniture and keeps it inside the room. */
export function clampToFloor(x: number, z: number): [number, number] {
  for (let pass = 0; pass < 3; pass++) {
    for (const [cx, cz, r] of CIRCLES) {
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz)
      if (d >= r) continue
      const k = d < 0.001 ? 1 : r / d
      x = cx + (d < 0.001 ? r : dx * k)
      z = cz + dz * k
    }
    const r = Math.hypot(x, z)
    let a = Math.atan2(x, z) - BANQUETTE.mid
    a = Math.atan2(Math.sin(a), Math.cos(a))
    const max = Math.abs(a) < BANQUETTE.span / 2 + 0.14 ? BANQUETTE.front - 0.36 : WALK_LIMIT
    if (r > max) { x *= max / r; z *= max / r }
  }
  return [x, z]
}
