import { memo, useMemo } from 'react'
import * as THREE from 'three'
import { bendAlongArc, cushionGeometry, displace, lathe, merge, smoothNormals, taperedTube, transformed, type V3 } from '../geometry'
import { BANQUETTE, polar } from '../layout'
import { brass, knit, oliveVelvet, reeded, withRim } from '../materials'
import { pillowPrint } from '../textures'

const { span, front, depth, seatY, seats } = BANQUETTE
const mid = front + depth / 2
const CHANNELS = 13

/** Moves arc-bent geometry out to its radius, then swings it round to `angle` from the middle. */
const place = (geo: THREE.BufferGeometry, radius: number, angle: number, y: number) => transformed(transformed(geo, [0, y, radius]), [0, 0, 0], [0, angle, 0])
const crest = (t: number) => 0.72 + Math.cos((t - 0.5) * Math.PI) ** 1.5 * 0.42

/** Partial lathe centred on the sofa's middle. */
const sweep = (profile: [number, number][], over = 0.05) => {
  const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 60, -span / 2 - over, span + over * 2)
  return g
}

export const Banquette = memo(function Banquette() {
  const velvet = useMemo(() => {
    const parts: THREE.BufferGeometry[] = []
    const step = span / seats
    for (let i = 0; i < seats; i++) {
      const a = (i + 0.5) * step - span / 2, w = step * mid - 0.018
      const cushion = cushionGeometry({ size: [w, 0.25, depth - 0.06], round: 0.085, puff: 0.05, detail: [15, 4, 13], tile: 0.7, tufts: [[-w * 0.22, 0.02, 0.028, 0.07], [w * 0.22, 0.02, 0.028, 0.07]] })
      parts.push(place(bendAlongArc(cushion, mid), mid - 0.03, a, seatY - 0.125))
    }
    const back = front + depth
    for (let i = 0; i < CHANNELS; i++) {
      const t = (i + 0.5) / CHANNELS, a = (t - 0.5) * (span + 0.03), h = crest(t), w = ((span + 0.03) / CHANNELS) * back + 0.02
      const channel = cushionGeometry({ size: [w, h, 0.27], round: 0.125, puff: 0.04, detail: [8, 15, 6], tile: 0.7 })
      displace(channel, p => { const up = (p.y / h + 0.5); p.z += up * up * 0.17; p.x *= 1 + up * 0.05; if (up > 0.6) p.y -= (p.x / w) ** 2 * 0.22 * ((up - 0.6) / 0.4) })
      parts.push(place(smoothNormals(channel), back - 0.02, a, seatY - 0.06 + h / 2))
    }
    for (const s of [-1, 1]) {
      const arm = cushionGeometry({ size: [0.3, 0.42, depth + 0.05], round: 0.14, puff: 0.04, detail: [8, 9, 12], tile: 0.7 })
      displace(arm, p => { const back = p.z / depth + 0.5; p.y += back * back * 0.2 })
      parts.push(place(smoothNormals(arm), mid, s * (span / 2 + 0.045), seatY + 0.04))
    }
    return merge(parts)
  }, [])
  const plinth = useMemo(() => sweep([[front - 0.02, 0.06], [front - 0.045, 0.1], [front - 0.02, 0.16], [front - 0.02, 0.265]], 0.09), [])
  const deck = useMemo(() => sweep([[front - 0.02, 0.263], [front + depth + 0.02, 0.263]], 0.09), [])
  const caps = useMemo(() => merge([-1, 1].map(s => place(new THREE.BoxGeometry(0.04, 0.26, depth + 0.1), mid, s * (span / 2 + 0.09), 0.14))), [])
  const shell = useMemo(() => sweep([[front + depth + 0.02, 0.05], [front + depth + 0.12, 0.05], [front + depth + 0.17, 0.5], [front + depth + 0.27, 1.0]], -0.02), [])
  const metal = useMemo(() => merge([
    sweep([[front - 0.03, 0.0], [front - 0.055, 0.012], [front - 0.055, 0.052], [front - 0.03, 0.064]], 0.09),
    sweep([[front - 0.022, 0.245], [front - 0.045, 0.255], [front - 0.022, 0.268]], 0.09),
    ...[-1, 1].map(s => place(transformed(lathe([[0.001, 0.02], [0.045, 0.016], [0.06, 0], [0.045, -0.01]], 24), [0, 0, 0], [-Math.PI / 2, 0, 0]), front - 0.022, s * (span / 2 + 0.045), seatY + 0.03)),
  ]), [])
  const throwGeo = useMemo(() => {
    // Follows the sofa's section: over the crest, down the back, across the seat, off the front.
    const path = new THREE.CatmullRomCurve3(([[0, 1.1, front + depth + 0.33], [0, 1.5, front + depth + 0.3], [0, 1.585, front + depth + 0.14], [0, 1.44, front + depth - 0.06], [0, 1.0, front + depth - 0.19], [0, 0.72, front + depth - 0.23], [0, 0.605, front + depth - 0.34], [0, 0.6, front + 0.3], [0, 0.575, front + 0.04], [0, 0.4, front - 0.08], [0, 0.2, front - 0.075]] as V3[]).map(p => new THREE.Vector3(...p)))
    const g = new THREE.PlaneGeometry(1, 1, 26, 70)
    const uv = g.attributes.uv
    displace(g, (p, i) => {
      const t = 0.5 - p.y, c = path.getPoint(t), s = p.x
      uv.setXY(i, s, t)
      const fold = Math.sin(s * 21 + t * 5) * 0.012 + Math.sin(s * 9 - t * 8) * 0.012
      const angle = s * (0.2 - t * 0.02) + Math.sin(t * 4) * 0.012
      const r = c.z - (t > 0.35 && t < 0.72 ? 0 : fold), y = c.y + (t > 0.35 && t < 0.78 ? fold + 0.012 : 0) - (t > 0.92 ? Math.abs(Math.sin(s * 42)) * 0.03 : 0)
      p.set(Math.sin(angle) * r, y, Math.cos(angle) * r)
    })
    return smoothNormals(g)
  }, [])
  const fringe = useMemo(() => merge(Array.from({ length: 24 }, (_, i) => {
    const a = (i / 23 - 0.5) * 0.178 + Math.sin(4) * 0.012, r = front - 0.055
    return taperedTube([polar(a, r, 0.21), polar(a + 0.001, r - 0.012, 0.15), polar(a + (i % 3 - 1) * 0.003, r - 0.005, 0.085)], t => 0.006 - t * 0.003, 5, 4)
  })), [])
  const pillows = useMemo(() => {
    const g = cushionGeometry({ size: [0.44, 0.44, 0.13], round: 0.05, puff: 0.02, detail: [10, 10, 4], tile: 0.44 })
    displace(g, p => { const e = Math.max(Math.abs(p.x), Math.abs(p.y)) / 0.24; p.z *= 1.25 - e * e * 0.95; const c = Math.abs(p.x * p.y) / 0.055; p.x *= 1 + c * 0.06; p.y *= 1 + c * 0.06 })
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.5, uv.getY(i) + 0.5)
    smoothNormals(g)
    return merge(([[-0.47, 0.2, 0.24], [-0.36, -0.26, 0.05], [0.4, 0.14, 0.1], [0.51, -0.3, 0.2]] as const).map(([a, roll, out]) =>
      place(transformed(g, [0, 0, 0], [0.34, Math.PI, roll]), front + depth - 0.24 - out * 0.5, a, seatY + 0.27)))
  }, [])

  const skin = useMemo(() => { const m = withRim(oliveVelvet(), 'banquette'); m.side = THREE.DoubleSide; return m }, [])
  const shellSkin = useMemo(() => { const m = oliveVelvet().clone(); m.side = THREE.DoubleSide; m.vertexColors = false; m.color.set('#6E672C'); return m }, [])
  const base = useMemo(() => { const m = reeded(9); m.side = THREE.DoubleSide; return m }, [])
  const pillowMat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: pillowPrint(), roughness: 0.9, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color('#8FB07A') }), [])
  const creamKnit = useMemo(() => knit('#EFE2CB', 5, 14), [])
  return (
    <group rotation={[0, BANQUETTE.mid, 0]}>
      <mesh geometry={velvet} material={skin} castShadow receiveShadow />
      <mesh geometry={shell} material={shellSkin} castShadow />
      <mesh geometry={plinth} material={base} castShadow receiveShadow />
      <mesh geometry={caps} material={base} castShadow />
      <mesh geometry={deck} receiveShadow><meshStandardMaterial color="#3A1C44" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={metal} material={brass()} />
      <group rotation={[0, -0.24, 0]}>
        <mesh geometry={throwGeo} material={creamKnit} castShadow receiveShadow />
        <mesh geometry={fringe} material={creamKnit} />
      </group>
      <mesh geometry={pillows} material={pillowMat} castShadow receiveShadow />
    </group>
  )
})
