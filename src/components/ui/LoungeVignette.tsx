import { useId } from 'react'
import { LOBBY_PEERS } from '../../data/mockCohort'
import type { AvatarState } from '../../types'
import { BlobGlyph } from './BlobGlyph'

const ARCH = 'M-52 0C-53 -60 -57 -96 -57 -128C-57 -176 -20 -190 0 -214C20 -190 57 -176 57 -128C57 -96 53 -60 52 0Z'

function Window({ x, glass, seed }: { x: number; glass: string; seed: number }) {
  const roses = [[-24, -50], [18, -84], [-10, -128], [26, -34], [6, -162]].map(([rx, ry], i) => [rx + ((seed * (i + 3)) % 9) - 4, ry, 9 + ((seed + i) % 3) * 2])
  return (
    <g transform={`translate(${x} 246)`}>
      <path d={ARCH} fill="#5B3266" transform="scale(1.13 1.06)" />
      <path d={ARCH} fill={`url(#${glass})`} stroke="#C99C4E" strokeWidth="3.5" />
      <g fill="none" stroke="#55703F" strokeWidth="2.6" strokeLinecap="round">
        <path d="M-6 0C-22 -40 18 -70 0 -112S-14 -160 4 -188" /><path d="M-2 -60C-26 -66 -34 -84 -30 -104" /><path d="M4 -96C26 -98 38 -112 36 -134" />
      </g>
      <g fill="#6C8B52">
        {[[-20, -34, 30], [22, -62, -30], [-26, -96, 60], [30, -122, -70], [-14, -148, 20]].map(([lx, ly, r], i) => <ellipse key={i} cx={lx} cy={ly} rx="9" ry="4" transform={`rotate(${r} ${lx} ${ly})`} />)}
      </g>
      {roses.map(([rx, ry, r], i) => (
        <g key={i} transform={`translate(${rx} ${ry})`}>
          <circle r={r} fill={i % 2 ? '#E98A9C' : '#D45F7F'} stroke="#8E5A3A" strokeWidth="1" />
          <path d={`M${-r * 0.5} 0a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.8} ${r * 0.3}`} fill="none" stroke="#FBE3E0" strokeWidth="1.5" />
        </g>
      ))}
      <path d={ARCH} fill="none" stroke="#7E5C2C" strokeWidth="1" transform="scale(0.93 0.95) translate(0 -5)" opacity="0.7" />
    </g>
  )
}

