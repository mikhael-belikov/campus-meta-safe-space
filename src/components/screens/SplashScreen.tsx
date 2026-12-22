import { useCallback, useEffect, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'

const FRAMES = [
  { bg: '#0818A8', ink: '#9ACFC0', words: 'create' },
  { bg: '#7078B8', ink: '#F5ECE0', words: 'connect' },
  { bg: '#9ACFC0', ink: '#0818A8', words: 'play and belong' },
]
const BEAT = 850

export function SplashScreen() {
  const [frame, setFrame] = useState(0)
  const setScreen = useAppStore(s => s.setScreen)
  const onboarded = useAuthStore(s => s.user?.onboarded)
  const next = useCallback(() => setScreen(onboarded ? 'home' : 'avatar-studio'), [setScreen, onboarded])

  useEffect(() => {
    const timers = [setTimeout(() => setFrame(1), BEAT), setTimeout(() => setFrame(2), BEAT * 2), setTimeout(next, BEAT * 3 + 350)]
    return () => timers.forEach(clearTimeout)
  }, [next])

  return (
    <button type="button" className="splash" onClick={next} aria-label="ADDA. Skip the intro">
      {FRAMES.slice(0, frame + 1).map((f, i) => (
        <span key={i} className="splash-frame" style={{ background: f.bg, color: f.ink }}>
          <span className="splash-word" aria-hidden>
            {[...'ADDA'].map((letter, j) => <span key={j} className="splash-letter"><span style={{ animationDelay: `${j * 0.055}s` }}>{letter}</span></span>)}
          </span>
          <span className="splash-tag display">{f.words}</span>
        </span>
      ))}
      <span className="splash-skip" style={{ color: FRAMES[frame].ink }}>Click to skip</span>
    </button>
  )
}

