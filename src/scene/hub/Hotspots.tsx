import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useHubStore, type ObjectId } from '../../store/hubStore'
import { ROOM, BANQUETTE, SETTEE, TABLE } from '../layout'
import { rims } from '../materials'
import { actors, walkTo } from './actors'

const IDS: ObjectId[] = ['table', 'banquette', 'settee']

/** Invisible volumes that make the furniture clickable, plus the floor you hop across. */
export function Hotspots({ onWalk }: { onWalk: () => void }) {
  const press = useRef<{ x: number; y: number } | null>(null)
  const ring = useRef<THREE.Mesh>(null)
  const ringLife = useRef(0)
  const sofa = useMemo(() => {
    const r = BANQUETTE.front + BANQUETTE.depth / 2
    const g = new THREE.CylinderGeometry(r + 0.5, r - 0.46, 1.5, 24, 1, false, -BANQUETTE.span / 2 - 0.08, BANQUETTE.span + 0.16)
    return g
  }, [])
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  const down = (e: ThreeEvent<PointerEvent>) => { press.current = { x: e.clientX, y: e.clientY } }
  const tapped = (e: ThreeEvent<PointerEvent>) => {
    const p = press.current
    press.current = null
    return !!p && Math.hypot(p.x - e.clientX, p.y - e.clientY) < 7
  }
  const object = (id: ObjectId) => ({
    onPointerDown: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); down(e) },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      if (!tapped(e)) return
      e.stopPropagation()
      const s = useHubStore.getState()
      if (!s.reveal || s.revealDone) s.select(s.selected === id ? null : id)
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); useHubStore.getState().setHovered(id); document.body.style.cursor = 'pointer' },
    onPointerOut: () => { useHubStore.getState().setHovered(null); document.body.style.cursor = '' },
  })

  useFrame((_, delta) => {
    const { hovered, selected } = useHubStore.getState()
    for (const id of IDS) rims[id].value = THREE.MathUtils.damp(rims[id].value, hovered === id ? 1 : selected === id ? 0.6 : 0, 9, Math.min(delta, 0.05))
    if (!ring.current) return
    ringLife.current = Math.max(0, ringLife.current - delta * 1.7)
    ring.current.visible = ringLife.current > 0
    ring.current.scale.setScalar(0.35 + (1 - ringLife.current) * 0.5)
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = ringLife.current * 0.9
  })

  return (
    <group>
      <mesh
        visible={false} rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={down}
        onPointerUp={e => {
          if (!tapped(e)) return
          const s = useHubStore.getState()
          if (s.selected || s.menu) { s.select(null); return }
          const player = actors.get('player')
          if (!player || (s.reveal && !s.revealDone)) return
          onWalk()
          walkTo(player, e.point.x, e.point.z)
          ring.current!.position.set(e.point.x, 0.05, e.point.z)
          ringLife.current = 1
        }}
      ><circleGeometry args={[ROOM.radius, 48]} /></mesh>
      <mesh visible={false} position={[0, TABLE.height / 2 + 0.12, 0]} {...object('table')}><cylinderGeometry args={[TABLE.radius + 0.04, TABLE.radius - 0.1, TABLE.height + 0.26, 24]} /></mesh>
      <group rotation={[0, BANQUETTE.mid, 0]}><mesh visible={false} geometry={sofa} position={[0, 0.75, 0]} {...object('banquette')}><meshBasicMaterial side={THREE.DoubleSide} /></mesh></group>
      <group position={SETTEE.position} rotation={[0, SETTEE.rotation, 0]}><mesh visible={false} position={[0, 0.68, -0.08]} {...object('settee')}><boxGeometry args={[SETTEE.width + 0.5, 1.36, SETTEE.depth + 0.15]} /></mesh></group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false} renderOrder={4}><ringGeometry args={[0.42, 0.47, 48]} /><meshBasicMaterial color="#FFE2A6" transparent depthWrite={false} /></mesh>
    </group>
  )
}
