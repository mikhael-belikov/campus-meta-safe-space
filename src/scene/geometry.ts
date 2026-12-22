import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V3 = [number, number, number]

/** Averages normals of coincident vertices so UV seams do not show as creases. */
export function smoothNormals(geo: THREE.BufferGeometry) {
  geo.computeVertexNormals()
  const pos = geo.attributes.position, nor = geo.attributes.normal
  const sums = new Map<string, THREE.Vector3>()
  const keys: string[] = []
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 5000)},${Math.round(pos.getY(i) * 5000)},${Math.round(pos.getZ(i) * 5000)}`
    keys.push(key)
    v.fromBufferAttribute(nor, i)
    const s = sums.get(key)
    if (s) s.add(v)
    else sums.set(key, v.clone())
  }
  for (let i = 0; i < pos.count; i++) {
    v.copy(sums.get(keys[i])!).normalize()
    nor.setXYZ(i, v.x, v.y, v.z)
  }
  nor.needsUpdate = true
  return geo
}

export function displace(geo: THREE.BufferGeometry, fn: (p: THREE.Vector3, i: number) => void) {
  const pos = geo.attributes.position
  const p = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    fn(p, i)
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  pos.needsUpdate = true
  return geo
}

/** A tube whose radius varies along its length: stems, tendrils, cabriole legs. */
export function taperedTube(points: V3[], radius: (t: number) => number, segments = 40, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
  const geo = new THREE.TubeGeometry(curve, segments, 1, radial, false)
  const pos = geo.attributes.position
  const centre = new THREE.Vector3(), p = new THREE.Vector3()
  for (let i = 0; i <= segments; i++) {
    curve.getPointAt(i / segments, centre)
    const r = radius(i / segments)
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      p.fromBufferAttribute(pos, k).sub(centre).multiplyScalar(r).add(centre)
      pos.setXYZ(k, p.x, p.y, p.z)
    }
  }
  return smoothNormals(geo)
}

interface LeafOptions { length: number; width: number; bend?: number; fold?: number; shape?: 'lance' | 'heart' | 'round'; small?: boolean }

/** A leaf blade growing along +Z from the origin, arching down by `bend`. */
export function leafGeometry({ length, width, bend = 0.4, fold = 0.25, shape = 'lance', small }: LeafOptions) {
  const geo = small ? new THREE.PlaneGeometry(1, 1, 4, 5) : new THREE.PlaneGeometry(1, 1, 6, 10)
  const profile = {
    lance: (t: number) => Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - t * 0.15),
    heart: (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.46)), 0.62) * (1.05 - t * 0.25),
    round: (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.6),
  }[shape]
  displace(geo, p => {
    const t = p.y + 0.5, side = p.x * 2
    const half = Math.max(profile(t), 0.02) * width * 0.5
    const angle = bend * t
    p.set(side * half, (1 - Math.cos(side * 1.4)) * half * fold * 1.3 + Math.sin(t * 16 + side * 2) * half * 0.045 * Math.abs(side) - Math.sin(angle) * t * length * 0.7, Math.cos(angle * 0.8) * t * length)
  })
  return smoothNormals(geo)
}

interface CushionOptions {
  size: V3
  round?: number
  puff?: number
  detail?: V3
  tile?: number
  /** Dimples pressed into the top face: x, z, depth, radius. */
  tufts?: [number, number, number, number][]
}

/** A pillowy rounded box centred on the origin, with UVs in world units. */
export function cushionGeometry({ size: [w, h, d], round = 0.08, puff = 0.05, detail = [20, 6, 14], tile = 0.5, tufts = [] }: CushionOptions) {
  const geo = new THREE.BoxGeometry(w, h, d, ...detail)
  const uv = geo.attributes.uv, nor = geo.attributes.normal
  const inner = new THREE.Vector3(w / 2 - round, h / 2 - round, d / 2 - round)
  const core = new THREE.Vector3(), dir = new THREE.Vector3()
  // Baked occlusion: creases between cushions and their undersides go darker.
  const shade = new Float32Array(geo.attributes.position.count * 3)
  displace(geo, (p, i) => {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i))
    if (ny > 0.5) uv.setXY(i, p.x / tile, p.z / tile)
    else if (nx > 0.5) uv.setXY(i, p.z / tile, p.y / tile)
    else uv.setXY(i, p.x / tile, p.y / tile)
    const u = p.x / (w / 2), v = p.y / (h / 2), s = p.z / (d / 2)
    const edge = [Math.abs(u), Math.abs(v), Math.abs(s)].sort((a, b) => b - a)[1]
    const ao = (1 - 0.5 * THREE.MathUtils.smoothstep(nx > 0.5 ? 1 : Math.abs(u), 0.72, 1)) * (0.7 + 0.3 * THREE.MathUtils.smoothstep(v, -1, 0.2)) * (1 - 0.06 * edge)
    shade.fill(ao, i * 3, i * 3 + 3)
    core.copy(p).clamp(inner.clone().negate(), inner)
    dir.copy(p).sub(core)
    if (dir.lengthSq() > 0) p.copy(core).addScaledVector(dir.normalize(), round)
    p.y += v * puff * (1 - u * u * u * u) * (1 - s * s * s * s)
    p.x += u * puff * 0.35 * (1 - v * v) * (1 - s * s)
    p.z += s * puff * 0.5 * (1 - v * v) * (1 - u * u * u * u)
    if (v > 0.2) for (const [tx, tz, depth, r] of tufts) {
      const dip = Math.exp(-((p.x - tx) ** 2 + (p.z - tz) ** 2) / (r * r))
      p.y -= depth * dip
      for (let c = 0; c < 3; c++) shade[i * 3 + c] *= 1 - dip * 0.45
    }
  })
  geo.setAttribute('color', new THREE.BufferAttribute(shade, 3))
  return smoothNormals(geo)
}

/** Wraps x along a circle of `radius` about the origin; z becomes outward distance. */
export function bendAlongArc(geo: THREE.BufferGeometry, radius: number) {
  displace(geo, p => {
    const a = p.x / radius, r = radius + p.z
    p.set(Math.sin(a) * r, p.y, Math.cos(a) * r - radius)
  })
  return smoothNormals(geo)
}

/** Pointed Art Nouveau arch standing on y = 0. */
export function archShape(width: number, spring: number, apex: number, into: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const h = width / 2
  into.moveTo(-h * 0.92, 0)
  into.bezierCurveTo(-h * 0.94, spring * 0.4, -h, spring * 0.7, -h, spring)
  into.bezierCurveTo(-h, spring + (apex - spring) * 0.62, -h * 0.34, apex - (apex - spring) * 0.2, 0, apex)
  into.bezierCurveTo(h * 0.34, apex - (apex - spring) * 0.2, h, spring + (apex - spring) * 0.62, h, spring)
  into.bezierCurveTo(h, spring * 0.7, h * 0.94, spring * 0.4, h * 0.92, 0)
  into.closePath()
  return into
}

export function transformed(geo: THREE.BufferGeometry, position: V3 = [0, 0, 0], rotation: V3 = [0, 0, 0], scale: V3 | number = 1) {
  const s = typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : new THREE.Vector3(...scale)
  return geo.clone().applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), s,
  ))
}

export function tinted(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const c = new THREE.Color(color)
  const data = new Float32Array(geo.attributes.position.count * 3)
  for (let i = 0; i < data.length; i += 3) data.set([c.r, c.g, c.b], i)
  geo.setAttribute('color', new THREE.BufferAttribute(data, 3))
  return geo
}

export function merge(parts: THREE.BufferGeometry[]) {
  const flat = parts.map(p => (p.index ? p.toNonIndexed() : p))
  const names = ['position', 'normal', 'uv', ...(flat.every(g => g.attributes.color) ? ['color'] : [])]
  for (const g of flat) for (const name of Object.keys(g.attributes)) if (!names.includes(name)) g.deleteAttribute(name)
  const out = mergeGeometries(flat)
  if (!out) throw new Error('Could not merge geometries')
  return out
}

export const lathe = (profile: [number, number][], segments = 48) =>
  new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments)

/** Smooth lathe through a handful of control points. */
export function smoothLathe(control: [number, number][], segments = 48, samples = 40) {
  const curve = new THREE.SplineCurve(control.map(([x, y]) => new THREE.Vector2(x, y)))
  return new THREE.LatheGeometry(curve.getPoints(samples).map(p => new THREE.Vector2(Math.max(p.x, 0), p.y)), segments)
}
