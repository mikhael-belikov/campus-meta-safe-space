import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fbm, makeCanvas, normalTexture, once, softDot, toTexture } from '../lib/procedural'
import { cushionGeometry, displace, lathe, leafGeometry, merge, smoothLathe, smoothNormals, taperedTube, tinted, transformed, type V3 } from '../scene/geometry'
import type { Accessory as AccessoryId, HeldProp as HeldPropId } from '../types'
import type { Anchors } from './geometry'

export const knitNormal = once(() => {
  const size = 256, rows = 8
  const h = new Float32Array(size * size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * rows, v = (y / size) * rows
    const cx = (u % 1) - 0.5, slant = (v + Math.abs(cx) * 0.9) % 1
    h[y * size + x] = Math.sqrt(Math.max(0, 1 - (Math.abs(cx) - 0.24) ** 2 * 16)) * Math.sin(slant * Math.PI) ** 0.6
  }
  return normalTexture(h, size, 9)
})

const mats = once(() => {
  const knit = (color: string, repeat: [number, number]) => {
    const n = knitNormal().clone()
    n.repeat.set(...repeat)
    return new THREE.MeshPhysicalMaterial({
      color, roughness: 0.95, normalMap: n, normalScale: new THREE.Vector2(1.1, 1.1), sheen: 1, sheenRoughness: 0.6,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.4),
    })
  }
  const felt = (color: string) => new THREE.MeshPhysicalMaterial({
    color, roughness: 0.95, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.45),
    normalMap: normalTexture(fbm(128, 16, 3, 6), 128, 2, { repeat: [3, 3] }),
  })
  return {
    brass: new THREE.MeshStandardMaterial({ color: '#F0C062', metalness: 0.92, roughness: 0.27, emissive: '#8A5410', emissiveIntensity: 0.32 }),
    gold: new THREE.MeshStandardMaterial({ color: '#EDB03A', metalness: 0.8, roughness: 0.4, emissive: '#C9821A', emissiveIntensity: 0.34, side: THREE.DoubleSide }),
    leaf: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide }),
    painted: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
    beanie: knit('#5E7F56', [7, 2]), brim: knit('#E4A832', [16, 1]),
    beret: felt('#A5322F'), pom: felt('#E9C46A'), bow: felt('#B64234'),
    shell: new THREE.MeshPhysicalMaterial({ color: '#4A2458', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    cushion: felt('#E8C9A0'),
    tortoise: new THREE.MeshPhysicalMaterial({ color: '#5A2A14', roughness: 0.18, clearcoat: 1 }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.13, roughness: 0.02, clearcoat: 1, depthWrite: false }),
    ruby: new THREE.MeshPhysicalMaterial({ color: '#C2304A', roughness: 0.08, clearcoat: 1 }),
    terracotta: new THREE.MeshStandardMaterial({ color: '#B96A46', roughness: 0.85 }),
    tea: new THREE.MeshPhysicalMaterial({ color: '#C58A52', roughness: 0.15, clearcoat: 1 }),
    steam: new THREE.SpriteMaterial({ map: softDot(), color: '#fff6e8', transparent: true, opacity: 0.2, depthWrite: false }),
    laptop: new THREE.MeshStandardMaterial({ color: '#D9CFC4', metalness: 0.6, roughness: 0.35 }),
  }
})

const sproutGeo = once(() => merge([
  tinted(taperedTube([[0, -0.02, 0], [0.006, 0.05, 0], [-0.004, 0.105, 0.004]], t => 0.011 - t * 0.003, 12, 8), '#6B9C4B'),
  tinted(transformed(leafGeometry({ length: 0.135, width: 0.1, bend: 0.55, shape: 'round' }), [0, 0.1, 0], [-0.55, 1.15, 0]), '#7DB457'),
  tinted(transformed(leafGeometry({ length: 0.11, width: 0.084, bend: 0.5, shape: 'round' }), [0, 0.1, 0], [-0.75, -1.3, 0]), '#93C766'),
]))

