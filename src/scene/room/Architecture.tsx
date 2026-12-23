import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeCanvas, once, toTexture } from '../../lib/procedural'
import { ambience } from '../ambience'
import { archShape, lathe, merge, smoothLathe, taperedTube, transformed, type V3 } from '../geometry'
import { BAYS, ROOM, TAU, polar, windowAngle } from '../layout'
import { agedBrass, brass, plumWood, reeded } from '../materials'
import { domeFresco, stainedGlass, terrazzo, wallMural } from '../textures'

const R = ROOM.radius
const SILL = 1.02
const WINDOW = { width: 2.0, spring: 1.95, apex: 3.02 }
const facing = (a: number): V3 => [0, a + Math.PI, 0]
const windows = Array.from({ length: BAYS }, (_, i) => i)

const frameGeo = once(() => {
  const outer = archShape(WINDOW.width + 0.3, WINDOW.spring + 0.02, WINDOW.apex + 0.2) as THREE.Shape
  outer.holes.push(archShape(WINDOW.width, WINDOW.spring, WINDOW.apex, new THREE.Path()) as THREE.Path)
  const frame = new THREE.ExtrudeGeometry(outer, { depth: 0.16, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 16 })
  const sill = transformed(new THREE.BoxGeometry(WINDOW.width + 0.62, 0.1, 0.36, 1, 1, 1), [0, -0.05, 0.1])
  return merge(windows.map(i => transformed(merge([frame, sill]), polar(windowAngle(i), R - 0.1, SILL), facing(windowAngle(i)))))
})

const leadGeo = once(() => {
  const w = WINDOW.width / 2, s = WINDOW.spring, a = WINDOW.apex, z = 0.075
  const bar = (pts: [number, number][], r = 0.017) => taperedTube(pts.map(([x, y]): V3 => [x, y, z]), () => r, 18, 5)
  const both = (pts: [number, number][], r?: number) => [bar(pts, r), bar(pts.map(([x, y]) => [-x, y]), r)]
  const lead = [
    ...both([[w * 0.92, 0.01], [w * 0.94, s * 0.5], [w * 0.99, s], [w * 0.78, s + (a - s) * 0.56], [w * 0.3, a - 0.16], [0, a - 0.01]], 0.026),
    ...both([[0.1, 0], [0.42, 0.62], [0.3, 1.3], [0.62, 1.86], [0.5, 2.36], [0, a - 0.36]]),
    ...both([[w * 0.92, 0.52], [0.7, 0.78], [0.42, 0.66]]),
    ...both([[w * 0.98, 1.72], [0.78, 1.62], [0.58, 1.76]]),
    ...both([[0.32, 1.22], [0.14, 1.42], [0, 1.44]]),
    bar([[0, a - 0.36], [0, a]], 0.02),
  ]
  const boss = transformed(new THREE.SphereGeometry(0.055, 14, 10), [0, a - 0.36, z], [0, 0, 0], [1, 1, 0.6])
  return merge(windows.map(i => transformed(merge([...lead, boss]), polar(windowAngle(i), R - 0.1, SILL), facing(windowAngle(i)))))
})

const paneGeo = once(() => {
  const geo = new THREE.ShapeGeometry(archShape(WINDOW.width + 0.04, WINDOW.spring, WINDOW.apex + 0.02) as THREE.Shape, 26)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (WINDOW.width + 0.04) + 0.5, uv.getY(i) / (WINDOW.apex + 0.02))
  const flipped = geo.clone()
  const fuv = flipped.attributes.uv
  for (let i = 0; i < fuv.count; i++) fuv.setX(i, 1 - fuv.getX(i))
  return [0, 1, 2].map(v => merge(windows.filter(i => i % 3 === v).map(i => transformed(i % 2 ? flipped : geo, polar(windowAngle(i), R - 0.112, SILL), facing(windowAngle(i))))))
})

const glassMaps = once(() => [0, 1, 2].map(stainedGlass))

