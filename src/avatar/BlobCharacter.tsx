import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { makeCanvas, once, softDot, toTexture } from '../lib/procedural'
import type { AvatarState, FaceMode } from '../types'
import { BlobMesh, FUR, Fur, useBodyMaterial, type Quality } from './BlobMesh'
import { Face } from './Face'
import { applyDisplacements, createBody, findAnchors, type Anchors } from './geometry'
import { Accessory, HeldProp } from './Props'

const FOOT_LIFT = 0.03

/** Shared mutable motion state; scene controllers write to it every frame. */
export interface BlobRig {
  squash: number
  velocity: number
  gaze: THREE.Vector2
}

export const createRig = (): BlobRig => ({ squash: 0, velocity: 0, gaze: new THREE.Vector2() })
export const poke = (rig: BlobRig, force = 4.6) => { rig.velocity -= force }

export function useBlobBody(preset: AvatarState['preset'], displacements: number[]) {
  const geometry = useMemo(() => createBody(preset), [preset])
  useEffect(() => () => geometry.dispose(), [geometry])
  const anchors = useMemo(() => {
    applyDisplacements(geometry, displacements)
    return findAnchors(geometry)
  }, [geometry, displacements])
  return { geometry, anchors }
}

const footGeo = once(() => {
  const g = new THREE.SphereGeometry(0.088, 18, 14).scale(0.95, 0.62, 1.2)
  g.setAttribute('aDir', g.attributes.normal.clone())
  return g
})
const armGeo = once(() => {
  const g = new THREE.SphereGeometry(0.058, 16, 12).scale(1, 1.3, 0.95)
  g.setAttribute('aDir', g.attributes.normal.clone())
  return g
})

function Limbs({ avatar, material, anchors, quality }: { avatar: AvatarState; material: THREE.Material; anchors: Anchors; quality: Quality }) {
  const fur = avatar.finish === 'plush'
  const base = anchors.bottom
  const holding = avatar.prop !== 'none'
  const w = anchors.halfWidth(-0.1)
  const arms = ([-1, 1] as const).map(s => {
    const reach = avatar.prop === 'laptop' || (holding && s === 1)
    const hand = s === 1 ? anchors.handR.position : anchors.handL.position
    return reach
      ? { s, position: [hand.x + s * (avatar.prop === 'laptop' ? -0.03 : 0.045), -0.15, hand.z + 0.02] as const, tilt: s * 0.7 }
      : { s, position: [s * w * 0.97, -0.095, 0.07] as const, tilt: s * 0.62 }
  })
  return (
    <group>
      {avatar.preset !== 'star' && [-1, 1].map(s => (
        <group key={s} position={[s * 0.135, base + 0.022, 0.155]} rotation={[0, s * 0.3, 0]}>
          <mesh geometry={footGeo()} material={material} castShadow receiveShadow />
          {fur && <Fur geometry={footGeo()} color={avatar.color} quality={quality} scale={0.5} />}
        </group>
      ))}
      {avatar.preset !== 'star' && arms.map(({ s, position, tilt }) => (
        <group key={s} position={position} rotation={[0, 0, tilt]}>
          <mesh geometry={armGeo()} material={material} castShadow receiveShadow />
          {fur && <Fur geometry={armGeo()} color={avatar.color} quality={quality} scale={0.5} />}
        </group>
      ))}
    </group>
  )
}

const zMaterial = once(() => {
  const { canvas, ctx } = makeCanvas(128)
  ctx.font = '800 112px Nunito, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 12
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(42,20,50,0.75)'
  ctx.strokeText('z', 64, 58)
  ctx.fillStyle = '#FFF6E4'
  ctx.fillText('z', 64, 58)
  return toTexture(canvas, { srgb: true, clamp: true })
})

