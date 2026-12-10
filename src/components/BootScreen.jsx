import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, FastForward, Moon, Sun } from 'lucide-react'
import useOSStore from '../store/useOSStore'

const BOOT_LOGS = [
  '[ OK ] Loading kernel modules...',
  '[ OK ] Mounting file systems...',
  '[ OK ] Starting session manager...',
  '[ OK ] Welcome, Afsal.',
]

export default function BootScreen({ onBootComplete }) {
  const hasCompletedFirstBoot = useOSStore((s) => s.hasCompletedFirstBoot)
  const theme = useOSStore((s) => s.theme)
  const setTheme = useOSStore((s) => s.setTheme)

  const [currentLogIndex, setCurrentLogIndex] = useState(0)
  const [isSkipped, setIsSkipped] = useState(false)

  const isBriefMode = hasCompletedFirstBoot

  const handleFinish = useCallback(() => {
    setIsSkipped(true)
    setTimeout(() => {
      onBootComplete()
    }, 180)
  }, [onBootComplete])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ') {
        handleFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleFinish])

  useEffect(() => {
    const timers = isBriefMode
      ? [
          setTimeout(() => setCurrentLogIndex(2), 180),
          setTimeout(() => setCurrentLogIndex(4), 520),
          setTimeout(() => handleFinish(), 1050),
        ]
      : [
          setTimeout(() => setCurrentLogIndex(1), 480),
          setTimeout(() => setCurrentLogIndex(2), 1050),
          setTimeout(() => setCurrentLogIndex(3), 1750),
          setTimeout(() => setCurrentLogIndex(4), 2350),
          setTimeout(() => handleFinish(), 2900),
        ]

    return () => timers.forEach(clearTimeout)
  }, [handleFinish, isBriefMode])

  const handleChooseTheme = (chosenTheme) => {
    setTheme(chosenTheme)
  }

  return (
    <AnimatePresence>
      {!isSkipped && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] bg-[var(--bg-base)] flex flex-col items-center justify-center select-none text-[var(--text-primary)] font-mono px-4 transition-colors duration-300"
        >
          {/* Skip Button */}
          <button
            onClick={handleFinish}
            className="absolute top-6 right-6 px-3.5 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent-border)] text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-all flex items-center gap-2 cursor-pointer group shadow-lg"
          >
            <span>Skip Boot</span>
            <FastForward className="w-3.5 h-3.5 text-[var(--accent)] group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Central Boot Container */}
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="w-14 h-14 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] shadow-2xl glow-accent-subtle"
            >
              <Terminal className="w-7 h-7" />
            </motion.div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
                AFSAL OS <span className="text-[var(--accent)] text-lg font-normal">v1.0</span>
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1 font-mono tracking-wider uppercase">
                Neural Workstation Environment
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-64 sm:w-72 h-1.5 bg-[var(--bg-surface)] border border-[var(--border)] rounded-full overflow-hidden p-[1px] relative shadow-inner">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: isBriefMode ? 0.9 : 2.5, ease: 'easeInOut' }}
                className="h-full bg-[var(--accent)] rounded-full shadow-[0_0_12px_var(--accent)]"
              />
            </div>

            {/* Boot Logs */}
            <div className="h-28 w-full max-w-sm flex flex-col items-start justify-start text-[11px] font-mono space-y-1.5 px-3 py-2 bg-[var(--bg-surface)] rounded-xl border border-[var(--border)] text-left overflow-hidden">
              {BOOT_LOGS.slice(0, currentLogIndex).map((log, index) => {
                const isLatest = index === currentLogIndex - 1
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`flex items-center gap-2 ${
                      isLatest ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <span className="text-[var(--accent)] font-semibold">[ OK ]</span>
                    <span>{log.replace('[ OK ] ', '')}</span>
                  </motion.div>
                )
              })}
              {currentLogIndex < BOOT_LOGS.length && (
                <div className="flex items-center gap-1 text-[var(--text-muted)] text-[10px]">
                  <span className="inline-block w-1.5 h-3 bg-[var(--accent)] animate-pulse" />
                </div>
              )}
            </div>

            {/* First-Load Only Theme Choice */}
            {!isBriefMode && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.25 }}
                className="flex flex-col items-center gap-2 pt-1"
              >
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Select Appearance
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleChooseTheme('dark')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1.5 border transition-all cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold shadow-sm'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark Mode</span>
                  </button>

                  <button
                    onClick={() => handleChooseTheme('light')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1.5 border transition-all cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] font-semibold shadow-sm'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light Mode</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <div className="absolute bottom-6 text-[10px] text-[var(--text-muted)] opacity-70 font-mono">
            BUILD 2026.12-RELEASE • KERNEL 6.8-NEURAL
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
