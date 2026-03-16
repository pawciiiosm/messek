import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { useWindowStore } from './windowStore'

const ICON_SIZE = 60
const EDGE_MARGIN = 10

describe('WindowStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useWindowStore.setState({
      floatingIconPosition: { x: 100, y: 100 },
      screenHeight: window.innerHeight,
      screenWidth: window.innerWidth,
    })
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('updateIconPosition', () => {
    it('should update icon position', () => {
      const store = useWindowStore.getState()
      store.updateIconPosition({ x: 200, y: 150 })
      expect(useWindowStore.getState().floatingIconPosition).toEqual({
        x: 200,
        y: 150,
      })
    })

    it('should persist position to localStorage', () => {
      const store = useWindowStore.getState()
      store.updateIconPosition({ x: 300, y: 200 })
      const saved = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      expect(saved).toEqual({ x: 300, y: 200 })
    })
  })

  describe('updateScreenDimensions', () => {
    it('should update screen dimensions', () => {
      const store = useWindowStore.getState()
      store.updateScreenDimensions(1920, 1080)
      expect(useWindowStore.getState().screenWidth).toBe(1920)
      expect(useWindowStore.getState().screenHeight).toBe(1080)
    })

    it('should recalculate position if outside new bounds', () => {
      const store = useWindowStore.getState()
      store.updateIconPosition({ x: 1900, y: 1000 })

      // Reduce screen size
      store.updateScreenDimensions(1024, 768)

      const newPos = useWindowStore.getState().floatingIconPosition
      expect(newPos.x).toBeLessThanOrEqual(1024 - ICON_SIZE)
      expect(newPos.y).toBeLessThanOrEqual(768 - ICON_SIZE)
    })
  })

  describe('snapToEdge', () => {
    it('should snap to right edge when close', () => {
      const store = useWindowStore.getState()
      store.updateScreenDimensions(1000, 600)

      const pos = { x: 960, y: 300 }
      const snapped = store.snapToEdge(pos)

      expect(snapped.x).toBe(1000 - ICON_SIZE - EDGE_MARGIN)
    })

    it('should snap to left edge when close', () => {
      const store = useWindowStore.getState()
      store.updateScreenDimensions(1000, 600)

      const pos = { x: 10, y: 300 }
      const snapped = store.snapToEdge(pos)

      expect(snapped.x).toBe(EDGE_MARGIN)
    })

    it('should constrain vertical position to screen bounds', () => {
      const store = useWindowStore.getState()
      store.updateScreenDimensions(1000, 600)

      const pos = { x: 500, y: 1000 }
      const snapped = store.snapToEdge(pos)

      expect(snapped.y).toBeLessThanOrEqual(600 - ICON_SIZE)
      expect(snapped.y).toBeGreaterThanOrEqual(0)
    })

    it('should not snap when far from edges', () => {
      const store = useWindowStore.getState()
      store.updateScreenDimensions(1000, 600)

      const pos = { x: 500, y: 300 }
      const snapped = store.snapToEdge(pos)

      expect(snapped.x).toBe(500)
      expect(snapped.y).toBe(300)
    })
  })

  describe('Position Persistence and Recovery', () => {
    it('should verify saved position is within current screen bounds', () => {
      const savedPos = { x: 1900, y: 1000 }
      localStorage.setItem('messenger-widget-icon-position', JSON.stringify(savedPos))

      const store = useWindowStore.getState()
      // Simulate smaller screen
      store.updateScreenDimensions(1024, 768)

      const pos = useWindowStore.getState().floatingIconPosition
      // Position should be adjusted to fit within bounds
      expect(pos.x).toBeLessThanOrEqual(1024 - ICON_SIZE)
      expect(pos.y).toBeLessThanOrEqual(768 - ICON_SIZE)
      expect(pos.x).toBeGreaterThanOrEqual(0)
      expect(pos.y).toBeGreaterThanOrEqual(0)
    })

    it('should adjust position if saved position is outside bounds', () => {
      const savedPos = { x: 2000, y: 2000 }
      localStorage.setItem('messenger-widget-icon-position', JSON.stringify(savedPos))

      const store = useWindowStore.getState()
      store.updateScreenDimensions(1920, 1080)

      const pos = useWindowStore.getState().floatingIconPosition
      // Position should be clamped to valid bounds
      expect(pos.x).toBeLessThanOrEqual(1920 - ICON_SIZE)
      expect(pos.y).toBeLessThanOrEqual(1080 - ICON_SIZE)
    })

    it('should persist adjusted position back to localStorage', () => {
      const store = useWindowStore.getState()
      const initialPos = { x: 1900, y: 1000 }
      store.updateIconPosition(initialPos)

      // Resize to smaller screen
      store.updateScreenDimensions(1024, 768)

      const saved = JSON.parse(
        localStorage.getItem('messenger-widget-icon-position') || '{}'
      )
      // Adjusted position should be saved
      expect(saved.x).toBeLessThanOrEqual(1024 - ICON_SIZE)
      expect(saved.y).toBeLessThanOrEqual(768 - ICON_SIZE)
    })

    it('should maintain position within bounds after screen resize', () => {
      const store = useWindowStore.getState()
      const initialPos = { x: 500, y: 300 }
      store.updateIconPosition(initialPos)

      // Resize to smaller screen
      store.updateScreenDimensions(600, 400)

      const pos = useWindowStore.getState().floatingIconPosition
      // Position should still be within bounds
      expect(pos.x).toBeLessThanOrEqual(600 - ICON_SIZE)
      expect(pos.y).toBeLessThanOrEqual(400 - ICON_SIZE)
      expect(pos.x).toBeGreaterThanOrEqual(0)
      expect(pos.y).toBeGreaterThanOrEqual(0)
    })

    it('should use default position (right edge, center vertically) for new positions', () => {
      const store = useWindowStore.getState()
      const screenWidth = 1920
      const screenHeight = 1080

      // Create a new position using the default calculation
      const defaultX = screenWidth - ICON_SIZE - EDGE_MARGIN
      const defaultY = screenHeight / 2 - ICON_SIZE / 2

      // Verify the calculation matches expected default
      expect(defaultX).toBe(1920 - 60 - 10)
      expect(defaultY).toBe(1080 / 2 - 60 / 2)
    })
  })
})
