import { lazy, Suspense, useEffect } from 'react'
import { Grain } from './components/ui/Grain'
import { HomeScreen } from './components/screens/HomeScreen'
import { LoginScreen } from './components/screens/LoginScreen'
import { SplashScreen } from './components/screens/SplashScreen'
import { sampleDisplay } from './lib/display'
import { useAppStore } from './store/appStore'
import { useAuthStore } from './store/authStore'

const AvatarStudioScreen = lazy(() => import('./components/screens/AvatarStudioScreen'))
const HubScreen = lazy(() => import('./components/screens/HubScreen'))

const Loading = ({ label }: { label: string }) => <div className="loading display" role="status">{label}</div>

export default function App() {
  const screen = useAppStore(s => s.screen)
  const setScreen = useAppStore(s => s.setScreen)
  const user = useAuthStore(s => s.user)

  useEffect(sampleDisplay, [])
  useEffect(() => {
    const u = useAuthStore.getState().user
    if (u) setScreen(u.onboarded ? 'home' : 'avatar-studio')
  }, [setScreen])

  return (
    <>
      {(screen === 'login' || !user) && screen !== 'splash' && <LoginScreen />}
      {screen === 'splash' && <SplashScreen />}
      {user && screen === 'avatar-studio' && <Suspense fallback={<Loading label="Warming up the clay" />}><AvatarStudioScreen /></Suspense>}
      {user && screen === 'home' && <HomeScreen />}
      {user && screen === 'hub' && <Suspense fallback={<Loading label="Plumping the cushions" />}><HubScreen /></Suspense>}
      <Grain />
    </>
  )
}

