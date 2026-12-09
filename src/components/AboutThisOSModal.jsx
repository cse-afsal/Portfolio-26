import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, X, Cpu, HardDrive, ShieldCheck } from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound } from '../utils/sound'

export default function AboutThisOSModal() {
  const isAboutThisOSOpen = useOSStore((s) => s.isAboutThisOSOpen)
  const setAboutThisOSOpen = useOSStore((s) => s.setAboutThisOSOpen)

  if (!isAboutThisOSOpen) return null

  const handleClose = () => {
    playClickSound()
    setAboutThisOSOpen(false)
  }

  return (
    <AnimatePresence>
      <div
        onClick={handleClose}
        className="fixed inset-0 z-[100] bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4 select-none"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-2xl glass-window p-6 text-[var(--text-primary)] font-sans relative overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-1 rounded-lg hover:bg-[var(--hover-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Logo / Badge */}
          <div className="flex flex-col items-center text-center space-y-3 pb-4 border-b border-[var(--border)]">
            <div className="w-14 h-14 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)] shadow-xl glow-accent-subtle">
              <Terminal className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
                AFSAL OS
              </h2>
              <span className="text-xs font-mono text-[var(--accent)]">
                v1.0.0 (Neural Kernel)
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xs">
              Personal AI/ML Engineering Workstation &amp; Portfolio for Afsal, specializing in Deep Learning and Data Science.
            </p>
          </div>

          {/* System Specs Overview */}
          <div className="py-4 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[var(--accent)]" />
                Neural Engine:
              </span>
              <span className="text-[var(--text-primary)]">PyTorch • CUDA 12.4</span>
            </div>

            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[var(--accent)]" />
                Architecture:
              </span>
              <span className="text-[var(--text-primary)]">React 19 • Vite 8 • Tailwind</span>
            </div>

            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-success)]" />
                Status:
              </span>
              <span className="text-[var(--status-success)] font-semibold">Active &amp; Stable</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] text-center">
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              © 2026 Afsal. All systems nominal.
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
