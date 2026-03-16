import React, { useEffect } from 'react'
import { FloatingIcon } from './components/FloatingIcon'
import { ChatPanel } from './components/ChatPanel'
import { useUIStore } from './stores/uiStore'
import { useWindowStore } from './stores/windowStore'

export const App: React.FC = () => {
  const isPanelOpen = useUIStore((state) => state.isPanelOpen)
  const unreadCount = useUIStore((state) => state.unreadCount)
  const isDarkMode = useUIStore((state) => state.isDarkMode)
  const togglePanel = useUIStore((state) => state.togglePanel)

  const floatingIconPosition = useWindowStore(
    (state) => state.floatingIconPosition
  )
  const updateIconPosition = useWindowStore(
    (state) => state.updateIconPosition
  )
  const updateScreenDimensions = useWindowStore(
    (state) => state.updateScreenDimensions
  )

  // Handle screen dimension tracking
  useEffect(() => {
    const handleResize = () => {
      updateScreenDimensions(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [updateScreenDimensions])

  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  return (
    <div className="w-screen h-screen bg-white dark:bg-gray-950 overflow-hidden">
      {/* Floating Icon */}
      <div data-floating-icon>
        <FloatingIcon
          isOpen={isPanelOpen}
          unreadCount={unreadCount}
          onToggle={togglePanel}
          position={floatingIconPosition}
          onPositionChange={updateIconPosition}
        />
      </div>

      {/* Chat Panel */}
      <ChatPanel
        isOpen={isPanelOpen}
        onClose={togglePanel}
        onMessengerReady={() => {
          console.log('Messenger ready')
        }}
      />
    </div>
  )
}
