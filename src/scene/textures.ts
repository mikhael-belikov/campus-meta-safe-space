import * as THREE from 'three'

export function createFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#e6a8b7'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = `rgba(230,180,195,${0.1 + Math.random() * 0.1})`
    ctx.beginPath()
    ctx.arc(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 40, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

export function createWallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#7a458c')
  grad.addColorStop(1, '#5a2d6a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * 64
    ctx.strokeStyle = 'rgba(177,118,194,0.3)'
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke()
  }
  return new THREE.CanvasTexture(c)
}

export function createRugTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#4f664b'
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = '#c9bf9d'
  ctx.lineWidth = 2
  for (let i = 0; i < 12; i++) {
    const cx = 256, cy = 256
    ctx.beginPath()
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const r = 60 + i * 16 + Math.sin(a * 6 + i) * 8
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
      a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
  }
  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2
    const dist = 80 + Math.random() * 140
    const lx = 256 + Math.cos(angle) * dist
    const ly = 256 + Math.sin(angle) * dist
    ctx.fillStyle = 'rgba(201,191,157,0.4)'
    drawLeaf(ctx, lx, ly, angle, 12 + Math.random() * 8)
  }
  return new THREE.CanvasTexture(c)
}

function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(size * 0.5, -size * 0.4, size, -size * 0.1, size, 0)
  ctx.bezierCurveTo(size, size * 0.1, size * 0.5, size * 0.4, 0, 0)
  ctx.fill()
  ctx.restore()
}

export function createStainedGlassTexture(seed: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 512
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#c89cd8')
  grad.addColorStop(0.5, '#e8d0eb')
  grad.addColorStop(1, '#b584c9')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 512)

  const rng = (s: number) => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
  let s = seed
  for (let i = 0; i < 5; i++) {
    s = (s * 16807) % 2147483647
    const fx = rng(s * 3) * 180 + 38
    s = (s * 16807) % 2147483647
    const fy = rng(s * 7) * 350 + 80
    ctx.fillStyle = i % 2 === 0 ? '#f08db8' : '#d6689b'
    ctx.beginPath()
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2
      const r = 12 + rng((s + p) * 11) * 10
      const px = fx + Math.cos(a) * r, py = fy + Math.sin(a) * r
      p === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath(); ctx.fill()
  }

  for (let i = 0; i < 4; i++) {
    s = (s * 16807) % 2147483647
    const vx = rng(s * 13) * 200 + 28
    ctx.strokeStyle = i % 2 === 0 ? '#3f5a38' : '#557544'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(vx, 480)
    for (let j = 0; j < 6; j++) {
      s = (s * 16807) % 2147483647
      ctx.quadraticCurveTo(vx + rng(s) * 60 - 30, 480 - j * 80, vx + rng(s * 3) * 40 - 20, 480 - (j + 1) * 70)
    }
    ctx.stroke()
    for (let j = 0; j < 8; j++) {
      s = (s * 16807) % 2147483647
      const lx = vx + rng(s) * 80 - 40, ly = 100 + rng(s * 5) * 300
      ctx.fillStyle = '#3f5a38'
      drawLeaf(ctx, lx, ly, rng(s * 7) * Math.PI * 2, 8)
    }
  }

  return new THREE.CanvasTexture(c)
}

export function createCushionTexture(worn: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = worn ? '#8b833c' : '#9d9646'
  ctx.fillRect(0, 0, 256, 256)
  if (worn) {
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = `rgba(36,26,20,${0.1 + Math.random() * 0.2})`
      ctx.beginPath()
      ctx.ellipse(Math.random() * 256, Math.random() * 256, 10 + Math.random() * 20, 5 + Math.random() * 10, Math.random() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = '#c8bd94'
      ctx.lineWidth = 1
      ctx.beginPath()
      const sx = Math.random() * 256
      const sy = Math.random() * 256
      ctx.moveTo(sx, sy)
      ctx.lineTo(sx + Math.random() * 30 - 15, sy + Math.random() * 30 - 15)
      ctx.stroke()
    }
  }
  return new THREE.CanvasTexture(c)
}

export function createDomeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(256, 256, 50, 256, 256, 256)
  grad.addColorStop(0, '#5a2d6a')
  grad.addColorStop(0.7, '#4a2458')
  grad.addColorStop(1, '#32153d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(200,155,84,0.15)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(256, 256, 60 + i * 35, 0, Math.PI * 2)
    ctx.stroke()
  }
  return new THREE.CanvasTexture(c)
}