const crownGeo = once(() => {
  const band = new THREE.CylinderGeometry(0.128, 0.11, 0.09, 60, 6, true)
  displace(band, p => {
    const t = (p.y + 0.045) / 0.09
    const point = Math.abs(((Math.atan2(p.z, p.x) / (Math.PI * 2)) * 5 + 5) % 1 - 0.5) * 2
    p.y += t * t * (point ** 1.4 * 0.062 - 0.02)
  })
  smoothNormals(band)
  const parts = [band, transformed(new THREE.TorusGeometry(0.111, 0.011, 10, 48), [0, -0.045, 0], [Math.PI / 2, 0, 0])]
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    parts.push(transformed(new THREE.SphereGeometry(0.015, 12, 10), [Math.cos(a) * 0.13, 0.092, Math.sin(a) * 0.13]))
  }
  return merge(parts)
})

const beretGeo = once(() => {
  const g = smoothLathe([[0.13, -0.025], [0.16, -0.018], [0.225, 0.008], [0.222, 0.05], [0.12, 0.092], [0.001, 0.1]], 40)
  return smoothNormals(displace(g, p => { p.y += Math.sin(Math.atan2(p.z, p.x) * 3) * 0.006 * (Math.hypot(p.x, p.z) / 0.2) }))
})

const beanieGeo = once(() => {
  const g = smoothLathe([[0.216, 0], [0.214, 0.09], [0.176, 0.175], [0.09, 0.228], [0.001, 0.24]], 96)
  return smoothNormals(displace(g, p => {
    const a = Math.atan2(p.z, p.x), k = 1 + Math.abs(Math.sin(a * 11)) * 0.05
    p.x *= k
    p.z *= k
  }))
})
const brimGeo = once(() => {
  const g = new THREE.TorusGeometry(0.212, 0.036, 14, 110).rotateX(Math.PI / 2).scale(1, 1.25, 1)
  return smoothNormals(displace(g, p => {
    const k = 1 + Math.abs(Math.sin(Math.atan2(p.z, p.x) * 22)) * 0.035
    p.x *= k
    p.z *= k
  }))
})

const bowGeo = once(() => {
  const wing = displace(cushionGeometry({ size: [0.1, 0.085, 0.034], round: 0.016, puff: 0.008, detail: [10, 8, 4] }), p => {
    p.y *= 0.42 + ((p.x + 0.05) / 0.1) * 0.75
  })
  return merge([
    smoothNormals(transformed(wing, [0.058, 0, 0])), smoothNormals(transformed(wing, [-0.058, 0, 0], [0, Math.PI, 0])),
    cushionGeometry({ size: [0.036, 0.044, 0.044], round: 0.015, puff: 0.003, detail: [6, 6, 6] }),
  ])
})

const bookGeo = once(() => {
  const parts = [
    tinted(new THREE.BoxGeometry(0.17, 0.21, 0.012), '#4A2458'),
    tinted(transformed(new THREE.BoxGeometry(0.158, 0.2, 0.018), [0.003, 0, -0.012]), '#F6EAD6'),
    tinted(transformed(new THREE.BoxGeometry(0.17, 0.21, 0.006), [0, 0, -0.024]), '#4A2458'),
    tinted(transformed(new THREE.CircleGeometry(0.036, 20), [0.008, 0.03, 0.0068]), '#E8BC4E'),
    tinted(transformed(new THREE.PlaneGeometry(0.08, 0.008), [0.008, -0.045, 0.0068]), '#F5ECE0'),
    tinted(transformed(new THREE.PlaneGeometry(0.052, 0.006), [0.008, -0.062, 0.0068]), '#E98A9C'),
  ]
  for (let i = 0; i < 8; i++) parts.push(tinted(transformed(new THREE.TorusGeometry(0.014, 0.0026, 6, 14), [-0.083, -0.084 + i * 0.024, -0.01], [Math.PI / 2, 0, 0]), '#C99C4E'))
  return merge(parts)
})
const pencilGeo = once(() => merge([
  tinted(new THREE.CylinderGeometry(0.0085, 0.0085, 0.15, 6), '#E4A832'),
  tinted(transformed(new THREE.ConeGeometry(0.0085, 0.024, 6), [0, 0.087, 0]), '#F0D9B0'),
  tinted(transformed(new THREE.ConeGeometry(0.0034, 0.009, 6), [0, 0.0955, 0]), '#2A1432'),
  tinted(transformed(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 8), [0, -0.083, 0]), '#E2647C'),
]))

