import { create } from 'zustand'
import { UIState } from '../types'

const DARK_MODE_KEY = 'messenger-widget-dark-mode'

export const useUIStore = create<UIState>((set) => {
  // Load dark mode preference from localStorage
  const savedDarkMode = localStorage.getItem(DARK_MODE_KEY)
  const initialDarkMode = savedDarkMode ? JSON.parse(savedDarkMode) : false

  return {
    isPanelOpen: false,
    unreadCount: 0,
    isDarkMode: initialDarkMode,

    togglePanel: () =>
      set((state) => ({
        isPanelOpen: !state.isPanelOpen,
      })),

    setUnreadCount: (count: number) =>
      set({
        unreadCount: Math.max(0, count),
      }),

    setDarkMode: (isDark: boolean) => {
      localStorage.setItem(DARK_MODE_KEY, JSON.stringify(isDark))
      set({ isDarkMode: isDark })
    },
  }
})
