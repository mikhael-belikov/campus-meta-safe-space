import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LayoutConfig, WidgetConfig } from '../types'

const WIDGETS: [string, string][] = [
  ['charcha', 'Random Charcha'], ['mystery', 'Mystery Box'], ['thisorthat', 'This or That'],
  ['challenges', 'Creative Challenges'], ['artofday', 'Art of the Day'], ['pairing', 'Random Creative Pairing'],
  ['bingo', 'Cohort Bingo'], ['events', 'Events & Meetups'], ['people', 'People Discovery'],
  ['showcase', 'Creative Showcase'],
]

const DEFAULT_WIDGETS: WidgetConfig[] = WIDGETS.map(([id, name], order) => ({ id, name, visible: true, order }))

const DEFAULT_LAYOUT: LayoutConfig = {
  theme: 'Vellum', accentColor: '#B64234', bgColor: '#E9DAC5', fontFamily: 'Nunito',
  widgets: DEFAULT_WIDGETS,
  hubButtonColor: '#4A2458', hubButtonSize: 'lg', hubButtonFont: 'Fraunces', hubPlacement: 'top',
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

export const useLayoutStore = create<LayoutState>()(persist((set, get) => {
  const patch = (partial: Partial<LayoutConfig>) => set({ layout: { ...get().layout, ...partial } })
  return {
    layout: DEFAULT_LAYOUT,
    customizerOpen: false,
    setLayout: patch,
    toggleWidget: (id) => patch({ widgets: get().layout.widgets.map(w => (w.id === id ? { ...w, visible: !w.visible } : w)) }),
    moveWidget: (id, dir) => {
      const ws = [...get().layout.widgets].sort((a, b) => a.order - b.order)
      const from = ws.findIndex(w => w.id === id), to = dir === 'up' ? from - 1 : from + 1
      if (to < 0 || to >= ws.length) return
      ;[ws[from], ws[to]] = [ws[to], ws[from]]
      patch({ widgets: ws.map((w, order) => ({ ...w, order })) })
    },
    addCustomButton: (label, color, link) =>
      patch({ customButtons: [...get().layout.customButtons, { id: `btn-${Date.now()}`, label, color, link }] }),
    removeCustomButton: (id) => patch({ customButtons: get().layout.customButtons.filter(b => b.id !== id) }),
    resetLayout: () => set({ layout: DEFAULT_LAYOUT }),
    setCustomizerOpen: (v) => set({ customizerOpen: v }),
  }
}, {
  name: 'adda-layout',
  version: 1,
  partialize: s => ({ layout: s.layout }),
  migrate: (raw) => {
    const old = (raw as { layout?: Partial<LayoutConfig> }).layout ?? {}
    const untouched = old.theme === 'Art Nouveau Plum' && old.bgColor === '#32153d'
    const kept = untouched
      ? { widgets: old.widgets, customButtons: old.customButtons, bgImage: old.bgImage }
      : old
    return { layout: { ...DEFAULT_LAYOUT, ...kept } } as LayoutState
  },
}))
