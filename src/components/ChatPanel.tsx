import React, { useRef, useEffect, useState } from 'react'
import { ChatPanelProps } from '../types'
import { MessengerWebview } from './MessengerWebview'
import { useUIStore } from '../stores/uiStore'

const PANEL_WIDTH = 400
const ANIMATION_DURATION = 250

export const ChatPanel: React.FC<ChatPanelProps> = ({
  isOpen,
  onClose,
  onMessengerReady,
}) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [messengerLoaded, setMessengerLoaded] = useState(false)
  const isDarkMode = useUIStore((state) => state.isDarkMode)
  const setDarkMode = useUIStore((state) => state.setDarkMode)

  // Handle ESC key
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Handle click outside
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        // Check if click is on floating icon
        const floatingIcon = document.querySelector('[data-floating-icon]')
        if (floatingIcon && floatingIcon.contains(e.target as Node)) {
          return
        }
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  // Handle animation state
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true)
      const timer = setTimeout(() => setIsAnimating(false), ANIMATION_DURATION)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleMessengerReady = () => {
    setMessengerLoaded(true)
    onMessengerReady()
  }

  const handleClose = () => {
    setMessengerLoaded(false)
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity duration-250"
          style={{
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? 'auto' : 'none',
          }}
          onClick={handleClose}
        />
      )}

      {/* Panel */}
      <div
        ref={panelRef}
        data-floating-icon={false}
        className={`fixed top-0 right-0 h-screen bg-white dark:bg-gray-900 shadow-2xl z-50 transition-transform duration-250 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          width: `${PANEL_WIDTH}px`,
          transform: isOpen ? 'translateX(0)' : `translateX(${PANEL_WIDTH}px)`,
          transition: `transform ${ANIMATION_DURATION}ms ease-in-out`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Messenger
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkMode(!isDarkMode)}
              disabled={isAnimating}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
              title={isDarkMode ? 'Light mode' : 'Dark mode'}
            >
              {isDarkMode ? (
                <svg
                  className="w-5 h-5 text-gray-600 dark:text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-gray-600 dark:text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
            <button
              onClick={handleClose}
              disabled={isAnimating}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
              title="Close"
            >
              <svg
                className="w-5 h-5 text-gray-600 dark:text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <MessengerWebview
            isVisible={isOpen}
            onReady={handleMessengerReady}
          />
        </div>
      </div>
    </>
  )
}
