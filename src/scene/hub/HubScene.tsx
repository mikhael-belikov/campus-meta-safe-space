import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { LOBBY_PEERS } from '../../data/mockCohort'
import { useAuthStore } from '../../store/authStore'
import { useHubStore } from '../../store/hubStore'
import { useTaskStore } from '../../store/taskStore'
import { displayHz } from '../../lib/display'
import { ambience } from '../ambience'
import { ArtPlate } from '../ArtPlate'
import { ROOM } from '../layout'
import { Lighting } from '../Lighting'
import { Lounge } from '../Lounge'
import { Poufs } from '../room/Textiles'
import { Warmup } from '../Warmup'
import { Cctv } from '../room/Cctv'
import { CameraRig } from './CameraRig'
import { homeOf } from './cast'
import { Glory } from './Glory'
import { HubBlob } from './HubBlob'
import { Hotspots } from './Hotspots'
import { PlayerControl } from './PlayerControl'
import { Projector } from './Projector'
import { RevealDirector, type Fate } from './RevealDirector'

const CAST = ['player', ...LOBBY_PEERS.map(p => p.id)]

const StaticShadows = memo(function StaticShadows() {
  return <ContactShadows frames={1} position={[0, 0.04, 0]} scale={ROOM.radius * 2.1} far={0.6} near={0} blur={1.5} opacity={0.85} resolution={1024} color="#260C28" />
})

function Players() {
  const user = useAuthStore(s => s.user)!
  const task = useTaskStore(s => s.dailyTask)
  const reveal = useHubStore(s => s.reveal), done = useHubStore(s => s.revealDone)
  const [fates, setFates] = useState<Record<string, Fate>>({})
  const setFate = useCallback((id: string, fate: Fate) => setFates(f => ({ ...f, [id]: fate })), [])
  const resetFates = useCallback(() => setFates({}), [])
  const lastInput = useRef(performance.now())
  const running = !!reveal && !done

  /** Walking away from the settee ends your sulk; walking off the throne ends your nap. */
  const wake = useCallback(() => {
    lastInput.current = performance.now()
    setFates(f => (f.player ? { ...f, player: null } : f))
  }, [])

  const winnerId = task?.winnerId === user.id ? 'player' : task?.winnerId
  return (
    <>
      {CAST.map((id, i) => {
        const avatar = id === 'player' ? user.avatar : LOBBY_PEERS[i - 1].avatar
        const fate = fates[id]
        return (
          <HubBlob
            key={id} id={id} avatar={avatar} home={homeOf(id)} delay={0.35 + i * 0.13} still={running || !!fate}
            face={fate === 'fainted' ? 'fainted' : undefined} crowned={fate === 'winner'} asleep={fate === 'winner'}
          />
        )
      })}
      <RevealDirector cast={CAST} winnerId={winnerId} settled={!!task?.revealed} setFate={setFate} resetFates={resetFates} />
      <Hotspots onWalk={wake} />
      <PlayerControl lastInput={lastInput} onMove={wake} />
    </>
  )
}

const softwareGpu = (gl: WebGLRenderingContext | WebGL2RenderingContext) => {
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  return !!info && /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))
}

/** Post-processing, plus the warm-up that has to know whether it is on. */
function Finish({ enabled, onWarm, onDrawn }: { enabled: boolean; onWarm: () => void; onDrawn: () => void }) {
  const gl = useThree(s => s.gl)
  const capable = useMemo(() => !softwareGpu(gl.getContext()), [gl])
  const warmup = <Warmup offscreen={capable} onWarm={onWarm} onDrawn={onDrawn} />
  if (!enabled || !capable) return warmup
  return (
    <>
    {warmup}
    <EffectComposer multisampling={4}>
      <Bloom mipmapBlur luminanceThreshold={1.08} luminanceSmoothing={0.2} intensity={0.35} />
      <Vignette darkness={0.28} offset={0.32} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
    </>
  )
}

/** Resolution at each quality step, best last. The lowest also drops post-processing. */
const sharpness = () => { const top = Math.min(1.75, window.devicePixelRatio || 1); return [Math.max(0.7, top * 0.62), Math.max(0.8, top * 0.78), top] }
/** Step down only when well short of what the browser offers, so a 30 fps energy-saver cap keeps full quality. */
const bounds = (): [number, number] => { const cap = Math.min(60, displayHz()); return [cap * 0.7, cap] }

export function HubScene({ onReady }: { onReady: () => void }) {
  const [tier, setTier] = useState(2)
  const [dpr] = useState(sharpness)
  const [warm, setWarm] = useState(false)
  const onWarm = useCallback(() => setWarm(true), [])
  useEffect(() => () => { ambience.crowned = false; ambience.glory = ambience.dim = 0; useHubStore.getState().leaveHub() }, [])
  return (
    <Canvas frameloop={warm ? 'always' : 'never'} shadows="percentage" dpr={dpr[tier]} camera={{ fov: 47, near: 0.1, far: 40, position: [0, 2.4, 5] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <PerformanceMonitor flipflops={3} bounds={bounds} onDecline={() => setTier(t => Math.max(0, t - 1))} />
      <CameraRig />
      <Lighting />
      <ArtPlate><Lounge /></ArtPlate>
      <Poufs />
      <Cctv />
      <StaticShadows />
      <Players />
      <Glory />
      <Projector />
      <Finish enabled={tier > 0} onWarm={onWarm} onDrawn={onReady} />
    </Canvas>
  )
}
