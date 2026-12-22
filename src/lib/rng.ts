export function seededRng(seed: number) {
  let s = Math.abs(Math.floor(seed)) % 2147483647
  if (s === 0) s = 1
  const next = () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
  next()
  next()
  return next
}

export function hashString(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
