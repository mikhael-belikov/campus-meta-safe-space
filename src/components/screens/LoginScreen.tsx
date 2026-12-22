import { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'

export function LoginScreen() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [role, setRole] = useState<'Student' | 'Teacher'>('Student')
  const [isSignup, setIsSignup] = useState(true)
  const login = useAuthStore(s => s.login)
  const user = useAuthStore(s => s.user)
  const setScreen = useAppStore(s => s.setScreen)

  const fillDemo = (r: 'Student' | 'Teacher') => {
    setEmail(r === 'Student' ? 'demo.student@js-instituteofdesign.com' : 'demo.teacher@js-instituteofdesign.com')
    setUsername(r === 'Student' ? 'DemoStudent' : 'DemoTeacher')
    setRole(r)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.endsWith('@js-instituteofdesign.com') || !username.trim()) return
    if (user && !isSignup) {
      setScreen(user.avatar.displacements.length > 0 ? 'home' : 'avatar-studio')
      return
    }
    login(email, username.slice(0, 20), role)
    setScreen('splash')
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #32153d 0%, #0818A8 50%, #32153d 100%)' }}>
      <div className="glass-strong" style={{ width: 420, maxWidth: '90vw', borderRadius: 24, padding: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 42, textAlign: 'center', marginBottom: 4, background: 'linear-gradient(90deg, #f08db8, #ffcf87, #9ACFC0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          ADDA
        </h1>
        <p style={{ textAlign: 'center', color: '#a89bb2', fontSize: 13, marginBottom: 24 }}>
          A Digital Common Room — create, connect, play & belong
        </p>
        <p style={{ textAlign: 'center', fontSize: 11, color: '#7a458c', marginBottom: 20 }}>
          École Intuit Lab Delhi / JSID
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button onClick={() => fillDemo('Student')} className="btn-glass" style={{ flex: 1, fontSize: 12 }}>
            Demo Student
          </button>
          <button onClick={() => fillDemo('Teacher')} className="btn-glass" style={{ flex: 1, fontSize: 12 }}>
            Demo Teacher
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@js-instituteofdesign.com"
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(177,118,194,0.3)', background: 'rgba(30,16,40,0.6)', color: 'white', fontSize: 14 }} />
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username (max 20 chars)" maxLength={20}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(177,118,194,0.3)', background: 'rgba(30,16,40,0.6)', color: 'white', fontSize: 14 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            {(['Student', 'Teacher'] as const).map(r => (
              <button key={r} type="button" onClick={() => setRole(r)}
                style={{ flex: 1, padding: 8, borderRadius: 10, border: role === r ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.3)', background: role === r ? 'rgba(200,155,84,0.2)' : 'transparent', color: 'white', cursor: 'pointer', fontWeight: role === r ? 700 : 400 }}>
                {r}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: 8, fontSize: 16, padding: '12px 24px' }}>
            {isSignup ? 'Sign Up & Enter' : 'Log In'}
          </button>
        </form>
        <button onClick={() => setIsSignup(!isSignup)} style={{ display: 'block', margin: '12px auto 0', background: 'none', border: 'none', color: '#b176c2', cursor: 'pointer', fontSize: 12 }}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Sign up'}
        </button>
      </div>
    </div>
  )
}
