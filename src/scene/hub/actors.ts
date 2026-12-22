import * as THREE from 'three'
import { createRig, poke, type BlobRig } from '../../avatar/BlobCharacter'
import { sfx } from '../../lib/sound'
import type { V3 } from '../geometry'
import { clampToFloor } from '../layout'

interface Hop { from: THREE.Vector3; to: THREE.Vector3; height: number; seconds: number; t: number }

/** Everything about a lounge blob that changes per frame. Plain mutable data, never React state. */
export interface Actor {
  id: string
  /** Where the feet rest, before any hop height or sinking. */
  position: THREE.Vector3
  lift: number
  facing: number
  wantFacing: number
  rig: BlobRig
  hop: Hop | null
  queue: { to: THREE.Vector3; height: number }[]
  sink: number
  wantSink: number
  lean: number
  wantLean: number
  shake: number
  size: number
  wantSize: number
  onArrive?: () => void
}

export const actors = new Map<string, Actor>()

export function createActor(id: string, at: V3, facing: number): Actor {
  return {
    id, position: new THREE.Vector3(...at), lift: 0, facing, wantFacing: facing, rig: createRig(), hop: null, queue: [],
    sink: 0, wantSink: 0, lean: 0, wantLean: 0, shake: 0, size: 1, wantSize: 1,
  }
}

const REACH = 0.95, ELBOW_ROOM = 0.74

/** Keeps the player from landing inside somebody who is standing on the floor. */
export function clearOf(a: Actor, [x, z]: [number, number]): [number, number] {
  for (const b of actors.values()) {
    if (b === a || b.position.y > 0.1) continue
    const dx = x - b.position.x, dz = z - b.position.z, d = Math.hypot(dx, dz)
    if (d < ELBOW_ROOM && d > 0.001) { x = b.position.x + (dx / d) * ELBOW_ROOM; z = b.position.z + (dz / d) * ELBOW_ROOM }
  }
  return [x, z]
}

/** Plans a run of hops across the floor, steering round furniture. */
export function walkTo(a: Actor, x: number, z: number, then?: () => void) {
  a.queue = []
  const goal = a.id === 'player' ? clearOf(a, clampToFloor(x, z)) : clampToFloor(x, z)
  let [px, pz] = [a.hop ? a.hop.to.x : a.position.x, a.hop ? a.hop.to.z : a.position.z]
  for (let i = 0; i < 9; i++) {
    const dx = goal[0] - px, dz = goal[1] - pz, d = Math.hypot(dx, dz)
    if (d < 0.05) break
    const k = Math.min(1, REACH / d)
    let next = clampToFloor(px + dx * k, pz + dz * k)
    // Blocked head-on: slide sideways round the obstacle.
    if (Math.hypot(next[0] - px, next[1] - pz) < REACH * 0.35 && d > REACH * 0.5) next = clampToFloor(px + (dx * 0.4 - dz * 0.9) / d, pz + (dz * 0.4 + dx * 0.9) / d)
    a.queue.push({ to: new THREE.Vector3(next[0], 0, next[1]), height: 0.24 + Math.min(d, REACH) * 0.2 })
    ;[px, pz] = next
  }
  a.onArrive = then
  if (!a.queue.length) { a.onArrive = undefined; then?.() }
}

/** One big hop on to furniture. */
export function leapTo(a: Actor, to: V3, height = 0.75, then?: () => void) {
  a.queue.push({ to: new THREE.Vector3(...to), height })
  a.onArrive = then
}

export function place(a: Actor, at: V3, facing: number) {
  a.position.set(...at)
  a.hop = null
  a.queue = []
  a.lift = 0
  a.facing = a.wantFacing = facing
  a.onArrive = undefined
}

export const turnTowards = (a: Actor, x: number, z: number) => { a.wantFacing = Math.atan2(x - a.position.x, z - a.position.z) }

export function jump(a: Actor, height = 0.42) {
  if (!a.hop && !a.queue.length) a.queue.push({ to: a.position.clone(), height })
}

const damp = THREE.MathUtils.damp

export function stepActor(a: Actor, dt: number) {
  if (!a.hop && a.queue.length) {
    const next = a.queue.shift()!
    const d = Math.hypot(next.to.x - a.position.x, next.to.z - a.position.z)
    a.hop = { from: a.position.clone(), to: next.to, height: next.height, seconds: 0.3 + next.height * 0.34, t: 0 }
    if (d > 0.05) turnTowards(a, next.to.x, next.to.z)
    a.rig.velocity += 3.2
    sfx.hop()
  }
  if (a.hop) {
    const h = a.hop
    h.t = Math.min(1, h.t + dt / h.seconds)
    const y = THREE.MathUtils.lerp(h.from.y, h.to.y, THREE.MathUtils.smoothstep(h.t, 0.1, 0.9)) + 4 * h.height * h.t * (1 - h.t)
    const ground = h.t < 0.5 ? h.from.y : h.to.y
    a.position.set(THREE.MathUtils.lerp(h.from.x, h.to.x, h.t), ground, THREE.MathUtils.lerp(h.from.z, h.to.z, h.t))
    a.lift = y - ground
    if (h.t >= 1) {
      a.position.copy(h.to)
      a.lift = 0
      a.hop = null
      poke(a.rig, 2.6 + h.height * 3.2)
      sfx.land()
      if (!a.queue.length && a.onArrive) { const done = a.onArrive; a.onArrive = undefined; done() }
    }
  }
  const turn = Math.atan2(Math.sin(a.wantFacing - a.facing), Math.cos(a.wantFacing - a.facing))
  a.facing += turn * (1 - Math.exp(-dt * 9))
  a.sink = damp(a.sink, a.wantSink, a.wantSink > a.sink ? 1.5 : 7, dt)
  a.lean = damp(a.lean, a.wantLean, 3, dt)
  a.size = damp(a.size, a.wantSize, 4, dt)
  a.shake = damp(a.shake, 0, 1.6, dt)
}
