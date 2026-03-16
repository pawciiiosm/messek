/**
 * Response type for IPC commands
 */
export interface IpcResponse<T> {
  success: boolean
  data?: T
  error?: string
}

/**
 * Request to open the Chat Panel
 */
export interface OpenPanelRequest {
  animate?: boolean
}

/**
 * Request to update unread count
 */
export interface UpdateUnreadCountRequest {
  count: number
  trigger_notification?: boolean
}

/**
 * Request to set window position
 */
export interface SetWindowPositionRequest {
  x: number
  y: number
}

/**
 * IPC Client for React <-> Rust communication
 * Provides type-safe methods to invoke Tauri commands
 */
export class IpcClient {
  /**
   * Check if Tauri is available
   */
  private static isTauriAvailable(): boolean {
    return typeof window !== 'undefined' && '__TAURI__' in window
  }

  /**
   * Get the invoke function from Tauri
   */
  private static async getInvoke() {
    try {
      const { invoke } = await import('@tauri-apps/api')
      return invoke
    } catch (e) {
      console.warn('Tauri API not available')
      return null
    }
  }

  /**
   * Open the Chat Panel with optional animation
   * Requirements: 11.3
   */
  static async openPanel(request: OpenPanelRequest = {}): Promise<void> {
    try {
      if (!this.isTauriAvailable()) {
        console.warn('Tauri not available, skipping IPC call')
        return
      }

      const invoke = await this.getInvoke()
      if (!invoke) return

      const response = await invoke<IpcResponse<void>>('invoke_open_panel', {
        request,
      })

      if (!response.success) {
        throw new Error(response.error || 'Failed to open panel')
      }
    } catch (error) {
      console.error('Error opening panel:', error)
      throw error
    }
  }

  /**
   * Update unread count from Rust backend
   * Triggers notification if count increased
   * Requirements: 9.3, 9.5, 9.6
   */
  static async updateUnreadCount(
    request: UpdateUnreadCountRequest
  ): Promise<void> {
    try {
      if (!this.isTauriAvailable()) {
        console.warn('Tauri not available, skipping IPC call')
        return
      }

      const invoke = await this.getInvoke()
      if (!invoke) return

      const response = await invoke<IpcResponse<void>>(
        'invoke_update_unread_count',
        {
          request,
        }
      )

      if (!response.success) {
        throw new Error(response.error || 'Failed to update unread count')
      }
    } catch (error) {
      console.error('Error updating unread count:', error)
      throw error
    }
  }

  /**
   * Set window position from React frontend
   * Position is constrained to screen bounds by backend
   * Requirements: 2.6, 14.1
   */
  static async setWindowPosition(
    request: SetWindowPositionRequest
  ): Promise<void> {
    try {
      if (!this.isTauriAvailable()) {
        console.warn('Tauri not available, skipping IPC call')
        return
      }

      const invoke = await this.getInvoke()
      if (!invoke) return

      const response = await invoke<IpcResponse<void>>(
        'invoke_set_window_position',
        {
          request,
        }
      )

      if (!response.success) {
        throw new Error(response.error || 'Failed to set window position')
      }
    } catch (error) {
      console.error('Error setting window position:', error)
      throw error
    }
  }
}
