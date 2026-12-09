import { motion, AnimatePresence } from 'framer-motion'
import {
  Terminal,
  Image,
  Info,
  RefreshCw,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react'
import useOSStore, { WALLPAPERS } from '../store/useOSStore'
import { playClickSound } from '../utils/sound'

export default function ContextMenu() {
  const contextMenu = useOSStore((s) => s.contextMenu)
  const closeContextMenu = useOSStore((s) => s.closeContextMenu)
  const openApp = useOSStore((s) => s.openApp)
  const cycleWallpaper = useOSStore((s) => s.cycleWallpaper)
  const wallpaperIndex = useOSStore((s) => s.wallpaperIndex)
  const notify = useOSStore((s) => s.notify)
  const resetToDefaultData = useOSStore((s) => s.resetToDefaultData)
  const theme = useOSStore((s) => s.theme)
  const toggleTheme = useOSStore((s) => s.toggleTheme)

  if (!contextMenu.visible) return null

  const x = Math.min(window.innerWidth - 235, Math.max(10, contextMenu.x))
  const y = Math.min(window.innerHeight - 310, Math.max(30, contextMenu.y))

  const handleAction = (callback) => {
    playClickSound()
    callback()
    closeContextMenu()
  }

  const currentWallpaper = WALLPAPERS[wallpaperIndex] || WALLPAPERS[0]

  return (
    <AnimatePresence>
      <div
        onClick={closeContextMenu}
        onContextMenu={(e) => {
          e.preventDefault()
          closeContextMenu()
        }}
        className="fixed inset-0 z-[80] bg-transparent"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.12, ease: 'easeOut' }}
          style={{ left: x, top: y }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-[90] w-56 p-1.5 rounded-2xl glass-window text-xs text-[var(--text-primary)] select-none font-sans"
        >
          {/* New Terminal Window */}
          <button
            onClick={() => handleAction(() => openApp('terminal'))}
            className="w-full px-3 py-2 rounded-xl flex items-center justify-between hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5">
              <Terminal className="w-3.5 h-3.5 text-[var(--accent)] group-hover:text-[var(--accent-contrast)] transition-colors" />
              <span className="font-medium">New Terminal Window</span>
            </div>
            <span className="text-[10px] font-mono opacity-60">zsh</span>
          </button>

          {/* Change Wallpaper */}
          <button
            onClick={() => handleAction(() => cycleWallpaper())}
            className="w-full px-3 py-2 rounded-xl flex items-center justify-between hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5">
              <Image className="w-3.5 h-3.5 text-[var(--accent)] group-hover:text-[var(--accent-contrast)] transition-colors" />
              <span className="font-medium">Change Wallpaper</span>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--hover-bg)] truncate max-w-[70px]">
              {currentWallpaper.name.split(' ')[0]}
            </span>
          </button>

          {/* Toggle Theme */}
          <button
            onClick={() => handleAction(() => toggleTheme())}
            className="w-full px-3 py-2 rounded-xl flex items-center justify-between hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400 group-hover:text-[var(--accent-contrast)] transition-colors" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[var(--accent)] group-hover:text-[var(--accent-contrast)] transition-colors" />
              )}
              <span className="font-medium">Toggle Theme</span>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--hover-bg)] capitalize">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          <div className="h-px bg-[var(--border)] my-1" />

          {/* About This Portfolio */}
          <button
            onClick={() => handleAction(() => openApp('about'))}
            className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 hover:bg-[var(--hover-bg)] transition-colors cursor-pointer text-left"
          >
            <Info className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>About This Portfolio</span>
          </button>

          {/* Refresh Desktop */}
          <button
            onClick={() =>
              handleAction(() => {
                notify('Desktop refreshed')
              })
            }
            className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 hover:bg-[var(--hover-bg)] transition-colors cursor-pointer text-left text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Desktop</span>
          </button>

          <div className="h-px bg-[var(--border)] my-1" />

          {/* Reset to Default */}
          <button
            onClick={() =>
              handleAction(() => {
                resetToDefaultData()
              })
            }
            className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 hover:bg-rose-500/15 transition-colors cursor-pointer text-left text-[var(--status-danger)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
