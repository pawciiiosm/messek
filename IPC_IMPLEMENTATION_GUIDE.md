# IPC Implementation Guide

## Overview

This guide explains the IPC (Inter-Process Communication) system implemented for the Messenger Widget Desktop application. The system enables bidirectional communication between the React frontend and Tauri Rust backend.

## Architecture

### Communication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  React Components                                    │  │
│  │  (FloatingIcon, ChatPanel, MessengerWebview)        │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │  React Hooks (useIpc)                               │  │
│  │  - useOpenPanel()                                   │  │
│  │  - useUpdateUnreadCount()                           │  │
│  │  - useSetWindowPosition()                           │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │  IpcClient (Type-safe wrapper)                      │  │
│  │  - IpcClient.openPanel()                            │  │
│  │  - IpcClient.updateUnreadCount()                    │  │
│  │  - IpcClient.setWindowPosition()                    │  │
│  └────────────────────┬─────────────────────────────────┘  │
└─────────────────────────┼──────────────────────────────────┘
                          │
                    Tauri IPC Bridge
                    (invoke function)
                          │
┌─────────────────────────▼──────────────────────────────────┐
│                    Rust Backend                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  IPC Command Handlers (ipc_commands.rs)             │  │
│  │  - invoke_open_panel()                              │  │
│  │  - invoke_update_unread_count()                     │  │
│  │  - invoke_set_window_position()                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Backend Services                                    │  │
│  │  - window_manager.rs                                │  │
│  │  - notification_service.rs                          │  │
│  │  - tray.rs                                          │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## IPC Commands

### 1. invoke_open_panel

**Purpose:** Open the Chat Panel with optional animation

**Request Type:**
```typescript
interface OpenPanelRequest {
  animate?: boolean  // Default: true
}
```

**Response Type:**
```typescript
interface IpcResponse<void> {
  success: boolean
  data?: void
  error?: string
}
```

**Usage:**
```typescript
import { IpcClient } from '@/utils/ipcClient'

// Open panel with animation
await IpcClient.openPanel({ animate: true })

// Open panel without animation
await IpcClient.openPanel({ animate: false })

// Open panel with default settings
await IpcClient.openPanel()
```

**React Hook:**
```typescript
import { useOpenPanel } from '@/hooks/useIpc'

function MyComponent() {
  const { openPanel, isLoading, error } = useOpenPanel()
  
  return (
    <button 
      onClick={() => openPanel(true)}
      disabled={isLoading}
    >
      {isLoading ? 'Opening...' : 'Open Panel'}
    </button>
  )
}
```

**Requirements Met:**
- 11.3: Open Chat Panel from system tray

---

### 2. invoke_update_unread_count

**Purpose:** Update unread message count and trigger notifications

**Request Type:**
```typescript
interface UpdateUnreadCountRequest {
  count: number              // Number of unread messages
  trigger_notification?: boolean  // Default: false
}
```

**Response Type:**
```typescript
interface IpcResponse<void> {
  success: boolean
  data?: void
  error?: string
}
```

**Usage:**
```typescript
import { IpcClient } from '@/utils/ipcClient'

// Update count without notification
await IpcClient.updateUnreadCount({ count: 5 })

// Update count and trigger notification
await IpcClient.updateUnreadCount({ 
  count: 5, 
  trigger_notification: true 
})

// Clear unread count
await IpcClient.updateUnreadCount({ count: 0 })
```

**React Hook:**
```typescript
import { useUpdateUnreadCount } from '@/hooks/useIpc'

function NotificationHandler() {
  const { updateUnreadCount, isLoading, error } = useUpdateUnreadCount()
  
  const handleNewMessage = async (count: number) => {
    await updateUnreadCount(count, true)
  }
  
  return (
    <div>
      {error && <p>Error: {error}</p>}
      <button onClick={() => handleNewMessage(5)}>
        {isLoading ? 'Updating...' : 'Update Count'}
      </button>
    </div>
  )
}
```

**Requirements Met:**
- 9.3: Increment unread count on new message
- 9.5: Update unread count display
- 9.6: Update system tray menu

---

### 3. invoke_set_window_position

**Purpose:** Set the window position with screen bounds checking

**Request Type:**
```typescript
interface SetWindowPositionRequest {
  x: number  // X coordinate
  y: number  // Y coordinate
}
```

**Response Type:**
```typescript
interface IpcResponse<void> {
  success: boolean
  data?: void
  error?: string
}
```

**Usage:**
```typescript
import { IpcClient } from '@/utils/ipcClient'

// Set position to specific coordinates
await IpcClient.setWindowPosition({ x: 100, y: 200 })

// Set position to screen edge
await IpcClient.setWindowPosition({ 
  x: window.innerWidth - 70, 
  y: 100 
})

// Set position to center
await IpcClient.setWindowPosition({ 
  x: window.innerWidth / 2 - 30, 
  y: window.innerHeight / 2 - 30 
})
```

**React Hook:**
```typescript
import { useSetWindowPosition } from '@/hooks/useIpc'

function PositionManager() {
  const { setWindowPosition, isLoading, error } = useSetWindowPosition()
  
  const handleDragEnd = async (x: number, y: number) => {
    await setWindowPosition(x, y)
  }
  
  return (
    <div>
      {error && <p>Error: {error}</p>}
      <button onClick={() => handleDragEnd(100, 200)}>
        {isLoading ? 'Setting...' : 'Set Position'}
      </button>
    </div>
  )
}
```

**Requirements Met:**
- 2.6: Persist position to local storage
- 14.1: Update window position from React

---

## Type Definitions

### IpcResponse<T>

Generic response type for all IPC commands:

```typescript
interface IpcResponse<T> {
  success: boolean      // Whether the command succeeded
  data?: T             // Response data (if successful)
  error?: string       // Error message (if failed)
}
```

