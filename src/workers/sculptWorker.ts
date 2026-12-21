// Sculpt Worker — off-main-thread geometry kernel
// Handles real-time vertex displacement / marching-cubes-style blob carving
// without blocking 60fps UI.

// In the future this will be replaced by a Rust WASM module from /crates/blob-sculpt.

export interface SculptMessage {
  type: 'inflate' | 'pinch' | 'smooth' | 'flatten';
  vertices: Float32Array;
  hitPoint: [number, number, number];
  brushSize: number;
  brushStrength: number;
}

export interface SculptResult {
  type: 'updated';
  vertices: Float32Array;
}

self.onmessage = (e: MessageEvent<SculptMessage>) => {
  const { type, vertices, hitPoint, brushSize, brushStrength } = e.data;
  const result = new Float32Array(vertices);
  const [hx, hy, hz] = hitPoint;

  for (let i = 0; i < result.length; i += 3) {
    const vx = result[i];
    const vy = result[i + 1];
    const vz = result[i + 2];
    const dx = vx - hx;
    const dy = vy - hy;
    const dz = vz - hz;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist < brushSize) {
      const falloff = 1 - dist / brushSize;
      const len = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const nx = vx / len;
      const ny = vy / len;
      const nz = vz / len;

      let displacement = 0;
      switch (type) {
        case 'inflate':
          displacement = brushStrength * falloff * 0.05;
          break;
        case 'pinch':
          displacement = -brushStrength * falloff * 0.05;
          break;
        case 'smooth':
          displacement = (1 - len) * falloff * brushStrength * 0.1;
          break;
        case 'flatten':
          displacement = -Math.abs(len - 1) * falloff * brushStrength * 0.1;
          break;
      }

      result[i] = vx + nx * displacement;
      result[i + 1] = vy + ny * displacement;
      result[i + 2] = vz + nz * displacement;
    }
  }

  const response: SculptResult = { type: 'updated', vertices: result };
  (self as unknown as Worker).postMessage(response, [result.buffer]);
};
