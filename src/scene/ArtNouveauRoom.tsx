import { useMemo } from 'react'
import * as THREE from 'three'
import { createFloorTexture, createWallTexture, createRugTexture, createStainedGlassTexture, createCushionTexture, createDomeTexture } from './textures'

export function ArtNouveauRoom() {
  const floorTex = useMemo(createFloorTexture, [])
  const wallTex = useMemo(createWallTexture, [])
  const rugTex = useMemo(createRugTexture, [])
  const domeTex = useMemo(createDomeTexture, [])
  const cushionTex = useMemo(() => createCushionTexture(false), [])
  const wornTex = useMemo(() => createCushionTexture(true), [])
  const glassTex = useMemo(() => Array.from({ length: 10 }, (_, i) => createStainedGlassTexture(i * 7919 + 42)), [])

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[5.4, 64]} />
        <meshStandardMaterial map={floorTex} roughness={0.14} metalness={0.05} />
      </mesh>

      {/* Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial map={rugTex} roughness={0.8} />
      </mesh>

      {/* Walls - cylinder */}
      <mesh position={[0, 2.8, 0]}>
        <cylinderGeometry args={[5.4, 5.4, 5.6, 64, 1, true]} />
        <meshStandardMaterial map={wallTex} side={THREE.BackSide} />
      </mesh>

      {/* Dome ceiling */}
      <mesh position={[0, 5.2, 0]} rotation={[Math.PI, 0, 0]}>
        <sphereGeometry args={[5.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3]} />
        <meshStandardMaterial map={domeTex} side={THREE.BackSide} metalness={0.3} roughness={0.5} />
      </mesh>

      {/* Pillars */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2
        const x = Math.sin(angle) * 5.2, z = Math.cos(angle) * 5.2
        return (
          <group key={i} position={[x, 2.8, z]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.1, 5.6, 8]} />
              <meshStandardMaterial color="#b176c2" roughness={0.6} />
            </mesh>
            {/* Brass trim */}
            <mesh position={[0, 2.6, 0]}>
              <torusGeometry args={[0.12, 0.02, 8, 16]} />
              <meshStandardMaterial color="#c89b54" metalness={0.8} roughness={0.2} />
            </mesh>
          </group>
        )
      })}

      {/* Stained glass windows */}
      {glassTex.map((tex, i) => {
        const angle = (i / 10) * Math.PI * 2
        const x = Math.sin(angle) * 5.35, z = Math.cos(angle) * 5.35
        return (
          <mesh key={i} position={[x, 3.0, z]} rotation={[0, -angle + Math.PI, 0]}>
            <planeGeometry args={[1.6, 3.2]} />
            <meshStandardMaterial map={tex} transparent opacity={0.85} emissive="#e8d0eb" emissiveIntensity={0.15} side={THREE.DoubleSide} />
          </mesh>
        )
      })}

      {/* Central light fixture */}
      <mesh position={[0, 5.0, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color="#ffe4ad" emissive="#ffaa44" emissiveIntensity={0.8} transparent opacity={0.7} />
      </mesh>

      {/* Pendant lights */}
      {[0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 8
        const x = Math.sin(angle) * 2.5, z = Math.cos(angle) * 2.5
        const h = 3.5 + (i % 2) * 0.4
        return (
          <group key={i} position={[x, h, z]}>
            <mesh><cylinderGeometry args={[0.003, 0.003, 5.2 - h, 4]} /><meshStandardMaterial color="#c89b54" metalness={0.8} /></mesh>
            <mesh position={[0, -0.15, 0]}>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color="#ffe4ad" emissive="#ffaa44" emissiveIntensity={0.6} transparent opacity={0.8} />
            </mesh>
            <pointLight color="#ffcf87" intensity={1.5} distance={4} position={[0, -0.2, 0]} />
          </group>
        )
      })}

      {/* Coffee table */}
      <CoffeeTable />

      {/* Left sofa (winner's) */}
      <LeftSofa cushionTex={cushionTex} />

      {/* Right sofa (worn-out) */}
      <RightSofa wornTex={wornTex} />

      {/* Plants */}
      {[0.4, 2.8, 5.2].map((a, i) => {
        const angle = a
        const x = Math.sin(angle) * 4.8, z = Math.cos(angle) * 4.8
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.15, 0.2, 0.4, 8]} />
              <meshStandardMaterial color="#c89b54" metalness={0.5} roughness={0.4} />
            </mesh>
            {[0, 1, 2, 3, 4].map(j => (
              <mesh key={j} position={[Math.sin(j * 1.3) * 0.08, 0.5 + j * 0.1, Math.cos(j * 1.3) * 0.08]}>
                <sphereGeometry args={[0.08 + j * 0.02, 8, 8]} />
                <meshStandardMaterial color={j % 2 === 0 ? '#4a8c3f' : '#6bbf59'} />
              </mesh>
            ))}
          </group>
        )
      })}

      {/* Ambient + directional */}
      <ambientLight intensity={0.3} color="#e8d0eb" />
      <directionalLight position={[2, 6, 2]} intensity={0.6} color="#ffe4ad" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <pointLight position={[-3, 2, -1]} intensity={0.5} color="#b176c2" />
      <pointLight position={[3, 2, 1]} intensity={0.5} color="#9ACFC0" />
      <spotLight position={[0, 5, 0]} angle={0.6} penumbra={0.5} intensity={1} color="#ffd700" castShadow />
    </group>
  )
}

