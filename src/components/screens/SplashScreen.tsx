import { useState, useEffect } from 'react'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'

const COLORS = ['#0818A8', '#7078B8', '#9ACFC0']

export function SplashScreen() {
  const [phase, setPhase] = useState(0)
  const setScreen = useAppStore(s => s.setScreen)
  const user = useAuthStore(s => s.user)

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 600),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => {
        setScreen(user?.avatar.displacements.length ? 'home' : 'avatar-studio')
      }, 1800),
    ]
    return () => timers.forEach(clearTimeout)
  }, [setScreen, user])

  const skip = () => setScreen(user?.avatar.displacements.length ? 'home' : 'avatar-studio')

  return (
    <div onClick={skip} style={{
      width: '100%', height: '100%', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: COLORS[phase],
      transition: 'background 0.5s ease',
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 96, color: 'white',
          opacity: phase >= 0 ? 1 : 0, transform: `scale(${1 + phase * 0.05})`,
          transition: 'all 0.5s ease', textShadow: '0 4px 40px rgba(0,0,0,0.3)',
        }}>
          ADDA
        </h1>
        <p style={{
          color: 'rgba(255,255,255,0.7)', fontSize: 16, marginTop: 8,
          fontFamily: 'var(--font-body)', letterSpacing: 2,
          opacity: phase >= 1 ? 1 : 0, transition: 'opacity 0.4s ease',
        }}>
          create, connect, play & belong
        </p>
      </div>
      <div style={{ position: 'absolute', bottom: 30, color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
        click to skip
      </div>
    </div>
  )
}
