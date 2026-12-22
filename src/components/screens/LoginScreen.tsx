import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'
import type { Role } from '../../types'
import { LoungeVignette } from '../ui/LoungeVignette'

const DOMAIN = '@js-instituteofdesign.com'

export function LoginScreen() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [role, setRole] = useState<Role>('Student')
  const [isSignup, setIsSignup] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const signUp = useAuthStore(s => s.signUp)
  const logIn = useAuthStore(s => s.logIn)
  const setScreen = useAppStore(s => s.setScreen)

  const fillDemo = (r: Role) => {
    setEmail(`demo.${r.toLowerCase()}${DOMAIN}`)
    setUsername(`Demo${r}`)
    setRole(r)
    setIsSignup(true)
    setError(null)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const address = email.trim().toLowerCase()
    if (!address.endsWith(DOMAIN) || address.length === DOMAIN.length) return setError(`Use your college address. It ends in ${DOMAIN}`)
    if (isSignup) {
      if (!username.trim()) return setError('Pick a username. It is what your peers will see.')
      signUp(address, username.trim().slice(0, 20), role)
    } else if (!logIn(address)) {
      return setError('No account with that email on this device. Sign up instead.')
    }
    setScreen('splash')
  }

  return (
    <main className="login">
      <div className="login-art"><LoungeVignette /></div>
      <section className="login-form">
        <div className="login-inner">
          <h1 className="login-mark">ADDA</h1>
          <p className="login-line display">A digital common room. Create, connect, play and belong.</p>

          <form onSubmit={submit} noValidate>
            <label className="label" htmlFor="email">College email</label>
            <input id="email" className="field" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={`you${DOMAIN}`} aria-invalid={!!error} aria-describedby="login-error" />
            {isSignup && (
              <>
                <label className="label" htmlFor="username">Username</label>
                <input id="username" className="field" autoComplete="nickname" value={username} onChange={e => setUsername(e.target.value)} placeholder="Up to 20 characters" maxLength={20} />
                <div className="login-roles" role="group" aria-label="I am a">
                  {(['Student', 'Teacher'] as const).map(r => (
                    <button key={r} type="button" className="choice" aria-pressed={role === r} onClick={() => setRole(r)}>{r}</button>
                  ))}
                </div>
              </>
            )}
            <p id="login-error" className="login-error" role="alert">{error}</p>
            <button type="submit" className="btn accent wide">{isSignup ? 'Sign up and enter' : 'Log in'} <ArrowRight size={17} aria-hidden /></button>
          </form>

          <button type="button" className="link" onClick={() => { setIsSignup(!isSignup); setError(null) }}>
            {isSignup ? 'Already have an account? Log in' : 'New here? Sign up'}
          </button>

          <div className="login-demo">
            <span className="small soft">Just looking around?</span>
            <button type="button" className="btn line small" onClick={() => fillDemo('Student')}>Demo Student</button>
            <button type="button" className="btn line small" onClick={() => fillDemo('Teacher')}>Demo Teacher</button>
          </div>
        </div>
      </section>
    </main>
  )
}

