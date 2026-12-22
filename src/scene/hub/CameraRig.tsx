import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as Controls } from 'three-stdlib'
import { useHubStore } from '../../store/hubStore'
import { ROOM, VIEWS } from '../layout'

/** `manual` goes true when the user grabs the camera mid-show, so the director stops steering. */
export const cameraman = { manual: false }

const LIMIT = ROOM.radius - 0.62
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export function CameraRig() {
  const controls = useRef<Controls>(null)
  const { camera, size } = useThree()
  const view = useHubStore(s => s.view)
  const move = useRef<{ t: number; p0: THREE.Vector3; t0: THREE.Vector3; p1: THREE.Vector3; t1: THREE.Vector3 } | null>(null)
  const first = useRef(true)

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera, aspect = size.width / size.height
    // Portrait phones get a taller field of view so both sofas stay in frame.
    cam.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(0.6 / aspect)), 47, 76)
    cam.layers.enable(1)
    cam.updateProjectionMatrix()
  }, [camera, size])

  useEffect(() => {
    const v = VIEWS[view.id], c = controls.current!
    if (first.current) {
      first.current = false
      camera.position.set(v.position[0] * 0.8, v.position[1] + 0.5, v.position[2] - 0.6)
      c.target.set(...v.target)
      c.update()
    }
    if (cameraman.manual && useHubStore.getState().reveal) return
    move.current = { t: 0, p0: camera.position.clone(), t0: c.target.clone(), p1: new THREE.Vector3(...v.position), t1: new THREE.Vector3(...v.target) }
  }, [view, camera])

  useFrame((_, delta) => {
    const c = controls.current!, m = move.current
    if (m) {
      m.t = Math.min(1, m.t + Math.min(delta, 0.05) / 1.5)
      const k = ease(m.t)
      camera.position.lerpVectors(m.p0, m.p1, k)
      c.target.lerpVectors(m.t0, m.t1, k)
      if (m.t >= 1) move.current = null
    }
    c.update()
    const r = Math.hypot(camera.position.x, camera.position.z)
    if (r > LIMIT) { camera.position.x *= LIMIT / r; camera.position.z *= LIMIT / r }
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.55, 3.9)
    camera.lookAt(c.target)
  })

  return (
    <OrbitControls
      ref={controls} makeDefault enablePan={false} enableDamping dampingFactor={0.07} rotateSpeed={0.55} zoomSpeed={0.7}
      minDistance={1.5} maxDistance={7} minPolarAngle={0.55} maxPolarAngle={1.62}
      onStart={() => { move.current = null; cameraman.manual = true }}
    />
  )
}
