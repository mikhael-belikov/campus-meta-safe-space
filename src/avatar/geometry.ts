import * as THREE from 'three'
import type { BlobPreset } from '../types'
import { SEG_H, SEG_W, VERTEX_COUNT } from './randomize'
import { shapePoint } from './shape'

const RADIUS = 0.38
const COLS = SEG_W + 1

export interface Frame { position: THREE.Vector3; quaternion: THREE.Quaternion }
export interface Anchors {
  eyeL: Frame; eyeR: Frame; mouth: Frame; cheekL: Frame; cheekR: Frame; browL: Frame; browR: Frame
  chest: Frame; handL: Frame; handR: Frame
  top: THREE.Vector3
  /** Half-width of the body at a given height, measured from the sculpted surface. */
  halfWidth: (y: number) => number
  faceZ: number
  bottom: number
}

function weldNormals(geo: THREE.BufferGeometry) {
  geo.computeVertexNormals()
  const n = geo.attributes.normal
  const v = new THREE.Vector3(), w = new THREE.Vector3()
  for (let row = 0; row <= SEG_H; row++) {
    const first = row * COLS
    if (row === 0 || row === SEG_H) {
      v.set(0, 0, 0)
      for (let c = 0; c < COLS; c++) v.add(w.fromBufferAttribute(n, first + c))
      v.normalize()
      for (let c = 0; c < COLS; c++) n.setXYZ(first + c, v.x, v.y, v.z)
    } else {
      v.fromBufferAttribute(n, first).add(w.fromBufferAttribute(n, first + SEG_W)).normalize()
      n.setXYZ(first, v.x, v.y, v.z)
      n.setXYZ(first + SEG_W, v.x, v.y, v.z)
    }
  }
  n.needsUpdate = true
}

/** The locked 667-vertex body. Rest pose is kept so sculpting always displaces from it. */
export function createBody(preset: BlobPreset) {
  const geo = new THREE.SphereGeometry(RADIUS, SEG_W, SEG_H)
  const pos = geo.attributes.position
  const dir = new THREE.Vector3()
  const dirs = new Float32Array(VERTEX_COUNT * 3)
  for (let i = 0; i < pos.count; i++) {
    dir.fromBufferAttribute(pos, i).normalize()
    dirs.set([dir.x, dir.y, dir.z], i * 3)
    pos.setXYZ(i, ...shapePoint(preset, dir.x, dir.y, dir.z))
  }
  geo.setAttribute('aDir', new THREE.BufferAttribute(dirs, 3))
  weldNormals(geo)
  geo.userData.rest = pos.clone()
  geo.userData.restNormal = geo.attributes.normal.clone()
  return geo
}

/** Pole rows and the wrap column are duplicates and must move together. */
function weldDisplacements(src: number[]) {
  const d = src.slice()
  for (let row = 0; row <= SEG_H; row++) {
    const first = row * COLS
    if (row === 0 || row === SEG_H) {
      let sum = 0
      for (let c = 0; c < COLS; c++) sum += d[first + c]
      d.fill(sum / COLS, first, first + COLS)
    } else {
      d[first] = d[first + SEG_W] = (d[first] + d[first + SEG_W]) / 2
    }
  }
  return d
}

export function neighbourAverage(d: number[], i: number) {
  const row = Math.floor(i / COLS), col = i % COLS % SEG_W
  const at = (r: number, c: number) => d[Math.min(SEG_H, Math.max(0, r)) * COLS + ((c + SEG_W) % SEG_W)]
  return (at(row - 1, col) + at(row + 1, col) + at(row, col - 1) + at(row, col + 1)) / 4
}

export function applyDisplacements(geo: THREE.BufferGeometry, displacements: number[]) {
  const rest = geo.userData.rest as THREE.BufferAttribute, nor = geo.userData.restNormal as THREE.BufferAttribute
  const pos = geo.attributes.position
  const d = displacements.length === VERTEX_COUNT ? weldDisplacements(displacements) : null
  for (let i = 0; i < pos.count; i++) {
    const k = d ? d[i] : 0
    pos.setXYZ(i, rest.getX(i) + nor.getX(i) * k, rest.getY(i) + nor.getY(i) * k, rest.getZ(i) + nor.getZ(i) * k)
  }
  pos.needsUpdate = true
  weldNormals(geo)
  geo.computeBoundingSphere()
  geo.computeBoundingBox()
}

const FORWARD = new THREE.Vector3(0, 0, 1)

/** Casts rays at the finished surface, so a face always lands on it however it was sculpted. */
export function findAnchors(geo: THREE.BufferGeometry): Anchors {
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
  const ray = new THREE.Raycaster()
  const cast = (o: [number, number, number], d: [number, number, number]) => {
    ray.set(new THREE.Vector3(...o), new THREE.Vector3(...d))
    return ray.intersectObject(mesh, false)[0]
  }
  const front = (x: number, y: number, follow = 0.75): Frame => {
    let hit = cast([x, y, 2], [0, 0, -1])
    for (let k = 0.9; !hit && k > 0; k -= 0.1) hit = cast([x * k, y * k, 2], [0, 0, -1])
    const n = hit.face!.normal.clone()
    if (n.z < 0) n.negate()
    n.lerp(FORWARD, 1 - follow).normalize()
    return { position: hit.point.clone(), quaternion: new THREE.Quaternion().setFromUnitVectors(FORWARD, n) }
  }
  const box = geo.boundingBox!
  const topHit = cast([0, 2, 0], [0, -1, 0])
  const halfWidth = (y: number) => {
    const hit = cast([2, y, 0], [-1, 0, 0])
    return hit ? hit.point.x : 0.1
  }
  const eyes = 0.03, spread = Math.min(0.125, halfWidth(eyes) * 0.38)
  const anchors: Anchors = {
    eyeL: front(-spread, eyes), eyeR: front(spread, eyes),
    browL: front(-spread, eyes + 0.088), browR: front(spread, eyes + 0.088),
    mouth: front(0, -0.038, 0.6),
    cheekL: front(-spread * 1.62, -0.034, 0.95), cheekR: front(spread * 1.62, -0.034, 0.95),
    chest: front(0, -0.145), handL: front(-0.19, -0.15), handR: front(0.19, -0.15),
    top: topHit ? topHit.point.clone() : new THREE.Vector3(0, box.max.y, 0),
    halfWidth,
    faceZ: 0,
    bottom: box.min.y,
  }
  anchors.faceZ = Math.max(anchors.eyeL.position.z, anchors.eyeR.position.z)
  mesh.material.dispose()
  return anchors
}
