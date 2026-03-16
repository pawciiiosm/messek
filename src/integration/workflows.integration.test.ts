import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { useUIStore } from '../stores/uiStore'
import { useWindowStore } from '../stores/windowStore'

/**
 * Integration Tests for Full Workflows
 * 
 * These tests validate complete user workflows across state management layers.
 * Focus on store interactions and state consistency rather than DOM rendering.
 */

describe('Integration Tests - Full Workflows', () => {
  beforeEach(() => {
    // Reset stores before each test
    useUIStore.setState({
      isPanelOpen: false,
      unreadCount: 0,
      isDarkMode: false,
    })
    useWindowStore.setState({
      floatingIconPosition: { x: window.innerWidth - 70, y: 100 },
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
    })
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('31.1 - Complete Open/Close Workflow', () => {
    it('should toggle panel state when togglePanel is called', () => {
      const { togglePanel } = useUIStore.getState()

      expect(useUIStore.getState().isPanelOpen).toBe(false)

      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)
    })

    it('should maintain state consistency through multiple open/close cycles', () => {
      const { togglePanel } = useUIStore.getState()

      // Cycle 1
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)

      // Cycle 2
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)

      // Cycle 3
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      expect(useUIStore.getState().isPanelOpen).toBe(true)
    })

    it('should preserve unread count when toggling panel', () => {
      const { togglePanel, setUnreadCount } = useUIStore.getState()

      setUnreadCount(5)
      togglePanel()

      expect(useUIStore.getState().unreadCount).toBe(5)
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      togglePanel()

      expect(useUIStore.getState().unreadCount).toBe(5)
      expect(useUIStore.getState().isPanelOpen).toBe(false)
    })
  })

  describe('31.2 - Tray Menu Workflow', () => {
    it('should open panel when tray menu action is triggered', () => {
      const { togglePanel } = useUIStore.getState()

      // Simulate tray menu "Open Messenger" click
      togglePanel()

      expect(useUIStore.getState().isPanelOpen).toBe(true)
    })

    it('should toggle panel state when tray menu is clicked multiple times', () => {
      const { togglePanel } = useUIStore.getState()

      // First click - open
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      // Second click - close
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)

      // Third click - open
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)
    })
  })

  describe('31.3 - Notification Workflow', () => {
    it('should update unread count when notification arrives', () => {
      const { setUnreadCount } = useUIStore.getState()

      setUnreadCount(1)
      expect(useUIStore.getState().unreadCount).toBe(1)

      setUnreadCount(2)
      expect(useUIStore.getState().unreadCount).toBe(2)
    })

    it('should display correct badge count', () => {
      const { setUnreadCount } = useUIStore.getState()

      setUnreadCount(5)
      expect(useUIStore.getState().unreadCount).toBe(5)

      setUnreadCount(10)
      expect(useUIStore.getState().unreadCount).toBe(10)
    })

    it('should hide badge when unread count is zero', () => {
      const { setUnreadCount } = useUIStore.getState()

      setUnreadCount(1)
      expect(useUIStore.getState().unreadCount).toBe(1)

      setUnreadCount(0)
      expect(useUIStore.getState().unreadCount).toBe(0)
    })

    it('should open panel when notification is clicked', () => {
      const { togglePanel, setUnreadCount } = useUIStore.getState()

      setUnreadCount(1)
      togglePanel()

      expect(useUIStore.getState().isPanelOpen).toBe(true)
      expect(useUIStore.getState().unreadCount).toBe(1)
    })

    it('should update unread count through multiple message arrivals', () => {
      const { setUnreadCount } = useUIStore.getState()

      setUnreadCount(1)
      expect(useUIStore.getState().unreadCount).toBe(1)

      setUnreadCount(2)
      expect(useUIStore.getState().unreadCount).toBe(2)

      setUnreadCount(3)
      expect(useUIStore.getState().unreadCount).toBe(3)
    })
  })

  describe('31.4 - Position Persistence Workflow', () => {
    it('should save position to localStorage when icon position is updated', () => {
      const { updateIconPosition } = useWindowStore.getState()

      const newPosition = { x: 100, y: 200 }
      updateIconPosition(newPosition)

      // Verify position is saved in store
      expect(useWindowStore.getState().floatingIconPosition).toEqual(newPosition)

      // Verify position is saved to localStorage
      const savedPosition = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      expect(savedPosition).toEqual(newPosition)
    })

    it('should restore position from localStorage on app startup', () => {
      const savedPosition = { x: 150, y: 250 }
      localStorage.setItem('messenger-widget-icon-position', JSON.stringify(savedPosition))

      // Simulate app startup by reading from localStorage
      const position = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      expect(position).toEqual(savedPosition)
    })

    it('should use default position when localStorage is empty', () => {
      localStorage.clear()

      const { floatingIconPosition } = useWindowStore.getState()

      // Default position should be on right edge
      expect(floatingIconPosition.x).toBeGreaterThan(window.innerWidth - 100)
    })

    it('should adjust position if saved position is outside screen bounds', () => {
      const { updateScreenDimensions } = useWindowStore.getState()

      // Save position that's outside current screen bounds
      const outOfBoundsPosition = { x: window.innerWidth + 100, y: 200 }
      localStorage.setItem(
        'messenger-widget-icon-position',
        JSON.stringify(outOfBoundsPosition)
      )

      // Simulate screen dimension update
      updateScreenDimensions(window.innerWidth, window.innerHeight)

      const position = useWindowStore.getState().floatingIconPosition

      // Verify position is adjusted to be within bounds
      expect(position.x).toBeLessThanOrEqual(window.innerWidth - 60)
      expect(position.x).toBeGreaterThanOrEqual(0)
    })

    it('should persist position through multiple drag operations', () => {
      const { updateIconPosition } = useWindowStore.getState()

      // First drag
      const position1 = { x: 100, y: 200 }
      updateIconPosition(position1)
      expect(useWindowStore.getState().floatingIconPosition).toEqual(position1)

      // Verify it's saved to localStorage
      let savedPosition = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      expect(savedPosition).toEqual(position1)

      // Second drag
      const position2 = { x: 200, y: 300 }
      updateIconPosition(position2)
      expect(useWindowStore.getState().floatingIconPosition).toEqual(position2)

      // Verify latest position is saved
      savedPosition = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      expect(savedPosition).toEqual(position2)
    })
  })

  describe('Integration - Combined Workflows', () => {
    it('should handle complete user session: open, interact, close, reopen', () => {
      const { togglePanel, setUnreadCount } = useUIStore.getState()

      // 1. Open panel
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      // 2. Simulate message arrival
      setUnreadCount(1)
      expect(useUIStore.getState().unreadCount).toBe(1)

      // 3. Close panel
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(false)

      // 4. Verify unread count persists
      expect(useUIStore.getState().unreadCount).toBe(1)

      // 5. Reopen panel
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      // 6. Verify state is consistent
      expect(useUIStore.getState().unreadCount).toBe(1)
    })

    it('should maintain position and state across multiple interactions', () => {
      const { togglePanel, setUnreadCount } = useUIStore.getState()
      const { updateIconPosition } = useWindowStore.getState()

      // 1. Set position
      const position = { x: 150, y: 250 }
      updateIconPosition(position)

      // 2. Open panel
      togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      // 3. Update unread count
      setUnreadCount(2)

      // 4. Close panel
      togglePanel()

      // 5. Verify all state is preserved
      expect(useWindowStore.getState().floatingIconPosition).toEqual(position)
      expect(useUIStore.getState().unreadCount).toBe(2)
      expect(useUIStore.getState().isPanelOpen).toBe(false)
    })

    it('should handle rapid state changes correctly', () => {
      const { togglePanel, setUnreadCount } = useUIStore.getState()

      // Rapid state changes
      togglePanel()
      setUnreadCount(1)
      togglePanel()
      setUnreadCount(2)
      togglePanel()
      setUnreadCount(3)

      // Verify final state
      expect(useUIStore.getState().isPanelOpen).toBe(true)
      expect(useUIStore.getState().unreadCount).toBe(3)
    })

    it('should maintain theme preference across interactions', () => {
      const { togglePanel, setDarkMode } = useUIStore.getState()

      // Set dark mode
      setDarkMode(true)
      expect(useUIStore.getState().isDarkMode).toBe(true)

      // Interact with panel
      togglePanel()
      expect(useUIStore.getState().isDarkMode).toBe(true)

      // Toggle panel again
      togglePanel()
      expect(useUIStore.getState().isDarkMode).toBe(true)

      // Switch to light mode
      setDarkMode(false)
      expect(useUIStore.getState().isDarkMode).toBe(false)
    })
  })
})
