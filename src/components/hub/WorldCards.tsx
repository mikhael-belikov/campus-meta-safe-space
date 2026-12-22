import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import * as THREE from 'three'
import { poke } from '../../avatar/BlobCharacter'
import { CATEGORY_LABEL, LOBBY_PEERS } from '../../data/mockCohort'
import { allMoments } from '../../data/moments'
import { sfx } from '../../lib/sound'
import { actors } from '../../scene/hub/actors'
import { pinToWorld } from '../../scene/hub/Projector'
import { ANCHORS } from '../../scene/layout'
import { useHubStore, type ObjectId } from '../../store/hubStore'
import { useTaskStore } from '../../store/taskStore'
import { BlobGlyph } from '../ui/BlobGlyph'
import { useTask } from './useTask'

const NAMES: Record<ObjectId, string> = { table: 'Glass Vine Table', banquette: 'The Velvet Sofa', settee: 'The Sinking Sofa' }
const points = Object.fromEntries(Object.entries(ANCHORS).map(([k, p]) => [k, new THREE.Vector3(...p)])) as Record<ObjectId, THREE.Vector3>

function Pin({ id }: { id: ObjectId }) {
  const ref = useRef<HTMLButtonElement>(null)
  const hot = useHubStore(s => s.hovered === id), open = useHubStore(s => s.selected === id)
  const { select, setHovered } = useHubStore.getState()
  useEffect(() => pinToWorld(ref.current!, () => points[id]), [id])
  return (
    <button ref={ref} type="button" className="pin" data-hot={hot} data-open={open} aria-label={NAMES[id]} aria-expanded={open} onClick={() => select(open ? null : id)} onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered(null)}>
      <span className="pin-dot" /><span className="pin-name">{NAMES[id]}</span>
    </button>
  )
}

