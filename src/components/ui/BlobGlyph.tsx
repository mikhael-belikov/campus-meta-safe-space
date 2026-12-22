import { useId, useMemo } from 'react'
import { shapePoint } from '../../avatar/shape'
import { mix } from '../../lib/color'
import type { AvatarState } from '../../types'

const INK = '#2A1432'

function outline(preset: AvatarState['preset']) {
  const pts = Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2
    const [x, y] = shapePoint(preset, Math.cos(a), Math.sin(a), 0)
    return [50 + x * 100, 55 - y * 100]
  })
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(pts[pts.length - 1], pts[0])
  return `M${start.join(' ')}${pts.map((p, i) => `Q${p.join(' ')} ${mid(p, pts[(i + 1) % pts.length]).join(' ')}`).join('')}Z`
}

function Eye({ x, a, right }: { x: number; a: AvatarState; right?: boolean }) {
  const stroke = { fill: 'none', stroke: INK, strokeWidth: 1.9, strokeLinecap: 'round' as const }
  if (a.expression === 'giggly' || (a.expression === 'wink' && right)) return <path d={`M${x - 4} 54Q${x} 48 ${x + 4} 54`} {...stroke} />
  if (a.expression === 'sleepy') return <path d={`M${x - 4} 51Q${x} 56 ${x + 4} 51`} {...stroke} />
  return (
    <g>
      <ellipse cx={x} cy="52" rx="3.8" ry={a.expression === 'focused' ? 4 : 5} fill={INK} />
      <circle cx={x + 1.3} cy="50" r={a.expression === 'starry' ? 1.7 : 1.25} fill="#fff" />
      <circle cx={x - 1.2} cy="54" r="0.65" fill="#fff" />
      {a.expression === 'focused' && <path d={`M${x - 4} ${right ? 45 : 43.4}L${x + 4} ${right ? 43.4 : 45}`} {...stroke} strokeWidth={1.7} />}
    </g>
  )
}

function Hat({ a, top }: { a: AvatarState; top: number }) {
  switch (a.accessory) {
    case 'sprout': return <g><path d={`M50 ${top + 1}V${top - 9}`} stroke="#5E8A43" strokeWidth="2" strokeLinecap="round" /><path d={`M50 ${top - 8}q-9 -8 -15 0q8 6 15 0Z`} fill="#7DB457" /><path d={`M50 ${top - 8}q7 -9 13 -3q-5 7 -13 3Z`} fill="#93C766" /></g>
    case 'crown': return <path d={`M37 ${top + 5}L35 ${top - 9}L43 ${top - 3}L50 ${top - 12}L57 ${top - 3}L65 ${top - 9}L63 ${top + 5}Z`} fill="#E8BC4E" stroke="#B88B44" strokeWidth="1" strokeLinejoin="round" />
    case 'beret': return <g transform={`rotate(-9 50 ${top})`}><ellipse cx="46" cy={top + 1} rx="23" ry="8.5" fill="#A5322F" /><path d={`M46 ${top - 7}v-4`} stroke="#A5322F" strokeWidth="2" strokeLinecap="round" /></g>
    case 'beanie': return <g><path d={`M27 ${top + 9}Q28 ${top - 13} 50 ${top - 14}Q72 ${top - 13} 73 ${top + 9}Z`} fill="#5E7F56" /><rect x="25" y={top + 4} width="50" height="8.5" rx="4" fill="#E4A832" /><circle cx="50" cy={top - 16} r="5" fill="#E9C46A" /></g>
    case 'headphones': return <g><path d={`M12 54Q12 ${top - 5} 50 ${top - 5}Q88 ${top - 5} 88 54`} fill="none" stroke="#4A2458" strokeWidth="3.2" /><rect x="7" y="46" width="10" height="17" rx="5" fill="#4A2458" /><rect x="83" y="46" width="10" height="17" rx="5" fill="#4A2458" /></g>
    case 'glasses': return <g fill="rgba(255,255,255,0.2)" stroke="#5A2A14" strokeWidth="1.8"><circle cx="38" cy="52" r="7.5" /><circle cx="62" cy="52" r="7.5" /><path d="M45.5 51q4.5 -3 9 0" fill="none" /></g>
    case 'bowtie': return <path d="M50 73L39 67.5V79.5ZM50 73L61 67.5V79.5Z" fill="#B64234" stroke="#B64234" strokeWidth="1.5" strokeLinejoin="round" />
    case 'halo': return <g>{['#E8BC4E', '#E98A9C', '#8FD3C1', '#9DB4FF', '#E8BC4E'].map((c, i) => <circle key={i} cx={28 + i * 11} cy={top - 7 + Math.abs(i - 2) * 1.6} r="2.6" fill={c} />)}</g>
    default: return null
  }
}

/** Flat illustration of an avatar, used wherever a WebGL canvas would be too much. */
export function BlobGlyph({ avatar: a, size = 48, title }: { avatar: AvatarState; size?: number | string; title?: string }) {
  const id = useId()
  const d = useMemo(() => outline(a.preset), [a.preset])
  const top = 55 - shapePoint(a.preset, 0, 1, 0)[1] * 100
  const lit = mix(a.color, '#ffffff', a.finish === 'jelly' ? 0.5 : 0.28), shade = mix(a.color, '#4A2458', 0.34)
  return (
    <svg viewBox="0 -14 100 108" width={size} height={size} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.26" r="0.85">
          <stop offset="0" stopColor={lit} /><stop offset="0.5" stopColor={a.color} /><stop offset="1" stopColor={shade} />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="88" rx="34" ry="4" fill={INK} opacity="0.16" />
      <ellipse cx="37" cy="86" rx="8" ry="4" fill={shade} /><ellipse cx="63" cy="86" rx="8" ry="4" fill={shade} />
      {a.finish === 'plush' && <path d={d} fill="none" stroke={a.color} strokeWidth="4.4" strokeDasharray="1 1.3" opacity="0.85" />}
      <path d={d} fill={`url(#${id})`} />
      {a.finish === 'jelly' && <path d="M30 35Q36 25 47 23" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" opacity="0.8" />}
      {a.hasBlush && <g fill="#E2476A" opacity="0.4"><ellipse cx="29" cy="60" rx="5.4" ry="3.6" /><ellipse cx="71" cy="60" rx="5.4" ry="3.6" /></g>}
      <Eye x={38} a={a} /><Eye x={62} a={a} right />
      {a.mouthStyle === 'open' || a.expression === 'giggly'
        ? <path d="M45 58.5Q50 60 55 58.5Q54 66 50 66Q46 66 45 58.5Z" fill={INK} />
        : a.mouthStyle === 'surprised' ? <ellipse cx="50" cy="61" rx="1.9" ry="2.5" fill={INK} />
          : <path d={a.mouthStyle === 'cat' ? 'M45 59q2.5 4 5 0q2.5 4 5 0' : a.mouthStyle === 'line' ? 'M46.5 60.5H53.5' : 'M45.5 59Q50 63.5 54.5 59'} fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />}
      <Hat a={a} top={top} />
    </svg>
  )
}
