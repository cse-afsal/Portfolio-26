import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Terminal,
  User,
  Layers,
  Cpu,
  GraduationCap,
  Award,
  Mail,
  FolderTree,
  Image as ImageIcon,
  Settings,
  Gamepad2,
  ExternalLink,
  XCircle,
} from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound, playWindowOpenSound, playWindowCloseSound } from '../utils/sound'

const DOCK_APPS = [
  { id: 'terminal', label: 'Terminal', icon: Terminal, color: 'text-emerald-500' },
  { id: 'about', label: 'About Me', icon: User, color: 'text-[var(--accent)]' },
  { id: 'projects', label: 'Projects', icon: Layers, color: 'text-cyan-500' },
  { id: 'skills', label: 'Skills', icon: Cpu, color: 'text-indigo-500' },
  { id: 'education', label: 'Education', icon: GraduationCap, color: 'text-amber-500' },
  { id: 'achievements', label: 'Achievements', icon: Award, color: 'text-yellow-500' },
  { id: 'contact', label: 'Contact', icon: Mail, color: 'text-teal-500' },
  { id: 'finder', label: 'Finder', icon: FolderTree, color: 'text-blue-500' },
  { id: 'wallpapers', label: 'Wallpapers', icon: ImageIcon, color: 'text-violet-500' },
  { id: 'games', label: 'Games', icon: Gamepad2, color: 'text-rose-500' },
  { id: 'settings', label: 'Settings', icon: Settings, color: 'text-[var(--text-secondary)]' },
]