function Windows() {
  const panes = useMemo(() => glassMaps().map(map => new THREE.MeshPhysicalMaterial({ map, color: '#7d7d86', emissiveMap: map, emissive: '#fff', emissiveIntensity: 1, roughness: 0.2, clearcoat: 0.4 })), [])
  const day = useMemo(() => new THREE.Color('#FFF4E6'), []), night = useMemo(() => new THREE.Color('#5E7FB8'), [])
  useFrame(() => {
    for (const m of panes) {
      m.emissive.lerpColors(day, night, ambience.eerie)
      m.emissiveIntensity = (0.78 - ambience.eerie * 0.36) * (1 - ambience.dim * 0.6)
    }
  })
  return (
    <group>
      <mesh geometry={frameGeo()} material={plumWood()} receiveShadow />
      <mesh geometry={leadGeo()} material={agedBrass()} />
      {paneGeo().map((g, i) => <mesh key={i} geometry={g} material={panes[i]} />)}
    </group>
  )
}

/** Coloured light thrown on the floor by a window, plus its visible shaft. */
const poolMap = once(() => {
  const src = glassMaps()[0].image as HTMLCanvasElement
  const { canvas, ctx } = makeCanvas(256, 512)
  ctx.filter = 'blur(7px) saturate(1.5)'
  ctx.drawImage(src, 0, 0, 256, 512)
  ctx.filter = 'none'
  ctx.globalCompositeOperation = 'destination-in'
  ctx.filter = 'blur(16px)'
  ctx.beginPath()
  ctx.moveTo(44, 500)
  ctx.bezierCurveTo(34, 260, 30, 180, 34, 150)
  ctx.bezierCurveTo(40, 80, 110, 50, 128, 22)
  ctx.bezierCurveTo(146, 50, 216, 80, 222, 150)
  ctx.bezierCurveTo(226, 180, 222, 260, 212, 500)
  ctx.fill()
  return toTexture(canvas, { srgb: true, clamp: true })
})
const shaftMap = once(() => {
  const { canvas, ctx } = makeCanvas(256, 256)
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, 'rgba(255,255,255,0.9)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.42)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  ctx.globalCompositeOperation = 'destination-in'
  const side = ctx.createLinearGradient(0, 0, 256, 0)
  for (const [at, a] of [[0, 0], [0.18, 0.75], [0.3, 0.35], [0.46, 1], [0.6, 0.4], [0.78, 0.85], [1, 0]]) side.addColorStop(at, `rgba(255,255,255,${a})`)
  ctx.fillStyle = side
  ctx.fillRect(0, 0, 256, 256)
  return toTexture(canvas, { clamp: true })
})