function CoffeeTable() {
  return (
    <group position={[0, 0, 0]}>
      {/* Glass top */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.04, 32]} />
        <meshPhysicalMaterial color="#d99be6" transparent opacity={0.5} roughness={0.1} clearcoat={1} metalness={0.1} />
      </mesh>
      {/* Brass rim */}
      <mesh position={[0, 0.45, 0]}>
        <torusGeometry args={[0.7, 0.02, 8, 48]} />
        <meshStandardMaterial color="#c89b54" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Legs */}
      {[0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(angle) * 0.4, 0.22, Math.cos(angle) * 0.4]}>
            <cylinderGeometry args={[0.02, 0.03, 0.44, 6]} />
            <meshStandardMaterial color="#c89b54" metalness={0.8} roughness={0.2} />
          </mesh>
        )
      })}
      {/* Glow ring */}
      <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.65, 32]} />
        <meshStandardMaterial color="#ffcf87" emissive="#ffcf87" emissiveIntensity={0.3} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function LeftSofa({ cushionTex }: { cushionTex: THREE.CanvasTexture }) {
  return (
    <group position={[-2.8, 0, -1.5]} rotation={[0, Math.PI / 5, 0]}>
      {/* Base */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.4, 0.3, 0.9]} />
        <meshStandardMaterial color="#a66bc0" roughness={0.6} />
      </mesh>
      {/* Brass trim */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[2.42, 0.02, 0.92]} />
        <meshStandardMaterial color="#c89b54" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Cushions */}
      {[-0.6, 0, 0.6].map((x, i) => (
        <mesh key={i} position={[x, 0.52, 0]} castShadow>
          <boxGeometry args={[0.75, 0.3, 0.75]} />
          <meshStandardMaterial map={cushionTex} roughness={0.78} />
        </mesh>
      ))}
      {/* Back */}
      <mesh position={[0, 0.75, -0.4]}>
        <boxGeometry args={[2.4, 0.6, 0.15]} />
        <meshStandardMaterial color="#a66bc0" roughness={0.6} />
      </mesh>
      {/* Pillows */}
      {[-0.5, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 0.7, -0.1]}>
          <boxGeometry args={[0.3, 0.3, 0.12]} />
          <meshStandardMaterial color="#384d27" roughness={0.75} />
        </mesh>
      ))}
    </group>
  )
}

function RightSofa({ wornTex }: { wornTex: THREE.CanvasTexture }) {
  return (
    <group position={[2.6, 0, -1.0]} rotation={[0, -Math.PI / 4, 0]}>
      {/* Legs */}
      {[-0.7, 0.7].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.15, -0.3]}><cylinderGeometry args={[0.03, 0.025, 0.3, 6]} /><meshStandardMaterial color="#a66bc0" /></mesh>
          <mesh position={[x, 0.15, 0.3]}><cylinderGeometry args={[0.03, 0.025, 0.3, 6]} /><meshStandardMaterial color="#a66bc0" /></mesh>
        </group>
      ))}
      {/* Seat — sagging */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.8, 0.2, 0.8]} />
        <meshStandardMaterial map={wornTex} roughness={0.85} bumpScale={0.3} />
      </mesh>
      {/* Sag dip */}
      <mesh position={[0.1, 0.28, 0]}>
        <sphereGeometry args={[0.25, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#241a14" roughness={0.9} transparent opacity={0.7} />
      </mesh>
      {/* Ooze sheen */}
      <mesh position={[0.1, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 16]} />
        <meshStandardMaterial color="#1a1210" transparent opacity={0.3} roughness={0.1} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.65, -0.35]}>
        <boxGeometry args={[1.8, 0.5, 0.12]} />
        <meshStandardMaterial map={wornTex} roughness={0.85} />
      </mesh>
      {/* Armrests */}
      {[-0.85, 0.85].map((x, i) => (
        <mesh key={i} position={[x, 0.5, 0]}>
          <boxGeometry args={[0.12, 0.3, 0.7]} />
          <meshStandardMaterial color="#8b8044" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}
