import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MoodMode } from '../types'

export type ViewId = 'overview' | 'banquette' | 'settee' | 'table' | 'cctv' | 'reveal'
export type ObjectId = 'table' | 'banquette' | 'settee'
export type Selection = ObjectId | `blob:${string}`

export interface Reveal {
  startedAt: number
  winnerId: string
  preview: boolean
}

interface HubState {
  mood: MoodMode
  sound: boolean
  view: { id: ViewId; nonce: number }
  menu: 'today' | 'look' | null
  selected: Selection | null
  hovered: ObjectId | null
  sheetOpen: boolean
  memory: 'archive' | 'scrapbook' | null
  reveal: Reveal | null
  revealDone: boolean
  setMood: (m: MoodMode) => void
  toggleSound: () => void
  look: (id: ViewId) => void
  setMenu: (m: HubState['menu']) => void
  select: (s: Selection | null) => void
  setHovered: (h: ObjectId | null) => void
  setSheet: (open: boolean) => void
  setMemory: (m: HubState['memory']) => void
  startReveal: (winnerId: string, preview: boolean) => void
  finishReveal: () => void
  clearReveal: () => void
  leaveHub: () => void
}

const CLOSED = { menu: null, selected: null, hovered: null, sheetOpen: false, memory: null } as const

export const useHubStore = create<HubState>()(persist((set, get) => ({
  mood: 'dreamscape',
  sound: false,
  view: { id: 'overview', nonce: 0 },
  ...CLOSED,
  reveal: null,
  revealDone: false,
  setMood: (mood) => set({ mood }),
  toggleSound: () => set({ sound: !get().sound }),
  look: (id) => set({ view: { id, nonce: get().view.nonce + 1 }, menu: null, selected: null }),
  setMenu: (menu) => set({ menu, selected: null }),
  select: (selected) => set({ selected, menu: null }),
  setHovered: (hovered) => { if (get().hovered !== hovered) set({ hovered }) },
  setSheet: (sheetOpen) => set({ sheetOpen, selected: null, menu: null }),
  setMemory: (memory) => set({ ...CLOSED, memory }),
  startReveal: (winnerId, preview) => set({ ...CLOSED, reveal: { startedAt: performance.now(), winnerId, preview }, revealDone: false }),
  finishReveal: () => set({ revealDone: true }),
  clearReveal: () => set({ reveal: null, revealDone: false }),
  leaveHub: () => set({ ...CLOSED, reveal: null, revealDone: false, view: { id: 'overview', nonce: 0 } }),
}), { name: 'adda-hub', partialize: s => ({ mood: s.mood, sound: s.sound }) }))
