import { useRef, useMemo, useCallback } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useAvatarStore } from '../stores/avatarStore';

const DETAIL = 3;

export function BlobMesh({ position = [0, 0, 0] as [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { avatar, activeTool, brushSize, brushStrength } = useAvatarStore();

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, DETAIL);
    if (avatar.displacements.length > 0) {
      const pos = geo.attributes.position;
      const count = Math.min(avatar.displacements.length, pos.count);
      for (let i = 0; i < count; i++) {
        const nx = pos.getX(i);
        const ny = pos.getY(i);
        const nz = pos.getZ(i);
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        const d = avatar.displacements[i];
        pos.setXYZ(i, nx + (nx / len) * d, ny + (ny / len) * d, nz + (nz / len) * d);
      }
      pos.needsUpdate = true;
    }
    geo.computeVertexNormals();
    return geo;
  }, [avatar.displacements]);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: avatar.color,
        roughness: 0.4,
        metalness: 0.1,
        flatShading: false,
      }),
    [avatar.color]
  );

  useFrame((_state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  const handlePointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (!meshRef.current || activeTool === 'reset') return;

      const geo = meshRef.current.geometry;
      const pos = geo.attributes.position;
      const point = e.point.clone();
      meshRef.current.worldToLocal(point);

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const dist = point.distanceTo(new THREE.Vector3(vx, vy, vz));

        if (dist < brushSize) {
          const falloff = 1 - dist / brushSize;
          const len = Math.sqrt(vx * vx + vy * vy + vz * vz);
          const nx = vx / len;
          const ny = vy / len;
          const nz = vz / len;

          let displacement = 0;
          switch (activeTool) {
            case 'inflate':
              displacement = brushStrength * falloff * 0.05;
              break;
            case 'pinch':
              displacement = -brushStrength * falloff * 0.05;
              break;
            case 'smooth': {
              const targetLen = 1;
              displacement = (targetLen - len) * falloff * brushStrength * 0.1;
              break;
            }
            case 'flatten':
              displacement = -Math.abs(len - 1) * falloff * brushStrength * 0.1;
              break;
          }

          pos.setXYZ(i, vx + nx * displacement, vy + ny * displacement, vz + nz * displacement);
        }
      }

      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
    [activeTool, brushSize, brushStrength]
  );

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={position}
      onPointerDown={handlePointerDown}
      castShadow
      receiveShadow
    />
  );
}
