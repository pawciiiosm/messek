import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from './uiStore'

describe('UIStore', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    // Reset store state
    useUIStore.setState({
      isPanelOpen: false,
      unreadCount: 0,
      isDarkMode: false,
    })
  })

  describe('togglePanel', () => {
    it('should toggle isPanelOpen from false to true', () => {
      const store = useUIStore.getState()
      expect(store.isPanelOpen).toBe(false)

      store.togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)
    })

    it('should toggle isPanelOpen from true to false', () => {
      const store = useUIStore.getState()
      store.togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      store.togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)
    })
  })

  describe('setUnreadCount', () => {
    it('should set unread count to positive number', () => {
      const store = useUIStore.getState()
      store.setUnreadCount(5)
      expect(useUIStore.getState().unreadCount).toBe(5)
    })

    it('should set unread count to zero', () => {
      const store = useUIStore.getState()
      store.setUnreadCount(5)
      store.setUnreadCount(0)
      expect(useUIStore.getState().unreadCount).toBe(0)
    })

    it('should not allow negative unread count', () => {
      const store = useUIStore.getState()
      store.setUnreadCount(-5)
      expect(useUIStore.getState().unreadCount).toBe(0)
    })
  })

  describe('setDarkMode', () => {
    it('should set dark mode to true', () => {
      const store = useUIStore.getState()
      store.setDarkMode(true)
      expect(useUIStore.getState().isDarkMode).toBe(true)
    })

    it('should set dark mode to false', () => {
      const store = useUIStore.getState()
      store.setDarkMode(true)
      store.setDarkMode(false)
      expect(useUIStore.getState().isDarkMode).toBe(false)
    })

    it('should persist dark mode preference to localStorage', () => {
      const store = useUIStore.getState()
      store.setDarkMode(true)
      expect(localStorage.getItem('messenger-widget-dark-mode')).toBe('true')

      store.setDarkMode(false)
      expect(localStorage.getItem('messenger-widget-dark-mode')).toBe('false')
    })
  })

  describe('localStorage persistence', () => {
    it('should persist dark mode preference to localStorage', () => {
      const store = useUIStore.getState()
      store.setDarkMode(true)
      const saved = localStorage.getItem('messenger-widget-dark-mode')
      expect(saved).toBe('true')
    })
  })
})