export default function Dock() {
  const windows = useOSStore((s) => s.windows)
  const openApp = useOSStore((s) => s.openApp)
  const closeApp = useOSStore((s) => s.closeApp)
  const focusApp = useOSStore((s) => s.focusApp)
  const activeAppId = useOSStore((s) => s.activeAppId)
  const bouncingAppId = useOSStore((s) => s.bouncingAppId)
  const dockPosition = useOSStore((s) => s.settings.dockPosition || 'bottom')

  const [hoveredAppId, setHoveredAppId] = useState(null)
  const [dockMenu, setDockMenu] = useState(null) // { appId, label, isOpen, x, y }
  const [edgeReveal, setEdgeReveal] = useState(false)

  const anyMaximized = Object.values(windows).some(
    (w) => w.isOpen && !w.isMinimized && w.isMaximized
  )
  const isHidden = anyMaximized && !edgeReveal && !dockMenu

  // Dismiss mini context menu on outside click
  useEffect(() => {
    if (!dockMenu) return
    const close = () => setDockMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [dockMenu])

  const handleAppClick = (appId) => {
    playClickSound()
    playWindowOpenSound()

    const resolvedId = appId === 'projects' ? 'finder' : appId
    const windowState = windows[resolvedId]
    if (windowState && windowState.isOpen) {
      focusApp(resolvedId)
    } else {
      openApp(resolvedId)
    }
  }

  const handleAppContextMenu = (e, app) => {
    e.preventDefault()
    e.stopPropagation()
    playClickSound()
    const resolvedId = app.id === 'projects' ? 'finder' : app.id
    const isOpen = Boolean(windows[resolvedId]?.isOpen)

    const x = Math.min(window.innerWidth - 165, Math.max(12, e.clientX))
    const y = Math.min(window.innerHeight - 120, Math.max(30, e.clientY - 60))

    setDockMenu({
      appId: resolvedId,
      label: app.label,
      isOpen,
      x,
      y,
    })
  }

  const isVertical = dockPosition === 'left' || dockPosition === 'right'

  // Positioning & auto-hide offset
  const containerClass =
    dockPosition === 'left'
      ? 'fixed left-3 top-1/2 -translate-y-1/2 z-40 select-none'
      : dockPosition === 'right'
      ? 'fixed right-3 top-1/2 -translate-y-1/2 z-40 select-none'
      : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-40 select-none'

  const hiddenTransform = isHidden
    ? dockPosition === 'left'
      ? { x: -95, opacity: 0 }
      : dockPosition === 'right'
      ? { x: 95, opacity: 0 }
      : { y: 95, opacity: 0 }
    : { x: 0, y: 0, opacity: 1 }

  const edgeTriggerClass =
    dockPosition === 'left'
      ? 'fixed left-0 top-16 bottom-16 w-4 z-40'
      : dockPosition === 'right'
      ? 'fixed right-0 top-16 bottom-16 w-4 z-40'
      : 'fixed bottom-0 left-16 right-16 h-4 z-40'

  return (
    <>
      {/* Edge Hover Sensor when a window is maximized */}
      {anyMaximized && (
        <div
          onMouseEnter={() => setEdgeReveal(true)}
          className={edgeTriggerClass}
        />
      )}

      <div
        className={containerClass}
        onMouseEnter={() => {
          if (anyMaximized) setEdgeReveal(true)
        }}
        onMouseLeave={() => {
          if (anyMaximized) setEdgeReveal(false)
        }}
      >
        <motion.nav
          initial={{ y: 40, opacity: 0 }}
          animate={hiddenTransform}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`glass-dock px-3 py-2 rounded-2xl flex ${
            isVertical ? 'flex-col items-center gap-2' : 'items-end gap-2.5'
          } relative`}
        >
          {DOCK_APPS.map((app, index) => {
            const Icon = app.icon
            const resolvedId = app.id === 'projects' ? 'finder' : app.id
            const isOpen = windows[resolvedId]?.isOpen
            const isFocused =
              activeAppId === resolvedId && isOpen && !windows[resolvedId]?.isMinimized
            const isHovered = hoveredAppId === app.id
            const isBouncing = bouncingAppId === resolvedId

            const hoveredIndex = DOCK_APPS.findIndex((a) => a.id === hoveredAppId)
            let scale = 1
            if (hoveredAppId !== null) {
              const distance = Math.abs(index - hoveredIndex)
              if (distance === 0) scale = 1.25
              else if (distance === 1) scale = 1.12
              else if (distance === 2) scale = 1.04
            }

            const tooltipClass =
              dockPosition === 'left'
                ? 'left-14 top-1/2 -translate-y-1/2'
                : dockPosition === 'right'
                ? 'right-14 top-1/2 -translate-y-1/2'
                : '-top-9'

            return (
              <div
                key={app.id}
                className="relative flex flex-col items-center group"
                onMouseEnter={() => setHoveredAppId(app.id)}
                onMouseLeave={() => setHoveredAppId(null)}
              >
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.14 }}
                    className={`absolute ${tooltipClass} px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--window-border)] text-[var(--text-primary)] text-[10px] font-medium tracking-tight whitespace-nowrap shadow-xl pointer-events-none z-50 font-sans`}
                  >
                    {app.label}
                  </motion.div>
                )}

                <motion.button
                  onClick={() => handleAppClick(app.id)}
                  onContextMenu={(e) => handleAppContextMenu(e, app)}
                  animate={
                    isBouncing
                      ? { y: [0, -16, 0, -8, 0, -4, 0], scale: [1, 1.1, 1, 1.05, 1, 1, 1] }
                      : { scale }
                  }
                  transition={
                    isBouncing
                      ? { duration: 0.9, ease: 'easeInOut' }
                      : { type: 'spring', stiffness: 350, damping: 25 }
                  }
                  aria-label={app.label}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center bg-[var(--dock-icon-bg)] border border-[var(--window-border)] shadow-md cursor-pointer transition-colors relative ${
                    isFocused ? 'ring-1 ring-[var(--accent)] glow-accent-subtle' : ''
                  }`}
                >
                  <Icon className={`w-5 h-5 ${app.color}`} />
                </motion.button>

                {!isVertical && (
                  <div className="h-1.5 flex items-center justify-center mt-1">
                    {isOpen && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isFocused
                            ? 'bg-[var(--accent)] shadow-[0_0_6px_var(--accent)]'
                            : 'bg-[var(--text-muted)]/60'
                        }`}
                      />
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </motion.nav>
      </div>

      {/* Right-Click Dock Icon Mini Context Menu */}
      <AnimatePresence>
        {dockMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.12 }}
            style={{ left: dockMenu.x, top: dockMenu.y }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[95] w-40 p-1.5 rounded-xl glass-window text-xs text-[var(--text-primary)] select-none font-sans"
          >
            <div className="px-2.5 py-1 text-[10px] font-mono text-[var(--text-muted)] truncate">
              {dockMenu.label}
            </div>
            <button
              onClick={() => {
                playClickSound()
                playWindowOpenSound()
                openApp(dockMenu.appId)
                setDockMenu(null)
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors cursor-pointer text-left"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open</span>
            </button>

            {dockMenu.isOpen && (
              <>
                <div className="h-px bg-[var(--border)] my-1" />
                <button
                  onClick={() => {
                    playWindowCloseSound()
                    closeApp(dockMenu.appId)
                    setDockMenu(null)
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-rose-500/15 text-[var(--status-danger)] transition-colors cursor-pointer text-left"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
