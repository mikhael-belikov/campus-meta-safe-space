import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { furAmbient } from '../avatar/finishes'
import { useHubStore } from '../store/hubStore'
import { ambience } from './ambience'
import { polar, windowAngle } from './layout'

const LoungeEnvironment = memo(function LoungeEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#5A3C62']} />
      <Lightformer form="rect" intensity={2.1} color="#FFC7BC" position={[5.5, 2.4, -3.4]} scale={[2, 3.2, 1]} target={[0, 0.5, 0]} />
      {[3, 4, 5, 6, 7].map(i => <Lightformer key={i} form="rect" intensity={i === 5 ? 3 : 2.3} color={i % 2 ? '#FFE3C2' : '#D9BDF2'} position={polar(windowAngle(i), 6.2, 2.7)} scale={[1.7, 2.7, 1]} target={[0, 1.4, 0]} />)}
      {[0, 2, 8].map(i => <Lightformer key={i} form="rect" intensity={1.7} color="#C9B2EE" position={polar(windowAngle(i), 6.2, 2.7)} scale={[1.7, 2.7, 1]} target={[0, 1.4, 0]} />)}
      <Lightformer form="circle" intensity={2.6} color="#FFCE8A" position={[0, 6.2, 0]} scale={3.4} target={[0, 0, 0]} />
      <Lightformer form="circle" intensity={0.85} color="#F2C3B8" position={[0, -2.4, 0]} scale={9} target={[0, 0, 0]} />
    </Environment>
  )
})

const lerpColor = (out: THREE.Color, day: THREE.Color, night: THREE.Color) => out.lerpColors(day, night, ambience.eerie)

export function Lighting() {
  const scene = useThree(s => s.scene)
  const gl = useThree(s => s.gl)
  const key = useRef<THREE.DirectionalLight>(null), rim = useRef<THREE.DirectionalLight>(null)
  const lamp = useRef<THREE.PointLight>(null), bounce = useRef<THREE.PointLight>(null), sky = useRef<THREE.HemisphereLight>(null)
  const c = useMemo(() => ({
    air: [new THREE.Color(0.17, 0.14, 0.16), new THREE.Color(0.075, 0.05, 0.065)],
    key: [new THREE.Color('#FFE0B8'), new THREE.Color('#FFB066')], rim: [new THREE.Color('#F4C4E0'), new THREE.Color('#5E86C8')],
    fog: [new THREE.Color('#B898C4'), new THREE.Color('#251634')], sky: [new THREE.Color('#F8E4EC'), new THREE.Color('#584A78')],
  }), [])
  const fog = useMemo(() => new THREE.Fog('#B898C4', 9, 30), [])

  useLayoutEffect(() => { scene.fog = fog; return () => { scene.fog = null } }, [scene, fog])

  useFrame(({ clock }, delta) => {
    const { mood, reveal, revealDone } = useHubStore.getState()
    const dt = Math.min(delta, 0.05)
    ambience.eerie = THREE.MathUtils.damp(ambience.eerie, mood === 'eerie' ? 1 : 0, 2.6, dt)
    ambience.dim = THREE.MathUtils.damp(ambience.dim, reveal && !revealDone ? (ambience.crowned ? 0.42 : 1) : 0, 2.2, dt)
    const e = ambience.eerie, k = 1 - ambience.dim * 0.62, t = clock.elapsedTime
    const flicker = 1 + e * (Math.sin(t * 8.3 + Math.sin(t * 21)) * 0.07)
    scene.environmentIntensity = (0.4 - e * 0.24) * k
    gl.toneMappingExposure = 1.1
    furAmbient.value.lerpColors(c.air[0], c.air[1], e).multiplyScalar(k)
    lerpColor(fog.color, c.fog[0], c.fog[1])
    if (key.current) { key.current.intensity = (2.15 - e * 1.7) * k; lerpColor(key.current.color, c.key[0], c.key[1]) }
    if (rim.current) { rim.current.intensity = (1.15 - e * 0.3) * k; lerpColor(rim.current.color, c.rim[0], c.rim[1]) }
    if (lamp.current) lamp.current.intensity = (8 + e * 18) * flicker * (1 - ambience.dim * 0.8)
    if (bounce.current) bounce.current.intensity = (2.6 + e * 2.4) * flicker * k
    if (sky.current) { sky.current.intensity = (0.2 - e * 0.1) * k; lerpColor(sky.current.color, c.sky[0], c.sky[1]) }
  })

  return (
    <>
      <LoungeEnvironment />
      <hemisphereLight ref={sky} args={['#F8E4EC', '#C97F8C', 0.5]} />
      <directionalLight
        ref={key} position={[-3.6, 6.4, 4.4]} color="#FFE0B8" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0005} shadow-normalBias={0.025}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={1} shadow-camera-far={18}
      />
      <directionalLight ref={rim} position={[2.4, 4.2, -5.6]} color="#F4C4E0" />
      <pointLight ref={lamp} position={[0, 4.3, -0.4]} color="#FFC070" decay={1.8} distance={13} />
      <pointLight ref={bounce} position={[0.3, 1.5, 3.5]} color="#F2A0AE" decay={2} distance={8} />
    </>
  )
}
