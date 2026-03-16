import React, { useRef, useEffect, useState } from 'react'
import { MessengerWebviewProps } from '../types'
import { useUIStore } from '../stores/uiStore'
import { useUpdateUnreadCount } from '../hooks/useIpc'

interface MessageEvent {
  type: string
  sender?: string
  preview?: string
  origin?: string
  data?: unknown
  [key: string]: unknown
}

export const MessengerWebview: React.FC<MessengerWebviewProps> = ({
  isVisible,
  onReady,
}) => {
  const handlerRef = useRef<(event: MessageEvent) => void>()
  const [isLoading, setIsLoading] = useState(true)
  const { setUnreadCount, unreadCount } = useUIStore()
  const { updateUnreadCount } = useUpdateUnreadCount()

  // Update handler ref when dependencies change
  useEffect(() => {
    handlerRef.current = (event: MessageEvent) => {
      try {
        // Validate event origin for security
        if (event.origin && event.origin !== 'https://www.messenger.com') {
          return
        }

        const data = event.data
        if (!data || typeof data !== 'object') {
          return
        }

        // Check if this is a new message event
        if (data.type === 'new_message' || data.type === 'message_received') {
          const senderName = data.sender || 'Unknown'
          const messagePreview = data.preview || 'New message'

          // Extract sender name and message preview (Requirements 8.3, 8.4, 22.1, 22.2, 22.3)
          console.log(`New message from ${senderName}: ${messagePreview}`)

          // Increment unread count (Requirement 22.4)
          const newCount = unreadCount + 1
          setUnreadCount(newCount)

          // Trigger notification via IPC (Requirements 10.1, 10.2, 10.3, 22.5)
          updateUnreadCount(newCount, true).catch((err) => {
            console.error('Failed to trigger notification:', err)
          })
        }
      } catch (error) {
        console.error('Error handling message event:', error)
      }
    }
  }, [unreadCount, setUnreadCount, updateUnreadCount])

  // Simulate loading and setup message listener
  useEffect(() => {
    if (!isVisible) {
      return
    }

    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false)
      onReady()
    }, 500)

    // Add message event listener for intercepting postMessage events (Requirements 8.3, 22.1)
    if (handlerRef.current) {
      window.addEventListener('message', handlerRef.current as EventListener)
    }

    return () => {
      clearTimeout(timer)
      if (handlerRef.current) {
        window.removeEventListener('message', handlerRef.current as EventListener)
      }
    }
  }, [isVisible, onReady])

  if (!isVisible) {
    return null
  }

  if (isLoading) {
    return (
      <div className="w-full h-full bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading Messenger...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full bg-white dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          Messenger Demo
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          This is a demo interface
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto">
        {/* Received message */}
        <div className="mb-3 max-w-[80%]">
          <div className="bg-gray-200 dark:bg-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-900 dark:text-white">
              Hey! How are you doing?
            </p>
          </div>
        </div>

        {/* Sent message */}
        <div className="mb-3 max-w-[80%] ml-auto">
          <div className="bg-blue-500 p-3 rounded-lg">
            <p className="text-sm text-white">
              I'm doing great! How about you?
            </p>
          </div>
        </div>

        {/* Received message */}
        <div className="mb-3 max-w-[80%]">
          <div className="bg-gray-200 dark:bg-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-900 dark:text-white">
              All good here too! 😊
            </p>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <input
          type="text"
          placeholder="Aa"
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-full text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm font-medium hover:bg-blue-600 transition-colors">
          Send
        </button>
      </div>
    </div>
  )
}
