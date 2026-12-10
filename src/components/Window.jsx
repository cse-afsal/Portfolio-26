import { useRef, useState } from 'react'
import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import { Minus, Square, X } from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound, playWindowCloseSound } from '../utils/sound'

const RESIZE_HANDLES = [
  { dir: 'n', className: 'top-0 left-2 right-2 h-1.5 cursor-n-resize' },
  { dir: 's', className: 'bottom-0 left-2 right-2 h-1.5 cursor-s-resize' },
  { dir: 'w', className: 'left-0 top-2 bottom-2 w-1.5 cursor-w-resize' },
  { dir: 'e', className: 'right-0 top-2 bottom-2 w-1.5 cursor-e-resize' },
  { dir: 'nw', className: 'top-0 left-0 w-3 h-3 cursor-nw-resize' },
  { dir: 'ne', className: 'top-0 right-0 w-3 h-3 cursor-ne-resize' },
  { dir: 'sw', className: 'bottom-0 left-0 w-3 h-3 cursor-sw-resize' },
  { dir: 'se', className: 'bottom-0 right-0 w-3 h-3 cursor-se-resize' },
]

export default function Window({ id, title, icon: Icon, children }) {
  const windowState = useOSStore((s) => s.windows[id])
  const activeAppId = useOSStore((s) => s.activeAppId)
  const focusApp = useOSStore((s) => s.focusApp)
  const closeApp = useOSStore((s) => s.closeApp)
  const minimizeApp = useOSStore((s) => s.minimizeApp)
  const toggleMaximizeApp = useOSStore((s) => s.toggleMaximizeApp)
  const updateWindowPosition = useOSStore((s) => s.updateWindowPosition)
  const updateWindowGeometry = useOSStore((s) => s.updateWindowGeometry)
  const snapWindow = useOSStore((s) => s.snapWindow)
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const isDestructing = useOSStore((s) => s.isDestructing)

  const topOffset = isAdminMode ? 50 : 22
  const dragControls = useDragControls()
  const windowRef = useRef(null)
  const [snapPreview, setSnapPreview] = useState(null) // 'left' | 'right' | null

  if (!windowState || !windowState.isOpen) return null

  const isFocused = activeAppId === id
  const {
    isMinimized,
    isMaximized,
    snappedSide,
    defaultPosition,
    defaultSize,
    minSize,
    zIndex,
  } = windowState

  const minW = minSize?.width ?? 400
  const minH = minSize?.height ?? 300
  const currentWidth = windowState.size?.width ?? defaultSize?.width ?? 720
  const currentHeight = windowState.size?.height ?? defaultSize?.height ?? 480
  const posX = windowState.position?.x ?? defaultPosition?.x ?? 120
  const posY = windowState.position?.y ?? defaultPosition?.y ?? 80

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

  // Smooth 8-directional corner & edge resizing
  const startResize = (dir, e) => {
    e.preventDefault()
    e.stopPropagation()
    handleFocus()

    const startX = e.clientX
    const startY = e.clientY
    const rect = windowRef.current?.getBoundingClientRect()
    const origX = rect ? rect.left : posX
    const origY = rect ? rect.top : posY
    const origW = rect ? rect.width : currentWidth
    const origH = rect ? rect.height : currentHeight

    const handleMouseMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX
      const dy = moveEvt.clientY - startY

      let nextX = origX
      let nextY = origY
      let nextW = origW
      let nextH = origH

      if (dir.includes('e')) {
        nextW = Math.max(minW, origW + dx)
      }
      if (dir.includes('s')) {
        nextH = Math.max(minH, origH + dy)
      }
      if (dir.includes('w')) {
        const candidateW = origW - dx
        if (candidateW >= minW) {
          nextW = candidateW
          nextX = origX + dx
        }
      }
      if (dir.includes('n')) {
        const candidateH = origH - dy
        if (candidateH >= minH && origY + dy >= topOffset) {
          nextH = candidateH
          nextY = origY + dy
        }
      }

      updateWindowGeometry(id, { x: nextX, y: nextY }, { width: nextW, height: nextH })
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const flyDirection = id.charCodeAt(0) % 2 === 0 ? 1 : -1

  const variants = {
    hidden: {
      opacity: 0,
      scale: 0.92,
      y: 14,
      transition: { duration: 0.18, ease: 'easeInOut' },
    },
    visible: {
      opacity: isFocused ? 1 : 0.9,
      scale: 1,
      x: 0,
      y: 0,
      rotate: 0,
      transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
    },
    destruct: {
      x: [0, -14, 14, -10, flyDirection * 900],
      y: [0, -10, 10, -6, -650],
      rotate: [0, -3, 3, -2, flyDirection * 24],
      opacity: [1, 1, 1, 0.8, 0],
      transition: { duration: 1.1, delay: (id.charCodeAt(0) % 5) * 0.12, ease: 'easeIn' },
    },
  }

  // Geometry style calculation (Maximized vs Snapped Half vs Floating)
  const getGeometryStyle = () => {
    if (isMaximized) {
      return {
        top: topOffset,
        left: 0,
        width: '100vw',
        height: `calc(100vh - ${topOffset}px)`,
      }
    }
    if (snappedSide === 'left') {
      return {
        top: topOffset,
        left: 0,
        width: '50vw',
        height: `calc(100vh - ${topOffset}px - 68px)`,
      }
    }
    if (snappedSide === 'right') {
      return {
        top: topOffset,
        left: '50vw',
        width: '50vw',
        height: `calc(100vh - ${topOffset}px - 68px)`,
      }
    }
    return {
      left: posX,
      top: posY,
      width: currentWidth,
      height: currentHeight,
      minWidth: minW,
      minHeight: minH,
      maxWidth: 'calc(100vw - 16px)',
      maxHeight: `calc(100vh - ${topOffset + 20}px)`,
    }
  }

  return (
    <>
      {/* Edge Snap Preview Overlay */}
      <AnimatePresence>
        {snapPreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              top: topOffset + 6,
              left: snapPreview === 'left' ? 6 : 'calc(50vw + 3px)',
              width: 'calc(50vw - 9px)',
              height: `calc(100vh - ${topOffset}px - 80px)`,
            }}
            className="fixed z-30 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] pointer-events-none backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isMinimized && (
          <motion.div
            ref={windowRef}
            onMouseDown={handleFocus}
            onTouchStart={handleFocus}
            variants={variants}
            initial="hidden"
            animate={isDestructing ? 'destruct' : 'visible'}
            exit="hidden"
            drag={!isMaximized}
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            dragElastic={0.05}
            onDrag={(e) => {
              if (isMaximized) return
              const clientX = e?.clientX ?? 0
              if (clientX > 0 && clientX <= 22) {
                setSnapPreview('left')
              } else if (clientX >= window.innerWidth - 22) {
                setSnapPreview('right')
              } else if (snapPreview) {
                setSnapPreview(null)
              }
            }}
            onDragEnd={(e, info) => {
              if (!isMaximized) {
                const clientX = e?.clientX ?? 0
                if (clientX > 0 && clientX <= 22) {
                  setSnapPreview(null)
                  snapWindow(id, 'left')
                  return
                }
                if (clientX >= window.innerWidth - 22) {
                  setSnapPreview(null)
                  snapWindow(id, 'right')
                  return
                }
                setSnapPreview(null)

                const screenW = typeof window !== 'undefined' ? window.innerWidth : 1200
                const screenH = typeof window !== 'undefined' ? window.innerHeight : 800
                const rawX = (snappedSide === 'right' ? screenW / 2 : snappedSide === 'left' ? 0 : posX) + info.offset.x
                const rawY = (snappedSide ? topOffset : posY) + info.offset.y
                const clampedX = Math.max(0, Math.min(screenW - 140, rawX))
                const clampedY = Math.max(topOffset, Math.min(screenH - 100, rawY))
                updateWindowPosition(id, { x: clampedX, y: clampedY })
              }
            }}
            style={{
              zIndex,
              position: 'absolute',
              willChange: 'transform',
              boxShadow: isFocused
                ? 'var(--window-shadow-focused)'
                : 'var(--window-shadow)',
              ...getGeometryStyle(),
            }}
            className={`flex flex-col rounded-xl overflow-hidden glass-window select-none transition-[opacity,box-shadow] duration-200 ${
              isFocused ? 'ring-1 ring-[var(--accent-border)]' : ''
            }`}
          >
            {/* 4-corner & 4-edge Resize Handles */}
            {!isMaximized &&
              RESIZE_HANDLES.map((h) => (
                <div
                  key={h.dir}
                  onMouseDown={(e) => startResize(h.dir, e)}
                  className={`absolute z-30 ${h.className}`}
                />
              ))}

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
    </>
  )
}
