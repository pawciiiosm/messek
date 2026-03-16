import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FloatingIcon } from './FloatingIcon'
import { useWindowStore } from '../stores/windowStore'

// Mock the windowStore
vi.mock('../stores/windowStore', () => ({
  useWindowStore: vi.fn(),
}))

describe('FloatingIcon Component', () => {
  const mockOnToggle = vi.fn()
  const mockOnPositionChange = vi.fn()
  const defaultPosition = { x: 100, y: 100 }

  const mockWindowStore = {
    snapToEdge: vi.fn((pos) => pos),
    screenWidth: 1920,
    screenHeight: 1080,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    ;(useWindowStore as any).mockImplementation((selector) => {
      if (typeof selector === 'function') {
        return selector(mockWindowStore)
      }
      return mockWindowStore
    })
  })

  // Helper to get the outer icon element
  const getIconElement = () => {
    const messengerText = screen.getByText('M')
    return messengerText.closest('div')?.parentElement as HTMLElement
  }

  describe('19.1 Icon Rendering with Badge', () => {
    describe('Icon Size', () => {
      it('should render icon with correct size (60x60px)', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveStyle({
          width: '60px',
          height: '60px',
        })
      })

      it('should render icon with circular shape (border-radius)', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('rounded-full')
      })

      it('should render icon with correct positioning', () => {
        const position = { x: 200, y: 300 }
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={position}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveStyle({
          left: '200px',
          top: '300px',
        })
      })
    })

    describe('Badge Visibility', () => {
      it('should show badge when unreadCount > 0', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={5}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const badge = screen.getByText('5')
        expect(badge).toBeInTheDocument()
        expect(badge).toHaveClass('bg-red-500')
      })

      it('should hide badge when unreadCount = 0', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const badge = screen.queryByText('0')
        expect(badge).not.toBeInTheDocument()
      })

      it('should display correct count in badge', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={12}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('12')).toBeInTheDocument()
      })

      it('should display "99+" when unreadCount > 99', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={150}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('99+')).toBeInTheDocument()
      })

      it('should update badge when unreadCount changes', () => {
        const { rerender } = render(
          <FloatingIcon
            isOpen={false}
            unreadCount={3}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('3')).toBeInTheDocument()

        rerender(
          <FloatingIcon
            isOpen={false}
            unreadCount={7}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('7')).toBeInTheDocument()
        expect(screen.queryByText('3')).not.toBeInTheDocument()
      })

      it('should hide badge when unreadCount changes from positive to 0', () => {
        const { rerender } = render(
          <FloatingIcon
            isOpen={false}
            unreadCount={5}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('5')).toBeInTheDocument()

        rerender(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.queryByText('0')).not.toBeInTheDocument()
      })

      it('should have correct badge styling', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={3}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const badge = screen.getByText('3')
        expect(badge).toHaveClass('bg-red-500', 'text-white', 'rounded-full')
      })
    })

    describe('Icon Content', () => {
      it('should render messenger icon with "M" text', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        expect(screen.getByText('M')).toBeInTheDocument()
      })
    })

    describe('Theme Support', () => {
      it('should render with light mode gradient by default', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('from-blue-500', 'to-blue-600')
      })

      it('should render with dark mode gradient classes', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('dark:from-blue-600', 'dark:to-blue-700')
      })
    })

    describe('Visual States', () => {
      it('should show ring when isOpen is true', () => {
        render(
          <FloatingIcon
            isOpen={true}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('ring-2', 'ring-blue-400')
      })

      it('should not show ring when isOpen is false', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).not.toHaveClass('ring-2')
      })

      it('should have shadow styling', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('shadow-lg', 'hover:shadow-xl')
      })

      it('should have cursor-move class for dragging', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('cursor-move')
      })
    })
  })

  describe('19.2 Dragging Behavior (OPTIONAL)', () => {
    describe('Drag Initiation', () => {
      it('should initiate drag on mouse down with left button', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Icon should be in dragging state (opacity changes)
        expect(icon).toHaveClass('opacity-80')
      })

      it('should not initiate drag on right mouse button', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        fireEvent.mouseDown(icon, { button: 2, clientX: 100, clientY: 100 })

        // Icon should not be in dragging state
        expect(icon).not.toHaveClass('opacity-80')
      })

      it('should not initiate drag on middle mouse button', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        fireEvent.mouseDown(icon, { button: 1, clientX: 100, clientY: 100 })

        // Icon should not be in dragging state
        expect(icon).not.toHaveClass('opacity-80')
      })
    })

    describe('Position Update on Drag', () => {
      it('should update position on mouse move during drag', async () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Move mouse
        fireEvent.mouseMove(document, { clientX: 150, clientY: 150 })

        await waitFor(() => {
          const leftStyle = icon.style.left
          const topStyle = icon.style.top
          expect(leftStyle).toBeTruthy()
          expect(topStyle).toBeTruthy()
        })
      })

      it('should constrain vertical position within screen bounds during drag', async () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Try to move below screen bounds
        fireEvent.mouseMove(document, { clientX: 150, clientY: 2000 })

        await waitFor(() => {
          const topStyle = icon.style.top
          const topValue = parseInt(topStyle)
          expect(topValue).toBeLessThanOrEqual(mockWindowStore.screenHeight - 60)
        })
      })

      it('should not allow negative vertical position during drag', async () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Try to move above screen
        fireEvent.mouseMove(document, { clientX: 150, clientY: -100 })

        await waitFor(() => {
          const topStyle = icon.style.top
          const topValue = parseInt(topStyle)
          expect(topValue).toBeGreaterThanOrEqual(0)
        })
      })
    })

    describe('Snap-to-Edge on Mouse Up', () => {
      it('should snap to edge on mouse up', async () => {
        mockWindowStore.snapToEdge.mockReturnValue({ x: 1850, y: 100 })

        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Move mouse
        fireEvent.mouseMove(document, { clientX: 1900, clientY: 100 })

        // Release mouse
        fireEvent.mouseUp(document)

        await waitFor(() => {
          expect(mockOnPositionChange).toHaveBeenCalledWith({ x: 1850, y: 100 })
        })
      })

      it('should call snapToEdge function on mouse up', async () => {
        mockWindowStore.snapToEdge.mockReturnValue({ x: 100, y: 100 })

        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })

        // Move mouse
        fireEvent.mouseMove(document, { clientX: 150, clientY: 150 })

        // Release mouse
        fireEvent.mouseUp(document)

        await waitFor(() => {
          expect(mockWindowStore.snapToEdge).toHaveBeenCalled()
        })
      })

      it('should exit dragging state on mouse up', async () => {
        mockWindowStore.snapToEdge.mockReturnValue({ x: 100, y: 100 })

        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()

        // Start drag
        fireEvent.mouseDown(icon, { button: 0, clientX: 100, clientY: 100 })
        expect(icon).toHaveClass('opacity-80')

        // Release mouse
        fireEvent.mouseUp(document)

        await waitFor(() => {
          expect(icon).not.toHaveClass('opacity-80')
        })
      })
    })
  })

  describe('19.3 Theme Switching (OPTIONAL)', () => {
    describe('Dark Mode Styling', () => {
      it('should apply dark mode gradient classes', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('dark:from-blue-600', 'dark:to-blue-700')
      })

      it('should maintain dark mode classes when isOpen', () => {
        render(
          <FloatingIcon
            isOpen={true}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('dark:from-blue-600', 'dark:to-blue-700')
      })
    })

    describe('Light Mode Styling', () => {
      it('should apply light mode gradient classes', () => {
        render(
          <FloatingIcon
            isOpen={false}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('from-blue-500', 'to-blue-600')
      })

      it('should maintain light mode classes when isOpen', () => {
        render(
          <FloatingIcon
            isOpen={true}
            unreadCount={0}
            onToggle={mockOnToggle}
            position={defaultPosition}
            onPositionChange={mockOnPositionChange}
          />
        )

        const icon = getIconElement()
        expect(icon).toHaveClass('from-blue-500', 'to-blue-600')
      })
    })
  })

  describe('Click Handler', () => {
    it('should call onToggle when icon is clicked', async () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      const icon = getIconElement()
      fireEvent.click(icon)

      expect(mockOnToggle).toHaveBeenCalled()
    })

    it('should call onToggle multiple times on multiple clicks', async () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      const icon = getIconElement()
      fireEvent.click(icon)
      fireEvent.click(icon)
      fireEvent.click(icon)

      expect(mockOnToggle).toHaveBeenCalledTimes(3)
    })
  })

  describe('Position Updates', () => {
    it('should update display position when position prop changes', () => {
      const { rerender } = render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={{ x: 100, y: 100 }}
          onPositionChange={mockOnPositionChange}
        />
      )

      let icon = getIconElement()
      expect(icon).toHaveStyle({ left: '100px', top: '100px' })

      rerender(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={{ x: 200, y: 300 }}
          onPositionChange={mockOnPositionChange}
        />
      )

      icon = getIconElement()
      expect(icon).toHaveStyle({ left: '200px', top: '300px' })
    })
  })

  describe('Z-Index and Always-On-Top', () => {
    it('should have high z-index for always-on-top behavior', () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      const icon = getIconElement()
      expect(icon).toHaveStyle({ zIndex: '9999' })
    })
  })

  describe('Accessibility', () => {
    it('should have fixed positioning for accessibility', () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      const icon = getIconElement()
      expect(icon).toHaveClass('fixed')
    })

    it('should render messenger icon text for screen readers', () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={0}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      expect(screen.getByText('M')).toBeInTheDocument()
    })

    it('should have visible badge text for screen readers', () => {
      render(
        <FloatingIcon
          isOpen={false}
          unreadCount={5}
          onToggle={mockOnToggle}
          position={defaultPosition}
          onPositionChange={mockOnPositionChange}
        />
      )

      expect(screen.getByText('5')).toBeInTheDocument()
    })
  })
})
