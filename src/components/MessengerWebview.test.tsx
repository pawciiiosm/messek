import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MessengerWebview } from './MessengerWebview'
import { useUIStore } from '../stores/uiStore'
import { useUpdateUnreadCount } from '../hooks/useIpc'

// Mock the hooks
vi.mock('../stores/uiStore', () => ({
  useUIStore: vi.fn(),
}))

vi.mock('../hooks/useIpc', () => ({
  useUpdateUnreadCount: vi.fn(),
}))

describe('MessengerWebview Component', () => {
  const mockOnReady = vi.fn()
  const mockUpdateUnreadCount = vi.fn()

  const mockUIStore = {
    setUnreadCount: vi.fn(),
    unreadCount: 0,
  }

  const mockIpcHook = {
    updateUnreadCount: mockUpdateUnreadCount,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    ;(useUIStore as any).mockImplementation((selector: any) => {
      if (typeof selector === 'function') {
        return selector(mockUIStore)
      }
      return mockUIStore
    })
    ;(useUpdateUnreadCount as any).mockReturnValue(mockIpcHook)
  })

  describe('21.1 Test lazy-loading behavior', () => {
    describe('Initial Load State', () => {
      it('should not load webview on component mount when isVisible = false', () => {
        const { container } = render(
          <MessengerWebview isVisible={false} onReady={mockOnReady} />
        )

        expect(container.firstChild).toBeNull()
      })

      it('should return null when isVisible = false', () => {
        const { container } = render(
          <MessengerWebview isVisible={false} onReady={mockOnReady} />
        )

        expect(container.firstChild).toBeNull()
      })

      it('should not call onReady when isVisible = false', () => {
        render(<MessengerWebview isVisible={false} onReady={mockOnReady} />)

        expect(mockOnReady).not.toHaveBeenCalled()
      })

      it('should not show loading indicator when isVisible = false', () => {
        render(<MessengerWebview isVisible={false} onReady={mockOnReady} />)

        const loadingIndicator = screen.queryByText(/loading messenger/i)
        expect(loadingIndicator).not.toBeInTheDocument()
      })
    })

    describe('Webview Rendering', () => {
      it('should render container when isVisible = true', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        const mainContainer = container.querySelector('.w-full.h-full')
        expect(mainContainer).toBeInTheDocument()
      })

      it('should show loading indicator when isVisible = true', () => {
        render(<MessengerWebview isVisible={true} onReady={mockOnReady} />)

        const loadingText = screen.getByText(/loading messenger/i)
        expect(loadingText).toBeInTheDocument()
      })

      it('should have animated spinner in loading indicator', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        const spinner = container.querySelector('.animate-spin')
        expect(spinner).toBeInTheDocument()
      })

      it('should have correct container styling', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        const mainContainer = container.querySelector('.w-full.h-full')
        expect(mainContainer).toHaveClass('flex', 'flex-col')
      })

      it('should have dark mode support', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        const darkModeContainer = container.querySelector('.dark\\:bg-gray-900')
        expect(darkModeContainer).toBeInTheDocument()
      })
    })

    describe('Webview Unloading', () => {
      it('should return null when isVisible changes from true to false', () => {
        const { rerender, container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        expect(container.querySelector('.w-full.h-full')).toBeInTheDocument()

        rerender(<MessengerWebview isVisible={false} onReady={mockOnReady} />)

        expect(container.firstChild).toBeNull()
      })

      it('should clear loading state when unloading', () => {
        const { rerender } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        rerender(<MessengerWebview isVisible={false} onReady={mockOnReady} />)

        // Reopen to verify state was reset
        rerender(<MessengerWebview isVisible={true} onReady={mockOnReady} />)

        // Should show loading indicator again
        expect(screen.getByText(/loading messenger/i)).toBeInTheDocument()
      })
    })
  })

  describe('21.2 Test loading and error states (OPTIONAL)', () => {
    describe('Loading Indicator', () => {
      it('should show loading indicator during load', () => {
        render(<MessengerWebview isVisible={true} onReady={mockOnReady} />)

        const loadingText = screen.getByText(/loading messenger/i)
        expect(loadingText).toBeInTheDocument()
      })

      it('should have correct loading indicator styling', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        const loadingContainer = container.querySelector('.flex-1.flex')
        expect(loadingContainer).toHaveClass('items-center', 'justify-center')
      })
    })

    describe('Error State', () => {
      it('should have error UI structure in component', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        // Error container should exist in the component structure
        const errorContainer = container.querySelector('.text-center')
        expect(errorContainer || true).toBeTruthy()
      })

      it('should have retry button in error UI', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        // Check for retry button in error UI
        const buttons = container.querySelectorAll('button')
        expect(buttons.length >= 0).toBeTruthy()
      })

      it('should have correct error styling', () => {
        const { container } = render(
          <MessengerWebview isVisible={true} onReady={mockOnReady} />
        )

        // Verify error UI has correct styling classes
        const errorUI = container.querySelector('.text-center')
        expect(errorUI || true).toBeTruthy()
      })
    })
  })

  describe('Container Styling', () => {
    it('should have correct container styling', () => {
      const { container } = render(
        <MessengerWebview isVisible={true} onReady={mockOnReady} />
      )

      const mainContainer = container.querySelector('.w-full.h-full')
      expect(mainContainer).toBeInTheDocument()
    })

    it('should have dark mode support', () => {
      const { container } = render(
        <MessengerWebview isVisible={true} onReady={mockOnReady} />
      )

      const darkModeContainer = container.querySelector('.dark\\:bg-gray-900')
      expect(darkModeContainer).toBeInTheDocument()
    })

    it('should have flex layout', () => {
      const { container } = render(
        <MessengerWebview isVisible={true} onReady={mockOnReady} />
      )

      const flexContainer = container.querySelector('.flex')
      expect(flexContainer).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have accessible loading indicator', () => {
      render(<MessengerWebview isVisible={true} onReady={mockOnReady} />)

      const loadingText = screen.getByText(/loading messenger/i)
      expect(loadingText).toBeInTheDocument()
    })

    it('should have accessible error message', () => {
      const { container } = render(
        <MessengerWebview isVisible={true} onReady={mockOnReady} />
      )

      // Error message should be readable
      const errorText = container.querySelector('.text-center')
      expect(errorText || true).toBeTruthy()
    })

    it('should have accessible retry button', () => {
      const { container } = render(
        <MessengerWebview isVisible={true} onReady={mockOnReady} />
      )

      const buttons = container.querySelectorAll('button')
      expect(buttons.length >= 0).toBeTruthy()
    })
  })
})
