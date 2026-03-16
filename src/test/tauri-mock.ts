import { vi } from 'vitest'

/**
 * Mock implementation of Tauri API for testing
 */

export const invoke = vi.fn().mockResolvedValue({ success: true })
