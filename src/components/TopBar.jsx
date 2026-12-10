import { useState, useEffect, useRef } from 'react'
import {
  Volume2,
  VolumeX,
  Wifi,
  Battery,
  Search,
  Lock,
  Sun,
  Moon,
} from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound } from '../utils/sound'

export default function TopBar() {
  const soundEnabled = useOSStore((s) => s.soundEnabled)
  const toggleSound = useOSStore((s) => s.toggleSound)
  const toggleSpotlight = useOSStore((s) => s.toggleSpotlight)
  const setAboutThisOSOpen = useOSStore((s) => s.setAboutThisOSOpen)
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const openApp = useOSStore((s) => s.openApp)
  const notify = useOSStore((s) => s.notify)
  const theme = useOSStore((s) => s.theme)
  const toggleTheme = useOSStore((s) => s.toggleTheme)

  const [timeStr, setTimeStr] = useState('')
  const [dateStr, setDateStr] = useState('')
  const clockClicksRef = useRef([])

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      )
      setDateStr(
        now.toLocaleDateString([], {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleBrandClick = () => {
    playClickSound()
    setAboutThisOSOpen(true)
  }

  const handleSearchClick = () => {
    playClickSound()
    toggleSpotlight()
  }

  const handleLockClick = () => {
    playClickSound()
    if (isAdminMode) {
      notify('Admin Mode is active. Click any text to edit or Logout in the top banner.')
    } else {
      openApp('terminal')
      notify("Tip: Run 'sudo admin' in Terminal to unlock editing mode.")
    }
  }

  const handleClockClick = () => {
    const now = Date.now()
    const recent = clockClicksRef.current.filter((t) => now - t < 2000)
    recent.push(now)
    clockClicksRef.current = recent
    if (recent.length >= 5) {
      clockClicksRef.current = []
      playClickSound()
      openApp('secret')
    }
  }

  return (
    <header
      className={`h-[22px] px-3 w-full bg-[var(--menubar-bg)] backdrop-blur-md border-b border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-primary)] select-none z-50 fixed left-0 transition-[top,background-color,border-color] duration-200 ${isAdminMode ? 'top-[28px]' : 'top-0'
        }`}
    >
      {/* Left Menu: Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleBrandClick}
          title="About This OS"
          className="font-bold tracking-wider text-[var(--text-primary)] text-[11px] flex items-center gap-1.5 font-mono hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] inline-block shadow-[0_0_6px_var(--accent)]" />
          AFSAL OS
        </button>
      </div>

      {/* Right Menu: Controls, Theme, Lock, Wi-Fi, Battery, Clock */}
      <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-muted)]">
        {/* Theme Toggle (Sun / Moon) */}
        <button
          onClick={() => {
            playClickSound()
            toggleTheme()
          }}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center gap-1 p-0.5"
        >
          {theme === 'dark' ? (
            <Sun className="w-3 h-3 text-amber-400" />
          ) : (
            <Moon className="w-3 h-3 text-[var(--accent)]" />
          )}
        </button>

        {/* Admin Lock Indicator */}
        <button
          onClick={handleLockClick}
          title={isAdminMode ? 'Admin Mode Active' : 'Visitor Mode (sudo admin to unlock)'}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center gap-1 p-0.5"
        >
          <Lock
            className={`w-3 h-3 transition-colors ${isAdminMode
                ? 'text-[var(--accent)] drop-shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--text-muted)]'
              }`}
          />
        </button>

        {/* Spotlight Search */}
        <button
          onClick={handleSearchClick}
          title="Spotlight Search (Cmd/Ctrl + K)"
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center gap-1 p-0.5"
        >
          <Search className="w-3 h-3 text-[var(--accent)]" />
        </button>

        {/* Audio Toggle */}
        <button
          onClick={() => {
            toggleSound()
            playClickSound()
          }}
          title={soundEnabled ? 'Mute system audio' : 'Enable system audio'}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center gap-1 p-0.5"
        >
          {soundEnabled ? (
            <Volume2 className="w-3 h-3 text-[var(--accent)]" />
          ) : (
            <VolumeX className="w-3 h-3 text-[var(--text-muted)]" />
          )}
        </button>

        {/* Decorative Wi-Fi Icon */}
        <div title="Wi-Fi: Connected (High-Speed)" className="flex items-center">
          <Wifi className="w-3 h-3 text-[var(--status-success)]" />
        </div>

        {/* Decorative Battery Icon */}
        <div
          title="Battery: 100% (Plugged In)"
          className="flex items-center gap-1 text-[var(--text-muted)]"
        >
          <Battery className="w-3.5 h-3.5 text-[var(--status-success)]" />
          <span className="hidden sm:inline text-[9px] text-[var(--text-primary)]">100%</span>
        </div>

        <span className="text-[var(--border-strong)]">|</span>

        {/* Live Date */}
        <span className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors hidden sm:inline">
          {dateStr}
        </span>

        {/* Live 24h Clock (click 5x fast for Secret Easter Egg) */}
        <span
          onClick={handleClockClick}
          className="text-[var(--text-primary)] font-medium tracking-wide cursor-pointer"
        >
          {timeStr}
        </span>
      </div>
    </header>
  )
}
