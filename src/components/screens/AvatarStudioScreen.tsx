import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { ArrowRight, Dices, Hand, Maximize2, Minimize2, RotateCcw, Square, Waves, type LucideIcon } from 'lucide-react'
import * as THREE from 'three'
import { BlobCharacter, createRig, poke, type BlobRig } from '../../avatar/BlobCharacter'
import { applyBrush } from '../../avatar/brush'
import { ACCESSORIES, EXPRESSIONS, FINISHES, HELD_PROPS, MOUTHS, PRESETS, SWATCHES, VERTEX_COUNT, generateRandomAvatar } from '../../avatar/randomize'
import { smoothLathe } from '../../scene/geometry'
import { StudioEnvironment } from '../../scene/StudioEnvironment'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'
import type { AvatarState, BlobFinish, SculptTool } from '../../types'

const TOOLS: [SculptTool, string, LucideIcon][] = [
  ['inflate', 'Inflate', Maximize2], ['pinch', 'Pinch', Minimize2], ['smooth', 'Smooth', Waves], ['flatten', 'Flatten', Square], ['grab', 'Grab', Hand],
]
const FINISH_LABEL: Record<BlobFinish, string> = { plush: 'Velvet Plush', jelly: 'Glossy Jelly', clay: 'Soft Clay' }
const LABEL: Record<string, string> = { halo: 'Dots aura', surprised: 'Oh' }
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function finishSample(finish: BlobFinish, color: string) {
  if (finish === 'jelly') return `radial-gradient(ellipse 22% 11% at 34% 27%, #fff 0 60%, transparent), radial-gradient(circle at 45% 30%, color-mix(in srgb, ${color} 55%, #fff), ${color} 48%, color-mix(in srgb, ${color} 62%, #4A2458))`
  if (finish === 'clay') return `radial-gradient(circle at 42% 28%, color-mix(in srgb, ${color} 80%, #fff), ${color} 58%, color-mix(in srgb, ${color} 74%, #4A2458))`
  return `repeating-radial-gradient(circle at 22% 130%, transparent 0 1.6px, rgba(255,255,255,0.24) 1.6px 2.4px), repeating-radial-gradient(circle at 84% -30%, transparent 0 1.8px, rgba(42,20,50,0.13) 1.8px 2.6px), radial-gradient(circle at 45% 30%, color-mix(in srgb, ${color} 74%, #fff), ${color} 60%, color-mix(in srgb, ${color} 80%, #4A2458))`
}

/** Keeps the blob centred in the space the panel leaves free. */
function StageCamera({ panel }: { panel: number }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    if (panel) cam.setViewOffset(size.width, size.height, panel / 2, 0, size.width, size.height)
    else cam.clearViewOffset()
    cam.fov = panel ? 27 : 31
    cam.updateProjectionMatrix()
  }, [camera, size, panel])
  return null
}

function Backdrop() {
  const sweep = useMemo(() => smoothLathe([[0.001, 0], [1.6, 0], [2.7, 0.04], [3.5, 0.55], [3.9, 1.7], [4, 4.5]], 64, 60), [])
  return <mesh geometry={sweep} position={[0, -0.075, 0]} receiveShadow><meshStandardMaterial color="#EAD3C0" roughness={0.95} side={THREE.DoubleSide} /></mesh>
}

function Turntable({ children }: { children: React.ReactNode }) {
  return (
    <group>
      <mesh position={[0, -0.034, 0]} receiveShadow castShadow><cylinderGeometry args={[0.56, 0.6, 0.066, 72]} /><meshPhysicalMaterial color="#5A2F69" roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.3} /></mesh>
      <mesh position={[0, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.555, 0.008, 10, 90]} /><meshStandardMaterial color="#D3A551" metalness={1} roughness={0.25} /></mesh>
      {children}
    </group>
  )
}

