import { useState, type ComponentType, type ReactNode } from 'react'
import { ArrowBigUp, Check } from 'lucide-react'
import { CATEGORY_LABEL, MOCK_USERS } from '../../data/mockCohort'
import { allMoments } from '../../data/moments'
import { formatDay } from '../../lib/day'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'
import { todayChallenge, todayMystery, todayPair, todayPairVotes, useSocialStore } from '../../store/socialStore'
import { useTaskStore } from '../../store/taskStore'
import type { ChatThread } from '../../types'
import type { MemoryView } from '../hub/Memory'
import { MomentArt } from '../hub/MomentArt'
import { BlobGlyph } from '../ui/BlobGlyph'

export interface WidgetProps { openMemory: (view: MemoryView) => void }

const Card = ({ title, aside, tone, children }: { title: string; aside?: ReactNode; tone?: string; children: ReactNode }) => (
  <section className={`w paper ${tone ?? ''}`} aria-label={title}>
    <header className="w-head"><h2>{title}</h2>{aside}</header>
    {children}
  </section>
)

function ago(t: number) {
  const m = Math.floor((Date.now() - t) / 60000)
  return m < 1 ? 'just now' : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`
}

function Thread({ t }: { t: ChatThread }) {
  const user = useAuthStore(s => s.user)!
  const { upvoteThread, replyThread } = useSocialStore.getState()
  const [replying, setReplying] = useState(false), [text, setText] = useState('')
  return (
    <li className="thread">
      {t.anonymous ? <span className="mask" aria-hidden>?</span> : <BlobGlyph avatar={t.authorAvatar} size={34} />}
      <div className="thread-body">
        <p className="small"><b>{t.anonymous ? 'Anonymous' : t.author}</b> <span className="soft num">{ago(t.timestamp)}</span></p>
        <p>{t.text}</p>
        {t.replies.map(r => <p key={r.id} className="reply"><b>{r.author}</b> {r.text}</p>)}
        {replying ? (
          <form className="reply-form" onSubmit={e => {
            e.preventDefault()
            if (!text.trim()) return
            replyThread(t.id, user.anonymous ? 'Anonymous' : user.username, text.trim())
            setText('')
            setReplying(false)
          }}>
            <input className="field" autoFocus value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setReplying(false) }} placeholder="Write a reply" aria-label={`Reply to ${t.anonymous ? 'this thread' : t.author}`} />
            <button className="btn small">Send</button>
          </form>
        ) : <button type="button" className="link small" onClick={() => setReplying(true)}>Reply</button>}
      </div>
      <button type="button" className="upvote num" aria-pressed={!!t.upvotedByMe} aria-label={`Upvote, ${t.upvotes} so far`} onClick={() => upvoteThread(t.id)}>
        <ArrowBigUp size={19} fill={t.upvotedByMe ? 'currentColor' : 'none'} aria-hidden />{t.upvotes}
      </button>
    </li>
  )
}

function Charcha() {
  const threads = useSocialStore(s => s.threads), user = useAuthStore(s => s.user)!
  const [text, setText] = useState(''), [anon, setAnon] = useState(user.anonymous)
  const post = () => {
    if (!text.trim()) return
    useSocialStore.getState().addThread({ id: `t-${Date.now()}`, author: user.username, authorAvatar: user.avatar, text: text.trim(), upvotes: 0, anonymous: anon || user.anonymous, replies: [], timestamp: Date.now() })
    setText('')
  }
  return (
    <Card title="Random Charcha">
      <form className="compose" onSubmit={e => { e.preventDefault(); post() }}>
        <input className="field" value={text} onChange={e => setText(e.target.value)} placeholder="Say something to the cohort" aria-label="Start a thread" />
        <div className="compose-row">
          <label className="check"><input type="checkbox" checked={anon || user.anonymous} disabled={user.anonymous} onChange={e => setAnon(e.target.checked)} /> Post anonymously</label>
          <button className="btn accent small" disabled={!text.trim()}>Post</button>
        </div>
      </form>
      <ul className="threads">{threads.map(t => <Thread key={t.id} t={t} />)}</ul>
    </Card>
  )
}

function Mystery() {
  const open = useSocialStore(s => s.daily.mysteryRevealed), reveal = useSocialStore(s => s.revealMystery)
  return (
    <Card title="Mystery Box">
      <div className="matchbox" data-open={open}>
        <div className="tray"><p className="display">{open ? todayMystery() : ''}</p></div>
        <button type="button" className="sleeve" onClick={reveal} disabled={open} aria-label="Slide the box open">
          <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="320" height="150" fill="#E8BC4E" />
            <g fill="#B64234">{Array.from({ length: 18 }, (_, i) => <path key={i} d="M160 82L150 -190H170Z" transform={`rotate(${i * 20} 160 82)`} opacity="0.85" />)}</g>
            <circle cx="160" cy="82" r="50" fill="#F5ECE0" stroke="#4A2458" strokeWidth="3" /><circle cx="160" cy="82" r="43" fill="none" stroke="#4A2458" strokeWidth="1" />
            <text x="160" y="105" textAnchor="middle" fontFamily="Fraunces, serif" fontWeight="700" fontSize="66" fill="#4A2458">?</text>
          </svg>
        </button>
      </div>
      <p className="small soft">{open ? 'A new one arrives tomorrow.' : 'One small dare a day. Slide it open.'}</p>
    </Card>
  )
}

function ThisOrThat() {
  const vote = useSocialStore(s => s.daily.thisOrThatVote), cast = useSocialStore(s => s.voteThisOrThat)
  const [a, b] = todayPair(), base = todayPairVotes()
  const A = base.A + (vote === 'A' ? 1 : 0), B = base.B + (vote === 'B' ? 1 : 0), pct = Math.round((A / (A + B)) * 100)
  return (
    <Card title="This or That" aside={vote && <span className="small soft num">{A + B} votes</span>}>
      <div className="versus" data-voted={!!vote} style={{ '--split': `${vote ? pct : 50}%` } as React.CSSProperties}>
        {([['A', a, pct], ['B', b, 100 - pct]] as const).map(([id, label, p]) => (
          <button key={id} type="button" aria-pressed={vote === id} disabled={!!vote} onClick={() => cast(id)}>
            <span className="display">{label}</span>{vote && <span className="num pct">{p}%{vote === id && <Check size={15} aria-label="your pick" />}</span>}
          </button>
        ))}
      </div>
    </Card>
  )
}

function Challenge() {
  const done = useSocialStore(s => s.daily.challengeCompleted), complete = useSocialStore(s => s.completeChallenge)
  const addChai = useAuthStore(s => s.addChai)
  return (
    <Card title="Creative Challenges" tone="dark">
      <p className="dare display">{todayChallenge()}</p>
      <button type="button" className="btn cream" disabled={done} onClick={() => { complete(); addChai(10) }}>{done ? <><Check size={16} aria-hidden /> Done, 10 chai earned</> : 'I did it, +10 chai'}</button>
    </Card>
  )
}

const Tulip = () => (
  <svg className="tulip" viewBox="0 0 120 200" aria-hidden>
    <g fill="none" stroke="#486043" strokeWidth="4" strokeLinecap="round"><path d="M60 200C58 150 66 120 60 84" /><path d="M60 176C30 168 18 140 22 112" /><path d="M60 160C92 154 102 126 98 98" /></g>
    <path d="M60 170C30 172 6 150 4 118C34 122 56 142 60 170Z" fill="#6E8A56" /><path d="M60 156C88 158 112 134 114 102C86 108 64 128 60 156Z" fill="#5A7548" />
    <path d="M60 88C34 84 26 56 36 22C46 32 52 38 60 14C68 38 74 32 84 22C94 56 86 84 60 88Z" fill="#B64234" /><path d="M60 88C48 78 46 46 60 14C74 46 72 78 60 88Z" fill="#D9705C" />
  </svg>
)

function ArtOfTheDay() {
  const task = useTaskStore(s => s.dailyTask), setScreen = useAppStore(s => s.setScreen)
  if (!task) return null
  const winner = task.revealed ? task.entries.find(e => e.userId === task.winnerId) : undefined
  return (
    <Card title={CATEGORY_LABEL[task.category]} tone="rose">
      <Tulip />
      <p className="brief display">{task.prompt}</p>
      <div className="crowd">
        {winner
          ? <><BlobGlyph avatar={{ ...winner.avatar, accessory: 'crown' }} size={52} /><p><b>{winner.username}</b> won with {winner.votes} votes</p></>
          : <><span className="stack">{task.entries.slice(0, 5).map(e => <BlobGlyph key={e.userId} avatar={e.avatar} size={38} />)}</span><p className="num">{task.entries.length} in so far</p></>}
      </div>
      <button type="button" className="link" onClick={() => setScreen('hub')}>{winner ? 'See the result in the Hub' : 'Take it to the Hub'} →</button>
    </Card>
  )
}

function Pairing() {
  const pairing = useSocialStore(s => s.daily.pairing), doPairing = useSocialStore(s => s.doPairing)
  const user = useAuthStore(s => s.user)!
  const partner = MOCK_USERS.find(u => u.id === pairing?.partnerId)
  return (
    <Card title="Random Creative Pairing">
      <div className="pair" data-met={!!partner}>
        <figure><BlobGlyph avatar={user.avatar} size={84} /><figcaption>You</figcaption></figure>
        <svg viewBox="0 0 120 50" aria-hidden><path d="M4 40Q60 -18 116 40" fill="none" stroke="var(--brass)" strokeWidth="2.4" strokeDasharray="1 7" strokeLinecap="round" /></svg>
        <figure>{partner ? <BlobGlyph avatar={partner.avatar} size={84} /> : <span className="nobody" aria-hidden>?</span>}<figcaption>{partner ? partner.username : 'Somebody'}</figcaption></figure>
      </div>
      {partner
        ? <p className="pair-theme"><span className="display">{pairing!.theme}</span><span className="small soft">Fifteen minutes, together. {partner.course}.</span></p>
        : <button type="button" className="btn wide" onClick={doPairing}>Find my creative buddy</button>}
    </Card>
  )
}

const LINES = [...[0, 1, 2, 3].flatMap(i => [[0, 1, 2, 3].map(c => i * 4 + c), [0, 1, 2, 3].map(r => r * 4 + i)]), [0, 5, 10, 15], [3, 6, 9, 12]]

function Bingo() {
  const grid = useSocialStore(s => s.bingoGrid), toggle = useSocialStore(s => s.toggleBingo), avatar = useAuthStore(s => s.user!.avatar)
  const won = LINES.filter(l => l.every(i => grid[i].completed)), lit = new Set(won.flat())
  return (
    <Card title="Cohort Bingo" aside={won.length > 0 && <span className="ribbon display">Bingo!</span>}>
      <div className="bingo">
        {grid.map((c, i) => (
          <button key={c.text} type="button" aria-pressed={c.completed} data-lit={lit.has(i)} onClick={() => toggle(i)}>
            <span>{c.text}</span>{c.completed && <i style={{ transform: `rotate(${((i * 37) % 30) - 15}deg)` }}><BlobGlyph avatar={avatar} size="100%" /></i>}
          </button>
        ))}
      </div>
    </Card>
  )
}

function Events() {
  const events = useSocialStore(s => s.events), rsvp = useSocialStore(s => s.rsvpEvent)
  return (
    <Card title="Events & Meetups">
      <ul className="events">
        {events.map(e => (
          <li key={e.id}>
            <time dateTime={e.date}><b className="display num">{formatDay(e.date, { day: 'numeric' })}</b>{formatDay(e.date, { month: 'short' })}</time>
            <div><p className="event-name">{e.title}</p><p className="small soft num">{e.location}, {e.attendees} going</p></div>
            <button type="button" className="choice" aria-pressed={e.rsvped} aria-label={`${e.rsvped ? 'Cancel RSVP for' : 'RSVP to'} ${e.title}`} onClick={() => rsvp(e.id)}>{e.rsvped ? 'Going' : 'RSVP'}</button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

const COURSES = ['All', 'GAD', 'DPD/VC', 'INT', 'Animation', 'Advertising', 'Faculty']

function People() {
  const [course, setCourse] = useState('All'), [id, setId] = useState(MOCK_USERS[0].id)
  const people = MOCK_USERS.filter(u => course === 'All' || u.course === course)
  const p = people.find(u => u.id === id) ?? people[0]
  return (
    <Card title="People Discovery">
      <div className="choices" role="group" aria-label="Course">{COURSES.map(c => <button key={c} type="button" className="choice" aria-pressed={course === c} onClick={() => setCourse(c)}>{c}</button>)}</div>
      <div className="faces">{people.map(u => <button key={u.id} type="button" aria-pressed={u.id === p.id} aria-label={u.username} title={u.username} onClick={() => setId(u.id)}><BlobGlyph avatar={u.avatar} size="100%" /></button>)}</div>
      <div className="person" key={p.id}><BlobGlyph avatar={p.avatar} size={58} /><div><h3>{p.username}</h3><p className="small soft num">{p.course}, roll {p.rollNumber}. {p.chaiPoints} chai, {p.dailyStreak}-day streak.</p></div></div>
    </Card>
  )
}

function Showcase({ openMemory }: WidgetProps) {
  const archive = useTaskStore(s => s.archive), critiques = useSocialStore(s => s.critiques)
  const latest = allMoments(archive, critiques).filter((m, i, all) => all.findIndex(x => x.category === m.category) === i).slice(0, 3)
  return (
    <Card title="Creative Showcase">
      <button type="button" className="fan" onClick={() => openMemory('scrapbook')} aria-label="Open the living scrapbook">{latest.map(m => <span key={m.id}><MomentArt moment={m} /></span>)}</button>
      <div className="fan-links"><button type="button" className="link" onClick={() => openMemory('scrapbook')}>Open the scrapbook</button><button type="button" className="link" onClick={() => openMemory('archive')}>Find a moment</button></div>
    </Card>
  )
}

/** Every widget with a rough height, so the columns can be balanced before anything is measured. */
export const WIDGETS: Record<string, { Body: ComponentType<WidgetProps>; height: number }> = {
  charcha: { Body: Charcha, height: 735 }, mystery: { Body: Mystery, height: 262 }, thisorthat: { Body: ThisOrThat, height: 206 },
  challenges: { Body: Challenge, height: 216 }, artofday: { Body: ArtOfTheDay, height: 246 }, pairing: { Body: Pairing, height: 250 },
  bingo: { Body: Bingo, height: 418 }, events: { Body: Events, height: 384 }, people: { Body: People, height: 478 }, showcase: { Body: Showcase, height: 294 },
}
