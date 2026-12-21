import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useState } from 'react';

export function WaterZone() {
  const waterRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      const geo = waterRef.current.geometry as THREE.PlaneGeometry;
      const pos = geo.attributes.position;
      const time = clock.getElapsedTime();

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        pos.setZ(i, Math.sin(x * 2 + time * 1.5) * 0.08 + Math.cos(y * 3 + time) * 0.06);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
  });

  return (
    <group position={[3, -0.2, 0]}>
      {/* Water surface */}
      <mesh
        ref={waterRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <planeGeometry args={[3, 2, 32, 32]} />
        <meshStandardMaterial
          color="#0ea5e9"
          transparent
          opacity={0.7}
          roughness={0.1}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Sunken sofa outline */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[2, 0.3, 1.2]} />
        <meshStandardMaterial color="#1e3a5f" transparent opacity={0.5} roughness={0.8} />
      </mesh>
      {/* Drain vortex */}
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.4, 16]} />
        <meshStandardMaterial
          color="#0369a1"
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      {hovered && (
        <Html position={[0, 1.5, 0]} center>
          <div style={{
            background: 'rgba(14, 165, 233, 0.9)',
            padding: '4px 12px',
            borderRadius: '8px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            fontFamily: 'system-ui',
          }}>
            Deep Water / Flush Zone
          </div>
        </Html>
      )}
    </group>
  );
}
