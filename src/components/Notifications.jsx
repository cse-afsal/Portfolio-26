import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Sparkles, CheckCircle2, X, ArrowRight } from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound } from '../utils/sound'

export default function Notifications() {
  const notifications = useOSStore((s) => s.notifications)
  const dismissNotification = useOSStore((s) => s.dismissNotification)
  const notify = useOSStore((s) => s.notify)
  const openApp = useOSStore((s) => s.openApp)
  const isBooted = useOSStore((s) => s.isBooted)

  useEffect(() => {
    if (!isBooted) return

    const timer = setTimeout(() => {
      notify("👋 Try typing 'sudo hire afsal' in the Terminal", 'easter_egg')
    }, 10000)

    return () => clearTimeout(timer)
  }, [isBooted, notify])

  return (
    <div className="fixed top-8 right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((notif) => {
          const isEasterEgg = notif.type === 'easter_egg'
          const isSuccess = notif.type === 'success'

          return (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: 80, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.9 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`p-3.5 rounded-2xl glass-window pointer-events-auto flex items-start gap-3 select-none ${
                isEasterEgg
                  ? 'border-[var(--accent-border)] glow-accent-subtle'
                  : isSuccess
                  ? 'border-emerald-500/40'
                  : ''
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  isEasterEgg
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : isSuccess
                    ? 'bg-emerald-500/20 text-[var(--status-success)]'
                    : 'bg-[var(--hover-bg)] text-[var(--accent)]'
                }`}
              >
                {isEasterEgg ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : isSuccess ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Bell className="w-3.5 h-3.5" />
                )}
              </div>

              <div className="flex-1 min-w-0 pr-1 space-y-2">
                <div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-0.5">
                    {isEasterEgg ? 'Achievement / Tip' : 'System Notification'}
                  </div>
                  <div className="text-xs text-[var(--text-primary)] leading-relaxed font-sans font-medium">
                    {notif.message}
                  </div>
                </div>

                {notif.action && (
                  <button
                    onClick={() => {
                      playClickSound()
                      if (notif.action.appId) {
                        openApp(notif.action.appId)
                      }
                      if (typeof notif.action.onClick === 'function') {
                        notif.action.onClick()
                      }
                      dismissNotification(notif.id)
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-[11px] font-mono font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>{notif.action.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <button
                onClick={() => dismissNotification(notif.id)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
