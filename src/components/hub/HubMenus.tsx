import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Camera, ChevronDown, Flame, Home, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react'
import { CATEGORY_LABEL } from '../../data/mockCohort'
import { untilMidnight } from '../../lib/day'
import { useAppStore } from '../../store/appStore'
import { useHubStore, type ViewId } from '../../store/hubStore'
import { useTask } from './useTask'

function Menu({ id, label, align, children }: { id: 'today' | 'look'; label: ReactNode; align: 'left' | 'right'; children: ReactNode }) {
  const open = useHubStore(s => s.menu === id), setMenu = useHubStore(s => s.setMenu)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(null) }
    window.addEventListener('pointerdown', away)
    return () => window.removeEventListener('pointerdown', away)
  }, [open, setMenu])
  return (
    <div className="hub-menu" ref={ref}>
      <button type="button" className="pill" aria-label={id === 'today' ? 'Today' : 'Look around'} aria-expanded={open} aria-controls={`menu-${id}`} onClick={() => setMenu(open ? null : id)}>
        {label}<ChevronDown size={15} className="chev" aria-hidden />
      </button>
      {open && <div id={`menu-${id}`} className={`hub-drop paper ${align}`}>{children}</div>}
    </div>
  )
}

function Countdown() {
  const [left, setLeft] = useState(untilMidnight)
  useEffect(() => { const t = setInterval(() => setLeft(untilMidnight()), 20000); return () => clearInterval(t) }, [])
  return <>{left}</>
}

export function TodayMenu() {
  const t = useTask()
  const { setSheet, setMemory } = useHubStore.getState()
  if (!t.task) return null
  const next = t.revealed ? 'See the result' : !t.mine ? 'Post your entry' : !t.votes ? 'Vote blindly' : 'Reveal the winner'
  return (
    <Menu id="today" align="left" label="Today">
      <p className="small soft">Roll number {t.user.rollNumber} draws</p>
      <h2 className="drop-title">{CATEGORY_LABEL[t.task.category]}</h2>
      <p className="drop-prompt">{t.task.prompt}</p>
      <button type="button" className="btn accent wide" onClick={() => setSheet(true)}>{next}</button>
      <dl className="facts num">
        <div><dt>New task in</dt><dd><Countdown /></dd></div>
        <div><dt>Chai</dt><dd>{t.user.chaiPoints}</dd></div>
        <div><dt>Streak</dt><dd>{t.user.dailyStreak} {t.user.dailyStreak === 1 ? 'day' : 'days'}</dd></div>
      </dl>
      <button type="button" className="link" onClick={() => setMemory('archive')}>Revisit archive →</button>
    </Menu>
  )
}

const PLACES: [ViewId, string][] = [
  ['overview', 'Overview'], ['banquette', 'Winner’s Banquette'], ['settee', 'Torn Settee'], ['table', 'Task Table'], ['cctv', 'CCTV View'],
]

export function LookMenu() {
  const view = useHubStore(s => s.view.id), look = useHubStore(s => s.look)
  return (
    <Menu id="look" align="right" label={<><Camera size={16} aria-hidden /><span className="wide-only">Look around</span></>}>
      <ul className="look-list">
        {PLACES.map(([id, name]) => <li key={id}><button type="button" aria-current={view === id} onClick={() => look(id)}>{name}</button></li>)}
        <li><button type="button" onClick={() => look('overview')}><RotateCcw size={14} aria-hidden /> Reset 360°</button></li>
      </ul>
    </Menu>
  )
}

/** Lets go of the button after a mouse or finger press, so the space bar jumps instead of pressing it again. */
const tap = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => { fn(); if (e.detail) e.currentTarget.blur() }

export function Toggles() {
  const { mood, setMood, sound, toggleSound } = useHubStore()
  const setScreen = useAppStore(s => s.setScreen)
  const eerie = mood === 'eerie'
  return (
    <>
      <button type="button" className="pill mood" onClick={tap(() => setMood(eerie ? 'dreamscape' : 'eerie'))} title={eerie ? 'Switch to Sunlit Dreamscape' : 'Switch to Candlelit Eerie'} aria-label={`Mood: ${eerie ? 'Candlelit Eerie' : 'Sunlit Dreamscape'}. Switch`}>
        {eerie ? <Flame size={16} aria-hidden /> : <Sun size={16} aria-hidden />}<span className="wide-only">{eerie ? 'Candlelit Eerie' : 'Sunlit Dreamscape'}</span>
      </button>
      <button type="button" className="pill icon" onClick={tap(toggleSound)} aria-pressed={sound} aria-label="Lounge sound" title={sound ? 'Turn sound off' : 'Turn sound on'}>{sound ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />}</button>
      <button type="button" className="pill" onClick={() => setScreen('home')} aria-label="Back to Home"><Home size={16} aria-hidden /><span className="wide-only">Home</span></button>
    </>
  )
}

export function StatusPill() {
  const t = useTask()
  const reveal = useHubStore(s => s.reveal), view = useHubStore(s => s.view.id)
  const { setSheet, look } = useHubStore.getState()
  if (!t.task) return null
  if (t.running) return <p className="pill status" role="status">{view === 'banquette' ? 'The velvet sofa has made up its mind.' : reveal?.preview ? 'A rehearsal. Nobody is really sinking.' : 'The CCTV is choosing. Nobody move.'}</p>
  const text = t.revealed
    ? `${t.winner?.userId === t.user.id ? 'You are' : `${t.winner?.username} is`} dreaming. The others are sinking.`
    : !t.mine ? 'A spot is waiting on the velvet sofa.'
      : !t.votes ? 'Your entry is in. Now vote, blind.' : 'The votes are in. Reveal when you dare.'
  return <button type="button" className="pill status" onClick={() => (t.revealed ? look('banquette') : setSheet(true))}>{text}</button>
}
