import { create } from 'zustand'
import type { Screen } from '../types'

interface AppState {
  screen: Screen
  setScreen: (s: Screen) => void
}

export const useAppStore = create<AppState>((set) => ({
  screen: 'login',
  setScreen: (screen) => set({ screen }),
}))
