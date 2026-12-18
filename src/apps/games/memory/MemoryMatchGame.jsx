import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Brain,
  Network,
  Cpu,
  Code2,
  Layers,
  Flame,
  Table2,
  Sigma,
  Trophy,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import GameShell from '../GameShell'
import { getLowestScore, saveLowestScore } from '../scores'
import useOSStore from '../../../store/useOSStore'
import {
  playClickSound,
  playGameMoveSound,
  playGameScoreSound,
} from '../../../utils/sound'

const CARD_PAIRS = [
  { key: 'cnn', label: 'CNN', icon: Brain, color: 'text-[var(--accent)]' },
  { key: 'rnn', label: 'RNN', icon: Network, color: 'text-cyan-500' },
  { key: 'gpu', label: 'GPU', icon: Cpu, color: 'text-emerald-500' },
  { key: 'python', label: 'Python', icon: Code2, color: 'text-amber-500' },
  { key: 'tf', label: 'TensorFlow', icon: Layers, color: 'text-orange-500' },
  { key: 'pytorch', label: 'PyTorch', icon: Flame, color: 'text-rose-500' },
  { key: 'pandas', label: 'Pandas', icon: Table2, color: 'text-indigo-500' },
  { key: 'numpy', label: 'NumPy', icon: Sigma, color: 'text-violet-500' },
]

function createShuffledDeck() {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    ...item,
    uid: `${item.key}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    isMatched: false,
  }))
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[doubled[i], doubled[j]] = [doubled[j], doubled[i]]
  }
  return doubled
}

export default function MemoryMatchGame({ onBack }) {
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isMinimized = useOSStore((s) => s.windows.games?.isMinimized)
  const notify = useOSStore((s) => s.notify)
  const isPaused = activeAppId !== 'games' || Boolean(isMinimized)

  const [cards, setCards] = useState(() => createShuffledDeck())
  const [flippedIndices, setFlippedIndices] = useState([])
  const [moves, setMoves] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const [hasWon, setHasWon] = useState(false)
  const [bestMoves, setBestMoves] = useState(() => getLowestScore('memory'))
  const [isLocked, setIsLocked] = useState(false)

  const mismatchTimerRef = useRef(null)

  const resetGame = useCallback(() => {
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current)
      mismatchTimerRef.current = null
    }
    setCards(createShuffledDeck())
    setFlippedIndices([])
    setMoves(0)
    setElapsedSeconds(0)
    setHasStarted(false)
    setHasWon(false)
    setIsLocked(false)
  }, [])

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!hasStarted || isPaused || hasWon) return
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [hasStarted, isPaused, hasWon])

  const handleCardClick = (idx) => {
    if (isPaused || isLocked || hasWon) return
    if (flippedIndices.includes(idx) || cards[idx].isMatched) return

    playGameMoveSound()
    if (!hasStarted) setHasStarted(true)

    const nextFlipped = [...flippedIndices, idx]
    setFlippedIndices(nextFlipped)

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1
      setMoves(nextMoves)
      const [firstIdx, secondIdx] = nextFlipped

      if (cards[firstIdx].key === cards[secondIdx].key) {
        playGameScoreSound()
        const nextCards = cards.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, isMatched: true } : card
        )
        setCards(nextCards)
        setFlippedIndices([])

        if (nextCards.every((c) => c.isMatched)) {
          setHasWon(true)
          const { best, isNewRecord } = saveLowestScore('memory', nextMoves)
          setBestMoves(best)
          if (isNewRecord) {
            notify('New high score in Memory Match!', 'success')
          }
        }
      } else {
        setIsLocked(true)
        mismatchTimerRef.current = setTimeout(() => {
          setFlippedIndices([])
          setIsLocked(false)
        }, 700)
      }
    }
  }

  const winOverlay = hasWon ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      className="absolute inset-0 z-40 bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="p-6 rounded-2xl glass-window text-center space-y-4 max-w-xs w-full shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center mx-auto">
          <Trophy className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">Model Converged!</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono">
            Matched all 8 AI/ML pairs.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
            <div className="text-[10px] text-[var(--text-muted)]">Moves</div>
            <div className="text-base font-bold text-[var(--text-primary)] mt-0.5">
              {moves}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)]">
            <div className="text-[10px] text-[var(--accent)]">Time</div>
            <div className="text-base font-bold text-[var(--accent)] mt-0.5">
              {elapsedSeconds}s
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            playClickSound()
            resetGame()
          }}
          className="w-full py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Play Again</span>
        </button>
      </div>
    </motion.div>
  ) : null

  return (
    <GameShell
      title="Memory Match (AI/ML)"
      score={moves}
      scoreLabel="MOVES"
      bestScore={bestMoves ?? '--'}
      onRestart={resetGame}
      onBack={onBack}
      isPaused={isPaused}
      extraOverlay={winOverlay}
    >
      <div className="flex flex-col items-center gap-3 w-full max-w-sm">
        <div className="flex items-center justify-between w-full px-1 text-xs font-mono text-[var(--text-muted)]">
          <span>Pairs: {cards.filter((c) => c.isMatched).length / 2} / 8</span>
          <span>Time: {elapsedSeconds}s</span>
        </div>

        {/* 4x4 Grid with 3D Flip Cards */}
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[348px]">
          {cards.map((card, idx) => {
            const Icon = card.icon
            const isFlipped = card.isMatched || flippedIndices.includes(idx)

            return (
              <div
                key={card.uid}
                onClick={() => handleCardClick(idx)}
                style={{ perspective: 800 }}
                className="aspect-square cursor-pointer"
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full h-full"
                >
                  {/* Card Back (Face-down) */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:border-[var(--accent-border)] flex items-center justify-center shadow-sm transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[var(--accent)] opacity-45" />
                  </div>

                  {/* Card Front (Face-up) */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className={`absolute inset-0 rounded-xl flex flex-col items-center justify-center gap-1 p-1 shadow-md border ${
                      card.isMatched
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-strong)]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${card.color}`} />
                    <span className="text-[9px] sm:text-[10px] font-mono font-bold text-[var(--text-primary)] truncate max-w-full">
                      {card.label}
                    </span>
                  </div>
                </motion.div>
              </div>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
