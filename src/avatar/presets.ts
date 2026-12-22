import type { BlobPreset } from '../types'
import * as THREE from 'three'

export function applyPreset(geo: THREE.BufferGeometry, preset: BlobPreset) {
  const pos = geo.attributes.position as THREE.BufferAttribute
  const count = pos.count
  const v = new THREE.Vector3()

  for (let i = 0; i < count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i))
    const len = v.length()
    if (len === 0) continue
    const dir = v.clone().normalize()
    let scale = 1.0

    switch (preset) {
      case 'round':
        break
      case 'drop':
        scale = 1.0 + dir.y * 0.3
        if (dir.y < -0.3) scale *= 0.8
        break
      case 'cube': {
        const ax = Math.abs(dir.x), ay = Math.abs(dir.y), az = Math.abs(dir.z)
        const m = Math.max(ax, ay, az)
        scale = 1.0 / (m + 0.001) * 0.6
        break
      }
      case 'star': {
        const angle = Math.atan2(dir.z, dir.x)
        const spike = Math.cos(angle * 5) * 0.25
        scale = 1.0 + spike * (1 - Math.abs(dir.y))
        break
      }
      case 'tall':
        scale = 1.0 + dir.y * 0.15
        v.x *= 0.75; v.z *= 0.75; v.y *= 1.35
        pos.setXYZ(i, v.x, v.y, v.z)
        continue
    }

    pos.setXYZ(i, dir.x * len * scale, dir.y * len * scale, dir.z * len * scale)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
}
