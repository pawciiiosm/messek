import React, { useRef, useState, useEffect } from 'react'
import { FloatingIconProps, Position } from '../types'
import { useWindowStore } from '../stores/windowStore'

const ICON_SIZE = 60
const EDGE_MARGIN = 10

export const FloatingIcon: React.FC<FloatingIconProps> = ({
  isOpen,
  unreadCount,
  onToggle,
  position,
  onPositionChange,
}) => {
  const iconRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 })
  const [displayPosition, setDisplayPosition] = useState<Position>(position)
  const snapToEdge = useWindowStore((state) => state.snapToEdge)
  const screenWidth = useWindowStore((state) => state.screenWidth)
  const screenHeight = useWindowStore((state) => state.screenHeight)

  // Update display position when prop changes
  useEffect(() => {
    setDisplayPosition(position)
  }, [position])

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return // Only left mouse button

    const rect = iconRef.current?.getBoundingClientRect()
    if (!rect) return

    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
    setIsDragging(true)
  }

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - dragOffset.x
      const newY = Math.max(
        0,
        Math.min(e.clientY - dragOffset.y, screenHeight - ICON_SIZE)
      )

      setDisplayPosition({ x: newX, y: newY })
    }

    const handleMouseUp = () => {
      setIsDragging(false)

      // Snap to edge
      const snappedPos = snapToEdge(displayPosition)
      setDisplayPosition(snappedPos)
      onPositionChange(snappedPos)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset, displayPosition, screenHeight, snapToEdge, onPositionChange])

  return (
    <div
      ref={iconRef}
      className={`fixed rounded-full cursor-move transition-all duration-200 ${
        isOpen ? 'ring-2 ring-blue-400' : ''
      } ${
        isDragging ? 'opacity-80' : 'opacity-100'
      } bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 shadow-lg hover:shadow-xl`}
      style={{
        left: `${displayPosition.x}px`,
        top: `${displayPosition.y}px`,
        width: `${ICON_SIZE}px`,
        height: `${ICON_SIZE}px`,
        zIndex: 9999,
      }}
      onMouseDown={handleMouseDown}
      onClick={onToggle}
    >
      {/* Messenger Icon */}
      <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
        M
      </div>

      {/* Unread Badge */}
      {unreadCount > 0 && (
        <div
          className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-md"
          style={{
            minWidth: '24px',
            minHeight: '24px',
          }}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </div>
      )}
    </div>
  )
}
