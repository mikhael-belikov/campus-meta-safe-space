import { hashString, seededRng } from '../../lib/rng'
import type { Moment } from '../../types'
import { BlobGlyph } from '../ui/BlobGlyph'

const PAPERS = [['#B64234', '#F5ECE0', '#E8BC4E'], ['#2F2450', '#F2C766', '#E98A9C'], ['#486043', '#F5ECE0', '#E6A8B7'], ['#E8BC4E', '#4A2458', '#B64234'], ['#E6A8B7', '#4A2458', '#486043'], ['#7078B8', '#F5ECE0', '#E8BC4E']]

function lines(text: string, per: number) {
  const out = ['']
  for (const w of text.split(' ')) (out[out.length - 1] + w).length > per ? out.push(w) : (out[out.length - 1] = `${out[out.length - 1]} ${w}`.trim())
  return out
}

/** Every past work gets its own printed piece, drawn from its category and a seed. */
export function MomentArt({ moment: m }: { moment: Moment }) {
  const seed = hashString(m.id + m.title), r = seededRng(seed)
  const [bg, ink, pop] = PAPERS[seed % PAPERS.length]
  if (m.imageDataUrl) return <img className="moment-art" src={m.imageDataUrl} alt={m.text} />
  const body = (() => {
    switch (m.category) {
      case 'quote': case 'story': {
        const ls = lines(m.text, 17), size = Math.min(34, 250 / ls.length)
        return <g fill={ink} fontFamily="Fraunces, serif" fontWeight="600" fontSize={size} letterSpacing="-0.6">{ls.map((l, i) => <text key={i} x="28" y={200 - (ls.length * size * 1.16) / 2 + (i + 0.8) * size * 1.16}>{l}</text>)}<path d="M28 344h76" stroke={pop} strokeWidth="7" strokeLinecap="round" /></g>
      }
      case 'photography': {
        const lean = 40 + r() * 70
        return <g>
          <rect width="320" height="400" fill="#3A2447" />
          <path d={`M0 0H320V150L0 ${250 - lean}Z`} fill={bg} opacity="0.75" />
          <path d={`M${60 + lean} 0H${150 + lean}L${290 - lean * 0.3} 400H${120 - lean * 0.4}Z`} fill="#FFE3AE" opacity="0.85" />
          <path d={`M${165 + lean} 0H${190 + lean}L${345 - lean * 0.3} 400H${312 - lean * 0.3}Z`} fill="#FFE3AE" opacity="0.5" />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${262 + i * 26}H320v13H0Z`} fill="#1F0E28" opacity={0.36 - i * 0.03} />)}
          <g transform={`translate(${96 + r() * 60} 206)`} opacity="0.94"><BlobGlyph avatar={m.avatar} size={112} /></g>
        </g>
      }
      case 'doodle': return <g>
        <rect width="320" height="400" fill="#FBF5EA" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${26 + i * 32}H320`} stroke="#7078B8" strokeOpacity="0.2" />)}
        <g fill="none" stroke="#2A1432" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 292C62 214 84 116 162 112C240 112 262 212 232 292C214 318 112 318 92 292Z" /><path d="M126 204v14M196 202v14M146 238q16 16 34 -1M98 246q-26 8 -34 30M230 244q24 6 36 -16" /><path d="M132 112q-8 -34 24 -48M162 110q10 -26 34 -24" />
        </g>
        <path d={`M40 62l10 22l22 4l-17 15l5 23l-20 -12l-20 12l5 -23l-17 -15l23 -4Z`} fill={pop} transform={`rotate(${r() * 40} 40 90)`} />
        <path d="M108 262q14 12 30 0M186 262q14 12 30 0" stroke={bg} strokeWidth="9" strokeLinecap="round" opacity="0.6" fill="none" />
      </g>
      case 'poster': {
        const word = m.title.split(' ')
        return <g>
          <circle cx={90 + r() * 140} cy="170" r={92 + r() * 30} fill={pop} />
          <path d={`M0 ${270 + r() * 30}Q80 210 160 270T320 ${250 + r() * 40}V400H0Z`} fill={ink} opacity="0.92" />
          <g fontFamily="Fraunces, serif" fontWeight="800" letterSpacing="-3">{word.slice(0, 3).map((w, i) => <text key={i} x="22" y={78 + i * 66} fontSize={Math.min(74, 460 / w.length)} fill={i % 2 ? pop : ink} stroke={bg} strokeWidth="2" paintOrder="stroke">{w}</text>)}</g>
          <g transform="translate(176 250)"><BlobGlyph avatar={m.avatar} size={118} /></g>
        </g>
      }
      default: return <g>
        {Array.from({ length: 5 }, (_, i) => {
          const x = 44 + i * 58 + r() * 14, h = 150 + r() * 130, lean = (r() - 0.5) * 60
          return <g key={i}><path d={`M${x} 400C${x + lean} ${400 - h * 0.4} ${x - lean * 0.4} ${400 - h * 0.7} ${x + lean * 0.5} ${400 - h}`} fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            {[0.35, 0.6].map(t => <ellipse key={t} cx={x + (t > 0.5 ? -20 : 22)} cy={400 - h * t} rx="25" ry="10" fill={ink} transform={`rotate(${t > 0.5 ? 34 : -34} ${x + (t > 0.5 ? -20 : 22)} ${400 - h * t})`} />)}
            {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={x + lean * 0.5} cy={400 - h - 17} rx="12" ry="20" fill={pop} transform={`rotate(${a} ${x + lean * 0.5} ${400 - h})`} />)}
            <circle cx={x + lean * 0.5} cy={400 - h} r="9" fill={bg} /></g>
        })}
      </g>
    }
  })()
  return <svg className="moment-art" viewBox="0 0 320 400" role="img" aria-label={`${m.title} by ${m.author}`}><rect width="320" height="400" fill={bg} />{body}</svg>
}
