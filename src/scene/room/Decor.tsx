import { memo, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { seededRng } from '../../lib/rng'
import { ambience } from '../ambience'
import { leafGeometry, lathe, merge, smoothLathe, taperedTube, tinted, transformed, type V3 } from '../geometry'
import { ROOM, TAU, pierAngle, polar } from '../layout'
import { agedBrass, brass, ceramic, foliage, paperMat, plumWood } from '../materials'
import { cork, polaroids, posters } from '../textures'

const R = ROOM.radius
const GREENS = ['#4F7B45', '#648F4E', '#7FA65C', '#3F6B47', '#93B36B']

/** Paints a leaf light at the midrib and tip so a merged plant does not read as one flat green. */
function paintLeaf(geo: THREE.BufferGeometry, base: string, r: () => number) {
  const c = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.06), light = c.clone().lerp(new THREE.Color('#D9E5A6'), 0.42)
  const uv = geo.attributes.uv, data = new Float32Array(uv.count * 3), out = new THREE.Color()
  for (let i = 0; i < uv.count; i++) {
    const rib = Math.exp(-((uv.getX(i) - 0.5) ** 2) * 60) * 0.7 + uv.getY(i) * 0.2
    out.copy(c).lerp(light, rib).multiplyScalar(0.72 + uv.getY(i) * 0.34)
    data.set([out.r, out.g, out.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(data, 3))
  return geo
}

function pottedPlant(kind: 'monstera' | 'palm' | 'calathea', seed: number) {
  const r = seededRng(seed), parts: THREE.BufferGeometry[] = []
  const n = { monstera: 19, palm: 15, calathea: 26 }[kind]
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r() * 0.5, k = i / n
    const h = kind === 'palm' ? 0.95 + r() * 0.5 : (kind === 'monstera' ? 0.42 + k * 0.92 : 0.22 + k * 0.52)
    const out = (kind === 'palm' ? 0.34 : 0.2 + (1 - k) * 0.3) * (0.8 + r() * 0.4)
    const tip = polar(a, out, h)
    parts.push(tinted(taperedTube([[0, 0, 0], polar(a, out * 0.3, h * 0.55), tip], t => 0.016 - t * 0.008, 12, 6), '#66864C'))
    const blade = {
      monstera: () => leafGeometry({ length: 0.4 + r() * 0.1, width: 0.36 + r() * 0.08, bend: 1.0, fold: 0.3, shape: 'heart' }),
      palm: () => leafGeometry({ length: 0.85 + r() * 0.25, width: 0.17, bend: 1.5, fold: 0.7 }),
      calathea: () => leafGeometry({ length: 0.36 + r() * 0.1, width: 0.19, bend: 0.8, fold: 0.35, shape: 'round' }),
    }[kind]()
    parts.push(paintLeaf(transformed(blade, tip, [-0.75 + (1 - k) * 0.35 + r() * 0.2, a, (r() - 0.5) * 0.35]), GREENS[Math.floor(r() * GREENS.length)], r))
  }
  return merge(parts)
}

function trailing(from: V3, inward: V3, drop: number, seed: number) {
  const r = seededRng(seed), parts: THREE.BufferGeometry[] = []
  const pts: V3[] = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    return [from[0] + inward[0] * Math.min(t * 3, 1) + Math.sin(t * 7 + seed) * 0.07, from[1] - drop * t ** 1.2 + (i === 0 ? 0 : 0.02), from[2] + inward[2] * Math.min(t * 3, 1) + Math.cos(t * 6 + seed) * 0.05]
  })
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)))
  parts.push(tinted(taperedTube(pts, t => 0.009 - t * 0.005, 40, 5), '#5F7F47'))
  const n = Math.round(drop * 17)
  for (let i = 1; i <= n; i++) {
    const t = i / n, p = curve.getPointAt(t), s = 0.09 + (1 - t) * 0.075 + r() * 0.02
    parts.push(paintLeaf(transformed(leafGeometry({ length: s, width: s * 0.92, bend: 0.9, fold: 0.3, shape: 'heart', small: true }), p.toArray() as V3, [0.7 + r() * 0.6, r() * TAU, (r() - 0.5) * 0.8]), GREENS[Math.floor(r() * GREENS.length)], r))
  }
  return merge(parts)
}

