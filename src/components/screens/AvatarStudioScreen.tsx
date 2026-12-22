import { useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { BlobCharacter } from '../../avatar/BlobCharacter'
import { SculptToolbar } from '../../avatar/SculptToolbar'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import type { AvatarState, SculptTool } from '../../types'

export function AvatarStudioScreen() {
  const user = useAuthStore(s => s.user)!
  const updateAvatar = useAuthStore(s => s.updateAvatar)
  const setScreen = useAppStore(s => s.setScreen)
  const [avatar, setAvatar] = useState<AvatarState>(user.avatar)
  const [tool, setTool] = useState<SculptTool>('inflate')
  const [brushSize, setBrushSize] = useState(0.3)
  const [brushStrength, setBrushStrength] = useState(0.15)

  const handleSculpt = useCallback((displacements: number[]) => {
    setAvatar(prev => ({ ...prev, displacements }))
  }, [])

  const handleSave = () => {
    updateAvatar(avatar)
    setScreen('home')
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: 'linear-gradient(180deg, #1e1028 0%, #32153d 100%)' }}>
      <Canvas shadows camera={{ position: [0, 0.3, 1.8], fov: 45 }} style={{ position: 'absolute', inset: 0 }}>
        <ambientLight intensity={0.4} color="#e8d0eb" />
        <directionalLight position={[2, 3, 2]} intensity={0.8} color="#ffe4ad" castShadow />
        <pointLight position={[-2, 1, 1]} intensity={0.4} color="#b176c2" />
        <spotLight position={[0, 3, 0]} angle={0.5} penumbra={0.5} intensity={0.6} color="#ffd700" />
        <BlobCharacter avatar={avatar} position={[0, 0, 0]} interactive sculptTool={tool}
          brushSize={brushSize} brushStrength={brushStrength} onSculpt={handleSculpt} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]} receiveShadow>
          <circleGeometry args={[2, 32]} />
          <meshStandardMaterial color="#1e1028" roughness={0.9} />
        </mesh>
        <OrbitControls enablePan={false} minDistance={1} maxDistance={3} minPolarAngle={0.3} maxPolarAngle={Math.PI * 0.6} />
      </Canvas>

      <SculptToolbar avatar={avatar} activeTool={tool} brushSize={brushSize} brushStrength={brushStrength}
        onToolChange={setTool} onBrushSize={setBrushSize} onBrushStrength={setBrushStrength}
        onAvatarChange={setAvatar} onSave={handleSave} />

      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}>
        <button onClick={() => setScreen('home')} className="btn-glass" style={{ fontSize: 12 }}>
          Skip to Home
        </button>
      </div>
    </div>
  )
}
