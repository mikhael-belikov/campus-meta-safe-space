import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Search, X } from 'lucide-react'
import { CATEGORY_LABEL } from '../../data/mockCohort'
import { allMoments } from '../../data/moments'
import { daysAgoKey, formatDay } from '../../lib/day'
import { useAuthStore } from '../../store/authStore'
import { useSocialStore } from '../../store/socialStore'
import { useTaskStore } from '../../store/taskStore'
import type { Critique, Moment } from '../../types'
import { BlobGlyph } from '../ui/BlobGlyph'
import { MomentArt } from './MomentArt'

export type MemoryView = 'archive' | 'scrapbook'
const PERIODS: [string, (date: string) => boolean][] = [
  ['Any time', () => true], ['Last 7 days', d => d >= daysAgoKey(7)], ['Last 30 days', d => d >= daysAgoKey(30)], ['Older', d => d < daysAgoKey(30)],
]
const useMoments = () => {
  const archive = useTaskStore(s => s.archive), critiques = useSocialStore(s => s.critiques)
  return useMemo(() => allMoments(archive, critiques), [archive, critiques])
}

function Critiques({ list }: { list: Critique[] }) {
  if (!list.length) return <p className="soft small">No critiques yet. Be the first.</p>
  return <ul className="critiques">{list.map(c => <li key={c.id}><p>{c.text}</p><p className="small soft">{c.author}, {c.role === 'Teacher' ? 'faculty' : 'peer'}</p></li>)}</ul>
}

function Archive({ onOpenBook }: { onOpenBook: (id: string) => void }) {
  const moments = useMoments()
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState(0)
  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return moments.filter(m => PERIODS[period][1](m.date) && words.every(w => `${m.title} ${m.author} ${m.prompt} ${m.text} ${CATEGORY_LABEL[m.category]}`.toLowerCase().includes(w)))
  }, [moments, query, period])
  const [picked, setPicked] = useState<string>()
  const shown = found.find(m => m.id === picked) ?? found[0]
  return (
    <div className="archive">
      <div className="archive-list">
        <h2>Find a Moment</h2>
        <div className="search"><Search size={17} aria-hidden /><input className="field" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try chai, poster or a name" aria-label="Search past works" /></div>
        <div className="choices" role="group" aria-label="Time period">{PERIODS.map(([name], i) => <button key={name} type="button" className="choice" aria-pressed={i === period} onClick={() => setPeriod(i)}>{name}</button>)}</div>
        {found.length ? (
          <ol className="moment-list">
            {found.map((m, i) => (
              <li key={m.id}><button type="button" aria-current={m.id === shown?.id} onClick={() => setPicked(m.id)}>
                <span className="moment-no num">{i + 1}</span><span className="moment-name display">{m.title}</span><span className="small soft">{m.author}, {formatDay(m.date, { day: 'numeric', month: 'short' })}</span>
              </button></li>
            ))}
          </ol>
        ) : <p className="empty">Nothing matches that. Try fewer words, or a longer period.</p>}
      </div>
      {shown && (
        <article className="archive-view" key={shown.id}>
          <div className="mounted"><MomentArt moment={shown} /></div>
          <div className="archive-words">
            <h3>{shown.title}</h3>
            <p className="soft small num">{CATEGORY_LABEL[shown.category]}, {formatDay(shown.date)} · {shown.votes} votes</p>
            <p className="work">{shown.text}</p>
            <div className="by"><BlobGlyph avatar={shown.avatar} size={36} /><span>{shown.author}</span></div>
            <h4>What people said</h4>
            <Critiques list={shown.critiques} />
            <button type="button" className="link" onClick={() => onOpenBook(shown.id)}><BookOpen size={15} aria-hidden /> Open in the scrapbook</button>
          </div>
        </article>
      )}
    </div>
  )
}

