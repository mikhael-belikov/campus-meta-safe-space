import { memo, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { seededRng } from '../../lib/rng'
import { cushionGeometry, displace, leafGeometry, merge, smoothNormals, taperedTube, tinted, transformed, type V3 } from '../geometry'
import { SETTEE, TAU } from '../layout'
import { brass, plumWood, tornVelvet, withRim } from '../materials'

const { width: W, depth: D, seatY } = SETTEE
const HOLE = { x: 0.02, z: 0.03, rx: 1.02, rz: 0.36, y: seatY - 0.035 }
const camel = (u: number) => 0.17 * (0.5 + 0.5 * Math.cos(Math.min(1, Math.abs(u) * 1.3) * Math.PI)) - 0.1 * Math.abs(u) ** 6
/** Ragged outline shared by the tear, the tar and the flaps. */
const ragged = (a: number) => 1 + Math.sin(a * 3 + 0.6) * 0.07 + Math.sin(a * 7 + 2) * 0.05 + Math.sin(a * 13) * 0.025

/** Ripples other code can start when somebody sinks. World time in seconds, local x. */
export const tarRipples: { at: number; x: number; z: number }[] = []

function Tar() {
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 72)
    const rings = new THREE.RingGeometry(0.0001, 1, 72, 18)
    g.dispose()
    return displace(rings, p => {
      const r = Math.hypot(p.x, p.y), a = Math.atan2(p.y, p.x), k = ragged(a)
      p.set(Math.cos(a) * r * k * HOLE.rx, 0, -Math.sin(a) * r * k * HOLE.rz)
    })
  }, [])
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#12060F', roughness: 0.4, specularIntensity: 0.22 }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, pos = geo.attributes.position, nor = geo.attributes.normal
    const live = tarRipples.filter(r => t - r.at < 3)
    if (live.length !== tarRipples.length) tarRipples.splice(0, tarRipples.length, ...live)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const swirl = Math.sin(x * 7 + t * 0.9 + Math.sin(z * 9 - t * 0.6)) * 0.006 + Math.sin(z * 15 - t * 1.1 + x * 3) * 0.003
      let y = swirl, nx = -Math.cos(x * 7 + t * 0.9 + Math.sin(z * 9 - t * 0.6)) * 0.09, nz = -Math.cos(z * 15 - t * 1.1 + x * 3) * 0.08
      for (const r of live) {
        const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz) + 0.001, age = t - r.at
        const amp = Math.exp(-age * 1.3) * Math.exp(-((d - age * 0.5) ** 2) * 26)
        y += Math.sin((d - age * 0.5) * 34) * 0.022 * amp
        const slope = Math.cos((d - age * 0.5) * 34) * 0.6 * amp
        nx -= (dx / d) * slope
        nz -= (dz / d) * slope
      }
      pos.setY(i, y)
      const l = Math.hypot(nx, 1, nz)
      nor.setXYZ(i, nx / l, 1 / l, nz / l)
    }
    pos.needsUpdate = nor.needsUpdate = true
  })
  return <mesh geometry={geo} material={material} position={[HOLE.x, HOLE.y, HOLE.z]} receiveShadow />
}

