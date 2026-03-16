import { useCallback, useState } from 'react'
import { IpcClient } from '../utils/ipcClient'

/**
 * Hook for opening the Chat Panel via IPC
 * Requirements: 11.3
 */
export const useOpenPanel = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const openPanel = useCallback(async (animate = true) => {
    setIsLoading(true)
    setError(null)

    try {
      await IpcClient.openPanel({ animate })
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to open panel'
      setError(errorMessage)
      console.error('Error opening panel:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { openPanel, isLoading, error }
}

/**
 * Hook for updating unread count via IPC
 * Requirements: 9.3, 9.5, 9.6
 */
export const useUpdateUnreadCount = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateUnreadCount = useCallback(
    async (count: number, triggerNotification = false) => {
      setIsLoading(true)
      setError(null)

      try {
        await IpcClient.updateUnreadCount({
          count,
          trigger_notification: triggerNotification,
        })
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to update unread count'
        setError(errorMessage)
        console.error('Error updating unread count:', err)
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  return { updateUnreadCount, isLoading, error }
}

/**
 * Hook for setting window position via IPC
 * Requirements: 2.6, 14.1
 */
export const useSetWindowPosition = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setWindowPosition = useCallback(async (x: number, y: number) => {
    setIsLoading(true)
    setError(null)

    try {
      await IpcClient.setWindowPosition({ x, y })
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to set window position'
      setError(errorMessage)
      console.error('Error setting window position:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { setWindowPosition, isLoading, error }
}
