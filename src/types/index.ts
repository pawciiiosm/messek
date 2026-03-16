// Position types
export interface Position {
  x: number
  y: number
}

export interface IconPosition extends Position {
  isSnappedToEdge: boolean
  edgeMargin: number
}

// Component props
export interface FloatingIconProps {
  isOpen: boolean
  unreadCount: number
  onToggle: () => void
  position: Position
  onPositionChange: (pos: Position) => void
}

export interface ChatPanelProps {
  isOpen: boolean
  onClose: () => void
  onMessengerReady: () => void
}

export interface MessengerWebviewProps {
  isVisible: boolean
  onReady: () => void
}

// Store interfaces
export interface UIState {
  isPanelOpen: boolean
  unreadCount: number
  isDarkMode: boolean
  togglePanel: () => void
  setUnreadCount: (count: number) => void
  setDarkMode: (isDark: boolean) => void
}

export interface WindowState {
  floatingIconPosition: Position
  screenHeight: number
  screenWidth: number
  updateIconPosition: (pos: Position) => void
  updateScreenDimensions: (width: number, height: number) => void
  snapToEdge: (pos: Position) => Position
}

// Notification types
export interface MessageNotification {
  id: string
  senderId: string
  senderName: string
  messagePreview: string
  timestamp: number
  isRead: boolean
}

// Window configuration
export interface WindowConfig {
  floatingIcon: {
    width: number
    height: number
    borderRadius: number
    alwaysOnTop: boolean
    transparent: boolean
    decorations: boolean
  }
  chatPanel: {
    width: number
    height: string
    animationDuration: number
    alwaysOnTop: boolean
    frameless: boolean
  }
}
