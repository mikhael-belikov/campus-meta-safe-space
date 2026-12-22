import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useHubStore } from '../../store/hubStore'
import { ambience } from '../ambience'
import { throne } from './cast'

const VERT = /* glsl */`
varying vec3 vN; varying vec3 vView; varying float vH;
void main() {
  vH = uv.y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const FRAG = /* glsl */`
uniform float uPower; varying vec3 vN; varying vec3 vView; varying float vH;
void main() {
  float edge = pow(abs(dot(normalize(vN), normalize(vView))), 1.7);
  gl_FragColor = vec4(vec3(1.0, 0.8, 0.46), edge * smoothstep(0.0, 0.5, vH) * (1.0 - 0.35 * vH) * 0.17 * uPower);
}`

/** The warm spotlight that finds the winner. */
export function Glory() {
  const light = useRef<THREE.SpotLight>(null)
  const seat = throne().position
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...seat); return o }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const beam = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uPower: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), [])
  const from: [number, number, number] = [seat[0] * 0.66, 4.25, seat[2] * 0.66]
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(from[0] - seat[0], from[1] - seat[1], from[2] - seat[2]).normalize()), []) // eslint-disable-line react-hooks/exhaustive-deps
  const length = Math.hypot(from[0] - seat[0], from[1] - seat[1], from[2] - seat[2])
  const cone = useMemo(() => new THREE.CylinderGeometry(0.07, 0.86, length, 40, 1, true), [length])

  useFrame((_, delta) => {
    const s = useHubStore.getState()
    const want = ambience.crowned ? (s.reveal && !s.revealDone ? 1 : 0.4) : 0
    ambience.glory = THREE.MathUtils.damp(ambience.glory, want, 2.4, Math.min(delta, 0.05))
    if (light.current) light.current.intensity = ambience.glory * 52
    beam.uniforms.uPower.value = ambience.glory
  })
  return (
    <group>
      <primitive object={target} />
      <spotLight ref={light} position={from} target={target} color="#FFD08A" angle={0.32} penumbra={0.85} decay={1.6} distance={9} />
      <mesh geometry={cone} material={beam} quaternion={quaternion} position={[(from[0] + seat[0]) / 2, (from[1] + seat[1]) / 2, (from[2] + seat[2]) / 2]} renderOrder={6} layers={1} />
    </group>
  )
}