function Stage({ avatar, tool, size, strength, panel, onChange }: { avatar: AvatarState; tool: SculptTool; size: number; strength: number; panel: number; onChange: (d: number[]) => void }) {
  const rig = useRef<BlobRig>(null!)
  if (rig.current === null) rig.current = createRig()
  const orbit = useRef<{ enabled: boolean } | null>(null)
  const stroke = useRef<{ last: THREE.Vector3 } | null>(null)
  const latest = useRef(avatar.displacements)
  latest.current = avatar.displacements

  useFrame(({ pointer }) => { rig.current.gaze.set(pointer.x + panel / 1800, pointer.y).clampLength(0, 1) })
  const { finish, preset } = avatar
  useEffect(() => { poke(rig.current, 3.2) }, [finish, preset])

  useEffect(() => {
    const end = () => {
      if (!stroke.current) return
      stroke.current = null
      if (orbit.current) orbit.current.enabled = true
      poke(rig.current, 1.6)
    }
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end) }
  }, [])

  const dab = (e: ThreeEvent<PointerEvent>) => {
    const mesh = e.object as THREE.Mesh
    const point = mesh.worldToLocal(e.point.clone())
    const drag = point.clone().sub(stroke.current!.last)
    stroke.current!.last.copy(point)
    const from = latest.current.length === VERTEX_COUNT ? latest.current : new Array<number>(VERTEX_COUNT).fill(0)
    const next = applyBrush(mesh.geometry, from, { tool, point, drag, radius: size, strength })
    latest.current = next
    onChange(next)
  }

  const handlers = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      stroke.current = { last: (e.object as THREE.Mesh).worldToLocal(e.point.clone()) }
      if (orbit.current) orbit.current.enabled = false
      dab(e)
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => { if (stroke.current) dab(e) },
    onPointerOver: () => { document.body.style.cursor = 'crosshair' },
    onPointerOut: () => { document.body.style.cursor = '' },
  }
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  return (
    <>
      <StageCamera panel={panel} />
      <StudioEnvironment />
      <directionalLight position={[2.2, 3.6, 2.6]} intensity={2.1} color="#FFEBD0" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-1.4} shadow-camera-right={1.4} shadow-camera-top={1.4} shadow-camera-bottom={-1.4} shadow-radius={7} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <directionalLight position={[-3, 1.8, -2.2]} intensity={1.5} color="#E9B7D4" />
      <hemisphereLight args={['#FFF2E0', '#C98FA0', 0.75]} />
      <Backdrop />
      <Turntable><BlobCharacter avatar={avatar} quality="stage" rig={rig} handlers={handlers} /></Turntable>
      <ContactShadows position={[0, 0.002, 0]} scale={1.3} far={0.5} blur={2.2} opacity={0.55} resolution={256} color="#210B28" />
      <OrbitControls ref={orbit as never} makeDefault enablePan={false} minDistance={2.2} maxDistance={4} minPolarAngle={0.7} maxPolarAngle={1.52} target={[0, 0.4, 0]} />
    </>
  )
}

