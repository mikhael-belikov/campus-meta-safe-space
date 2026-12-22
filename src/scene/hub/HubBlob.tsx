import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { BlobCharacter, BlobShadow, poke } from '../../avatar/BlobCharacter'
import { sfx } from '../../lib/sound'
import { useHubStore } from '../../store/hubStore'
import type { AvatarState, FaceMode } from '../../types'
import type { V3 } from '../geometry'
import { actors, createActor, jump, stepActor } from './actors'

interface Props {
  id: string
  avatar: AvatarState
  home: { position: V3; facing: number }
  face?: FaceMode
  crowned?: boolean
  asleep?: boolean
  still?: boolean
  delay?: number
}

const local = new THREE.Vector3()

export function HubBlob({ id, avatar, home, face, crowned, asleep, still, delay = 0 }: Props) {
  const actor = useMemo(() => {
    const a = actors.get(id) ?? createActor(id, home.position, home.facing)
    actors.set(id, a)
    return a
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), shadow = useRef<THREE.Mesh>(null)
  const rig = useRef(actor.rig)
  const born = useRef(-1)
  const nextIdle = useRef(3 + Math.random() * 6)
  const pressed = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    actors.set(id, actor)
    return () => { actors.delete(id) }
  }, [id, actor])

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 1 / 24), t = clock.elapsedTime
    if (born.current < 0) born.current = t + delay
    stepActor(actor, dt)

    // Springy entrance, so the shadow catcher can bake an empty room first.
    const age = Math.max(0, t - born.current)
    const pop = age <= 0 ? 0.0001 : 1 - Math.exp(-age * 6.5) * Math.cos(age * 11)

    if (id === 'player' ? !still : !face && !asleep) {
      const player = actors.get('player')
      if (id === 'player' || !player) actor.rig.gaze.set(pointer.x, pointer.y).clampLength(0, 1)
      else {
        // Everyone keeps half an eye on you.
        local.copy(player.position).sub(actor.position)
        const near = local.length(), bearing = Math.atan2(local.x, local.z) - actor.facing
        const side = Math.atan2(Math.sin(bearing), Math.cos(bearing))
        actor.rig.gaze.set(THREE.MathUtils.clamp(side * 0.9, -1, 1), near < 1.6 ? -0.1 : 0.05)
        if (!still && near < 2.4 && Math.abs(side) > 0.35 && !actor.hop) {
          // Turn towards you, but never so far that the room only sees a back.
          const off = Math.atan2(Math.sin(actor.facing + side - home.facing), Math.cos(actor.facing + side - home.facing))
          actor.wantFacing = home.facing + THREE.MathUtils.clamp(off, -0.62, 0.62)
        }
      }
      if (!still && t > nextIdle.current) {
        nextIdle.current = t + 4 + Math.random() * 8
        if (id !== 'player') { if (Math.random() < 0.3) jump(actor, 0.14); else poke(actor.rig, 1.3) }
      }
    }

    const wobble = Math.sin(t * 46) * actor.shake
    root.current!.position.copy(actor.position)
    body.current!.position.set(wobble * 0.05, actor.lift - actor.sink, 0)
    body.current!.rotation.set(0, actor.facing, 0)
    body.current!.children[0].rotation.z = actor.lean + wobble * 0.13
    body.current!.scale.setScalar(pop * actor.size)
    const s = shadow.current!, away = THREE.MathUtils.clamp(1 - actor.lift * 0.62, 0.25, 1)
    s.position.y = 0.046 - Math.min(actor.position.y, 0.04)
    s.scale.setScalar(pop * away * actor.size)
    ;(s.material as THREE.MeshBasicMaterial).opacity = 0.62 * away * (1 - THREE.MathUtils.smoothstep(actor.sink, 0, 0.1))
  })

  const handlers = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); pressed.current = { x: e.clientX, y: e.clientY } },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      const p = pressed.current
      pressed.current = null
      if (!p || Math.hypot(p.x - e.clientX, p.y - e.clientY) > 7) return
      poke(actor.rig, 5.2)
      sfx.squish()
      useHubStore.getState().select(`blob:${id}`)
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; poke(actor.rig, 0.8) },
    onPointerOut: () => { document.body.style.cursor = '' },
  }

  return (
    <group ref={root} position={home.position}>
      <BlobShadow innerRef={shadow} />
      <group ref={body} scale={0.0001}>
        <group><BlobCharacter avatar={avatar} rig={rig} face={face} crowned={crowned} asleep={asleep} handlers={handlers} /></group>
      </group>
    </group>
  )
}