const Greenery = memo(function Greenery() {
  const pots = useMemo(() => [
    { kind: 'palm' as const, at: polar(pierAngle(5) + 0.06, 5.75), pot: '#E9DCC6', scale: 1.25, seed: 4 },
    { kind: 'monstera' as const, at: polar(pierAngle(4) - 0.05, 5.7), pot: '#B8664A', scale: 1.2, seed: 9 },
    { kind: 'calathea' as const, at: polar(4.99, 4.35), pot: '#6D8E8A', scale: 1.15, seed: 14 },
    { kind: 'monstera' as const, at: polar(1.62, 4.6), pot: '#E9DCC6', scale: 1.1, seed: 21 },
    { kind: 'palm' as const, at: polar(pierAngle(9), 5.7), pot: '#B8664A', scale: 1.2, seed: 33 },
    { kind: 'calathea' as const, at: polar(pierAngle(0), 5.7), pot: '#6D8E8A', scale: 1.4, seed: 40 },
  ].map(p => ({ ...p, geo: pottedPlant(p.kind, p.seed), material: ceramic(p.pot) })), [])
  const pot = useMemo(() => smoothLathe([[0.001, 0.02], [0.16, 0.02], [0.2, 0.08], [0.265, 0.25], [0.25, 0.4], [0.262, 0.44], [0.24, 0.45], [0.225, 0.4], [0.001, 0.38]], 48), [])
  const stand = useMemo(() => merge([
    transformed(new THREE.TorusGeometry(0.262, 0.012, 10, 60), [0, 0.3, 0], [Math.PI / 2, 0, 0]),
    transformed(new THREE.TorusGeometry(0.19, 0.012, 10, 50), [0, 0.03, 0], [Math.PI / 2, 0, 0]),
  ]), [])
  const vines = useMemo(() => merge([
    ...[3.35, 3.62, 2.92, 2.66, 4.55, 1.75, 0.62, 5.6].flatMap((a, i) => [0, 1, 2].map(k => {
      const b = a + (k - 1) * 0.055
      return trailing(polar(b, R - 0.26, ROOM.wall + 0.08), polar(b, -0.06), 0.55 + ((i * 7 + k * 5) % 6) * 0.16, i * 3 + k)
    })),
  ]), [])
  return (
    <group>
      {pots.map((p, i) => (
        <group key={i} position={p.at} scale={p.scale} rotation={[0, p.seed, 0]}>
          <mesh geometry={pot} material={p.material} castShadow receiveShadow />
          <mesh geometry={stand} material={brass()} />
          <mesh position={[0, 0.385, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.226, 32]} /><meshStandardMaterial color="#3A2630" roughness={1} /></mesh>
          <mesh geometry={p.geo} material={foliage()} position={[0, 0.38, 0]} castShadow receiveShadow />
        </group>
      ))}
      <mesh geometry={vines} material={foliage()} castShadow />
    </group>
  )
})

function Pier({ index, children, inset = 0.06 }: { index: number; children: React.ReactNode; inset?: number }) {
  const a = pierAngle(index)
  return <group position={polar(a, R - inset)} rotation={[0, a + Math.PI, 0]}>{children}</group>
}

const Sconces = memo(function Sconces() {
  const metal = useMemo(() => merge([
    transformed(lathe([[0.001, 0.03], [0.05, 0.026], [0.07, 0.01], [0.075, 0]], 28), [0, 0, 0], [Math.PI / 2, 0, 0]),
    taperedTube([[0, 0, 0.02], [0, -0.13, 0.1], [0, -0.1, 0.22], [0, 0.02, 0.24]], () => 0.014, 24, 8),
    taperedTube([[0, -0.02, 0.03], [0.09, -0.1, 0.06], [0.1, -0.2, 0.05], [0.04, -0.19, 0.05]], t => 0.011 - t * 0.005, 20, 6),
    taperedTube([[0, -0.02, 0.03], [-0.09, -0.1, 0.06], [-0.1, -0.2, 0.05], [-0.04, -0.19, 0.05]], t => 0.011 - t * 0.005, 20, 6),
    transformed(lathe([[0.001, 0], [0.045, 0.01], [0.055, 0.04]], 24), [0, 0.01, 0.24]),
  ]), [])
  const shade = useMemo(() => smoothLathe([[0.03, 0.03], [0.095, 0.09], [0.1, 0.17], [0.075, 0.24], [0.105, 0.3]], 40), [])
  const glow = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#FFD9A0', emissive: '#FFAA4E', emissiveIntensity: 1.2, roughness: 0.35, side: THREE.DoubleSide }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    glow.emissiveIntensity = (0.8 + ambience.eerie * 0.6 + Math.sin(t * 11 + Math.sin(t * 5)) * 0.06 * ambience.eerie) * (1 - ambience.dim * 0.7)
  })
  return (
    <group>
      {[3, 4, 5, 6, 0, 9].map(i => (
        <Pier key={i} index={i}>
          {(i === 3 || i === 6 ? [-0.84, 0.84] : [0]).map(x => (
            <group key={x} position={[x, i === 4 || i === 5 ? 2.0 : 2.55, 0]}><mesh geometry={metal} material={brass()} /><mesh geometry={shade} material={glow} position={[0, 0, 0.24]} /></group>
          ))}
        </Pier>
      ))}
    </group>
  )
})

const frameGeo = (w: number, h: number, t = 0.045) => {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 - t, -h / 2 - t); s.lineTo(w / 2 + t, -h / 2 - t); s.lineTo(w / 2 + t, h / 2 + t); s.lineTo(-w / 2 - t, h / 2 + t); s.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-w / 2, -h / 2); hole.lineTo(-w / 2, h / 2); hole.lineTo(w / 2, h / 2); hole.lineTo(w / 2, -h / 2); hole.closePath()
  s.holes.push(hole)
  return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.014, bevelSegments: 3 })
}

