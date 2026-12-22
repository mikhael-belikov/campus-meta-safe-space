import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Compiles every shader in parallel before the first frame, so the page stays responsive while the
 * room loads instead of freezing on the first draw. Pair with <Canvas frameloop="never"> until `onWarm`.
 */
export function Warmup({ offscreen, onWarm, onDrawn }: { offscreen: boolean; onWarm: () => void; onDrawn: () => void }) {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  const cb = useRef(onWarm)
  useEffect(() => {
    let live = true
    gl.debug.checkShaderErrors = import.meta.env.DEV
    const go = async () => {
      // The composer draws into a linear float target; compile for that or everything compiles twice.
      const target = offscreen ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null
      gl.setRenderTarget(target)
      const compiled = gl.compileAsync(scene, camera).catch(() => {})
      gl.setRenderTarget(null)
      await Promise.race([compiled, new Promise(r => setTimeout(r, 9000))])
      target?.dispose()
      if (live) cb.current()
    }
    const t = setTimeout(go, 30)
    return () => { live = false; clearTimeout(t) }
  }, [gl, scene, camera, offscreen])
  useFrame(() => { if (++frames.current === 4) onDrawn() })
  return null
}
