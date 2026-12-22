import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useHubStore } from '../../store/hubStore'
import { clampToFloor } from '../layout'
import { actors, clearOf, jump, leapTo, walkTo } from './actors'

const KEYS: Record<string, [number, number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
}
const focusIn = (tags: RegExp) => tags.test(document.activeElement?.tagName ?? '')

/** Keyboard hops relative to the camera, and an idle wander when nobody is driving. */
export function PlayerControl({ lastInput, onMove }: { lastInput: RefObject<number>; onMove: () => void }) {
  const held = useRef(new Set<string>())
  const { camera } = useThree()
  const heading = useRef(new THREE.Vector3())

  useEffect(() => {
    const blocked = () => { const s = useHubStore.getState(); return focusIn(/^(INPUT|TEXTAREA|SELECT)$/) || !!s.memory }
    const down = (e: KeyboardEvent) => {
      if (blocked() || e.metaKey || e.ctrlKey || e.altKey) return
      if (KEYS[e.code]) { held.current.add(e.code); e.preventDefault() }
      if (e.code === 'Space' && !focusIn(/^(BUTTON|A)$/)) {
        e.preventDefault()
        const p = actors.get('player'), s = useHubStore.getState()
        if (p && !(s.reveal && !s.revealDone)) { lastInput.current = performance.now(); jump(p) }
      }
    }
    const up = (e: KeyboardEvent) => held.current.delete(e.code)
    const clear = () => held.current.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear) }
  }, [lastInput])

  useFrame(() => {
    const p = actors.get('player'), s = useHubStore.getState()
    if (!p || p.hop || p.queue.length || (s.reveal && !s.revealDone)) return
    if (held.current.size) {
      let x = 0, y = 0
      for (const k of held.current) { x += KEYS[k][0]; y += KEYS[k][1] }
      if (!x && !y) return
      camera.getWorldDirection(heading.current).setY(0).normalize()
      const f = heading.current, len = Math.hypot(x, y)
      const dx = (f.x * y - f.z * x) / len, dz = (f.z * y + f.x * x) / len
      onMove()
      const to = clearOf(p, clampToFloor(p.position.x + dx * 0.62, p.position.z + dz * 0.62))
      leapTo(p, [to[0], 0, to[1]], 0.26)
      return
    }
    const idle = performance.now() - lastInput.current
    if (idle < 6500 || p.wantSink > 0 || p.position.y > 0.1 || s.selected || s.sheetOpen || s.memory || s.reveal) return
    lastInput.current = performance.now() - 2500 + Math.random() * 1500
    const a = Math.random() * Math.PI * 2, d = 0.5 + Math.random() * 0.8
    walkTo(p, THREE.MathUtils.clamp(p.position.x + Math.sin(a) * d, -1.1, 1.2), THREE.MathUtils.clamp(p.position.z + Math.cos(a) * d, 1.12, 1.42), () => { p.wantFacing = Math.random() - 0.5 })
  })
  return null
}
