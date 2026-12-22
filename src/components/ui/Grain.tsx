const noise = (matrix: string) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='${matrix}'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`,
)}")`

const GRAY = noise('0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.7 0 0 0 -0.35')
const CONTRAST = noise('3 0 0 0 -1  3 0 0 0 -1  3 0 0 0 -1  0 0 0 0 1')

/** Printed-paper grain over the whole app: one flat pass and one soft-light pass. */
export function Grain() {
  return (
    <>
      <div className="grain" aria-hidden style={{ backgroundImage: GRAY }} />
      <div className="grain soft" aria-hidden style={{ backgroundImage: CONTRAST }} />
    </>
  )
}