const kulhadGeo = once(() => lathe([[0.001, 0], [0.034, 0], [0.037, 0.01], [0.046, 0.06], [0.054, 0.098], [0.057, 0.104], [0.054, 0.107], [0.048, 0.1], [0.042, 0.06], [0.034, 0.016], [0.001, 0.014]], 28))

const cardTexture = once(() => {
  const { canvas, ctx } = makeCanvas(512, 256)
  const inks = ['#B64234', '#E8BC4E', '#486043', '#4A2458']
  inks.forEach((ink, i) => {
    ctx.save()
    ctx.translate(i * 128, 0)
    ctx.fillStyle = '#F8F0E2'
    ctx.fillRect(0, 0, 128, 256)
    ctx.fillStyle = ink
    ctx.fillRect(10, 10, 108, 236)
    ctx.translate(64, 128)
    ctx.rotate(-0.5)
    ctx.fillStyle = '#F8F0E2'
    ctx.beginPath()
    ctx.ellipse(0, 0, 38, 78, 0, 0, 7)
    ctx.fill()
    ctx.rotate(0.5)
    ctx.fillStyle = ink
    ctx.font = '700 76px Fraunces, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(['A', '7', 'D', '2'][i], 0, 4)
    ctx.restore()
  })
  return toTexture(canvas, { srgb: true })
})
const cardGeos = once(() => [0, 1, 2, 3].map(i => {
  const g = new THREE.PlaneGeometry(0.085, 0.13)
  const uv = g.attributes.uv
  for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i) / 4)
  return g
}))
const cardMat = once(() => new THREE.MeshStandardMaterial({ map: cardTexture(), roughness: 0.5, side: THREE.DoubleSide }))

const lidMat = once(() => {
  const { canvas, ctx } = makeCanvas(512, 340)
  ctx.fillStyle = '#CFC4B8'
  ctx.fillRect(0, 0, 512, 340)
  const disc = (x: number, y: number, r: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill() }
  disc(120, 105, 62, '#F8F0E2')
  disc(120, 105, 54, '#E98A9C')
  disc(102, 96, 7, '#2A1432')
  disc(138, 96, 7, '#2A1432')
  ctx.strokeStyle = '#2A1432'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(120, 108, 14, 0.2, Math.PI - 0.2)
  ctx.stroke()
  ctx.save()
  ctx.translate(345, 110)
  ctx.rotate(-0.12)
  ctx.fillStyle = '#4A2458'
  ctx.fillRect(-100, -42, 200, 84)
  ctx.fillStyle = '#F8F0E2'
  ctx.font = '700 58px Fraunces, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('ADDA', 0, 4)
  ctx.restore()
  disc(430, 255, 44, '#E8BC4E')
  disc(230, 250, 34, '#486043')
  ctx.save()
  ctx.translate(95, 250)
  ctx.rotate(0.2)
  ctx.fillStyle = '#B64234'
  ctx.fillRect(-46, -28, 92, 56)
  ctx.restore()
  return new THREE.MeshStandardMaterial({ map: toTexture(canvas, { srgb: true, clamp: true }), roughness: 0.42, metalness: 0.15 })
})

/** Height at which the head is about `radius` wide, so hats rest where they would fit. */
function hatSeat(anchors: Anchors, radius: number) {
  for (let y = anchors.top.y - 0.005; y > 0; y -= 0.008) if (anchors.halfWidth(y) >= radius) return y
  return anchors.top.y - 0.05
}

function Sway({ children, position, amount = 0.09 }: { children: React.ReactNode; position: V3; amount?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.7) * amount
    ref.current.rotation.x = Math.cos(clock.elapsedTime * 1.3) * amount * 0.5
  })
  return <group ref={ref} position={position}>{children}</group>
}

const AURA = ['#E8BC4E', '#E98A9C', '#8FD3C1', '#9DB4FF', '#F5ECE0']

function DotsAura({ y }: { y: number }) {
  const ref = useRef<THREE.Group>(null)
  const geo = useMemo(() => new THREE.SphereGeometry(1, 14, 12), [])
  const materials = useMemo(() => AURA.map(c => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.5, roughness: 0.2, clearcoat: 1 })), [])
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.y = clock.elapsedTime * 0.55
    ref.current.children.forEach((c, i) => { c.position.y = Math.sin(clock.elapsedTime * 2 + i * 1.3) * 0.022 })
  })
  return (
    <group position={[0, y, 0]} rotation={[0.16, 0, 0.08]}>
      <group ref={ref}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2
          return <mesh key={i} geometry={geo} material={materials[i % AURA.length]} position={[Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24]} scale={0.017 + (i % 3) * 0.0055} castShadow />
        })}
      </group>
    </group>
  )
}

