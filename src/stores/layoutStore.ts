import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LayoutConfig, HudWidget, ThemeConfig, CustomButton } from '../types';

interface LayoutStore {
  layout: LayoutConfig;
  setTheme: (theme: Partial<ThemeConfig>) => void;
  toggleWidget: (widgetId: string) => void;
  reorderWidgets: (widgets: HudWidget[]) => void;
  addCustomButton: (button: CustomButton) => void;
  removeCustomButton: (buttonId: string) => void;
  setBackgroundImage: (url: string) => void;
  resetLayout: () => void;
}

const DEFAULT_WIDGETS: HudWidget[] = [
  { id: 'leaderboard', type: 'leaderboard', label: 'Leaderboard', visible: true, order: 0 },
  { id: 'tasks', type: 'tasks', label: 'Tasks', visible: true, order: 1 },
  { id: 'avatar', type: 'avatar', label: 'Avatar', visible: true, order: 2 },
  { id: 'timer', type: 'timer', label: 'Deadlines', visible: true, order: 3 },
];

const DEFAULT_THEME: ThemeConfig = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  primary: '#7c3aed',
  secondary: '#06b6d4',
  accent: '#f59e0b',
  text: '#e2e8f0',
  textMuted: '#94a3b8',
};

const DEFAULT_LAYOUT: LayoutConfig = {
  widgets: DEFAULT_WIDGETS,
  theme: DEFAULT_THEME,
  customButtons: [],
};

export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      layout: DEFAULT_LAYOUT,

      setTheme: (partial) =>
        set((s) => {
          const newTheme = { ...s.layout.theme, ...partial };
          applyThemeToDOM(newTheme);
          return { layout: { ...s.layout, theme: newTheme } };
        }),

      toggleWidget: (widgetId) =>
        set((s) => ({
          layout: {
            ...s.layout,
            widgets: s.layout.widgets.map((w) =>
              w.id === widgetId ? { ...w, visible: !w.visible } : w
            ),
          },
        })),

      reorderWidgets: (widgets) =>
        set((s) => ({ layout: { ...s.layout, widgets } })),

      addCustomButton: (button) =>
        set((s) => ({
          layout: {
            ...s.layout,
            customButtons: [...s.layout.customButtons, button],
          },
        })),

      removeCustomButton: (buttonId) =>
        set((s) => ({
          layout: {
            ...s.layout,
            customButtons: s.layout.customButtons.filter((b) => b.id !== buttonId),
          },
        })),

      setBackgroundImage: (url) =>
        set((s) => ({
          layout: {
            ...s.layout,
            theme: { ...s.layout.theme, backgroundImage: url },
          },
        })),

      resetLayout: () => {
        applyThemeToDOM(DEFAULT_THEME);
        return set({ layout: DEFAULT_LAYOUT });
      },
    }),
    {
      name: 'campus-layout',
      onRehydrateStorage: () => (state) => {
        if (state) applyThemeToDOM(state.layout.theme);
      },
    }
  )
);

function applyThemeToDOM(theme: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty('--theme-bg', theme.bg);
  root.style.setProperty('--theme-surface', theme.surface);
  root.style.setProperty('--theme-primary', theme.primary);
  root.style.setProperty('--theme-secondary', theme.secondary);
  root.style.setProperty('--theme-accent', theme.accent);
  root.style.setProperty('--theme-text', theme.text);
  root.style.setProperty('--theme-text-muted', theme.textMuted);
}
