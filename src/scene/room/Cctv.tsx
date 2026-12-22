import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { makeCanvas, once, softDot, toTexture } from '../../lib/procedural'
import { useHubStore } from '../../store/hubStore'
import { lathe, merge, taperedTube, transformed } from '../geometry'
import { CCTV, SETTEE, setteePoint } from '../layout'
import { agedBrass } from '../materials'

/** Where the beam points; the reveal director moves it from loser to loser. */
export const laser = { on: 0, target: new THREE.Vector3(...setteePoint(0, SETTEE.seatY, 0.1)) }

const beamMap = once(() => {
  const { canvas, ctx } = makeCanvas(64, 8)
  const g = ctx.createLinearGradient(0, 0, 64, 0)
  g.addColorStop(0, 'rgba(255,255,255,0)')
  g.addColorStop(0.5, 'rgba(255,255,255,1)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 8)
  return toTexture(canvas, { clamp: true })
})
const additive = (color: string, map?: THREE.Texture) => new THREE.MeshBasicMaterial({ color, ...(map && { map }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })

export function Cctv() {
  const head = useRef<THREE.Group>(null), beam = useRef<THREE.Group>(null), spark = useRef<THREE.Group>(null)
  const led = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5A0F1C', emissive: '#FF2B4E', emissiveIntensity: 1 }), [])
  const layers = useMemo(() => [additive('#FFE3E8'), additive('#FF4D6D', beamMap()), additive('#FF2148', beamMap())], [])
  const flare = useMemo(() => new THREE.SpriteMaterial({ map: softDot(), color: '#FF5C78', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [])
  const v = useMemo(() => ({ aim: new THREE.Vector3(...setteePoint(0, 0.4, 0.2)), from: new THREE.Vector3(), look: new THREE.Vector3() }), [])
  const bracket = useMemo(() => merge([
    transformed(lathe([[0.001, 0.05], [0.09, 0.04], [0.13, 0]], 28), [3.42, 0.42, -2.24], [0, 0, Math.PI / 2]),
    taperedTube([[3.45, 0.42, -2.25], [2.9, 0.62, -1.95], [1.9, 0.78, -1.25], [0.85, 0.74, -0.5], [0.18, 0.52, -0.06], [0, 0.28, 0], [0, 0.08, 0]], t => 0.03 - t * 0.01, 60, 10),
    taperedTube([[2.3, 0.75, -1.55], [1.7, 0.6, -1.1], [1.15, 0.52, -0.7], [0.95, 0.6, -0.55], [1.05, 0.68, -0.62], [1.12, 0.62, -0.68]], t => 0.016 - t * 0.011, 40, 7),
    taperedTube([[1.4, 0.79, -0.9], [0.85, 0.95, -0.52], [0.5, 0.95, -0.26], [0.45, 0.85, -0.24], [0.55, 0.83, -0.3]], t => 0.014 - t * 0.01, 34, 7),
    transformed(new THREE.SphereGeometry(0.045, 18, 14), [0, 0.07, 0]),
  ]), [])
  const lens = useMemo(() => transformed(lathe([[0.001, 0.01], [0.034, 0.02], [0.044, 0.03], [0.066, 0.03], [0.072, 0.018], [0.072, -0.03]], 36), [0, 0, 0.2], [Math.PI / 2, 0, 0]), [])

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime, active = !!useHubStore.getState().reveal
    const dt = Math.min(delta, 0.05)
    // Idle: a slow sweep across the settee. Active: locked on the beam target.
    if (active) v.look.copy(laser.target)
    else v.look.set(...setteePoint(Math.sin(t * 0.35) * 1.2, 0.4, 0.2))
    v.aim.lerp(v.look, 1 - Math.exp(-dt * (active ? 7 : 2)))
    head.current!.lookAt(v.aim)
    led.emissiveIntensity = active ? 4 : (Math.sin(t * 3.2) > 0.2 ? 3 : 0.25)

    const on = laser.on
    beam.current!.visible = spark.current!.visible = on > 0.01
    if (on <= 0.01) return
    head.current!.localToWorld(v.from.set(0, 0, 0.24))
    beam.current!.position.copy(v.from)
    beam.current!.lookAt(v.aim)
    const len = v.from.distanceTo(v.aim), pulse = 0.82 + Math.sin(t * 38) * 0.1 + Math.sin(t * 13) * 0.08
    beam.current!.children.forEach((m, i) => { m.scale.set(1, 1, len); m.position.z = len / 2; layers[Math.min(i, 2)].opacity = on * pulse * [1, 0.85, 0.36][Math.min(i, 2)] })
    // Billboard the soft layers around the beam axis.
    const local = beam.current!.worldToLocal(v.look.copy(camera.position))
    const roll = Math.atan2(local.y, local.x) + Math.PI / 2
    for (const i of [1, 2]) beam.current!.children[i].rotation.z = roll
    spark.current!.position.copy(v.aim)
    spark.current!.children.forEach((s, i) => s.scale.setScalar(on * [0.16, 0.44, 0.9][i] * (0.86 + Math.sin(t * (31 + i * 9)) * 0.18)))
  })

  return (
    <group>
      <group position={CCTV}>
        <mesh geometry={bracket} material={agedBrass()} />
        <group ref={head}>
          <RoundedBox args={[0.19, 0.17, 0.4]} radius={0.045} smoothness={5} castShadow><meshPhysicalMaterial color="#F0E3CE" roughness={0.35} clearcoat={0.6} /></RoundedBox>
          <RoundedBox args={[0.23, 0.025, 0.46]} radius={0.012} smoothness={3} position={[0, 0.1, 0.03]}><meshPhysicalMaterial color="#4A2458" roughness={0.4} clearcoat={0.5} /></RoundedBox>
          <mesh geometry={lens}><meshPhysicalMaterial color="#150A1A" roughness={0.08} clearcoat={1} /></mesh>
          <mesh position={[0.066, 0.052, 0.201]} material={led}><sphereGeometry args={[0.013, 12, 10]} /></mesh>
        </group>
      </group>
      <group ref={beam} visible={false}>
        <mesh material={layers[0]} renderOrder={9}><boxGeometry args={[0.012, 0.012, 1]} /></mesh>
        <mesh material={layers[1]} renderOrder={8}><LaserStrip width={0.09} /></mesh>
        <mesh material={layers[2]} renderOrder={7}><LaserStrip width={0.3} /></mesh>
      </group>
      <group ref={spark} visible={false}>
        {[0, 1, 2].map(i => <sprite key={i} material={flare} renderOrder={10} />)}
      </group>
    </group>
  )
}

/** Unit-length strip lying along z, u across its width. */
function LaserStrip({ width }: { width: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(width, 1).rotateX(Math.PI / 2), [width])
  return <primitive object={geo} attach="geometry" />
}