function Headphones({ anchors }: { anchors: Anchors }) {
  const m = mats()
  const { band, w } = useMemo(() => {
    const w = anchors.halfWidth(0.03) + 0.022
    const top = Math.min(anchors.top.y, 0.42) + 0.045
    const pts = Array.from({ length: 15 }, (_, i): V3 => {
      const a = Math.PI - (i / 14) * Math.PI
      return [Math.cos(a) * w * (1 + Math.sin(a) * 0.04), 0.03 + Math.sin(a) ** 0.8 * (top - 0.03), 0]
    })
    return { band: taperedTube(pts, t => 0.013 + Math.sin(t * Math.PI) * 0.009, 48, 10), w }
  }, [anchors])
  return (
    <group>
      <mesh geometry={band} material={m.shell} castShadow />
      {[-1, 1].map(s => (
        <group key={s} position={[w * s, 0.02, 0]} rotation={[0, 0, (s * -Math.PI) / 2]}>
          <mesh material={m.cushion} position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.062, 0.026, 12, 28]} /></mesh>
          <mesh material={m.shell} position={[0, 0.016, 0]} castShadow><cylinderGeometry args={[0.062, 0.078, 0.036, 32]} /></mesh>
          <mesh material={m.brass} position={[0, 0.036, 0]}><cylinderGeometry args={[0.036, 0.036, 0.006, 24]} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Glasses({ anchors, lift }: { anchors: Anchors; lift: number }) {
  const m = mats()
  const { eyeL, eyeR } = anchors
  const y = (eyeL.position.y + eyeR.position.y) / 2, z = anchors.faceZ + lift + 0.034
  const x = Math.abs(eyeR.position.x) + 0.004
  const temples = useMemo(() => {
    const w = anchors.halfWidth(y) + lift * 0.6
    return [-1, 1].map(s => taperedTube([[s * (x + 0.062), y + 0.012, z - 0.004], [s * (w * 0.93), y + 0.02, z * 0.55], [s * w, y + 0.02, 0]], () => 0.006, 16, 6))
  }, [anchors, x, y, z, lift])
  return (
    <group>
      {[-1, 1].map(s => (
        <group key={s} position={[s * x, y, z]} rotation={[0, s * 0.2, 0]}>
          <mesh material={m.tortoise} castShadow><torusGeometry args={[0.067, 0.0095, 12, 40]} /></mesh>
          <mesh material={m.lens} renderOrder={3}><circleGeometry args={[0.064, 32]} /></mesh>
        </group>
      ))}
      <mesh material={m.brass} position={[0, y + 0.012, z + 0.006]}><torusGeometry args={[Math.max(0.012, x - 0.067), 0.0055, 8, 16, Math.PI]} /></mesh>
      {temples.map((g, i) => <mesh key={i} geometry={g} material={m.tortoise} />)}
    </group>
  )
}

export function Accessory({ id, anchors, lift }: { id: AccessoryId; anchors: Anchors; lift: number }) {
  const m = mats()
  const top = anchors.top
  const seat = hatSeat(anchors, 0.195)
  switch (id) {
    case 'sprout': return <Sway position={[top.x, top.y, top.z]}><mesh geometry={sproutGeo()} material={m.leaf} castShadow /></Sway>
    case 'crown':
      return (
        <group position={[0, hatSeat(anchors, 0.1) + 0.045 + lift * 0.6, 0]} rotation={[-0.06, 0.3, 0.1]}>
          <mesh geometry={crownGeo()} material={m.gold} castShadow />
          <mesh material={m.ruby} position={[0, 0.0, 0.122]} scale={[1, 1.25, 0.6]}><icosahedronGeometry args={[0.017, 1]} /></mesh>
        </group>
      )
    case 'glasses': return <Glasses anchors={anchors} lift={lift} />
    case 'beret':
      return (
        <group position={[-0.03, hatSeat(anchors, 0.135) + 0.012 + lift * 0.4, -0.015]} rotation={[-0.14, 0, 0.24]}>
          <mesh geometry={beretGeo()} material={m.beret} castShadow />
          <mesh material={m.beret} position={[0, 0.108, 0]}><capsuleGeometry args={[0.0075, 0.022, 4, 8]} /></mesh>
        </group>
      )
    case 'beanie':
      return (
        <group position={[0, seat, 0]} rotation={[-0.03, 0, 0.05]}>
          <mesh geometry={beanieGeo()} material={m.beanie} scale={[1, Math.max(1, (top.y - seat + 0.05) / 0.2), 1]} castShadow />
          <mesh geometry={brimGeo()} material={m.brim} castShadow />
          <mesh material={m.pom} position={[0, 0.265 * Math.max(1, (top.y - seat + 0.05) / 0.2), 0]} castShadow><icosahedronGeometry args={[0.052, 4]} /></mesh>
        </group>
      )
    case 'headphones': return <Headphones anchors={anchors} />
    case 'bowtie':
      return (
        <group position={anchors.chest.position} quaternion={anchors.chest.quaternion}>
          <mesh geometry={bowGeo()} material={m.bow} position={[0, 0, lift + 0.014]} castShadow />
        </group>
      )
    case 'halo': return <DotsAura y={top.y + 0.1} />
    default: return null
  }
}

function Steam({ y }: { y: number }) {
  const ref = useRef<THREE.Group>(null)
  const m = mats()
  useFrame(({ clock }) => {
    ref.current?.children.forEach((s, i) => {
      const t = (clock.elapsedTime * 0.35 + i / 3) % 1
      s.position.set(Math.sin(t * 5 + i) * 0.012, y + t * 0.14, 0)
      s.scale.setScalar((0.03 + t * 0.05) * Math.sin(t * Math.PI))
    })
  })
  return <group ref={ref}>{[0, 1, 2].map(i => <sprite key={i} material={m.steam} />)}</group>
}

export function ChaiCup({ steam = true }: { steam?: boolean }) {
  const m = mats()
  return (
    <group>
      <mesh geometry={kulhadGeo()} material={m.terracotta} castShadow />
      <mesh material={m.tea} position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.049, 24]} /></mesh>
      {steam && <Steam y={0.11} />}
    </group>
  )
}

export function CardFan({ spread = 0.3 }: { spread?: number }) {
  return (
    <group>
      {cardGeos().map((g, i) => {
        const a = (1.5 - i) * spread
        return <mesh key={i} geometry={g} material={cardMat()} position={[Math.sin(-a) * 0.07, Math.cos(a) * 0.07, i * 0.004]} rotation={[0, 0, a]} castShadow />
      })}
    </group>
  )
}

export function Sketchbook({ pencil = true }: { pencil?: boolean }) {
  const m = mats()
  return (
    <group>
      <mesh geometry={bookGeo()} material={m.painted} castShadow />
      {pencil && <mesh geometry={pencilGeo()} material={m.painted} position={[0.105, 0.02, 0.012]} rotation={[0, 0, -0.28]} castShadow />}
    </group>
  )
}

export function HeldProp({ id, anchors, lift }: { id: HeldPropId; anchors: Anchors; lift: number }) {
  const m = mats()
  const { handL, handR } = anchors
  const z = Math.max(handL.position.z, handR.position.z) + lift
  switch (id) {
    case 'sketchbook': return <group position={[handR.position.x - 0.01, -0.165, z + 0.045]} rotation={[-0.18, 0.12, -0.1]}><Sketchbook /></group>
    case 'chai': return <group position={[handR.position.x - 0.03, -0.215, z + 0.055]}><ChaiCup /></group>
    case 'cards': return <group position={[handR.position.x - 0.01, -0.2, z + 0.045]} rotation={[-0.15, 0.1, -0.1]}><CardFan /></group>
    case 'laptop':
      return (
        <group position={[0, -0.272, z + 0.07]}>
          <mesh material={m.laptop} castShadow><boxGeometry args={[0.28, 0.012, 0.18]} /></mesh>
          <mesh material={lidMat()} position={[0, 0.082, 0.112]} rotation={[0.28, 0, 0]} castShadow><boxGeometry args={[0.28, 0.17, 0.008]} /></mesh>
        </group>
      )
    default: return null
  }
}
