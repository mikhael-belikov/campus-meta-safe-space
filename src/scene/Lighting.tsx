export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.4} color="#c4b5fd" />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.2}
        color="#f5f3ff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={20}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <pointLight position={[-3, 3, 0]} intensity={0.6} color="#7c3aed" />
      <pointLight position={[3, 2, 0]} intensity={0.8} color="#0ea5e9" />
      <spotLight
        position={[-3, 5, 0]}
        angle={0.4}
        penumbra={0.5}
        intensity={0.5}
        color="#fbbf24"
        castShadow
      />
    </>
  );
}
