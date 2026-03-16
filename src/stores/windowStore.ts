import { create } from 'zustand'
import { WindowState, Position } from '../types'

const ICON_SIZE = 60
const EDGE_MARGIN = 10
const SNAP_THRESHOLD = 50
const POSITION_KEY = 'messenger-widget-icon-position'

/**
 * Verifies that a position is within the current screen bounds
 */
function isPositionWithinBounds(
  pos: Position,
  screenWidth: number,
  screenHeight: number
): boolean {
  return (
    pos.x >= 0 &&
    pos.x + ICON_SIZE <= screenWidth &&
    pos.y >= 0 &&
    pos.y + ICON_SIZE <= screenHeight
  )
}

/**
 * Gets the default position (right edge, center vertically)
 */
function getDefaultPosition(screenWidth: number, screenHeight: number): Position {
  return {
    x: screenWidth - ICON_SIZE - EDGE_MARGIN,
    y: screenHeight / 2 - ICON_SIZE / 2,
  }
}

/**
 * Adjusts a position to be within screen bounds
 */
function adjustPositionToBounds(
  pos: Position,
  screenWidth: number,
  screenHeight: number
): Position {
  return {
    x: Math.max(0, Math.min(pos.x, screenWidth - ICON_SIZE)),
    y: Math.max(0, Math.min(pos.y, screenHeight - ICON_SIZE)),
  }
}

export const useWindowStore = create<WindowState>((set, get) => {
  // Load and verify saved position on app startup
  const loadInitialPosition = (): Position => {
    const screenWidth = window.innerWidth
    const screenHeight = window.innerHeight

    // Try to load saved position from localStorage
    const savedPosition = localStorage.getItem(POSITION_KEY)

    if (savedPosition) {
      try {
        const pos = JSON.parse(savedPosition) as Position

        // Verify position is within current screen bounds
        if (isPositionWithinBounds(pos, screenWidth, screenHeight)) {
          return pos
        }

        // If position is outside bounds, adjust it
        return adjustPositionToBounds(pos, screenWidth, screenHeight)
      } catch {
        // If parsing fails, use default position
        return getDefaultPosition(screenWidth, screenHeight)
      }
    }

    // No saved position exists, use default position
    return getDefaultPosition(screenWidth, screenHeight)
  }

  const initialPosition = loadInitialPosition()

  return {
    floatingIconPosition: initialPosition,
    screenHeight: window.innerHeight,
    screenWidth: window.innerWidth,

    updateIconPosition: (pos: Position) => {
      set({ floatingIconPosition: pos })
      localStorage.setItem(POSITION_KEY, JSON.stringify(pos))
    },

    updateScreenDimensions: (width: number, height: number) => {
      set({ screenWidth: width, screenHeight: height })

      // Recalculate position if outside new bounds
      const state = get()
      const { x, y } = state.floatingIconPosition

      if (!isPositionWithinBounds({ x, y }, width, height)) {
        const newPos = adjustPositionToBounds({ x, y }, width, height)
        set({ floatingIconPosition: newPos })
        localStorage.setItem(POSITION_KEY, JSON.stringify(newPos))
      }
    },

    snapToEdge: (pos: Position) => {
      const state = get()
      const { screenWidth, screenHeight } = state

      let snappedX = pos.x
      let snappedY = Math.max(0, Math.min(pos.y, screenHeight - ICON_SIZE))

      // Calculate distance to edges
      const distanceToRightEdge = screenWidth - (pos.x + ICON_SIZE)
      const distanceToLeftEdge = pos.x

      // Snap to nearest edge if within threshold
      if (distanceToRightEdge < SNAP_THRESHOLD) {
        snappedX = screenWidth - ICON_SIZE - EDGE_MARGIN
      } else if (distanceToLeftEdge < SNAP_THRESHOLD) {
        snappedX = EDGE_MARGIN
      }

      return { x: snappedX, y: snappedY }
    },
  }
})
