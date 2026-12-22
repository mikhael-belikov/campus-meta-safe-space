import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LayoutConfig, WidgetConfig } from '../types'

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'charcha', name: 'Random Charcha', visible: true, order: 0 },
  { id: 'mystery', name: 'Mystery Box', visible: true, order: 1 },
  { id: 'thisorthat', name: 'This or That', visible: true, order: 2 },
  { id: 'challenges', name: 'Creative Challenges', visible: true, order: 3 },
  { id: 'artofday', name: 'Art of the Day', visible: true, order: 4 },
  { id: 'pairing', name: 'Random Creative Pairing', visible: true, order: 5 },
  { id: 'bingo', name: 'Cohort Bingo', visible: true, order: 6 },
  { id: 'events', name: 'Events & Meetups', visible: true, order: 7 },
  { id: 'people', name: 'People Discovery', visible: true, order: 8 },
  { id: 'showcase', name: 'Creative Showcase', visible: true, order: 9 },
]

const DEFAULT_LAYOUT: LayoutConfig = {
  theme: 'Art Nouveau Plum',
  accentColor: '#f08db8',
  bgColor: '#32153d',
  fontFamily: 'Nunito',
  widgets: DEFAULT_WIDGETS,
  hubButtonColor: '#c89b54',
  hubButtonSize: 'lg',
  hubButtonPosition: 0,
  customButtons: [],
}

interface LayoutState {
  layout: LayoutConfig
  customizerOpen: boolean
  setLayout: (l: Partial<LayoutConfig>) => void
  toggleWidget: (id: string) => void
  moveWidget: (id: string, dir: 'up' | 'down') => void
  addCustomButton: (label: string, color: string, link: string) => void
  removeCustomButton: (id: string) => void
  resetLayout: () => void
  setCustomizerOpen: (v: boolean) => void
}

export const useLayoutStore = create<LayoutState>()(persist((set, get) => ({
  layout: DEFAULT_LAYOUT,
  customizerOpen: false,
  setLayout: (partial) => set({ layout: { ...get().layout, ...partial } }),
  toggleWidget: (id) => {
    const layout = get().layout
    set({ layout: { ...layout, widgets: layout.widgets.map(w => w.id === id ? { ...w, visible: !w.visible } : w) } })
  },
  moveWidget: (id, dir) => {
    const layout = get().layout
    const ws = [...layout.widgets].sort((a, b) => a.order - b.order)
    const idx = ws.findIndex(w => w.id === id)
    const swap = dir === 'up' ? idx - 1 : idx + 1
    if (swap < 0 || swap >= ws.length) return
    const tmp = ws[idx].order; ws[idx] = { ...ws[idx], order: ws[swap].order }; ws[swap] = { ...ws[swap], order: tmp }
    set({ layout: { ...layout, widgets: ws } })
  },
  addCustomButton: (label, color, link) => {
    const layout = get().layout
    set({ layout: { ...layout, customButtons: [...layout.customButtons, { id: `btn-${Date.now()}`, label, color, link }] } })
  },
  removeCustomButton: (id) => {
    const layout = get().layout
    set({ layout: { ...layout, customButtons: layout.customButtons.filter(b => b.id !== id) } })
  },
  resetLayout: () => set({ layout: DEFAULT_LAYOUT }),
  setCustomizerOpen: (v) => set({ customizerOpen: v }),
}), { name: 'adda-layout' }))
