import { useEffect } from 'react'
import { useAppStore } from './store/appStore'
import { useAuthStore } from './store/authStore'
import { LoginScreen } from './components/screens/LoginScreen'
import { SplashScreen } from './components/screens/SplashScreen'
import { AvatarStudioScreen } from './components/screens/AvatarStudioScreen'
import { HomeScreen } from './components/screens/HomeScreen'
import { HubScreen } from './components/screens/HubScreen'

export default function App() {
  const screen = useAppStore(s => s.screen)
  const setScreen = useAppStore(s => s.setScreen)
  const user = useAuthStore(s => s.user)

  useEffect(() => {
    if (user) {
      setScreen(user.avatar.displacements.length > 0 ? 'home' : 'avatar-studio')
    }
  }, [])

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {screen === 'login' && <LoginScreen />}
      {screen === 'splash' && <SplashScreen />}
      {screen === 'avatar-studio' && user && <AvatarStudioScreen />}
      {screen === 'home' && user && <HomeScreen />}
      {screen === 'hub' && user && <HubScreen />}
    </div>
  )
}