function Sunbeams() {
  const pool = useMemo(() => new THREE.MeshBasicMaterial({ map: poolMap(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [])
  const shaft = useMemo(() => new THREE.MeshBasicMaterial({ map: shaftMap(), color: '#FFDDB0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), [])
  const shaftGeo = useMemo(() => {
    // Quads stretched from the glass down to the matching pool on the floor.
    const quads = [-0.55, 0, 0.55].map(off => {
      const g = new THREE.PlaneGeometry(1, 1, 1, 1)
      const pos = g.attributes.position
      const w = WINDOW.width * 0.46
      const top: V3[] = [[-w, SILL + 2.6 + off * 0.5, R - 0.3], [w, SILL + 2.6 + off * 0.5, R - 0.3]]
      const bottom: V3[] = [[-w * 1.5, 0.02, R - 4.4 - off], [w * 1.5, 0.02, R - 4.4 - off]]
      ;[...top, ...bottom].forEach((p, i) => pos.setXYZ(i, ...p))
      return g
    })
    return merge(quads)
  }, [])
  useFrame(({ clock }) => {
    const light = (1 - ambience.eerie * 0.72) * (1 - ambience.dim * 0.8)
    pool.opacity = 0.17 * light
    shaft.opacity = (0.13 + Math.sin(clock.elapsedTime * 0.35) * 0.018) * light
  })
  return (
    <group>
      {[4, 6].map(i => (
        <group key={i} rotation={[0, windowAngle(i), 0]}>
          <mesh geometry={shaftGeo} material={shaft} renderOrder={5} layers={1} />
          <mesh material={pool} position={[0, 0.045, R - 4.1]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} layers={1}><planeGeometry args={[2.7, 3.7]} /></mesh>
        </group>
      ))}
    </group>
  )
}

const domeGeo = once(() => smoothLathe([[R + 0.05, ROOM.wall], [R - 0.12, ROOM.wall + 0.8], [R - 1.2, ROOM.wall + 1.75], [R - 3.1, ROOM.wall + 2.5], [1.2, ROOM.crown - 0.06], [0.02, ROOM.crown]], 90, 32))
const ribGeo = once(() => merge(windows.map(i => {
  const a = windowAngle(i)
  return taperedTube([polar(a, R - 0.08, ROOM.wall - 0.02), polar(a, R - 0.22, ROOM.wall + 0.8), polar(a, R - 1.28, ROOM.wall + 1.7), polar(a, R - 3.15, ROOM.wall + 2.43), polar(a, 1.05, ROOM.crown - 0.12)], t => 0.075 - t * 0.04, 34, 8)
})))
const corniceGeo = once(() => lathe([[R + 0.02, ROOM.wall - 0.26], [R - 0.06, ROOM.wall - 0.24], [R - 0.1, ROOM.wall - 0.16], [R - 0.24, ROOM.wall - 0.08], [R - 0.27, ROOM.wall], [R - 0.22, ROOM.wall + 0.07], [R - 0.1, ROOM.wall + 0.11], [R + 0.02, ROOM.wall + 0.14]], 100))
const trimGeo = once(() => merge([
  lathe([[R - 0.02, ROOM.dado + 0.05], [R - 0.09, ROOM.dado + 0.035], [R - 0.11, ROOM.dado], [R - 0.09, ROOM.dado - 0.035], [R - 0.02, ROOM.dado - 0.05]], 100),
  lathe([[R - 0.02, 0.13], [R - 0.06, 0.12], [R - 0.07, 0.1], [R - 0.02, 0.09]], 100),
  transformed(new THREE.TorusGeometry(R - 0.17, 0.018, 8, 120), [0, ROOM.wall - 0.14, 0], [Math.PI / 2, 0, 0]),
  transformed(new THREE.TorusGeometry(R - 0.26, 0.022, 8, 120), [0, ROOM.wall + 0.06, 0], [Math.PI / 2, 0, 0]),
]))
const inlayGeo = once(() => {
  const flat = (g: THREE.BufferGeometry) => transformed(g, [0, 0.004, 0], [-Math.PI / 2, 0, 0])
  const petals = windows.map(i => {
    const a = windowAngle(i), half = TAU / BAYS / 2
    const pts = [polar(a - half, 5.02, 0.003), polar(a - half * 0.6, 5.5, 0.003), polar(a, 5.72, 0.003), polar(a + half * 0.6, 5.5, 0.003), polar(a + half, 5.02, 0.003)]
    return transformed(taperedTube(pts, () => 0.02, 24, 4), [0, 0, 0], [0, 0, 0], [1, 0.12, 1])
  })
  return merge([flat(new THREE.RingGeometry(5.98, 6.04, 120)), flat(new THREE.RingGeometry(5.86, 5.88, 120)), flat(new THREE.RingGeometry(2.62, 2.65, 100)), ...petals])
})

export const Architecture = memo(function Architecture() {
  const floor = useMemo(() => new THREE.MeshPhysicalMaterial({ ...terrazzo(), color: '#D3B4BC', roughness: 0.8, specularIntensity: 0.22, clearcoat: 0.17, clearcoatRoughness: 0.55, normalScale: new THREE.Vector2(0.25, 0.25) }), [])
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ ...wallMural(), side: THREE.BackSide }), [])
  const dome = useMemo(() => new THREE.MeshStandardMaterial({ map: domeFresco(), roughness: 0.9, side: THREE.BackSide }), [])
  const dado = useMemo(() => { const m = reeded(38); m.side = THREE.BackSide; return m }, [])
  return (
    <group>
      <mesh material={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow name="floor"><circleGeometry args={[R, 90]} /></mesh>
      <mesh geometry={inlayGeo()} material={brass()} />
      <mesh material={wall} position={[0, ROOM.wall / 2, 0]} receiveShadow><cylinderGeometry args={[R, R, ROOM.wall, 100, 1, true]} /></mesh>
      <mesh material={dado} position={[0, ROOM.dado / 2, 0]} receiveShadow><cylinderGeometry args={[R - 0.03, R - 0.03, ROOM.dado, 100, 1, true]} /></mesh>
      <mesh geometry={trimGeo()} material={brass()} />
      <mesh geometry={corniceGeo()}><meshStandardMaterial color="#6B4479" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={domeGeo()} material={dome} />
      <mesh geometry={ribGeo()} material={brass()} />
      <Windows />
      <Sunbeams />
    </group>
  )
})

/** Hanging bowl of glowing petals at the crown of the dome, and four amber teardrops. */
export const Lamps = memo(function Lamps() {
  const swing = useRef<THREE.Group>(null)
  const glow = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#FFDDA0', emissive: '#FFA23C', emissiveIntensity: 1.3, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }), [])
  const petal = useMemo(() => {
    const g = new THREE.SphereGeometry(0.5, 20, 14, 0, 1.5, 0.5, 1.6)
    return merge([
      ...Array.from({ length: 8 }, (_, i) => transformed(g, [0, 0, 0], [0, (i / 8) * TAU, 0], [1, 0.72, 1])),
      ...Array.from({ length: 8 }, (_, i) => transformed(g, [0, -0.04, 0], [0, (i / 8) * TAU + 0.39, 0], [0.7, 0.86, 0.7])),
    ])
  }, [])
  const chandelierBrass = useMemo(() => merge([
    transformed(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 10), [0, 1.0, 0]),
    transformed(new THREE.TorusGeometry(0.47, 0.022, 10, 60), [0, 0.2, 0], [Math.PI / 2, 0, 0]),
    transformed(new THREE.SphereGeometry(0.06, 16, 12), [0, -0.46, 0]),
    transformed(smoothLathe([[0.001, 0.62], [0.05, 0.58], [0.09, 0.42], [0.2, 0.3], [0.24, 0.24]], 32), [0, 0, 0]),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * TAU
      return taperedTube([[Math.sin(a) * 0.05, 0.5, Math.cos(a) * 0.05], [Math.sin(a) * 0.3, 0.46, Math.cos(a) * 0.3], [Math.sin(a) * 0.5, 0.28, Math.cos(a) * 0.5], [Math.sin(a) * 0.62, 0.42, Math.cos(a) * 0.62], [Math.sin(a) * 0.55, 0.52, Math.cos(a) * 0.55]], t => 0.016 - t * 0.008, 24, 6)
    }),
  ]), [])
  const drop = useMemo(() => smoothLathe([[0.001, 0.34], [0.03, 0.27], [0.09, 0.14], [0.152, -0.02], [0.13, -0.14], [0.06, -0.2], [0.001, -0.215]], 32), [])
  const pendants = useMemo(() => [[2, 1.55, 3.42], [4.3, 2.5, 3.05], [5.7, 2.45, 3.3], [7.7, 1.75, 3.0]].map(([bay, r, y]) => ({ at: polar(windowAngle(bay), r, 0), y, rod: 6.3 - y + (2.6 - r) * 0.3 })), [])
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#F2A24A', emissive: '#FF8A26', emissiveIntensity: 1.2, roughness: 0.12, clearcoat: 1 }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, flicker = 1 + ambience.eerie * 0.14 * Math.sin(t * 9 + Math.sin(t * 23))
    const power = (0.92 + ambience.eerie * 0.5) * flicker * (1 - ambience.dim * 0.75)
    glow.emissiveIntensity = power
    glass.emissiveIntensity = power
    swing.current?.children.forEach((g, i) => g.rotation.set(Math.sin(t * 0.5 + i * 1.7) * 0.022, 0, Math.cos(t * 0.43 + i) * 0.022))
  })
  return (
    <group>
      <group position={[0, 5.15, -0.6]} scale={1.15}>
        <mesh geometry={petal} material={glow} />
        <mesh geometry={chandelierBrass} material={brass()} />
      </group>
      <group ref={swing}>
        {pendants.map(({ at, y, rod }, i) => (
          <group key={i} position={[at[0], y + rod, at[2]]}>
            <mesh position={[0, -rod / 2 + 0.17, 0]} material={agedBrass()}><cylinderGeometry args={[0.009, 0.009, rod - 0.34, 8]} /></mesh>
            <mesh position={[0, -rod + 0.33, 0]} material={brass()}><coneGeometry args={[0.055, 0.12, 20, 1]} /></mesh>
            <mesh position={[0, -rod, 0]} geometry={drop} material={glass} />
            <mesh position={[0, -rod - 0.225, 0]} material={brass()}><sphereGeometry args={[0.02, 12, 10]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
})
