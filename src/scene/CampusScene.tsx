import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Floor } from './Floor';
import { SofaA } from './SofaA';
import { WaterZone } from './WaterZone';
import { PuffChairs } from './PuffChairs';
import { Lighting } from './Lighting';
import { BlobCharacter } from '../avatar/BlobCharacter';
import { useTaskStore } from '../stores/taskStore';

export function CampusScene() {
  const zone = useTaskStore((s) => s.getZone());

  const blobPosition = (): [number, number, number] => {
    switch (zone) {
      case 'sofa-a': return [-3, 1.2, 0.5];
      case 'puff-chair': return [0, 0.8, 2.5];
      case 'sofa-b': return [3, 0.2, 0.5];
      default: return [0, 0.8, 0];
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      <Canvas
        shadows
        camera={{ position: [0, 6, 10], fov: 45 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#0f0f1a']} />
        <fog attach="fog" args={['#0f0f1a', 10, 25]} />
        <Lighting />
        <Floor />
        <SofaA />
        <WaterZone />
        <PuffChairs />
        <BlobCharacter position={blobPosition()} />
        <OrbitControls
          enablePan={false}
          minDistance={4}
          maxDistance={15}
          minPolarAngle={0.3}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
    </div>
  );
}