/** Framed posters over the banquette; pinboard and shelf over the settee. */
const Gallery = memo(function Gallery() {
  const art = useMemo(() => posters().map(paperMat), [])
  const snaps = useMemo(() => polaroids().map(paperMat), [])
  const hung = useMemo(() => ([[-0.4, 2.62, 0.62, 0.83, 0], [0.36, 2.84, 0.44, 0.59, 2], [0.38, 2.12, 0.42, 0.56, 3]] as const), [])
  const frames = useMemo(() => merge(hung.map(([x, y, w, h]) => transformed(frameGeo(w, h), [x, y, 0.03]))), [hung])
  const board = useMemo(() => frameGeo(1.36, 1.0, 0.05), [])
  const corkMat = useMemo(() => paperMat(cork()), [])
  const shelf = useMemo(() => merge([
    transformed(new THREE.BoxGeometry(1.7, 0.045, 0.26), [0, 3.02, 0.13]),
  ]), [])
  const brackets = useMemo(() => merge([-0.68, 0.68].flatMap(x => [
    taperedTube([[x, 2.98, 0.24], [x, 2.92, 0.14], [x, 2.76, 0.08], [x, 2.72, 0.02]], t => 0.015 - t * 0.004, 18, 7),
    taperedTube([[x, 2.95, 0.03], [x, 2.88, 0.1], [x, 2.92, 0.15], [x, 2.95, 0.12]], t => 0.01 - t * 0.004, 16, 6),
  ])), [])
  const books = useMemo(() => {
    const r = seededRng(71), inks = ['#B64234', '#4A2458', '#E8BC4E', '#486043', '#7078B8', '#EAD8BC', '#C97F95'], parts: THREE.BufferGeometry[] = []
    let x = -0.74
    for (let i = 0; i < 13; i++) {
      const w = 0.03 + r() * 0.028, h = 0.2 + r() * 0.1
      parts.push(tinted(transformed(new THREE.BoxGeometry(w, h, 0.17), [x + w / 2, 3.043 + h / 2, 0.12], [0, 0, i === 12 ? -0.2 : 0]), inks[Math.floor(r() * inks.length)]))
      x += w + 0.003
    }
    return merge(parts)
  }, [])
  const pot = useMemo(() => ceramic('#D98A7A'), [])
  const potGeo = useMemo(() => smoothLathe([[0.001, 0], [0.07, 0.005], [0.105, 0.09], [0.095, 0.16], [0.08, 0.155], [0.001, 0.14]], 32), [])
  const pothos = useMemo(() => merge([0, 1, 2, 3].map(k => trailing([0.42 + k * 0.04, 3.2, 0.14], [k * 0.05 - 0.05, 0, 0.13], 0.55 + (k % 3) * 0.22, 50 + k))), [])
  return (
    <group>
      <Pier index={6} inset={0.1}>
        <mesh geometry={frames} material={brass()} />
        {hung.map(([x, y, w, h, i]) => <mesh key={i} position={[x, y, 0.034]} material={art[i]}><planeGeometry args={[w, h]} /></mesh>)}
      </Pier>
      <Pier index={3} inset={0.1}>
        <mesh geometry={board} material={plumWood()} position={[0, 2.12, 0.02]} />
        <mesh position={[0, 2.12, 0.022]} material={corkMat}><planeGeometry args={[1.38, 1.02]} /></mesh>
        <mesh position={[-0.42, 2.14, 0.034]} rotation={[0, 0, 0.05]} material={art[1]}><planeGeometry args={[0.42, 0.56]} /></mesh>
        {([[0.02, 2.36, -0.08, 0], [0.26, 2.32, 0.1, 1], [0.5, 2.38, -0.05, 2], [0.08, 1.98, 0.09, 3], [0.36, 1.92, -0.12, 0]] as const).map(([x, y, r, i], k) => <mesh key={k} position={[x, y, 0.036 + k * 0.001]} rotation={[0, 0, r]} material={snaps[i]}><planeGeometry args={[0.2, 0.238]} /></mesh>)}
        {([[-0.42, 2.39, '#B64234'], [0.02, 2.45, '#E8BC4E'], [0.26, 2.41, '#486043'], [0.5, 2.47, '#B64234'], [0.08, 2.07, '#7078B8'], [0.36, 2.01, '#E8BC4E']] as const).map(([x, y, c]) => <mesh key={x} position={[x, y, 0.05]}><sphereGeometry args={[0.014, 12, 10]} /><meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} /></mesh>)}
        <mesh geometry={shelf} material={plumWood()} castShadow />
        <mesh geometry={brackets} material={agedBrass()} />
        <mesh geometry={books} castShadow><meshStandardMaterial vertexColors roughness={0.75} /></mesh>
        <mesh geometry={potGeo} material={pot} position={[0.48, 3.043, 0.13]} castShadow />
        <mesh geometry={pothos} material={foliage()} />
      </Pier>
    </group>
  )
})

export const Decor = memo(function Decor() {
  return <group><Greenery /><Sconces /><Gallery /></group>
})
