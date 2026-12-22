let hz = 60

/** Frames per second the browser is offering right now. Energy saver halves it, which is not the scene's fault. */
export const displayHz = () => hz

/** Times a few idle frames. Call it on a light page, before anything heavy is on screen. */
export function sampleDisplay() {
  const gaps: number[] = []
  let last = 0, id = 0
  const tick = (now: number) => {
    if (last) gaps.push(now - last)
    last = now
    if (gaps.length < 24) { id = requestAnimationFrame(tick); return }
    hz = 1000 / gaps.sort((a, b) => a - b)[12]
  }
  const t = setTimeout(() => { id = requestAnimationFrame(tick) }, 250)
  return () => { clearTimeout(t); cancelAnimationFrame(id) }
}
