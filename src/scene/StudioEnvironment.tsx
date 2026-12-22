import { memo, useLayoutEffect } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import { furAmbient } from '../avatar/finishes'

/** Softbox reflections for the avatar stage, rendered once. */
export const StudioEnvironment = memo(function StudioEnvironment() {
  useLayoutEffect(() => { furAmbient.value.setRGB(0.24, 0.2, 0.21) }, [])
  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.62}>
      <color attach="background" args={['#8A6A78']} />
      <Lightformer form="rect" intensity={5} color="#FFF3DF" position={[1.6, 3, 2.6]} scale={[2.2, 1.3, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.2} color="#F4B6C8" position={[-4, 1, 0]} scale={[1.2, 4, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.6} color="#C9A6E4" position={[3.6, 0.8, -2.4]} scale={[1, 3.4, 1]} target={[0, 0, 0]} />
      <Lightformer form="circle" intensity={1.8} color="#F0C89C" position={[0, -3, 0]} scale={5} target={[0, 0, 0]} />
    </Environment>
  )
})

