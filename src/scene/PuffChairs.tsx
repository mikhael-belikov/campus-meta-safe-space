import { useState } from 'react';
import { Html } from '@react-three/drei';

export function PuffChairs() {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={[0, 0, 2]}>
      {/* Puff chair 1 */}
      <group position={[-0.8, 0, 0]}>
        <mesh
          position={[0, 0.25, 0]}
          castShadow
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <sphereGeometry args={[0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.55, 0.1, 16]} />
          <meshStandardMaterial color="#0891b2" roughness={0.7} />
        </mesh>
      </group>
      {/* Puff chair 2 */}
      <group position={[0.8, 0, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <sphereGeometry args={[0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.55, 0.1, 16]} />
          <meshStandardMaterial color="#0d9488" roughness={0.7} />
        </mesh>
      </group>
      {hovered && (
        <Html position={[0, 1.2, 0]} center>
          <div style={{
            background: 'rgba(6, 182, 212, 0.9)',
            padding: '4px 12px',
            borderRadius: '8px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            fontFamily: 'system-ui',
          }}>
            Runner-Up Seats
          </div>
        </Html>
      )}
    </group>
  );
}
