import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { useGLTF, useTexture } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ROOM } from './layout'

const url = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

/** A Blender room. Model it in metres, origin on the floor under the coffee table, +Z towards the opening camera. */
function GlbRoom() {
  const { scene } = useGLTF(url('lounge.glb'))
  useMemo(() => scene.traverse(o => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true
  }), [scene])
  return <primitive object={scene} />
}

/**
 * The whole frame is graded with ACES at the end, which would shift an artist's colours. This runs the painting
 * through the inverse of that curve first, so what was painted is what ends up on screen.
 */
const paint = (map: THREE.Texture) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, exposure: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  side: THREE.BackSide, // the mesh is mirrored, and three.js corrects the winding for that
  fragmentShader: `
    uniform sampler2D map; uniform float exposure; varying vec2 vUv;
    const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
    const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
    void main() {
      vec3 y = clamp(inverse(OUT) * min(texture2D(map, vUv).rgb, vec3(0.9)), 0.0, 0.95);
      vec3 a = 1.0 - 0.983729 * y, b = 0.0245786 - 0.4329510 * y, c = -0.000090537 - 0.238081 * y;
      vec3 v = (-b + sqrt(max(b * b - 4.0 * a * c, 0.0))) / (2.0 * a);
      gl_FragColor = vec4(max(inverse(IN) * v, 0.0) * 0.6 / exposure, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})

/** An equirectangular painting wrapped round the lounge, with an invisible floor that still catches shadows. */
function PaintedRoom() {
  const map = useTexture(url('lounge-360.jpg'), t => { t.colorSpace = THREE.SRGBColorSpace })
  const material = useMemo(() => paint(map), [map])
  const exposure = useThree(s => s.gl.toneMappingExposure)
  material.uniforms.exposure.value = exposure
  return (
    <group>
      <mesh material={material} position={[0, 1.55, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}>
        <sphereGeometry args={[ROOM.radius * 2.2, 80, 60]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><circleGeometry args={[ROOM.radius, 64]} /><shadowMaterial opacity={0.34} color="#2A1432" /></mesh>
    </group>
  )
}

class Fallback extends Component<{ to: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.to : this.props.children }
}

/** Uses the dropped-in artwork when there is some, and the procedural room otherwise or if it fails to load. */
export function ArtPlate({ children }: { children: ReactNode }) {
  if (!__LOUNGE_ART__) return children
  return <Fallback to={children}><Suspense fallback={null}>{__LOUNGE_ART__ === 'lounge.glb' ? <GlbRoom /> : <PaintedRoom />}</Suspense></Fallback>
}
