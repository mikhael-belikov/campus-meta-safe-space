import { useEffect, useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { AvatarState } from '../types'
import { createBodyMaterial, createFurMaterial, type FurOptions } from './finishes'

export type Quality = 'stage' | 'lobby'

export const FUR: Record<Quality, FurOptions> = {
  stage: { shells: 22, length: 0.034, density: 30 },
  lobby: { shells: 9, length: 0.032, density: 19 },
}

const IDENTITY = new THREE.Matrix4()

export function Fur({ geometry, color, quality, scale = 1 }: { geometry: THREE.BufferGeometry; color: string; quality: Quality; scale?: number }) {
  const { shells, length, density } = FUR[quality]
  const ref = useRef<THREE.InstancedMesh>(null)
  const material = useMemo(
    () => createFurMaterial(color, { shells, length: length * scale, density: density * scale }),
    [color, shells, length, density, scale],
  )
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => {
    for (let i = 0; i < shells; i++) ref.current!.setMatrixAt(i, IDENTITY)
    ref.current!.instanceMatrix.needsUpdate = true
  }, [shells])
  return <instancedMesh ref={ref} args={[geometry, material, shells]} frustumCulled={false} raycast={() => null} receiveShadow />
}

interface Props {
  geometry: THREE.BufferGeometry
  avatar: AvatarState
  quality: Quality
  material: THREE.Material
  handlers?: Partial<Record<'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerOver' | 'onPointerOut' | 'onClick', (e: ThreeEvent<PointerEvent>) => void>>
}

export function BlobMesh({ geometry, avatar, quality, material, handlers }: Props) {
  return (
    <>
      <mesh geometry={geometry} material={material} castShadow receiveShadow {...(handlers as object)} />
      {avatar.finish === 'plush' && <Fur geometry={geometry} color={avatar.color} quality={quality} />}
    </>
  )
}

export function useBodyMaterial(avatar: AvatarState) {
  const material = useMemo(() => createBodyMaterial(avatar.finish, avatar.color), [avatar.finish, avatar.color])
  useEffect(() => () => material.dispose(), [material])
  return material
}
