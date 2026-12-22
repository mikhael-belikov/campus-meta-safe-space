import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { once, softDot } from '../lib/procedural'
import type { FaceMode, MouthStyle } from '../types'
import type { Anchors, Frame } from './geometry'

const kit = once(() => {
  const arc = (w: number, h: number, thick: number) => {
    const pts = Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI - (i / 12) * Math.PI
      return new THREE.Vector3(Math.cos(a) * w, Math.sin(a) * h, 0)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, thick, 7)
  }
  const open = new THREE.Shape()
  open.moveTo(-0.036, 0.008)
  open.quadraticCurveTo(0, 0.016, 0.036, 0.008)
  open.bezierCurveTo(0.036, -0.022, 0.018, -0.04, 0, -0.04)
  open.bezierCurveTo(-0.018, -0.04, -0.036, -0.022, -0.036, 0.008)
  const cheek = new THREE.CircleGeometry(0.062, 24, 0)
  const pos = cheek.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -((pos.getX(i) ** 2 + pos.getY(i) ** 2) / 0.62))
  return {
    eye: new THREE.SphereGeometry(1, 24, 18), glint: new THREE.CircleGeometry(1, 16), cheek,
    up: arc(0.034, 0.026, 0.0068), down: arc(0.036, 0.02, 0.0068), smile: arc(0.03, 0.02, 0.0058), cat: arc(0.017, 0.014, 0.0055),
    dash: new THREE.CapsuleGeometry(0.0058, 0.034, 4, 8), cross: new THREE.CapsuleGeometry(0.0078, 0.056, 4, 8),
    brow: new THREE.CapsuleGeometry(0.0075, 0.04, 4, 8),
    open: new THREE.ExtrudeGeometry(open, { depth: 0.004, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 }),
    ink: new THREE.MeshPhysicalMaterial({ color: '#1B0C22', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }),
    matte: new THREE.MeshStandardMaterial({ color: '#2A1230', roughness: 0.55 }),
    white: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    tongue: new THREE.MeshStandardMaterial({ color: '#E2647C', roughness: 0.45 }),
    blush: new THREE.MeshStandardMaterial({
      color: '#F0486A', map: softDot(), transparent: true, opacity: 0.62, depthWrite: false, roughness: 1,
      polygonOffset: true, polygonOffsetFactor: -2,
    }),
  }
})

function At({ frame, lift, children }: { frame: Frame; lift: number; children: React.ReactNode }) {
  const position = useMemo(
    () => frame.position.clone().add(new THREE.Vector3(0, 0, lift).applyQuaternion(frame.quaternion)),
    [frame, lift],
  )
  return <group position={position} quaternion={frame.quaternion}>{children}</group>
}

function Eye({ mode, side }: { mode: FaceMode; side: -1 | 1 }) {
  const k = kit()
  if (mode === 'giggly' || (mode === 'wink' && side === 1)) return <mesh geometry={k.up} material={k.matte} position={[0, -0.008, 0.004]} />
  if (mode === 'sleepy') return <mesh geometry={k.down} material={k.matte} rotation={[0, 0, Math.PI]} position={[0, 0.006, 0.004]} />
  if (mode === 'fainted') {
    return (
      <group position={[0, 0, 0.004]}>
        <mesh geometry={k.cross} material={k.matte} rotation={[0, 0, Math.PI / 4]} />
        <mesh geometry={k.cross} material={k.matte} rotation={[0, 0, -Math.PI / 4]} />
      </group>
    )
  }
  const starry = mode === 'starry', focused = mode === 'focused'
  return (
    <group scale={[1, focused ? 0.82 : starry ? 1.12 : 1, 1]}>
      <mesh geometry={k.eye} material={k.ink} scale={[starry ? 0.041 : 0.036, 0.047, 0.02]} />
      <mesh geometry={k.glint} material={k.white} position={[0.012, 0.018, 0.0205]} scale={starry ? 0.0135 : 0.0105} />
      <mesh geometry={k.glint} material={k.white} position={[-0.011, -0.016, 0.0205]} scale={starry ? 0.0075 : 0.005} />
      {starry && <mesh geometry={k.glint} material={k.white} position={[-0.014, 0.01, 0.0205]} scale={0.0045} />}
    </group>
  )
}

