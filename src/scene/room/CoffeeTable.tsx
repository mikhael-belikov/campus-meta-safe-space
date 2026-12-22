import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { CardFan, ChaiCup, Sketchbook } from '../../avatar/Props'
import { CATEGORY_LABEL } from '../../data/mockCohort'
import { useHubStore } from '../../store/hubStore'
import { useTaskStore } from '../../store/taskStore'
import { lathe, leafGeometry, merge, taperedTube, transformed, type V3 } from '../geometry'
import { RUG, TABLE, TAU, polar } from '../layout'
import { brass, withRim } from '../materials'
import { polaroids, taskCard } from '../textures'

const { radius: R, height: H } = TABLE

const Tabletop = memo(function Tabletop() {
  const top = useMemo(() => lathe([[0.001, 0], [R - 0.05, 0], [R - 0.012, 0.01], [R, 0.022], [R - 0.012, 0.036], [R - 0.05, 0.044], [0.001, 0.044]], 80), [])
  const metal = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [transformed(new THREE.TorusGeometry(R + 0.004, 0.017, 12, 100), [0, H, 0], [Math.PI / 2, 0, 0])]
    const leaf = leafGeometry({ length: 0.13, width: 0.075, bend: 0.8, fold: 0.35 })
    // Each leg is a whiplash stem rooted in a scroll foot, with a tendril wound round it.
    const profile: [number, number][] = [[0.8, 0.075], [0.86, 0.095], [0.93, 0.07], [0.9, 0.03], [0.76, 0.02], [0.56, 0.07], [0.42, 0.17], [0.42, 0.27], [0.58, 0.36], [0.82, 0.405], [1.0, 0.42]]
    for (let k = 0; k < 4; k++) {
      const a0 = (k / 4) * TAU + 0.42
      const stem = profile.map(([r, y], i): V3 => polar(a0 + (i - 4) * 0.035, R * r, RUG.height + y * ((H - RUG.height) / 0.42)))
      parts.push(taperedTube(stem, t => 0.008 + Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) * 0.017 - t * 0.006, 70, 9))
      const curve = new THREE.CatmullRomCurve3(stem.map(p => new THREE.Vector3(...p)))
      const { normals, binormals } = curve.computeFrenetFrames(60)
      const tendril = Array.from({ length: 44 }, (_, i): V3 => {
        const t = 0.3 + (i / 43) * 0.62, f = Math.round(t * 60), w = i * 0.62, r = 0.03
        return curve.getPointAt(t).addScaledVector(normals[f], Math.cos(w) * r).addScaledVector(binormals[f], Math.sin(w) * r).toArray() as V3
      })
      parts.push(taperedTube(tendril, t => 0.009 * Math.sin(Math.PI * (0.08 + t * 0.9)) + 0.0015, 150, 6))
      for (const [t, side] of [[0.42, 1], [0.6, -1], [0.78, 1]]) {
        const p = curve.getPointAt(t)
        parts.push(transformed(leaf, p.toArray() as V3, [-0.5, a0 + side * 1.15, 0]))
      }
    }
    return merge(parts)
  }, [])
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#B777B4', transparent: true, opacity: 0.4, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false }), [])
  const vineMetal = useMemo(() => { const m = withRim(brass(), 'table'); m.side = THREE.DoubleSide; return m }, [])
  return (
    <group>
      <mesh geometry={metal} material={vineMetal} castShadow receiveShadow />
      <mesh geometry={top} material={glass} position={[0, H - 0.022, 0]} receiveShadow renderOrder={3} />
    </group>
  )
})

