import { useRef, useState } from 'react'
import { Check, ImagePlus, X } from 'lucide-react'
import { CATEGORY_LABEL } from '../../data/mockCohort'
import { fileToDataUrl } from '../../lib/image'
import { useHubStore } from '../../store/hubStore'
import { BlobGlyph } from '../ui/BlobGlyph'
import { useTask } from './useTask'

function PostForm({ onPost }: { onPost: (text: string, image?: string) => void }) {
  const [text, setText] = useState('')
  const [image, setImage] = useState<string>()
  const [error, setError] = useState('')
  const picker = useRef<HTMLInputElement>(null)
  return (
    <form onSubmit={e => { e.preventDefault(); if (!text.trim() && !image) return setError('Write a line or add a picture first.'); onPost(text, image) }}>
      <label className="label" htmlFor="entry">Your entry</label>
      <textarea id="entry" className="field" rows={4} maxLength={280} value={text} onChange={e => { setText(e.target.value); setError('') }} placeholder="A line, a story, a caption for your picture" />
      {image && <div className="entry-image"><img src={image} alt="Your upload" /><button type="button" className="icon-btn" aria-label="Remove picture" onClick={() => setImage(undefined)}><X size={16} aria-hidden /></button></div>}
      <input ref={picker} type="file" accept="image/*" hidden onChange={async e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        try { setImage(await fileToDataUrl(file, 720)); setError('') } catch { setError('That file could not be opened as a picture.') }
      }} />
      <p className="form-error" role="alert">{error}</p>
      <div className="form-row">
        <button type="button" className="btn line" onClick={() => picker.current?.click()}><ImagePlus size={16} aria-hidden /> Picture</button>
        <button type="submit" className="btn accent">Post entry, +10 chai</button>
      </div>
    </form>
  )
}

export function TaskSheet() {
  const open = useHubStore(s => s.sheetOpen), setSheet = useHubStore(s => s.setSheet), setMemory = useHubStore(s => s.setMemory)
  const t = useTask()
  if (!open || !t.task) return null
  return (
    <aside className="sheet paper" aria-label="Task of the day">
      <header>
        <div><h2>{CATEGORY_LABEL[t.task.category]}</h2><p>{t.task.prompt}</p></div>
        <button type="button" className="icon-btn" aria-label="Close task sheet" onClick={() => setSheet(false)}><X size={18} aria-hidden /></button>
      </header>
      <div className="sheet-body">
        {t.revealed ? (
          <section>
            <h3>{t.winner?.userId === t.user.id ? 'You won. +25 chai' : `${t.winner?.username} takes the sofa`}</h3>
            <ol className="results">
              {t.ranked.map(e => (
                <li key={e.userId} data-winner={e.userId === t.task!.winnerId}>
                  <BlobGlyph avatar={e.avatar} size={38} />
                  <div><p className="result-name">{e.userId === t.user.id ? 'You' : e.username}<span className="num soft">{e.votes} votes</span></p>{e.imageDataUrl && <img src={e.imageDataUrl} alt="" />}<p>{e.text}</p></div>
                </li>
              ))}
            </ol>
            <button type="button" className="btn accent wide" onClick={() => { setSheet(false); t.again() }}>Play another round</button>
            <button type="button" className="link" onClick={() => setMemory('scrapbook')}>See it in the scrapbook</button>
          </section>
        ) : (
          <>
            <section>
              {t.mine ? (
                <div className="mine"><p className="done"><Check size={16} aria-hidden /> Your entry is in</p>{t.mine.imageDataUrl && <img src={t.mine.imageDataUrl} alt="Your entry" />}<p>{t.mine.text}</p></div>
              ) : <PostForm onPost={t.post} />}
            </section>
            <section>
              <div className="sheet-head"><h3>Vote blindly</h3><span className="num soft small">{t.votesLeft} {t.votesLeft === 1 ? 'vote' : 'votes'} left</span></div>
              <p className="small soft">Names and counts stay hidden until the reveal. Each vote earns 2 chai.</p>
              <ul className="ballot">
                {t.blind.map(e => {
                  const voted = e.votedBy.includes(t.user.id)
                  return (
                    <li key={e.userId}>
                      <p className="ballot-label">{e.label}</p>
                      {e.imageDataUrl && <img src={e.imageDataUrl} alt="" />}
                      <p className="ballot-text">{e.text}</p>
                      <button type="button" className="choice" aria-pressed={voted} aria-label={`${voted ? 'Voted for' : 'Vote for'} ${e.label}`} disabled={!voted && !t.votesLeft} onClick={() => !voted && t.vote(e.userId)}>{voted ? 'Voted' : 'Vote'}</button>
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}
      </div>
      {!t.revealed && (
        <footer>
          <button type="button" className="btn accent wide" disabled={!t.canReveal} onClick={t.reveal}>Reveal winner</button>
          <p className="small soft">{t.canReveal ? 'This closes voting for the day.' : !t.mine ? 'Post an entry and cast a vote to unlock.' : 'Cast at least one vote to unlock.'}</p>
          <button type="button" className="link small" onClick={t.preview}>Quick preview of the reveal</button>
        </footer>
      )}
    </aside>
  )
}