/** Printed-style illustration of the lounge. Vector only, so it stays crisp at any size. */
export function LoungeVignette({ player, className }: { player?: AvatarState; className?: string }) {
  const id = useId().replace(/:/g, '')
  const seat = (avatar: AvatarState, x: number, y: number, size: number, delay = 0) => (
    <g transform={`translate(${x} ${y})`}><g className="vg-bob" style={{ animationDelay: `${delay}s` }}><BlobGlyph avatar={avatar} size={size} /></g></g>
  )
  return (
    <svg viewBox="0 0 900 440" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C6A3DC" /><stop offset="0.55" stopColor="#F3D3DA" /><stop offset="1" stopColor="#FFE9BE" /></linearGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E4A7C" /><stop offset="1" stopColor="#A886B0" /></linearGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CF8FA2" /><stop offset="1" stopColor="#EDB9C4" /></linearGradient>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B7AE5C" /><stop offset="1" stopColor="#7D7636" /></linearGradient>
        <radialGradient id={`l${id}`}><stop offset="0" stopColor="#FFE2A3" stopOpacity="0.75" /><stop offset="1" stopColor="#FFE2A3" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="900" height="440" fill={`url(#w${id})`} />
      {[-20, 125, 288, 450, 612, 775, 920].map((x, i) => <Window key={x} x={x} glass={`g${id}`} seed={i * 5 + 2} />)}
      <rect y="246" width="900" height="50" fill="#54305F" />
      {Array.from({ length: 60 }, (_, i) => <rect key={i} x={i * 15 + 3} y="252" width="8" height="38" rx="4" fill="#65406F" />)}
      <rect y="244" width="900" height="3.5" fill="#C99C4E" />
      <rect y="292" width="900" height="148" fill={`url(#f${id})`} />
      <g fill="#FFF3DC" opacity="0.16"><path d="M240 60L330 60L470 440L260 440Z" /><path d="M590 60L660 60L760 440L600 440Z" /></g>
      <ellipse cx="450" cy="372" rx="262" ry="54" fill="#5F7A58" /><ellipse cx="450" cy="372" rx="246" ry="48" fill="none" stroke="#EAD9B8" strokeWidth="2.5" />
      <g fill="none" stroke="#EAD9B8" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
        <path d="M232 372c36 -30 66 20 104 -6s60 -26 84 -8" /><path d="M668 372c-36 30 -66 -20 -104 6s-60 26 -84 8" /><path d="M330 402c30 -12 60 12 100 2" /><path d="M570 342c-30 12 -60 -12 -100 -2" />
      </g>
      <g>
        <path d="M34 330C30 256 60 214 92 236C108 196 146 196 158 226C176 192 214 194 224 228C246 204 280 220 282 252C300 262 302 296 300 330Z" fill={`url(#o${id})`} stroke="#6B6430" strokeWidth="1.5" />
        <g fill="none" stroke="#6B6430" strokeWidth="1.6" opacity="0.6"><path d="M92 236C88 270 90 300 94 326" /><path d="M158 226C156 264 158 300 160 326" /><path d="M224 228C226 264 224 300 224 326" /></g>
        <path d="M26 326q138 -24 280 0q8 2 6 14v14q-146 18 -290 0v-14q-2 -12 4 -14Z" fill="#A79F50" />
        <path d="M24 354q144 18 286 0v16q-143 18 -286 0Z" fill="#54305F" /><path d="M24 369q144 18 286 0v4q-143 18 -286 0Z" fill="#C99C4E" />
      </g>
      <g>
        <path d="M610 336C606 270 640 248 676 262C700 226 768 222 792 256C828 240 868 268 862 338Z" fill="#8E8541" stroke="#54305F" strokeWidth="6" strokeLinejoin="round" />
        <path d="M600 336q60 -10 90 10q40 22 86 0q50 -18 96 -8v30q-136 16 -272 0Z" fill="#7F7737" />
        <path d="M690 347q42 26 92 -2q-6 22 -46 22t-46 -20Z" fill="#1C0B20" /><path d="M700 350q34 14 70 -2" fill="none" stroke="#7A4A88" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M618 368q-8 20 -2 32M858 364q10 20 2 34" fill="none" stroke="#54305F" strokeWidth="7" strokeLinecap="round" />
      </g>
      {seat(LOBBY_PEERS[2].avatar, 66, 246, 82, 0.4)}
      {seat(LOBBY_PEERS[4].avatar, 178, 250, 78, 1.1)}
      {seat(LOBBY_PEERS[3].avatar, 786, 278, 78, 0.8)}
      <g>
        <path d="M398 352q20 26 4 44M502 352q-20 26 -4 44M450 354v44" fill="none" stroke="#C99C4E" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="450" cy="348" rx="82" ry="17" fill="#E9C3DC" opacity="0.88" stroke="#C99C4E" strokeWidth="4" />
        <path d="M470 330h18l-3 15h-12Z" fill="#B96A46" /><rect x="410" y="338" width="34" height="6" rx="1" fill="#F5ECE0" transform="rotate(-5 427 341)" /><rect x="412" y="333" width="30" height="5" rx="1" fill="#B64234" transform="rotate(4 427 335)" />
      </g>
      {seat(LOBBY_PEERS[1].avatar, 556, 300, 84, 0.2)}
      {seat(player ?? LOBBY_PEERS[0].avatar, 300, 316, 104, 0)}
      {[[218, 66, 1], [372, 96, 0], [530, 78, 0.6], [694, 100, 0.3]].map(([x, y, d]) => (
        <g key={x} className="vg-sway" style={{ transformOrigin: `${x}px 0px`, animationDelay: `${-d * 4}s` }}>
          <circle cx={x} cy={y + 20} r="58" fill={`url(#l${id})`} />
          <path d={`M${x} 0V${y}`} stroke="#7E5C2C" strokeWidth="2" /><path d={`M${x} ${y - 4}C${x + 6} ${y + 10} ${x + 15} ${y + 18} ${x + 13} ${y + 31}C${x + 11} ${y + 43} ${x - 11} ${y + 43} ${x - 13} ${y + 31}C${x - 15} ${y + 18} ${x - 6} ${y + 10} ${x} ${y - 4}Z`} fill="#FFD58A" stroke="#C99C4E" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  )
}
