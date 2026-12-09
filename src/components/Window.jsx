import { useRef } from 'react'
import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import { Minus, Square, X } from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound, playWindowCloseSound } from '../utils/sound'

export default function Window({ id, title, icon: Icon, children }) {
  const windowState = useOSStore((s) => s.windows[id])
  const activeAppId = useOSStore((s) => s.activeAppId)
  const focusApp = useOSStore((s) => s.focusApp)
  const closeApp = useOSStore((s) => s.closeApp)
  const minimizeApp = useOSStore((s) => s.minimizeApp)
  const toggleMaximizeApp = useOSStore((s) => s.toggleMaximizeApp)
  const updateWindowPosition = useOSStore((s) => s.updateWindowPosition)
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const topOffset = isAdminMode ? 50 : 22

  const dragControls = useDragControls()
  const windowRef = useRef(null)

  if (!windowState || !windowState.isOpen) return null

  const isFocused = activeAppId === id
  const { isMinimized, isMaximized, defaultPosition, defaultSize, zIndex } = windowState

  const handleFocus = () => {
    if (!isFocused) {
      focusApp(id)
    }
  }

  const handleClose = (e) => {
    e.stopPropagation()
    playWindowCloseSound()
    closeApp(id)
  }

  const handleMinimize = (e) => {
    e.stopPropagation()
    playClickSound()
    minimizeApp(id)
  }

  const handleMaximize = (e) => {
    e.stopPropagation()
    playClickSound()
    toggleMaximizeApp(id)
  }

  const variants = {
    hidden: {
      opacity: 0,
      scale: 0.92,
      y: 14,
      transition: { duration: 0.18, ease: 'easeInOut' },
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
    },
    minimized: {
      opacity: 0,
      scale: 0.35,
      y: 350,
      transition: { duration: 0.22, ease: 'easeInOut' },
    },
  }

  const currentWidth = windowState.size?.width ?? defaultSize?.width ?? 720
  const currentHeight = windowState.size?.height ?? defaultSize?.height ?? 480
  const posX = windowState.position?.x ?? defaultPosition?.x ?? 120
  const posY = windowState.position?.y ?? defaultPosition?.y ?? 80

  return (
    <AnimatePresence>
      {!isMinimized && (
        <motion.div
          ref={windowRef}
          onMouseDown={handleFocus}
          onTouchStart={handleFocus}
          variants={variants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          drag={!isMaximized}
          dragControls={dragControls}
          dragListener={false}
          dragMomentum={false}
          dragElastic={0.05}
          onDragEnd={(e, info) => {
            if (!isMaximized) {
              const screenW = typeof window !== 'undefined' ? window.innerWidth : 1200
              const screenH = typeof window !== 'undefined' ? window.innerHeight : 800
              const rawX = posX + info.offset.x
              const rawY = posY + info.offset.y
              const clampedX = Math.max(0, Math.min(screenW - 140, rawX))
              const clampedY = Math.max(topOffset, Math.min(screenH - 100, rawY))
              updateWindowPosition(id, { x: clampedX, y: clampedY })
            }
          }}
          style={{
            zIndex,
            position: 'absolute',
            ...(isMaximized
              ? {
                  top: topOffset,
                  left: 0,
                  width: '100vw',
                  height: `calc(100vh - ${topOffset}px - 65px)`,
                }
              : {
                  left: posX,
                  top: posY,
                  width: currentWidth,
                  height: currentHeight,
                  minWidth: 400,
                  minHeight: 300,
                  maxWidth: 'calc(100vw - 16px)',
                  maxHeight: 'calc(100vh - 90px)',
                }),
          }}
          className={`flex flex-col rounded-xl overflow-hidden glass-window select-none transition-shadow duration-200 ${
            isFocused ? 'ring-1 ring-[var(--accent-border)]' : 'opacity-95'
          }`}
        >
          {/* Window Title Bar */}
          <div
            onPointerDown={(e) => {
              handleFocus()
              if (!isMaximized) {
                dragControls.start(e)
              }
            }}
            onDoubleClick={handleMaximize}
            className={`h-9 px-3.5 flex items-center justify-between border-b border-[var(--border)] transition-colors cursor-grab active:cursor-grabbing shrink-0 ${
              isFocused
                ? 'bg-[var(--window-titlebar)] text-[var(--text-primary)]'
                : 'bg-[var(--window-titlebar-inactive)] text-[var(--text-muted)]'
            }`}
          >
            {/* macOS-style Traffic Light Buttons */}
            <div className="flex items-center gap-2 group/lights">
              <button
                onClick={handleClose}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Close window"
                className="w-3 h-3 rounded-full bg-[#ff5f56] border border-black/15 flex items-center justify-center hover:brightness-110 transition-all cursor-pointer"
              >
                <X className="w-2 h-2 text-[#4c0002] opacity-0 group-hover/lights:opacity-100 transition-opacity stroke-[2.5]" />
              </button>

              <button
                onClick={handleMinimize}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Minimize window"
                className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-black/15 flex items-center justify-center hover:brightness-110 transition-all cursor-pointer"
              >
                <Minus className="w-2 h-2 text-[#5c3c00] opacity-0 group-hover/lights:opacity-100 transition-opacity stroke-[2.5]" />
              </button>

              <button
                onClick={handleMaximize}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Maximize window"
                className="w-3 h-3 rounded-full bg-[#27c93f] border border-black/15 flex items-center justify-center hover:brightness-110 transition-all cursor-pointer"
              >
                <Square className="w-1.5 h-1.5 text-[#004d0c] opacity-0 group-hover/lights:opacity-100 transition-opacity stroke-[3]" />
              </button>
            </div>

            {/* Centered Window Title */}
            <div className="flex items-center gap-1.5 text-xs font-medium tracking-tight font-sans">
              {Icon && (
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isFocused ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                  }`}
                />
              )}
              <span>{title}</span>
            </div>

            <div className="w-12" />
          </div>

          {/* Window Content Body */}
          <div className="flex-1 w-full h-full overflow-hidden flex flex-col">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
