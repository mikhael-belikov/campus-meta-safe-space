import { useEffect, useMemo, useRef, useState } from 'react'
import { Coffee, Eye, EyeOff, Flame, Pencil, SlidersHorizontal } from 'lucide-react'
import { luminance, readableOn } from '../../lib/color'
import { sampleDisplay } from '../../lib/display'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'
import { useLayoutStore } from '../../store/layoutStore'
import { useSocialStore } from '../../store/socialStore'
import { useTaskStore } from '../../store/taskStore'
import { Customizer } from '../home/Customizer'
import { HubPortal } from '../home/HubPortal'
import { WIDGETS, type WidgetProps } from '../home/Widgets'
import { Memory, type MemoryView } from '../hub/Memory'
import { BlobGlyph } from '../ui/BlobGlyph'

const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

/** Deals widgets into the shortest column in order, so the page stays balanced and the order still reads. */
function deal(ids: string[], count: number) {
  const cols = Array.from({ length: count }, () => ({ height: 0, ids: [] as string[] }))
  for (const id of ids) {
    const c = cols.reduce((a, b) => (b.height < a.height - 40 ? b : a))
    c.ids.push(id)
    c.height += WIDGETS[id].height + 20
  }
  return cols
}
const ragged = (ids: string[], count: number) => { const h = deal(ids, count).map(c => c.height); return Math.max(...h) - Math.min(...h) }

/** Where to break the page for a door in the middle: near half way, wherever the columns above end most evenly. */
function middle(ids: string[], count: number) {
  const half = ids.length / 2
  let best = Math.ceil(half), cost = Infinity
  for (let k = Math.max(1, Math.floor(half) - 2); k <= Math.min(ids.length, Math.ceil(half) + 2); k++) {
    const c = ragged(ids.slice(0, k), count) + ragged(ids.slice(k), count) * 0.4 + Math.abs(k - half) * 30
    if (c < cost) { cost = c; best = k }
  }
  return best
}

function Columns({ ids, count, openMemory }: { ids: string[]; count: number } & WidgetProps) {
  const columns = useMemo(() => deal(ids, count), [ids, count])
  return <div className="columns">{columns.map((c, i) => <div key={i}>{c.ids.map(id => { const { Body } = WIDGETS[id]; return <Body key={id} openMemory={openMemory} /> })}</div>)}</div>
}

export function HomeScreen() {
  const user = useAuthStore(s => s.user)!
  const { toggleAnonymous, logout } = useAuthStore.getState()
  const setScreen = useAppStore(s => s.setScreen)
  const layout = useLayoutStore(s => s.layout), customizing = useLayoutStore(s => s.customizerOpen), setCustomizing = useLayoutStore(s => s.setCustomizerOpen)
  const [memory, setMemory] = useState<MemoryView | null>(null)
  const [count, setCount] = useState(3)
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    useTaskStore.getState().initDaily(user.rollNumber)
    useSocialStore.getState().startDay()
  }, [user.rollNumber])
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setCount(e.contentRect.width > 1000 ? 3 : e.contentRect.width > 640 ? 2 : 1))
    watch.observe(page.current!)
    return () => watch.disconnect()
  }, [])
  useEffect(() => () => setCustomizing(false), [setCustomizing])
  useEffect(sampleDisplay, [])

  const ids = useMemo(() => [...layout.widgets].sort((a, b) => a.order - b.order).filter(w => w.visible && WIDGETS[w.id]).map(w => w.id), [layout.widgets])
  const half = middle(ids, count)
  const blocks = layout.hubPlacement === 'top' ? [[], ids] : layout.hubPlacement === 'bottom' ? [ids, []] : [ids.slice(0, half), ids.slice(half)]
  const plain = layout.fontFamily === 'Nunito'
  const vars = {
    '--page': layout.bgColor, '--on-page': readableOn(layout.bgColor), '--accent': layout.accentColor, '--on-accent': readableOn(layout.accentColor),
    '--font-body': `'${layout.fontFamily}', 'Nunito', sans-serif`, ...(plain ? {} : { '--font-display': `'${layout.fontFamily}', 'Fraunces', serif` }),
  } as React.CSSProperties
  const columns = (list: string[]) => list.length > 0 && <Columns ids={list} count={count} openMemory={setMemory} />

  return (
    <div className="home" style={vars} data-custom={customizing} data-dark={luminance(layout.bgColor) < 0.3}>
      {layout.bgImage && <div className="home-bg" style={{ backgroundImage: `url(${layout.bgImage})` }} aria-hidden />}
      <div className="home-scroll">
        <div className="home-page" ref={page}>
          <header className="masthead">
            <button type="button" className="portrait" onClick={() => setScreen('avatar-studio')} aria-label="Edit your blob"><BlobGlyph avatar={user.avatar} size={96} /><span><Pencil size={14} aria-hidden /></span></button>
            <div className="hello">
              <h1>{greeting()}, {user.username}</h1>
              <p className="num"><span><Coffee size={16} aria-hidden /> {user.chaiPoints} chai</span><span><Flame size={16} aria-hidden /> {user.dailyStreak}-day streak</span><span>Roll number {user.rollNumber}</span></p>
            </div>
            <div className="tools">
              <button type="button" className="pill" aria-pressed={user.anonymous} onClick={toggleAnonymous}>{user.anonymous ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}{user.anonymous ? 'You are anonymous' : 'Go anonymous'}</button>
              <button type="button" className="pill" aria-expanded={customizing} onClick={() => setCustomizing(!customizing)}><SlidersHorizontal size={16} aria-hidden />Customise</button>
            </div>
          </header>
          {layout.customButtons.length > 0 && <nav className="shortcuts" aria-label="Your buttons">{layout.customButtons.map(b => <a key={b.id} href={b.link} target="_blank" rel="noreferrer noopener" style={{ background: b.color, color: readableOn(b.color) }}>{b.label}</a>)}</nav>}
          {columns(blocks[0])}
          <HubPortal />
          {columns(blocks[1])}
          <footer className="home-foot"><button type="button" onClick={() => { logout(); setScreen('login') }}>Log out</button></footer>
        </div>
      </div>
      {customizing && <Customizer />}
      {memory && <Memory view={memory} onView={setMemory} onClose={() => setMemory(null)} />}
    </div>
  )
}
