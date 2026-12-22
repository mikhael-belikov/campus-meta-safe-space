import { useRef, useMemo, useCallback } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { AvatarState, SculptTool } from '../types'
import { applyPreset } from './presets'

interface Props {
  avatar: AvatarState
  sculptTool?: SculptTool
  brushSize?: number
  brushStrength?: number
  onSculpt?: (displacements: number[]) => void
  interactive?: boolean
  squishable?: boolean
  onClick?: () => void
}

export function BlobMesh({ avatar, sculptTool, brushSize = 0.3, brushStrength = 0.15, onSculpt, interactive = false, squishable = false, onClick }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const squishRef = useRef(0)

  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.38, 28, 22)
    applyPreset(g, avatar.preset)
    const pos = g.attributes.position as THREE.BufferAttribute
    const disps = avatar.displacements
    if (disps.length > 0) {
      const norm = g.attributes.normal as THREE.BufferAttribute
      for (let i = 0; i < Math.min(pos.count, disps.length); i++) {
        pos.setXYZ(i,
          pos.getX(i) + norm.getX(i) * disps[i],
          pos.getY(i) + norm.getY(i) * disps[i],
          pos.getZ(i) + norm.getZ(i) * disps[i],
        )
      }
      pos.needsUpdate = true
      g.computeVertexNormals()
    }
    return g
  }, [avatar.preset, avatar.displacements])

  const mat = useMemo(() => {
    const isJelly = avatar.finish === 'jelly'
    const isIridescent = avatar.finish === 'iridescent'
    return new THREE.MeshPhysicalMaterial({
      color: avatar.color,
      roughness: isJelly ? 0.06 : isIridescent ? 0.1 : 0.4,
      clearcoat: isJelly ? 1 : isIridescent ? 0.8 : 0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: isJelly ? 0.86 : 0.95,
      emissive: avatar.color,
      emissiveIntensity: 0.05,
      iridescence: isIridescent ? 1 : 0,
      iridescenceIOR: 1.3,
    })
  }, [avatar.color, avatar.finish])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += delta * 0.15
    if (squishRef.current > 0) {
      squishRef.current -= delta * 2
      const s = Math.sin(squishRef.current * 18) * 0.4 * squishRef.current
      meshRef.current.scale.set(1 + s * 0.3, 1 - s * 0.5, 1 + s * 0.3)
    } else {
      meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), delta * 4)
    }
  })

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!interactive || !sculptTool || sculptTool === 'reset' || !meshRef.current || !onSculpt) return
    e.stopPropagation()
    const point = e.point.clone()
    meshRef.current.worldToLocal(point)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const norm = geo.attributes.normal as THREE.BufferAttribute
    const newDisp = [...avatar.displacements.length ? avatar.displacements : new Array(pos.count).fill(0)]

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i)
      const dx = vx - point.x, dy = vy - point.y, dz = vz - point.z
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
      if (dist > brushSize) continue
      const falloff = 1 - dist / brushSize
      const str = brushStrength * falloff * falloff
      switch (sculptTool) {
        case 'inflate': newDisp[i] = (newDisp[i] || 0) + str; break
        case 'pinch': newDisp[i] = (newDisp[i] || 0) - str; break
        case 'smooth': newDisp[i] = (newDisp[i] || 0) * (1 - str * 0.5); break
        case 'flatten': {
          const nY = norm.getY(i)
          newDisp[i] = (newDisp[i] || 0) - nY * str * 0.3
          break
        }
        case 'grab': newDisp[i] = (newDisp[i] || 0) + str * 0.5; break
      }
    }
    onSculpt(newDisp)
  }, [interactive, sculptTool, brushSize, brushStrength, geo, avatar.displacements, onSculpt])

  const handleClick = useCallback(() => {
    if (squishable) squishRef.current = 1
    onClick?.()
  }, [squishable, onClick])

  return (
    <mesh ref={meshRef} geometry={geo} material={mat}
      onPointerDown={interactive ? handlePointerDown : undefined}
      onClick={handleClick} />
  )
}