function AddCritique({ moment }: { moment: Moment }) {
  const user = useAuthStore(s => s.user)!, add = useSocialStore(s => s.addCritique)
  const [open, setOpen] = useState(false), [text, setText] = useState('')
  if (!open) return <button type="button" className="link" onClick={() => setOpen(true)}>Add a critique / memory +</button>
  return (
    <form className="add-critique" onSubmit={e => {
      e.preventDefault()
      if (!text.trim()) return
      add(moment.id, { id: `c-${Date.now()}`, author: user.anonymous ? 'Anonymous' : user.username, role: user.role, text: text.trim() })
      setText('')
      setOpen(false)
    }}>
      <textarea className="field" autoFocus rows={2} maxLength={180} value={text} onChange={e => setText(e.target.value)} placeholder="What stayed with you?" aria-label="Your critique or memory" />
      <div className="form-row"><button type="button" className="btn line small" onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn small" disabled={!text.trim()}>Stick it in</button></div>
    </form>
  )
}

function Scrapbook({ startAt }: { startAt?: string }) {
  const moments = useMoments()
  const [page, setPage] = useState(() => Math.max(0, moments.findIndex(m => m.id === startAt)))
  const [turn, setTurn] = useState<'next' | 'prev'>('next')
  const m = moments[page]
  const go = (step: 1 | -1) => { const p = page + step; if (p >= 0 && p < moments.length) { setTurn(step > 0 ? 'next' : 'prev'); setPage(p) } }
  return (
    <div className="scrapbook">
      <h2 className="book-title">Unofficial Yearbook</h2>
      <div className="book">
        <div className="page left" key={`l${m.id}`} data-turn={turn}>
          <figure className="photo"><i /><i /><i /><i /><MomentArt moment={m} /></figure>
          <figcaption className="caption display">{m.title}</figcaption>
          <div className="stamp num" aria-label={`${m.votes} votes`}><b>{m.votes}</b>votes</div>
        </div>
        <div className="page right" key={`r${m.id}`} data-turn={turn}>
          <p className="small soft">{formatDay(m.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h3>{CATEGORY_LABEL[m.category]}</h3>
          <p className="small soft">{m.prompt}</p>
          <p className="work">{m.text}</p>
          <div className="by"><BlobGlyph avatar={m.avatar} size={44} /><span><strong>{m.author}</strong><br /><span className="small soft num">Earned {m.chai} chai</span></span></div>
          <div className="page-notes"><Critiques list={m.critiques} /></div>
          <AddCritique moment={m} />
          <span className="folio num">{page + 1} / {moments.length}</span>
        </div>
      </div>
      <nav className="book-nav" aria-label="Scrapbook pages">
        <button type="button" className="btn line" disabled={page === 0} onClick={() => go(-1)}>← Previous</button>
        <button type="button" className="btn" disabled={page === moments.length - 1} onClick={() => go(1)}>Turn page →</button>
      </nav>
    </div>
  )
}

/** Memory Look Back: one overlay, two ways to browse. */
export function Memory({ view, onView, onClose }: { view: MemoryView; onView: (v: MemoryView) => void; onClose: () => void }) {
  const [startAt, setStartAt] = useState<string>()
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); before?.focus?.() }
  }, [])
  return (
    <div className="scrim" onPointerDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="memory paper" ref={ref} role="dialog" aria-modal="true" aria-label="Memory Look Back" tabIndex={-1}>
        <header>
          <div className="choices" role="group" aria-label="View">
            <button type="button" className="choice" aria-pressed={view === 'archive'} onClick={() => onView('archive')}>Searchable archive</button>
            <button type="button" className="choice" aria-pressed={view === 'scrapbook'} onClick={() => onView('scrapbook')}>Living scrapbook</button>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={19} aria-hidden /></button>
        </header>
        {view === 'archive' ? <Archive onOpenBook={id => { setStartAt(id); onView('scrapbook') }} /> : <Scrapbook startAt={startAt} />}
      </div>
    </div>
  )
}
