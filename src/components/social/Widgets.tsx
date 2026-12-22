import { useState } from 'react'
import { useSocialStore, getTodayThisOrThat, getTodayChallenge } from '../../store/socialStore'
import { useAuthStore } from '../../store/authStore'
import { MOCK_USERS, MOCK_EVENTS } from '../../data/mockCohort'
import { useTaskStore } from '../../store/taskStore'

const cardStyle: React.CSSProperties = {
  background: 'rgba(50,21,61,0.65)', backdropFilter: 'blur(14px)',
  border: '1px solid rgba(177,118,194,0.2)', borderRadius: 16, padding: 16,
}
const headStyle: React.CSSProperties = { fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 10, color: '#ffcf87' }

export function RandomCharcha() {
  const { threads, addThread, upvoteThread, replyThread } = useSocialStore()
  const user = useAuthStore(s => s.user)!
  const [text, setText] = useState('')
  const [anon, setAnon] = useState(false)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  const post = () => {
    if (!text.trim()) return
    addThread({ id: `t-${Date.now()}`, author: user.username, authorAvatar: user.avatar, text, upvotes: 0, anonymous: anon, replies: [], timestamp: Date.now() })
    setText('')
  }

  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Random Charcha</h3>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Start a thread..."
          style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(177,118,194,0.3)', background: 'rgba(30,16,40,0.6)', color: 'white', fontSize: 13 }}
          onKeyDown={e => e.key === 'Enter' && post()} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#a89bb2', cursor: 'pointer' }}>
          <input type="checkbox" checked={anon} onChange={() => setAnon(!anon)} /> Anon
        </label>
        <button onClick={post} className="btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>Post</button>
      </div>
      <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {threads.map(t => (
          <div key={t.id} style={{ background: 'rgba(30,16,40,0.4)', borderRadius: 10, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: '#b176c2', fontWeight: 700 }}>{t.anonymous ? 'Anonymous' : t.author}</span>
              <button onClick={() => upvoteThread(t.id)} style={{ background: 'none', border: 'none', color: '#ffcf87', cursor: 'pointer', fontSize: 12 }}>
                {t.upvotes} upvotes
              </button>
            </div>
            <p style={{ fontSize: 13, color: '#f0e6f6' }}>{t.text}</p>
            {t.replies.map(r => (
              <div key={r.id} style={{ marginTop: 6, marginLeft: 16, fontSize: 12, color: '#a89bb2' }}>
                <strong>{r.author}:</strong> {r.text}
              </div>
            ))}
            {replyTo === t.id ? (
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Reply..."
                  style={{ flex: 1, padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(177,118,194,0.2)', background: 'rgba(30,16,40,0.4)', color: 'white', fontSize: 12 }} />
                <button onClick={() => { replyThread(t.id, { id: `r-${Date.now()}`, author: user.username, text: replyText, timestamp: Date.now() }); setReplyText(''); setReplyTo(null) }}
                  style={{ padding: '4px 10px', borderRadius: 6, background: 'rgba(240,141,184,0.3)', border: 'none', color: 'white', fontSize: 11, cursor: 'pointer' }}>Send</button>
              </div>
            ) : (
              <button onClick={() => setReplyTo(t.id)} style={{ background: 'none', border: 'none', color: '#b176c2', fontSize: 11, cursor: 'pointer', marginTop: 4 }}>Reply</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function MysteryBox() {
  const { mysteryRevealed, todayMystery, revealMystery } = useSocialStore()
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Mystery Box</h3>
      {mysteryRevealed ? (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <p style={{ fontSize: 15, color: '#f0e6f6', fontWeight: 600 }}>{todayMystery}</p>
          <p style={{ fontSize: 11, color: '#a89bb2', marginTop: 8 }}>Come back tomorrow for a new one!</p>
        </div>
      ) : (
        <div onClick={revealMystery} style={{ textAlign: 'center', padding: 24, cursor: 'pointer', background: 'linear-gradient(135deg, rgba(240,141,184,0.2), rgba(200,155,84,0.2))', borderRadius: 12, border: '2px dashed rgba(200,155,84,0.4)' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>?</div>
          <p style={{ color: '#ffcf87', fontWeight: 700 }}>Tap to reveal today's surprise!</p>
        </div>
      )}
    </div>
  )
}

export function ThisOrThat() {
  const { thisOrThatVote, thisOrThatA, thisOrThatB, voteThisOrThat } = useSocialStore()
  const { optionA, optionB } = getTodayThisOrThat()
  const total = thisOrThatA + thisOrThatB
  const pctA = total ? Math.round((thisOrThatA / total) * 100) : 50

  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>This or That</h3>
      <div style={{ display: 'flex', gap: 12 }}>
        {[{ label: optionA, choice: 'A' as const, pct: pctA }, { label: optionB, choice: 'B' as const, pct: 100 - pctA }].map(({ label, choice, pct }) => (
          <button key={choice} onClick={() => voteThisOrThat(choice)} disabled={!!thisOrThatVote}
            style={{ flex: 1, padding: 20, borderRadius: 12, background: thisOrThatVote === choice ? 'rgba(240,141,184,0.3)' : 'rgba(30,16,40,0.4)', border: thisOrThatVote === choice ? '2px solid #f08db8' : '1px solid rgba(177,118,194,0.2)', color: 'white', cursor: thisOrThatVote ? 'default' : 'pointer', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            {thisOrThatVote && <div style={{ position: 'absolute', bottom: 0, left: 0, width: `${pct}%`, height: 4, background: '#f08db8', borderRadius: 2 }} />}
            <div style={{ fontSize: 15, fontWeight: 700 }}>{label}</div>
            {thisOrThatVote && <div style={{ fontSize: 20, fontWeight: 800, color: '#ffcf87', marginTop: 4 }}>{pct}%</div>}
          </button>
        ))}
      </div>
    </div>
  )
}

export function CreativeChallenges() {
  const { challengeCompleted, completeChallenge } = useSocialStore()
  const addChai = useAuthStore(s => s.addChai)
  const challenge = getTodayChallenge()
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Creative Challenge</h3>
      <p style={{ fontSize: 14, marginBottom: 12, color: '#f0e6f6' }}>{challenge}</p>
      <button onClick={() => { if (!challengeCompleted) { completeChallenge(); addChai(10) } }} disabled={challengeCompleted}
        className="btn-primary" style={{ width: '100%', opacity: challengeCompleted ? 0.5 : 1 }}>
        {challengeCompleted ? 'Completed! +10 Chai' : 'Mark Complete (+10 Chai)'}
      </button>
    </div>
  )
}

export function ArtOfTheDay() {
  const { dailyTask } = useTaskStore()
  if (!dailyTask) return null
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Art of the Day</h3>
      <p style={{ fontSize: 13, color: '#a89bb2', marginBottom: 8 }}>{dailyTask.prompt}</p>
      <p style={{ fontSize: 12, color: '#b176c2' }}>{dailyTask.entries.length} entries so far</p>
      {dailyTask.revealed && dailyTask.winnerId && (
        <div style={{ marginTop: 8, padding: 8, background: 'rgba(200,155,84,0.15)', borderRadius: 8 }}>
          <p style={{ fontSize: 12, color: '#ffcf87', fontWeight: 700 }}>
            Winner: {dailyTask.entries.find(e => e.userId === dailyTask.winnerId)?.username}
          </p>
        </div>
      )}
      <p style={{ fontSize: 11, color: '#a89bb2', marginTop: 8 }}>Open the Hub to participate & vote!</p>
    </div>
  )
}

export function RandomCreativePairing() {
  const { pairingResult, doPairing } = useSocialStore()
  const user = useAuthStore(s => s.user)!
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Random Creative Pairing</h3>
      {pairingResult ? (
        <div style={{ textAlign: 'center', padding: 12 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#f08db8' }}>{pairingResult.user1} + {pairingResult.user2}</p>
          <p style={{ fontSize: 13, color: '#f0e6f6', marginTop: 8 }}>15-min theme: <strong>{pairingResult.theme}</strong></p>
        </div>
      ) : (
        <button onClick={() => doPairing(user.username)} className="btn-primary" style={{ width: '100%' }}>
          Find My Creative Buddy
        </button>
      )}
    </div>
  )
}

export function CohortBingo() {
  const { bingoGrid, toggleBingo } = useSocialStore()
  const checkBingo = () => {
    for (let r = 0; r < 4; r++) { if (bingoGrid.slice(r * 4, r * 4 + 4).every(c => c.completed)) return true }
    for (let c = 0; c < 4; c++) { if ([0, 1, 2, 3].every(r => bingoGrid[r * 4 + c].completed)) return true }
    if ([0, 5, 10, 15].every(i => bingoGrid[i].completed)) return true
    if ([3, 6, 9, 12].every(i => bingoGrid[i].completed)) return true
    return false
  }
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Cohort Bingo {checkBingo() && <span style={{ color: '#22c55e' }}> BINGO!</span>}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
        {bingoGrid.map((cell, i) => (
          <button key={i} onClick={() => toggleBingo(i)}
            style={{ padding: 6, borderRadius: 6, fontSize: 10, lineHeight: 1.2, minHeight: 52, border: cell.completed ? '2px solid #22c55e' : '1px solid rgba(177,118,194,0.2)', background: cell.completed ? 'rgba(34,197,94,0.15)' : 'rgba(30,16,40,0.4)', color: cell.completed ? '#22c55e' : '#a89bb2', cursor: 'pointer', textAlign: 'center' }}>
            {cell.text}
          </button>
        ))}
      </div>
    </div>
  )
}

export function EventsMeetups() {
  const { events, rsvpEvent } = useSocialStore()
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Events & Meetups</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
        {events.map(e => (
          <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: 'rgba(30,16,40,0.4)', borderRadius: 10 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{e.title}</div>
              <div style={{ fontSize: 11, color: '#a89bb2' }}>{e.date} · {e.location} · {e.attendees} going</div>
            </div>
            <button onClick={() => rsvpEvent(e.id)}
              style={{ padding: '4px 12px', borderRadius: 8, border: 'none', background: e.rsvped ? 'rgba(34,197,94,0.3)' : 'rgba(240,141,184,0.3)', color: 'white', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
              {e.rsvped ? 'Going' : 'RSVP'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PeopleDiscovery() {
  const [filter, setFilter] = useState('')
  const people = MOCK_USERS.filter(u => !filter || u.course.toLowerCase().includes(filter.toLowerCase()))
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>People Discovery</h3>
      <div style={{ display: 'flex', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
        {['All', 'GAD', 'DPD/VC', 'INT', 'Animation', 'Advertising', 'Faculty'].map(tag => (
          <button key={tag} onClick={() => setFilter(tag === 'All' ? '' : tag)}
            style={{ padding: '3px 10px', borderRadius: 20, fontSize: 10, border: '1px solid rgba(177,118,194,0.3)', background: (tag === 'All' && !filter) || filter === tag ? 'rgba(240,141,184,0.3)' : 'transparent', color: 'white', cursor: 'pointer' }}>
            {tag}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
        {people.map(p => (
          <div key={p.id} style={{ padding: 8, background: 'rgba(30,16,40,0.4)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: p.avatar.color, margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
              {p.username[0]}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{p.username}</div>
            <div style={{ fontSize: 10, color: '#a89bb2' }}>{p.course} · #{p.rollNumber}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CreativeShowcase() {
  const { archive } = useTaskStore()
  return (
    <div style={cardStyle}>
      <h3 style={headStyle}>Creative Showcase & Memory Look Back</h3>
      {archive.length === 0 ? (
        <p style={{ fontSize: 13, color: '#a89bb2' }}>No completed rounds yet. Win a daily challenge to appear here!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
          {archive.map((task, i) => {
            const winner = task.entries.find(e => e.userId === task.winnerId)
            return (
              <div key={i} style={{ padding: 10, background: 'rgba(30,16,40,0.4)', borderRadius: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#ffcf87' }}>{task.date} — {task.category}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{task.prompt}</div>
                {winner && <div style={{ fontSize: 11, color: '#22c55e', marginTop: 4 }}>Winner: {winner.username} ({winner.votes} votes)</div>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
