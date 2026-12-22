import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { seededRng } from '../../lib/rng'
import { displace, lathe, merge, smoothLathe, smoothNormals, transformed } from '../geometry'
import { POUFS, POUF_TOP, RUG, TAU } from '../layout'
import { cream, knit } from '../materials'
import { rug } from '../textures'

const FRINGE = 420

export const Rug = memo(function Rug() {
  const fringe = useRef<THREE.InstancedMesh>(null)
  const pile = useMemo(() => new THREE.MeshPhysicalMaterial({ ...rug(), normalScale: new THREE.Vector2(1.1, 1.1), sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color('#A9BF98') }), [])
  const edge = useMemo(() => lathe([[RUG.radius, 0.002], [RUG.radius + 0.03, 0.008], [RUG.radius + 0.034, 0.022], [RUG.radius + 0.012, 0.036], [RUG.radius - 0.012, RUG.height]], 110), [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), r = seededRng(61)
    for (let i = 0; i < FRINGE; i++) {
      const a = (i / FRINGE) * TAU, len = 0.13 + r() * 0.05
      q.setFromEuler(e.set(0, a + (r() - 0.5) * 0.35, 0))
      m.compose(new THREE.Vector3(Math.sin(a) * (RUG.radius + 0.02 + len / 2), 0.008, Math.cos(a) * (RUG.radius + 0.02 + len / 2)), q, new THREE.Vector3(1, 1, len))
      fringe.current!.setMatrixAt(i, m)
    }
    fringe.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <mesh material={pile} position={[0, RUG.height, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[RUG.radius, 110]} /></mesh>
      <mesh geometry={edge} receiveShadow><meshStandardMaterial color="#4B6646" roughness={1} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={fringe} args={[undefined, undefined, FRINGE]} material={cream()} receiveShadow><boxGeometry args={[0.013, 0.01, 1]} /></instancedMesh>
    </group>
  )
})

export const Poufs = memo(function Poufs() {
  const body = useMemo(() => {
    const h = POUF_TOP
    const g = smoothLathe([[0.001, 0.012], [0.55, 0.01], [0.86, 0.06], [1, h * 0.46], [0.9, h * 0.86], [0.52, h * 1.0], [0.12, h * 0.985], [0.001, h * 0.95]], 96, 30)
    displace(g, p => {
      const a = Math.atan2(p.x, p.z), r = Math.hypot(p.x, p.z)
      const rib = Math.abs(Math.sin(a * 9)) ** 0.7
      const k = 1 - (1 - rib) * 0.085 * Math.min(1, r * 2.5)
      p.x *= k
      p.z *= k
    })
    return smoothNormals(g)
  }, [])
  const button = useMemo(() => merge([transformed(new THREE.SphereGeometry(0.1, 20, 12), [0, POUF_TOP * 0.955, 0], [0, 0, 0], [1, 0.22, 1])]), [])
  const wool = useMemo(() => POUFS.map(p => knit(p.color, 18, 7)), [])
  return (
    <group>
      {POUFS.map((p, i) => (
        <group key={i} position={p.position} scale={[p.radius, 1, p.radius]} rotation={[0, i * 1.3, 0]}>
          <mesh geometry={body} material={wool[i]} castShadow receiveShadow />
          <mesh geometry={button} material={wool[i]} />
        </group>
      ))}
    </group>
  )
})
