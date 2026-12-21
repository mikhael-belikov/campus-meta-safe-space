import { useMemo } from 'react';
import * as THREE from 'three';
import { useAvatarStore } from '../stores/avatarStore';

export function BlobEyes() {
  const { avatar } = useAvatarStore();

  const eyeMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }),
    []
  );
  const pupilMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: avatar.eyeColor, roughness: 0.2 }),
    [avatar.eyeColor]
  );

  return (
    <group position={[0, 0.2, 0.85]}>
      {/* Left eye */}
      <group position={[-0.25, 0, 0]}>
        <mesh material={eyeMaterial}>
          <sphereGeometry args={[0.12, 16, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.08]} material={pupilMaterial}>
          <sphereGeometry args={[0.06, 12, 12]} />
        </mesh>
      </group>
      {/* Right eye */}
      <group position={[0.25, 0, 0]}>
        <mesh material={eyeMaterial}>
          <sphereGeometry args={[0.12, 16, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.08]} material={pupilMaterial}>
          <sphereGeometry args={[0.06, 12, 12]} />
        </mesh>
      </group>
    </group>
  );
}
