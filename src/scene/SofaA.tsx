import { useState } from 'react';
import { Html } from '@react-three/drei';

export function SofaA() {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={[-3, 0, 0]}>
      {/* Sofa base */}
      <mesh
        position={[0, 0.3, 0]}
        castShadow
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <boxGeometry args={[2, 0.6, 1.2]} />
        <meshStandardMaterial color={hovered ? '#a855f7' : '#7c3aed'} roughness={0.6} />
      </mesh>
      {/* Sofa back */}
      <mesh position={[0, 0.8, -0.5]} castShadow>
        <boxGeometry args={[2, 0.7, 0.3]} />
        <meshStandardMaterial color="#6d28d9" roughness={0.6} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-1, 0.6, 0]} castShadow>
        <boxGeometry args={[0.2, 0.5, 1.2]} />
        <meshStandardMaterial color="#6d28d9" roughness={0.6} />
      </mesh>
      <mesh position={[1, 0.6, 0]} castShadow>
        <boxGeometry args={[0.2, 0.5, 1.2]} />
        <meshStandardMaterial color="#6d28d9" roughness={0.6} />
      </mesh>
      {/* Crown/winner indicator */}
      <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.2]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
      </mesh>
      {hovered && (
        <Html position={[0, 2, 0]} center>
          <div style={{
            background: 'rgba(124, 58, 237, 0.9)',
            padding: '4px 12px',
            borderRadius: '8px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            fontFamily: 'system-ui',
          }}>
            Winner&apos;s Lounge
          </div>
        </Html>
      )}
    </group>
  );
}
