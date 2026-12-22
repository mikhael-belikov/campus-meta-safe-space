import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Pinned { el: HTMLElement; at: () => THREE.Vector3 | null; clamp: boolean }
const pinned = new Set<Pinned>()

/** Keeps a DOM element glued to a point in the room. Returns the unpin function. */
export function pinToWorld(el: HTMLElement, at: () => THREE.Vector3 | null, clamp = false) {
  const entry = { el, at, clamp }
  pinned.add(entry)
  return () => { pinned.delete(entry) }
}

const v = new THREE.Vector3()
const MARGIN = 14, TOP = 72, BOTTOM = 84

export function Projector() {
  useFrame(({ camera, size }) => {
    for (const { el, at, clamp } of pinned) {
      const p = at()
      if (!p) { el.style.visibility = 'hidden'; continue }
      v.copy(p).project(camera)
      let x = (v.x * 0.5 + 0.5) * size.width, y = (-v.y * 0.5 + 0.5) * size.height
      const behind = v.z > 1
      if (clamp) {
        const w = el.offsetWidth, h = el.offsetHeight
        if (behind) { x = size.width / 2; y = size.height / 2 }
        x = THREE.MathUtils.clamp(x - w / 2, MARGIN, Math.max(MARGIN, size.width - w - MARGIN))
        y = THREE.MathUtils.clamp(y - h - 14, TOP, Math.max(TOP, size.height - h - BOTTOM))
        el.style.visibility = 'visible'
      } else {
        const off = behind || x < 20 || x > size.width - 20 || y < 64 || y > size.height - 60
        el.style.visibility = off ? 'hidden' : 'visible'
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
  })
  return null
}