export const Settee = memo(function Settee() {
  const cloth = useMemo(() => {
    const seat = cushionGeometry({ size: [W, 0.27, D], round: 0.09, puff: 0.05, detail: [64, 6, 30], tile: 1 })
    displace(seat, p => {
      if (p.y < 0) return
      const a = Math.atan2(-(p.z - HOLE.z) / HOLE.rz, (p.x - HOLE.x) / HOLE.rx)
      const r = Math.hypot((p.x - HOLE.x) / HOLE.rx, (p.z - HOLE.z) / HOLE.rz) / ragged(a)
      const edge = THREE.MathUtils.smoothstep(r, 0.72, 1.12)
      p.y = THREE.MathUtils.lerp(-0.1, p.y, edge) + Math.exp(-((r - 1.12) ** 2) * 40) * 0.018
      p.y -= Math.max(0, p.x / W + 0.1) * 0.05
    })
    const back = cushionGeometry({ size: [W + 0.1, 0.74, 0.2], round: 0.09, puff: 0.07, detail: [36, 14, 4], tile: 1 })
    displace(back, p => {
      const u = p.x / (W / 2 + 0.05), up = p.y / 0.74 + 0.5
      p.y += camel(u) * up
      p.z -= up * up * 0.13
      for (const [bx, by] of [[-0.7, 0.1], [0, 0.2], [0.7, 0.1], [-0.35, -0.12], [0.35, -0.12]]) p.z -= 0.05 * Math.exp(-((p.x - bx) ** 2 + (p.y - by) ** 2) / 0.006)
    })
    const arms = [-1, 1].flatMap(s => {
      const panel = cushionGeometry({ size: [0.15, 0.36, D - 0.06], round: 0.06, puff: 0.02, detail: [6, 10, 16], tile: 1 })
      const roll = cushionGeometry({ size: [0.27, 0.27, D + 0.02], round: 0.13, puff: 0.012, detail: [10, 10, 12], tile: 1 })
      return [transformed(panel, [s * (W / 2 + 0.05), seatY + 0.06, 0]), transformed(roll, [s * (W / 2 + 0.115), seatY + 0.24, 0], [0, 0, s * 0.2])]
    })
    return merge([transformed(smoothNormals(seat), [0, seatY - 0.12, 0]), transformed(smoothNormals(back), [0, seatY + 0.36, -D / 2 + 0.02]), ...arms])
  }, [])

  const timber = useMemo(() => {
    const half = W / 2 + 0.05, z0 = -D / 2 - 0.09
    const rim = (u: number): V3 => [u * (W / 2 + 0.09), seatY + 0.81 + camel(u) - 0.3 * Math.max(0, Math.abs(u) - 0.86) * 4 * Math.abs(u), z0]
    const crest = taperedTube([[-half - 0.07, seatY + 0.1, -D / 2 + 0.04], ...Array.from({ length: 17 }, (_, i) => rim(i / 8 - 1)), [half + 0.07, seatY + 0.1, -D / 2 + 0.04]], () => 0.04, 120, 10)
    const top = seatY + 0.81 + camel(0)
    const curl = (s: number, w: number, lift: number) => taperedTube([[s * 0.005, top - 0.01, z0 + 0.02], [s * w * 0.4, top + lift * 0.75, z0 + 0.03], [s * w * 0.85, top + lift, z0 + 0.03], [s * w * 1.12, top + lift * 0.62, z0 + 0.035], [s * w * 0.92, top + lift * 0.3, z0 + 0.04], [s * w * 0.72, top + lift * 0.5, z0 + 0.045]], t => 0.03 * (1 - t) ** 0.6 + 0.004, 30, 8)
    const scroll = [-1, 1].flatMap(s => [curl(s, 0.2, 0.13), curl(s, 0.42, 0.055)])
    const apron = taperedTube([[-half, seatY - 0.2, D / 2 - 0.05], [-0.8, seatY - 0.23, D / 2 + 0.005], [-0.3, seatY - 0.2, D / 2 + 0.01], [0, seatY - 0.27, D / 2 + 0.02], [0.3, seatY - 0.2, D / 2 + 0.01], [0.8, seatY - 0.23, D / 2 + 0.005], [half, seatY - 0.2, D / 2 - 0.05]], () => 0.04, 70, 8)
    // Front of each arm: a post that climbs out of the seat rail and winds into a volute over the roll.
    const armFront = [-1, 1].map(s => {
      const cx = s * (W / 2 + 0.13), cy = seatY + 0.245, z = D / 2 + 0.025
      const spiral = Array.from({ length: 15 }, (_, i): V3 => { const t = i / 14, a = -0.5 * Math.PI - 0.55 + t * TAU * 1.35, r = 0.15 * (1 - t * 0.78); return [cx + s * Math.cos(a) * -r * -1, cy + Math.sin(a) * r, z] })
      return taperedTube([[s * half, seatY - 0.2, D / 2 - 0.04], [s * (half - 0.03), seatY - 0.04, z - 0.01], ...spiral], t => 0.036 - t * 0.022, 90, 8)
    })
    const leg = (s: number, z: number, out: number) => taperedTube([[s * (half - 0.02), seatY - 0.17, z - out * 0.02], [s * (half + 0.025), seatY - 0.25, z + out * 0.02], [s * (half + 0.01), 0.13, z + out * 0.015], [s * (half - 0.005), 0.065, z + out * 0.02], [s * (half + 0.03), 0.024, z + out * 0.055], [s * (half + 0.05), 0.03, z + out * 0.08]], t => (t < 0.3 ? 0.05 + t * 0.06 : 0.068 - Math.sin(Math.min(1, (t - 0.3) / 0.62) * Math.PI) * 0.028 - t * 0.022), 34, 10)
    return merge([crest, ...scroll, apron, ...armFront, leg(-1, D / 2 - 0.06, 1), leg(-1, -D / 2 + 0.06, -1), leg(1, -D / 2 + 0.06, -1)])
  }, [])

  /** The fourth leg snapped long ago; library books hold that corner up. */
  const books = useMemo(() => {
    const r = seededRng(3)
    return merge(['#B64234', '#486043', '#E8BC4E', '#4A2458'].map((c, i) => tinted(transformed(new THREE.BoxGeometry(0.34 - i * 0.02, 0.055, 0.25), [W / 2 + 0.04, 0.03 + i * 0.058, D / 2 - 0.1], [0, (r() - 0.5) * 0.7, 0]), c)))
  }, [])

  const flaps = useMemo(() => {
    const r = seededRng(17), parts: THREE.BufferGeometry[] = []
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * Math.PI * 2 + r() * 0.2, k = ragged(a) * 1.05
      const flap = leafGeometry({ length: 0.13 + r() * 0.13, width: 0.17 + r() * 0.1, bend: -0.9 - r() * 0.9, fold: 0.2 })
      tinted(flap, '#e8e8e8')
      parts.push(transformed(flap, [HOLE.x + Math.cos(a) * k * HOLE.rx, HOLE.y + 0.02, HOLE.z - Math.sin(a) * k * HOLE.rz], [0.1, Math.atan2(Math.cos(a), -Math.sin(a)) + (r() - 0.5) * 0.7, 0]))
    }
    return merge(parts)
  }, [])

  const stuffing = useMemo(() => {
    const r = seededRng(8), parts: THREE.BufferGeometry[] = []
    for (let i = 0; i < 74; i++) {
      const front = i % 3 > 0, a = front ? Math.PI + r() * Math.PI : r() * Math.PI, k = ragged(a) * (0.98 + r() * 0.13)
      const puff = new THREE.IcosahedronGeometry(0.022 + r() * 0.03, 4)
      const n = r() * 9
      displace(puff, p => { p.multiplyScalar(1 + Math.sin(p.x * 130 + n) * 0.12 + Math.sin(p.y * 150 + n) * 0.12 + Math.sin(p.z * 140 + n * 2) * 0.12) })
      parts.push(transformed(smoothNormals(puff), [HOLE.x + Math.cos(a) * k * HOLE.rx, HOLE.y + 0.012 + r() * 0.03, HOLE.z - Math.sin(a) * k * HOLE.rz], [r() * 3, r() * 3, 0], [1.2, 0.75, 1]))
    }
    return merge(parts)
  }, [])

  const threads = useMemo(() => {
    const r = seededRng(29)
    const strand = (from: V3, sway: number, drop: number) => taperedTube([from, [from[0] + sway * 0.4, from[1] - drop * 0.3, from[2] + 0.02], [from[0] - sway * 0.3, from[1] - drop * 0.7, from[2] + 0.03], [from[0] + sway, from[1] - drop, from[2] + 0.02]], () => 0.0035, 12, 4)
    return merge([
      ...Array.from({ length: 30 }, () => strand([(r() - 0.5) * W * 0.96, seatY - 0.17, D / 2 + 0.015], (r() - 0.5) * 0.12, 0.07 + r() * 0.17)),
    ])
  }, [])

  const studs = useMemo(() => merge([
    ...Array.from({ length: 38 }, (_, i) => i).filter(i => ![7, 8, 19, 26, 27, 28].includes(i)).map(i => transformed(new THREE.SphereGeometry(0.013, 8, 6), [(i / 37 - 0.5) * (W + 0.08), seatY - 0.165 - Math.sin((i / 37) * Math.PI * 3) * 0.01, D / 2 + 0.028], [0, 0, 0], [1, 1, 0.6])),
    ...[[-0.7, 0.44], [0, 0.55], [0.35, 0.22]].map(([x, y]) => transformed(new THREE.SphereGeometry(0.028, 12, 8), [x, seatY + y, -D / 2 + 0.03], [0, 0, 0], [1, 1, 0.5])),
  ]), [])

  /** The seat has sagged right through its webbing. It also hides the feet of anyone going under. */
  const belly = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 48, 16, 0, TAU, Math.PI / 2, Math.PI / 2)
    return smoothNormals(displace(g, p => { const f = 1 + Math.sin(Math.atan2(p.z, p.x) * 11) * 0.025; p.set(p.x * (W / 2 - 0.02) * f, Math.sign(p.y) * Math.abs(p.y) ** 0.75 * 0.24 - Math.sin(p.x * 5) * 0.012, p.z * (D / 2 - 0.05) * f) }))
  }, [])
  const velvet = useMemo(() => withRim(tornVelvet(), 'settee'), []), frame = useMemo(() => withRim(plumWood(), 'settee'), [])
  return (
    <group position={SETTEE.position} rotation={[0, SETTEE.rotation, 0]}>
      <group rotation={[0, 0, -0.022]}>
        <mesh geometry={belly} position={[0, seatY - 0.2, 0]} castShadow><meshStandardMaterial color="#4B3A2E" roughness={1} side={THREE.DoubleSide} /></mesh>
        <mesh geometry={cloth} material={velvet} castShadow receiveShadow />
        <mesh geometry={flaps} material={velvet} castShadow />
        <mesh geometry={timber} material={frame} castShadow receiveShadow />
        <mesh geometry={stuffing} castShadow receiveShadow><meshStandardMaterial color="#DCCBAA" roughness={1} /></mesh>
        <mesh geometry={threads}><meshStandardMaterial color="#D9CC98" roughness={0.9} /></mesh>
        <mesh geometry={studs} material={brass()} />
        <Tar />
      </group>
      <mesh geometry={books} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.75} /></mesh>
    </group>
  )
})