function usePanelWidth() {
  const [panel, setPanel] = useState(() => (window.innerWidth > 860 ? 376 : 0))
  useEffect(() => {
    const on = () => setPanel(window.innerWidth > 860 ? 376 : 0)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return panel
}

export default function AvatarStudioScreen() {
  const user = useAuthStore(s => s.user)!
  const saveAvatar = useAuthStore(s => s.saveAvatar)
  const finishOnboarding = useAuthStore(s => s.finishOnboarding)
  const setScreen = useAppStore(s => s.setScreen)
  const [avatar, setAvatar] = useState<AvatarState>(user.avatar)
  const [tool, setTool] = useState<SculptTool>('inflate')
  const [size, setSize] = useState(0.24)
  const [strength, setStrength] = useState(0.4)
  const panel = usePanelWidth()
  const patch = (p: Partial<AvatarState>) => setAvatar(a => ({ ...a, ...p }))
  const sculpt = useCallback((displacements: number[]) => setAvatar(a => ({ ...a, displacements })), [])

  function group<K extends 'preset' | 'expression' | 'mouthStyle' | 'accessory' | 'prop'>(label: string, key: K, options: readonly AvatarState[K][], extra?: Partial<AvatarState>) {
    return (
      <div role="group" aria-label={label}>
        <span className="label">{label}</span>
        <div className="choices">
          {options.map(o => (
            <button key={o} type="button" className="choice" aria-pressed={avatar[key] === o} onClick={() => patch({ [key]: o, ...extra })}>
              {LABEL[o] ?? title(o)}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <main className="studio">
      <div className="studio-stage">
        <Canvas shadows="percentage" dpr={[1, 2]} camera={{ position: [0.3, 0.78, 3.2], fov: 27 }} gl={{ toneMappingExposure: 0.98 }}>
          <Stage avatar={avatar} tool={tool} size={size} strength={strength} panel={panel} onChange={sculpt} />
        </Canvas>
      </div>
      <header className="studio-title">
        <h1>{user.onboarded ? 'Reshape your blob' : 'First, make yourself'}</h1>
        <p>Press and drag on the blob to sculpt it. Drag anywhere else to turn the table.</p>
      </header>

      <div className="studio-dock paper">
        <div className="studio-tools" role="group" aria-label="Sculpting tools">
          {TOOLS.map(([id, label, Icon]) => (
            <button key={id} type="button" className="tool" aria-pressed={tool === id} onClick={() => setTool(id)}><Icon size={17} aria-hidden />{label}</button>
          ))}
          <button type="button" className="tool" onClick={() => patch({ displacements: [] })}><RotateCcw size={17} aria-hidden />Reset</button>
        </div>
        <div className="studio-sliders">
          <label>Brush<input type="range" min={0.1} max={0.42} step={0.01} value={size} onChange={e => setSize(+e.target.value)} /></label>
          <label>Strength<input type="range" min={0.1} max={1} step={0.05} value={strength} onChange={e => setStrength(+e.target.value)} /></label>
        </div>
      </div>

      <aside className="studio-panel paper" aria-label="Character options">
        <div className="studio-scroll">
          <section>
            <span className="label">Finish</span>
            <div className="finishes">
              {FINISHES.map(f => (
                <button key={f} type="button" className="finish" aria-pressed={avatar.finish === f} onClick={() => patch({ finish: f })}>
                  <i style={{ background: finishSample(f, avatar.color) }} /><span>{FINISH_LABEL[f]}</span>
                </button>
              ))}
            </div>
          </section>
          <section>
            <span className="label">Colour</span>
            <div className="swatches">
              {SWATCHES.map(c => <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={avatar.color.toLowerCase() === c.toLowerCase()} onClick={() => patch({ color: c })} />)}
              <span className="swatch custom"><input type="color" value={avatar.color} aria-label="Custom colour" onChange={e => patch({ color: e.target.value })} /></span>
            </div>
          </section>
          <section>{group('Shape', 'preset', PRESETS, { displacements: [] })}</section>
          <section>{group('Expression', 'expression', EXPRESSIONS)}</section>
          <section>{group('Mouth', 'mouthStyle', MOUTHS)}</section>
          <section>{group('Wearing', 'accessory', ACCESSORIES)}</section>
          <section>
            {group('Holding', 'prop', HELD_PROPS)}
            <button type="button" className="choice" style={{ marginTop: 14 }} aria-pressed={avatar.hasBlush} onClick={() => patch({ hasBlush: !avatar.hasBlush })}>Blush cheeks</button>
          </section>
        </div>
        <div className="studio-actions">
          <button type="button" className="btn line" onClick={() => setAvatar(generateRandomAvatar())}><Dices size={17} aria-hidden />Randomize</button>
          <button type="button" className="btn accent" onClick={() => { saveAvatar(avatar); setScreen('home') }}>Save & Enter Home <ArrowRight size={17} aria-hidden /></button>
          <button type="button" className="link" style={{ justifySelf: 'center' }} onClick={() => { finishOnboarding(); setScreen('home') }}>Skip to Home without saving</button>
        </div>
      </aside>
    </main>
  )
}

