import * as THREE from 'three'
import type { SculptTool } from '../types'
import { neighbourAverage } from './geometry'

interface Dab { tool: SculptTool; point: THREE.Vector3; drag: THREE.Vector3; radius: number; strength: number }

const LIMIT = 0.2

/** One brush dab. Each vertex only moves along its rest normal, so the mesh cannot fold through itself. */
export function applyBrush(geo: THREE.BufferGeometry, from: number[], { tool, point, drag, radius, strength }: Dab) {
  const pos = geo.attributes.position
  const rest = geo.userData.restNormal as THREE.BufferAttribute
  const p = new THREE.Vector3(), n = new THREE.Vector3()
  const hits: { i: number; k: number }[] = []
  const plane = new THREE.Vector3(), centre = new THREE.Vector3()
  let total = 0
  for (let i = 0; i < pos.count; i++) {
    const dist = p.fromBufferAttribute(pos, i).distanceTo(point)
    if (dist >= radius) continue
    const k = (1 - (dist / radius) ** 2) ** 2
    hits.push({ i, k })
    centre.addScaledVector(p, k)
    plane.addScaledVector(n.fromBufferAttribute(rest, i), k)
    total += k
  }
  if (!total) return from
  centre.divideScalar(total)
  plane.normalize()
  const next = from.slice()
  for (const { i, k } of hits) {
    n.fromBufferAttribute(rest, i)
    let d = from[i]
    switch (tool) {
      case 'inflate': d += 0.02 * strength * k; break
      case 'pinch': d -= 0.02 * strength * k; break
      case 'smooth': d += (neighbourAverage(from, i) - d) * Math.min(1, k * strength * 1.6); break
      case 'flatten': {
        const above = p.fromBufferAttribute(pos, i).sub(centre).dot(plane)
        d -= (above / Math.max(0.35, n.dot(plane))) * k * strength * 0.5
        break
      }
      case 'grab': d += (drag.dot(n) + drag.length() * 0.35) * k * (0.6 + strength); break
    }
    next[i] = THREE.MathUtils.clamp(d, -LIMIT, LIMIT)
  }
  return next
}
