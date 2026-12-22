import * as THREE from 'three'
import { once } from '../lib/procedural'
import { knitNormal } from '../avatar/Props'
import { reeding, velvet, wood, wornVelvet, type Surface } from './textures'

export type RimId = 'table' | 'banquette' | 'settee'
export const rims: Record<RimId, { value: number }> = { table: { value: 0 }, banquette: { value: 0 }, settee: { value: 0 } }

/** Adds a warm fresnel edge that <Hotspots> fades in while the piece is hovered. */
export function withRim<T extends THREE.Material>(material: T, id: RimId): T {
  const m = material.clone() as T
  m.onBeforeCompile = shader => {
    shader.uniforms.uRim = rims[id]
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRim;')
      .replace('#include <opaque_fragment>', 'outgoingLight += uRim * vec3( 1.0, 0.66, 0.28 ) * ( 0.05 + 1.5 * pow( 1.0 - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 2.4 ) );\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'rim'
  return m
}

const scaled = (s: Surface, x: number, y = x): Surface => {
  const copy = (t: THREE.Texture) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c }
  return { map: copy(s.map), normalMap: copy(s.normalMap), roughnessMap: copy(s.roughnessMap) }
}

/** Keeps the tile seam out at the edges of a piece modelled around the origin. */
const centred = (s: Surface) => { for (const t of Object.values(s) as THREE.Texture[]) t.offset.set(0.5, 0.5); return s }

export const brass = once(() => new THREE.MeshStandardMaterial({ color: '#CE9C4C', metalness: 1, roughness: 0.27, envMapIntensity: 1.5 }))
export const agedBrass = once(() => new THREE.MeshStandardMaterial({ color: '#A87C3A', metalness: 0.95, roughness: 0.42, envMapIntensity: 1.3 }))
export const plumWood = once(() => new THREE.MeshPhysicalMaterial({ ...scaled(wood(), 1), color: '#D9B8DC', clearcoat: 0.35, clearcoatRoughness: 0.35 }))
export const reeded = (x: number, y = 1) => new THREE.MeshPhysicalMaterial({ ...scaled(reeding(), x, y), color: '#D8B9DC', clearcoat: 0.25, clearcoatRoughness: 0.4 })
export const cream = once(() => new THREE.MeshStandardMaterial({ color: '#EBDCC4', roughness: 0.8 }))
export const paperMat = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.85 })

export const oliveVelvet = once(() => new THREE.MeshPhysicalMaterial({
  ...scaled(velvet(), 1), color: '#8C8438', vertexColors: true, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color('#D8CF7A'), normalScale: new THREE.Vector2(0.6, 0.6),
}))
export const tornVelvet = once(() => new THREE.MeshPhysicalMaterial({
  ...centred(scaled(wornVelvet(), 0.36)), color: '#D8D2C0', vertexColors: true, sheen: 0.55, sheenRoughness: 0.7, sheenColor: new THREE.Color('#C8BD74'), side: THREE.DoubleSide,
}))
export const knit = (color: string, x = 5, y = 3) => {
  const normalMap = knitNormal().clone()
  normalMap.repeat.set(x, y)
  normalMap.needsUpdate = true
  return new THREE.MeshPhysicalMaterial({ color, normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.95, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.5), side: THREE.DoubleSide })
}
export const foliage = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }))
export const ceramic = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2 })
export const amberGlass = once(() => new THREE.MeshPhysicalMaterial({ color: '#FFD08A', emissive: '#FFA640', emissiveIntensity: 1.5, roughness: 0.22, clearcoat: 1, transparent: true, opacity: 0.94 }))