function Snooze() {
  const ref = useRef<THREE.Group>(null)
  const materials = useMemo(() => [0, 1, 2].map(() => new THREE.SpriteMaterial({ map: zMaterial(), transparent: true, depthWrite: false })), [])
  useEffect(() => () => materials.forEach(m => m.dispose()), [materials])
  useFrame(({ clock }) => {
    ref.current?.children.forEach((s, i) => {
      const t = (clock.elapsedTime * 0.26 + i / 3) % 1
      s.position.set(0.2 + t * 0.34 + Math.sin(t * 7) * 0.035, 0.62 + t * 0.62, 0.15)
      s.scale.setScalar(0.1 + t * 0.13)
      materials[i].opacity = Math.sin(t * Math.PI) ** 0.7
      materials[i].rotation = Math.sin(t * 5) * 0.2 - 0.1
    })
  })
  return <group ref={ref}>{materials.map((m, i) => <sprite key={i} material={m} />)}</group>
}

interface Props {
  avatar: AvatarState
  quality?: Quality
  face?: FaceMode
  crowned?: boolean
  asleep?: boolean
  rig?: RefObject<BlobRig>
  handlers?: Record<string, (e: ThreeEvent<PointerEvent>) => void>
}

/** A blob standing on y = 0. Position and hop it from a parent group. */
export function BlobCharacter({ avatar, quality = 'lobby', face, crowned = false, asleep = false, rig: external, handlers }: Props) {
  const own = useRef<BlobRig>(null!)
  if (own.current === null) own.current = createRig()
  const rig = external ?? own
  const gaze = useRef(rig.current.gaze)
  const body = useRef<THREE.Group>(null)
  const seed = useMemo(() => Math.random() * 10, [])
  const { geometry, anchors } = useBlobBody(avatar.preset, avatar.displacements)
  const material = useBodyMaterial(avatar)
  const lift = avatar.finish === 'plush' ? FUR[quality].length * 0.5 : 0.002
  const mode = face ?? (asleep ? 'sleepy' : avatar.expression)

  useFrame(({ clock }, delta) => {
    if (!body.current) return
    const dt = Math.min(delta, 1 / 30), r = rig.current
    r.velocity += (-240 * r.squash - 11 * r.velocity) * dt
    r.squash += r.velocity * dt
    const breath = Math.sin(clock.elapsedTime * (asleep ? 1.3 : 2.3) + seed) * (asleep ? 0.035 : 0.014)
    const y = THREE.MathUtils.clamp(1 + r.squash + breath, 0.45, 1.5), xz = 1 / Math.sqrt(y)
    body.current.scale.set(xz, y, xz)
  })

  return (
    <group>
      <group ref={body}>
        <group position={[0, -anchors.bottom + FOOT_LIFT, 0]}>
          <BlobMesh geometry={geometry} avatar={avatar} quality={quality} material={material} handlers={handlers} />
          <Limbs avatar={avatar} material={material} anchors={anchors} quality={quality} />
          <Face anchors={anchors} mode={mode} mouth={avatar.mouthStyle} blush={avatar.hasBlush} lift={lift} gaze={gaze} />
          {/* Keyed so a swap mounts fresh: a reused mesh loses its material when the old one is taken away. */}
          <Accessory key={crowned ? 'crown' : avatar.accessory} id={crowned ? 'crown' : avatar.accessory} anchors={anchors} lift={lift} />
          {!asleep && <HeldProp key={avatar.prop} id={avatar.prop} anchors={anchors} lift={lift} />}
        </group>
      </group>
      {asleep && <Snooze />}
    </group>
  )
}

const shadowMat = once(() => new THREE.MeshBasicMaterial({ map: softDot(), color: '#1D0B1F', transparent: true, opacity: 0.62, depthWrite: false }))

/** Soft contact shadow; scale it down as the blob leaves the ground. */
export function BlobShadow({ innerRef }: { innerRef?: RefObject<THREE.Mesh | null> }) {
  const material = useMemo(() => shadowMat().clone(), [])
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh ref={innerRef} rotation={[-Math.PI / 2, 0, 0]} material={material} renderOrder={1}>
      <planeGeometry args={[1.12, 1.02]} />
    </mesh>
  )
}
