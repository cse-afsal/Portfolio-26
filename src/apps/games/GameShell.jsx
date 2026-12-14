import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, RotateCcw, Trophy, Pause } from 'lucide-react'
import { playClickSound } from '../../utils/sound'

export default function GameShell({
  title,
  score,
  bestScore,
  scoreLabel = 'SCORE',
  bestLabel = null,
  onRestart,
  onBack,
  isGameOver = false,
  isPaused = false,
  extraOverlay = null,
  children,
}) {
  return (
    <div className="w-full h-full flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)] font-sans select-none overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border)] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              playClickSound()
              onBack()
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Arcade</span>
          </button>

          <h2 className="text-sm font-bold tracking-tight text-[var(--text-primary)] truncate hidden sm:block">
            {title}
          </h2>
        </div>

        {/* Scores + Restart */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px] font-mono flex items-center gap-1.5">
            <span className="text-[var(--text-muted)]">{scoreLabel}</span>
            <span className="font-bold text-[var(--text-primary)]">{score}</span>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[11px] font-mono flex items-center gap-1.5">
            <Trophy className="w-3 h-3 text-[var(--accent)]" />
            {bestLabel && <span className="text-[var(--accent)] opacity-80">{bestLabel}</span>}
            <span className="font-bold text-[var(--accent)]">{bestScore}</span>
          </div>

          <button
            onClick={() => {
              playClickSound()
              onRestart()
            }}
            title="Restart Game"
            className="p-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Game Viewport + Overlays */}
      <div className="flex-1 relative overflow-y-auto flex items-center justify-center p-4">
        {children}

        {/* Paused Overlay */}
        <AnimatePresence>
          {isPaused && !isGameOver && !extraOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 z-30 bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className="px-6 py-5 rounded-2xl glass-window text-center space-y-2 max-w-xs">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center mx-auto">
                  <Pause className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  Game Paused
                </div>
                <p className="text-xs text-[var(--text-muted)] font-mono">
                  Click inside the Arcade window to resume playing.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Extra Overlay */}
        <AnimatePresence>
          {extraOverlay}
        </AnimatePresence>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {isGameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 z-40 bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className="p-6 rounded-2xl glass-window text-center space-y-4 max-w-xs w-full shadow-2xl">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--status-danger)]">
                    Session Ended
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">
                    Game Over
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--text-muted)]">Final {scoreLabel}</div>
                    <div className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                      {score}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                    <div className="text-[10px] text-[var(--accent)]">Best</div>
                    <div className="text-base font-bold text-[var(--accent)] mt-0.5">
                      {bestScore}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    playClickSound()
                    onRestart()
                  }}
                  className="w-full py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Play Again</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
