import * as THREE from 'three'
import { fbm, grayTexture, makeCanvas, normalTexture, once, toTexture, valueNoise } from '../lib/procedural'
import { seededRng } from '../lib/rng'
import type { BlobFinish } from '../types'

const feltMaps = once(() => {
  const size = 256
  const { canvas, ctx } = makeCanvas(size)
  ctx.fillStyle = '#777'
  ctx.fillRect(0, 0, size, size)
  const r = seededRng(11)
  for (let i = 0; i < 5200; i++) {
    const x = r() * size, y = r() * size, a = r() * Math.PI * 2, l = 3 + r() * 7
    ctx.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.2)'
    ctx.lineWidth = 0.7
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 1) * l * 1.4, y + Math.sin(a + 1) * l * 1.4)
    ctx.stroke()
  }
  return {
    bump: toTexture(canvas, { repeat: [5, 3] }),
    roughness: grayTexture(fbm(128, 8, 3, 5), 128, 0.82, 1, { repeat: [3, 2] }),
  }
})

const clayMaps = once(() => {
  const size = 256
  const field = fbm(size, 5, 4, 23), fine = valueNoise(size, 128, 9)
  const h = field.map((v, i) => v * 0.8 + fine[i] * 0.2)
  const { canvas, ctx } = makeCanvas(size)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, size, size)
  const r = seededRng(4)
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = r() > 0.45 ? `rgba(70,40,60,${0.1 + r() * 0.2})` : 'rgba(255,244,224,0.75)'
    ctx.beginPath()
    ctx.arc(r() * size, r() * size, 0.4 + r() * 0.8, 0, 7)
    ctx.fill()
  }
  return {
    map: toTexture(canvas, { srgb: true, repeat: [3, 2] }),
    normal: normalTexture(h, size, 5, { repeat: [2, 1] }),
  }
})

/** Light gathers at the edge and base of the gel, as it would inside a gummy sweet. */
function addInnerGlow(m: THREE.MeshPhysicalMaterial, strength: number) {
  m.onBeforeCompile = shader => {
    shader.uniforms.uGlow = { value: strength }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vLocalY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocalY = position.y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLocalY;\nuniform float uGlow;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float facing = saturate(dot(normalize(normal), normalize(vViewPosition)));
        float rim = pow(1.0 - facing, 1.7);
        float base = smoothstep(0.1, -0.34, vLocalY);
        vec3 body = diffuseColor.rgb;
        diffuseColor.rgb = body * mix(0.72, 1.0, rim);
        totalEmissiveRadiance += body * (rim * 0.55 + base * 0.42) * uGlow;`)
  }
  m.customProgramCacheKey = () => 'jelly'
}

export function createBodyMaterial(finish: BlobFinish, hex: string) {
  const color = new THREE.Color(hex)
  if (finish === 'plush') {
    const { bump, roughness } = feltMaps()
    return new THREE.MeshPhysicalMaterial({
      color: color.clone().multiplyScalar(0.82), roughness: 1, roughnessMap: roughness, bumpMap: bump, bumpScale: 1.6,
      sheen: 1, sheenRoughness: 0.78, sheenColor: color.clone().lerp(new THREE.Color('#fff4e2'), 0.5), envMapIntensity: 0.6,
    })
  }
  if (finish === 'jelly') {
    const m = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.4, specularIntensity: 1, envMapIntensity: 1.05,
    })
    addInnerGlow(m, 0.75)
    return m
  }
  const { map, normal } = clayMaps()
  return new THREE.MeshPhysicalMaterial({
    color, map, normalMap: normal, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.65,
    sheen: 0.25, sheenRoughness: 0.5, sheenColor: color.clone().lerp(new THREE.Color('#fff'), 0.5), envMapIntensity: 0.8,
  })
}

export interface FurOptions { shells: number; length: number; density: number }

/** Fur skips image-based lighting (it is drawn many times over), so the room tells it how bright the air is. */
export const furAmbient = { value: new THREE.Color(0.2, 0.165, 0.185) }

/** Shell fur: each instance is the body pushed further out, keeping only strand tips. */
export function createFurMaterial(hex: string, { shells, length, density }: FurOptions) {
  const m = new THREE.MeshLambertMaterial({ color: hex })
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uShells: { value: shells }, uLength: { value: length }, uDensity: { value: density }, uAmbient: furAmbient })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aDir;
        uniform float uShells, uLength;
        varying float vShell;
        varying vec3 vDir;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vShell = (float(gl_InstanceID) + 1.0) / uShells;
        vDir = aDir;
        transformed += normalize(normal) * uLength * vShell;
        transformed.y -= uLength * vShell * vShell * 0.4;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uDensity;
        uniform vec3 uAmbient;
        varying float vShell;
        varying vec3 vDir;
        vec3 strandHash(vec3 p) {
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.xxy + p.yxx) * p.zyx);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 cell = normalize(vDir) * uDensity;
        vec3 rnd = strandHash(floor(cell) + 71.0);
        float tall = mix(0.5, 1.0, rnd.x);
        float reach = length(fract(cell) - 0.5 + (rnd - 0.5) * 0.62);
        if (vShell > tall || reach > (1.0 - vShell / tall) * 0.62 + 0.09) discard;
        diffuseColor.rgb *= mix(0.62, 1.16, vShell) * mix(0.93, 1.06, rnd.y);`)
      .replace('#include <opaque_fragment>', `
        float halo = pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 2.4);
        outgoingLight += diffuseColor.rgb * uAmbient * (0.78 + 0.22 * vDir.y);
        outgoingLight += mix(diffuseColor.rgb, vec3(1.0, 0.93, 0.82), 0.35) * halo * 0.3;
        #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'fur'
  return m
}