/** Instant camera; its body is one rounded shell with a cream face. */
const InstantCamera = memo(function InstantCamera() {
  const lens = useMemo(() => transformed(lathe([[0.001, 0.034], [0.022, 0.03], [0.024, 0.036], [0.034, 0.036], [0.038, 0.028], [0.04, 0]], 32), [0, 0, 0], [Math.PI / 2, 0, 0]), [])
  return (
    <group>
      <RoundedBox args={[0.17, 0.105, 0.09]} radius={0.022} smoothness={4} position={[0, 0.053, 0]} castShadow><meshPhysicalMaterial color="#F0E4D0" roughness={0.4} clearcoat={0.4} /></RoundedBox>
      <RoundedBox args={[0.172, 0.028, 0.094]} radius={0.012} smoothness={3} position={[0, 0.028, 0.002]}><meshStandardMaterial color="#4A2458" roughness={0.5} /></RoundedBox>
      <mesh geometry={lens} position={[0, 0.062, 0.043]}><meshPhysicalMaterial color="#1C1020" roughness={0.12} clearcoat={1} /></mesh>
      <RoundedBox args={[0.04, 0.022, 0.008]} radius={0.004} position={[-0.056, 0.088, 0.045]}><meshStandardMaterial color="#FFF4DA" emissive="#FFE2A8" emissiveIntensity={0.3} /></RoundedBox>
      <mesh position={[0.058, 0.108, 0.01]}><cylinderGeometry args={[0.011, 0.011, 0.008, 20]} /><meshStandardMaterial color="#B64234" roughness={0.35} /></mesh>
    </group>
  )
})

function BriefCard() {
  const ref = useRef<THREE.Group>(null)
  const task = useTaskStore(s => s.dailyTask)
  const texture = useMemo(() => (task ? taskCard(CATEGORY_LABEL[task.category], task.prompt) : null), [task?.category, task?.prompt]) // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => {
    if (!ref.current) return
    const hot = useHubStore.getState().hovered === 'table'
    const want = hot ? 1.1 + Math.sin(clock.elapsedTime * 6) * 0.025 : 1
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, want, 0.16))
  })
  return (
    <group ref={ref} position={[0.0, 0, 0.16]} rotation={[0, 0.06, 0]}>
      <group rotation={[-0.42, 0, 0]}>
        <mesh position={[0, 0.112, 0]} castShadow><boxGeometry args={[0.33, 0.222, 0.004]} /><meshStandardMaterial color="#F8F0E3" roughness={0.8} /></mesh>
        {texture && <mesh position={[0, 0.112, 0.0026]}><planeGeometry args={[0.326, 0.218]} /><meshStandardMaterial map={texture} roughness={0.8} /></mesh>}
      </group>
      <mesh position={[0, 0.075, -0.118]} rotation={[0.42, 0, 0]}><boxGeometry args={[0.09, 0.16, 0.003]} /><meshStandardMaterial color="#D9C6A5" roughness={0.9} /></mesh>
    </group>
  )
}

const CARDS = ['#B64234', '#E8BC4E', '#486043', '#7078B8', '#B64234', '#E8BC4E']

export function CoffeeTable() {
  const photos = useMemo(() => polaroids().map(map => new THREE.MeshStandardMaterial({ map, roughness: 0.6 })), [])
  return (
    <group>
      <Tabletop />
      <group position={[0, H + 0.023, 0]}>
        <BriefCard />
        <group position={[-0.42, 0, 0.12]} scale={1.15}><ChaiCup /></group>
        <group position={[0.46, 0, -0.16]} scale={1.05}><ChaiCup /></group>
        <group position={[-0.24, 0.012, -0.3]} rotation={[-Math.PI / 2, 0, 0.5]} scale={1.5}><Sketchbook /></group>
        <group position={[0.36, 0, 0.26]} rotation={[0, -0.5, 0]} scale={1.15}><InstantCamera /></group>
        <group position={[0.14, 0.006, -0.42]} rotation={[-Math.PI / 2, 0, -0.4]} scale={1.3}><CardFan /></group>
        {CARDS.map((c, i) => (
          <mesh key={i} position={[-0.32 + i * 0.026, 0.003 + i * 0.0025, 0.42 - i * 0.012]} rotation={[-Math.PI / 2, 0, 0.5 - i * 0.24]} castShadow><planeGeometry args={[0.075, 0.112]} /><meshStandardMaterial color={c} roughness={0.55} /></mesh>
        ))}
        {[[0.2, 0.46, 0.3], [0.31, 0.5, -0.25]].map(([x, z, r], i) => (
          <mesh key={i} position={[x, 0.003 + i * 0.002, z]} rotation={[-Math.PI / 2, 0, r]} material={photos[i + 1]}><planeGeometry args={[0.1, 0.119]} /></mesh>
        ))}
      </group>
    </group>
  )
}