function Card({ at, title, children }: { at: () => THREE.Vector3 | null; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const select = useHubStore(s => s.select)
  const point = useRef(at)
  point.current = at
  useEffect(() => pinToWorld(ref.current!, () => point.current(), true), [])
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return (
    <div ref={ref} className="world-card" role="dialog" aria-label={title} tabIndex={-1}>
      <div className="world-inner paper">
        <button type="button" className="icon-btn world-close" aria-label="Close" onClick={() => select(null)}><X size={16} aria-hidden /></button>
        {children}
      </div>
    </div>
  )
}

const Row = ({ onClick, disabled, children, note }: { onClick: () => void; disabled?: boolean; children: ReactNode; note?: string }) => (
  <li><button type="button" className="row" onClick={onClick} disabled={disabled}><span>{children}</span>{note && <span className="row-note num">{note}</span>}</button></li>
)

function TableCard() {
  const t = useTask()
  const setSheet = useHubStore(s => s.setSheet)
  if (!t.task) return null
  return (
    <Card at={() => points.table} title={NAMES.table}>
      <h3>{CATEGORY_LABEL[t.task.category]}</h3>
      <p className="world-text">{t.task.prompt}</p>
      <ul className="rows">
        <Row onClick={() => setSheet(true)} disabled={!!t.mine || t.revealed} note={t.mine ? 'Done' : '+10 chai'}>Post entry</Row>
        <Row onClick={() => setSheet(true)} disabled={t.revealed} note={`${t.votes} of 3`}>Vote blindly</Row>
        {t.revealed ? <Row onClick={() => setSheet(true)}>See today’s result</Row> : <Row onClick={t.reveal} disabled={!t.canReveal} note={t.canReveal ? undefined : 'Post and vote first'}>Reveal winner</Row>}
      </ul>
    </Card>
  )
}

function SofaCard() {
  const t = useTask()
  const archive = useTaskStore(s => s.archive)
  const [fame, setFame] = useState(false)
  const { setMemory, look, select } = useHubStore.getState()
  const tally = Object.entries(allMoments(archive, {}).reduce<Record<string, number>>((n, m) => ({ ...n, [m.author]: (n[m.author] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4)
  return (
    <Card at={() => points.banquette} title={NAMES.banquette}>
      <h3>{NAMES.banquette}</h3>
      <p className="world-text">Reserved for whoever wins the day.</p>
      <ul className="rows">
        <Row onClick={() => setFame(!fame)}>Hall of fame</Row>
        {fame && <li className="tally"><ol>{tally.map(([name, n]) => <li key={name}><span>{name}</span><span className="num soft">{n} {n === 1 ? 'win' : 'wins'}</span></li>)}</ol></li>}
        <Row disabled={!t.winner} note={t.winner ? t.winner.username : 'Nobody yet'} onClick={() => { look('banquette'); select(`blob:${t.winner!.userId === t.user.id ? 'player' : t.winner!.userId}`) }}>Inspect current winner</Row>
        <Row onClick={() => setMemory('archive')}>Browse past winning works</Row>
        <Row onClick={() => setMemory('scrapbook')}>Open living scrapbook</Row>
      </ul>
    </Card>
  )
}

function SetteeCard() {
  const t = useTask()
  const [list, setList] = useState(false)
  const losers = t.ranked.filter(e => e.userId !== t.task?.winnerId)
  return (
    <Card at={() => points.settee} title={NAMES.settee}>
      <h3>{NAMES.settee}</h3>
      <p className="world-text">Danger zone. It eats runners-up.</p>
      <ul className="rows">
        <Row onClick={() => setList(!list)} disabled={!t.revealed} note={t.revealed ? undefined : 'Not decided yet'}>See runner-ups and losers</Row>
        {list && t.revealed && <li className="tally"><ol start={2}>{losers.map(e => <li key={e.userId}><span>{e.userId === t.user.id ? 'You' : e.username}</span><span className="num soft">{e.votes} votes</span></li>)}</ol></li>}
        <Row onClick={t.preview}>{t.revealed ? 'Replay CCTV reveal sequence' : 'Preview CCTV reveal sequence'}</Row>
      </ul>
    </Card>
  )
}

const head = new THREE.Vector3()
function BlobCard({ id }: { id: string }) {
  const t = useTask()
  const me = id === 'player'
  const person = me ? t.user : LOBBY_PEERS.find(p => p.id === id)
  if (!person) return null
  const hidden = person.anonymous
  return (
    <Card at={() => { const a = actors.get(id); return a ? head.copy(a.position).setY(a.position.y + a.lift - a.sink * 0.7 + 1.08) : null }} title={hidden ? 'Anonymous blob' : person.username}>
      <div className="who">
        <BlobGlyph avatar={person.avatar} size={46} />
        <div>
          <h3>{hidden ? 'Anonymous blob' : person.username}{me && <span className="soft"> (you)</span>}</h3>
          <p className="small soft num">{hidden ? 'Keeping it quiet today' : `${person.course} · Roll ${person.rollNumber}`}</p>
        </div>
      </div>
      <p className="world-text num">{person.dailyStreak ? `${person.dailyStreak}-day streak` : 'No streak yet'}</p>
      <button type="button" className="btn line small" onClick={() => { const a = actors.get(id); if (a) poke(a.rig, 6); sfx.squish() }}>Squish</button>
    </Card>
  )
}

export function WorldCards() {
  const selected = useHubStore(s => s.selected)
  const busy = useHubStore(s => (!!s.reveal && !s.revealDone) || s.sheetOpen)
  return (
    <div className="world-layer">
      {!busy && (Object.keys(NAMES) as ObjectId[]).map(id => <Pin key={id} id={id} />)}
      {selected === 'table' && <TableCard />}
      {selected === 'banquette' && <SofaCard />}
      {selected === 'settee' && <SetteeCard />}
      {selected?.startsWith('blob:') && <BlobCard key={selected} id={selected.slice(5)} />}
    </div>
  )
}