### Request Types

All request types are defined in `src/utils/ipcClient.ts`:

```typescript
interface OpenPanelRequest {
  animate?: boolean
}

interface UpdateUnreadCountRequest {
  count: number
  trigger_notification?: boolean
}

interface SetWindowPositionRequest {
  x: number
  y: number
}
```

## Error Handling

### IpcClient Error Handling

```typescript
try {
  await IpcClient.openPanel()
} catch (error) {
  console.error('Failed to open panel:', error)
  // Handle error appropriately
}
```

### React Hook Error Handling

```typescript
function MyComponent() {
  const { openPanel, error } = useOpenPanel()
  
  return (
    <div>
      {error && (
        <div className="error">
          Error: {error}
        </div>
      )}
      <button onClick={() => openPanel()}>Open</button>
    </div>
  )
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Panel already open" | Panel is already open | Check panel state before opening |
| "Position out of bounds" | Position outside screen | Constrain position to screen bounds |
| "Network error" | Tauri communication failed | Retry operation |
| "Invalid count" | Negative unread count | Ensure count >= 0 |

## Integration Examples

### Example 1: Opening Panel from Floating Icon

```typescript
import { useOpenPanel } from '@/hooks/useIpc'
import { useUIStore } from '@/stores/uiStore'

export function FloatingIcon() {
  const { openPanel } = useOpenPanel()
  const { togglePanel } = useUIStore()
  
  const handleClick = async () => {
    togglePanel()
    await openPanel(true)
  }
  
  return (
    <button onClick={handleClick}>
      Open Messenger
    </button>
  )
}
```

### Example 2: Handling New Messages

```typescript
import { useUpdateUnreadCount } from '@/hooks/useIpc'
import { useUIStore } from '@/stores/uiStore'

export function MessengerWebview() {
  const { updateUnreadCount } = useUpdateUnreadCount()
  const { setUnreadCount } = useUIStore()
  
  const handleNewMessage = async (count: number) => {
    // Update local state
    setUnreadCount(count)
    
    // Notify backend
    await updateUnreadCount(count, true)
  }
  
  return (
    <webview onMessage={handleNewMessage} />
  )
}
```

### Example 3: Persisting Position

```typescript
import { useSetWindowPosition } from '@/hooks/useIpc'
import { useWindowStore } from '@/stores/windowStore'

export function FloatingIcon() {
  const { setWindowPosition } = useSetWindowPosition()
  const { updateIconPosition } = useWindowStore()
  
  const handleDragEnd = async (x: number, y: number) => {
    // Update local state
    updateIconPosition({ x, y })
    
    // Persist to backend
    await setWindowPosition(x, y)
    
    // Save to localStorage
    localStorage.setItem('iconPosition', JSON.stringify({ x, y }))
  }
  
  return (
    <div onDragEnd={(e) => handleDragEnd(e.clientX, e.clientY)}>
      Drag me
    </div>
  )
}
```

## Testing

### Unit Testing IPC Client

```typescript
import { describe, it, expect, vi } from 'vitest'
import { IpcClient } from '@/utils/ipcClient'

describe('IpcClient', () => {
  it('should call invoke with correct parameters', async () => {
    const mockInvoke = vi.fn().mockResolvedValue({ success: true })
    
    await IpcClient.openPanel({ animate: true })
    
    expect(mockInvoke).toHaveBeenCalledWith('invoke_open_panel', {
      request: { animate: true }
    })
  })
})
```

### Integration Testing

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FloatingIcon } from '@/components/FloatingIcon'

describe('FloatingIcon Integration', () => {
  it('should open panel when clicked', async () => {
    render(<FloatingIcon />)
    
    const button = screen.getByRole('button')
    await userEvent.click(button)
    
    // Verify panel opened
    expect(screen.getByText('Messenger')).toBeInTheDocument()
  })
})
```

## Performance Considerations

1. **Async Operations:** All IPC calls are async and non-blocking
2. **Error Handling:** Errors are caught and logged without crashing
3. **Loading States:** Use `isLoading` flag to prevent duplicate requests
4. **Debouncing:** Consider debouncing rapid position updates
5. **Caching:** Cache responses when appropriate

## Security Considerations

1. **No Sensitive Data:** Don't send passwords or tokens via IPC
2. **Input Validation:** Validate all inputs before sending
3. **Error Messages:** Don't expose sensitive information in errors
4. **HTTPS Only:** All external communication uses HTTPS
5. **Session Management:** Maintain sessions through webview

## Debugging

### Enable Logging

```typescript
// In ipcClient.ts
const DEBUG = true

if (DEBUG) {
  console.log('IPC Request:', commandName, request)
  console.log('IPC Response:', response)
}
```

### Monitor IPC Calls

```typescript
// In browser DevTools Console
window.__ipcCalls = []

// Patch invoke to log calls
const originalInvoke = window.__TAURI__.invoke
window.__TAURI__.invoke = async (cmd, args) => {
  window.__ipcCalls.push({ cmd, args, timestamp: Date.now() })
  return originalInvoke(cmd, args)
}

// View all IPC calls
console.table(window.__ipcCalls)
```

## Future Enhancements

1. **Retry Logic:** Implement automatic retry for failed requests
2. **Request Queuing:** Queue requests if backend is busy
3. **Caching:** Cache responses for frequently called commands
4. **Rate Limiting:** Limit request frequency to prevent overload
5. **Telemetry:** Track IPC performance metrics
6. **Offline Support:** Queue requests when offline

## References

- [Tauri IPC Documentation](https://tauri.app/en/docs/api/js/tauri/)
- [Tauri Command Documentation](https://tauri.app/en/docs/guides/command/)
- [React Hooks Documentation](https://react.dev/reference/react/hooks)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
