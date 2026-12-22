import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { BlobMesh } from './BlobMesh'
import type { AvatarState, SculptTool } from '../types'

interface Props {
  avatar: AvatarState
  position?: [number, number, number]
  name?: string
  showName?: boolean
  anonymous?: boolean
  sculptTool?: SculptTool
  brushSize?: number
  brushStrength?: number
  onSculpt?: (d: number[]) => void
  interactive?: boolean
  squishable?: boolean
  sleeping?: boolean
  fainting?: boolean
  seeping?: boolean
  crowned?: boolean
  onClick?: () => void
}

function BlobEyes({ avatar, sleeping }: { avatar: AvatarState; sleeping?: boolean }) {
  const leftRef = useRef<THREE.Group>(null)
  const rightRef = useRef<THREE.Group>(null)
  const blinkRef = useRef(0)

  useFrame((state) => {
    blinkRef.current += 0.016
    const blink = Math.sin(blinkRef.current * 0.8) > 0.98 ? 0.1 : 1
    const sy = sleeping ? 0.12 : blink
    leftRef.current?.scale.set(1, sy, 1)
    rightRef.current?.scale.set(1, sy, 1)
    if (!sleeping) {
      const mx = Math.sin(state.clock.elapsedTime * 0.5) * 0.008
      leftRef.current?.position.set(-0.11, 0.08, 0.34 + mx)
      rightRef.current?.position.set(0.11, 0.08, 0.34 + mx)
    }
  })

  const eyeSize = 0.045
  return (
    <>
      <group ref={leftRef} position={[-0.11, 0.08, 0.34]}>
        <mesh><sphereGeometry args={[eyeSize, 12, 12]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0, 0, 0.02]}><sphereGeometry args={[eyeSize * 0.55, 10, 10]} /><meshStandardMaterial color={avatar.eyeColor} /></mesh>
        <mesh position={[0.01, 0.015, 0.038]}><sphereGeometry args={[0.008, 6, 6]} /><meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.5} /></mesh>
      </group>
      <group ref={rightRef} position={[0.11, 0.08, 0.34]}>
        <mesh><sphereGeometry args={[eyeSize, 12, 12]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0, 0, 0.02]}><sphereGeometry args={[eyeSize * 0.55, 10, 10]} /><meshStandardMaterial color={avatar.eyeColor} /></mesh>
        <mesh position={[0.01, 0.015, 0.038]}><sphereGeometry args={[0.008, 6, 6]} /><meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.5} /></mesh>
      </group>
      {avatar.hasBlush && (
        <>
          <mesh position={[-0.18, -0.02, 0.3]}><sphereGeometry args={[0.04, 8, 8]} /><meshStandardMaterial color="#ff9fbb" transparent opacity={0.4} /></mesh>
          <mesh position={[0.18, -0.02, 0.3]}><sphereGeometry args={[0.04, 8, 8]} /><meshStandardMaterial color="#ff9fbb" transparent opacity={0.4} /></mesh>
        </>
      )}
      <mesh position={[0, -0.06, 0.36]}><sphereGeometry args={[0.02, 8, 8]} /><meshStandardMaterial color="#c44" /></mesh>
    </>
  )
}

function Sprout() {
  return (
    <group position={[0, 0.42, 0]}>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.008, 0.008, 0.06, 6]} /><meshStandardMaterial color="#4a8c3f" /></mesh>
      <mesh position={[-0.02, 0.07, 0]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#6bbf59" /></mesh>
      <mesh position={[0.02, 0.065, 0]}><sphereGeometry args={[0.02, 8, 8]} /><meshStandardMaterial color="#7dd66a" /></mesh>
    </group>
  )
}

function Crown() {
  return (
    <group position={[0, 0.44, 0]}>
      <mesh><cylinderGeometry args={[0.08, 0.1, 0.06, 5]} /><meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} /></mesh>
      {[0, 1, 2, 3, 4].map(i => (
        <mesh key={i} position={[Math.sin(i * Math.PI * 2 / 5) * 0.07, 0.05, Math.cos(i * Math.PI * 2 / 5) * 0.07]}>
          <coneGeometry args={[0.015, 0.04, 4]} /><meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

function Zzz({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!ref.current || !visible) return
    ref.current.children.forEach((c, i) => {
      c.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.1 + i * 0.15
      c.position.x = 0.2 + i * 0.08
      ;(c as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6 - i * 0.15 })
    })
  })
  if (!visible) return null
  return (
    <group ref={ref}>
      <Html position={[0.3, 0.6, 0]} style={{ color: 'white', fontSize: '14px', fontWeight: 'bold', opacity: 0.7, pointerEvents: 'none' }}>z</Html>
      <Html position={[0.4, 0.75, 0]} style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', opacity: 0.5, pointerEvents: 'none' }}>z</Html>
      <Html position={[0.5, 0.9, 0]} style={{ color: 'white', fontSize: '22px', fontWeight: 'bold', opacity: 0.3, pointerEvents: 'none' }}>z</Html>
    </group>
  )
}

export function BlobCharacter({
  avatar, position = [0, 0, 0], name, showName = false, anonymous = false,
  sculptTool, brushSize, brushStrength, onSculpt, interactive = false,
  squishable = false, sleeping = false, fainting = false, seeping = false,
  crowned = false, onClick,
}: Props) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    if (sleeping) {
      groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, 0.75, delta * 2)
      groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, 1.15, delta * 2)
      groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, 1.15, delta * 2)
    } else if (fainting) {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, Math.PI / 4, delta * 2)
    } else if (seeping) {
      groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, 0.14, delta)
      groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, 1.55, delta)
      groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, 1.55, delta)
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, position[1] - 0.48, delta)
    }
  })

  return (
    <group ref={groupRef} position={position}>
      <BlobMesh avatar={avatar} sculptTool={sculptTool} brushSize={brushSize}
        brushStrength={brushStrength} onSculpt={onSculpt} interactive={interactive}
        squishable={squishable} onClick={onClick} />
      <BlobEyes avatar={avatar} sleeping={sleeping || fainting} />
      {avatar.hasSprout && avatar.accessory !== 'crown' && !crowned && <Sprout />}
      {(avatar.accessory === 'crown' || crowned) && <Crown />}
      <Zzz visible={sleeping} />
      {showName && name && (
        <Html position={[0, 0.55, 0]} center style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(50,21,61,0.8)', backdropFilter: 'blur(8px)',
            padding: '2px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
            color: '#f0e6f6', whiteSpace: 'nowrap', fontFamily: 'Nunito, sans-serif',
          }}>
            {anonymous ? `Anon #${name.length}` : name}
          </div>
        </Html>
      )}
      <mesh position={[0.12, 0.3, 0.2]} rotation={[0, 0, Math.PI / 6]}>
        <planeGeometry args={[0.06, 0.015]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.3} transparent opacity={0.6} />
      </mesh>
    </group>
  )
}