function Mouth({ style, mode }: { style: MouthStyle; mode: FaceMode }) {
  const k = kit()
  if (mode === 'fainted') return <mesh geometry={k.cat} material={k.matte} position={[0, -0.006, 0.003]} />
  const s = mode === 'giggly' ? 'open' : mode === 'sleepy' ? 'line' : style
  switch (s) {
    case 'open':
      return (
        <group>
          <mesh geometry={k.open} material={k.matte} />
          <mesh geometry={k.glint} material={k.tongue} position={[0, -0.025, 0.0072]} scale={[0.017, 0.011, 1]} />
        </group>
      )
    case 'cat':
      return (
        <group position={[0, 0.004, 0.003]} rotation={[0, 0, Math.PI]}>
          <mesh geometry={k.cat} material={k.matte} position={[-0.0165, 0, 0]} />
          <mesh geometry={k.cat} material={k.matte} position={[0.0165, 0, 0]} />
        </group>
      )
    case 'line': return <mesh geometry={k.dash} material={k.matte} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.003]} />
    case 'surprised': return <mesh geometry={k.eye} material={k.matte} scale={[0.014, 0.018, 0.007]} />
    default: return <mesh geometry={k.smile} material={k.matte} rotation={[0, 0, Math.PI]} position={[0, 0.008, 0.003]} />
  }
}

const BROWS: Partial<Record<FaceMode, { tilt: number; y: number }>> = {
  focused: { tilt: -0.42, y: -0.018 }, giggly: { tilt: 0.2, y: 0.004 }, starry: { tilt: 0.28, y: 0.008 }, fainted: { tilt: 0.5, y: 0 },
}

interface Props { anchors: Anchors; mode: FaceMode; mouth: MouthStyle; blush: boolean; lift: number; gaze: RefObject<THREE.Vector2> }

export function Face({ anchors, mode, mouth, blush, lift, gaze }: Props) {
  const k = kit()
  const left = useRef<THREE.Group>(null), right = useRef<THREE.Group>(null)
  const blink = useRef({ next: 1.5 + Math.random() * 3, t: 1 })
  const brow = BROWS[mode]
  const canBlink = mode === 'happy' || mode === 'focused' || mode === 'starry' || mode === 'wink'

  useFrame((_, dt) => {
    const b = blink.current
    b.next -= dt
    b.t += dt
    if (b.next <= 0) {
      b.t = 0
      b.next = Math.random() < 0.2 ? 0.28 : 2.2 + Math.random() * 3.6
    }
    const lid = canBlink && b.t < 0.16 ? 1 - Math.sin((b.t / 0.16) * Math.PI) * 0.93 : 1
    for (const eye of [left.current, right.current]) {
      if (!eye) continue
      eye.scale.y = lid
      if (canBlink) {
        eye.position.x = THREE.MathUtils.damp(eye.position.x, gaze.current.x * 0.014, 9, dt)
        eye.position.y = THREE.MathUtils.damp(eye.position.y, gaze.current.y * 0.011, 9, dt)
      } else eye.position.set(0, 0, 0)
    }
  })

  return (
    <group>
      <At frame={anchors.eyeL} lift={lift}><group ref={left}><Eye mode={mode} side={-1} /></group></At>
      <At frame={anchors.eyeR} lift={lift}><group ref={right}><Eye mode={mode} side={1} /></group></At>
      <At frame={anchors.mouth} lift={lift}><Mouth style={mouth} mode={mode} /></At>
      {brow && ([[anchors.browL, -1], [anchors.browR, 1]] as const).map(([frame, side]) => (
        <At key={side} frame={frame} lift={lift + 0.004}>
          <mesh geometry={k.brow} material={k.matte} position={[0, brow.y, 0]} rotation={[0, 0, Math.PI / 2 - brow.tilt * side]} />
        </At>
      ))}
      {blush && [anchors.cheekL, anchors.cheekR].map((frame, i) => (
        <At key={i} frame={frame} lift={lift + 0.003}><mesh geometry={k.cheek} material={k.blush} scale={[1, 0.78, 1]} renderOrder={2} /></At>
      ))}
    </group>
  )
}
