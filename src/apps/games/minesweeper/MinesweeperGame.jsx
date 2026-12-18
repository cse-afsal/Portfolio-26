import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Bomb, Flag, Trophy, RotateCcw, Clock } from 'lucide-react'
import GameShell from '../GameShell'
import { getLowestScore, saveLowestScore } from '../scores'
import useOSStore from '../../../store/useOSStore'
import {
  playClickSound,
  playGameMoveSound,
  playGameScoreSound,
  playGameOverSound,
} from '../../../utils/sound'

const DIFFICULTIES = {
  easy: { id: 'easy', label: 'Easy', rows: 9, cols: 9, mines: 10 },
  medium: { id: 'medium', label: 'Medium', rows: 16, cols: 16, mines: 40 },
  hard: { id: 'hard', label: 'Hard', rows: 16, cols: 30, mines: 99 },
}

const NUMBER_COLORS = {
  1: 'text-blue-500',
  2: 'text-emerald-500',
  3: 'text-rose-500',
  4: 'text-indigo-500',
  5: 'text-amber-600',
  6: 'text-cyan-500',
  7: 'text-purple-500',
  8: 'text-[var(--text-primary)]',
}

function createEmptyBoard(rows, cols) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacent: 0,
    }))
  )
}

function populateMines(board, rows, cols, totalMines, safeR, safeC) {
  const next = board.map((row) => row.map((cell) => ({ ...cell })))
  const candidates = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isNearSafe = Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1
      if (!isNearSafe) candidates.push({ r, c })
    }
  }

  // Fallback if board is too small to exclude 3x3
  if (candidates.length < totalMines) {
    candidates.length = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r !== safeR || c !== safeC) candidates.push({ r, c })
      }
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
  }

  for (let i = 0; i < Math.min(totalMines, candidates.length); i++) {
    const { r, c } = candidates[i]
    next[r][c].isMine = true
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].isMine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && next[nr][nc].isMine) {
            count++
          }
        }
      }
      next[r][c].adjacent = count
    }
  }

  return next
}

function floodReveal(board, rows, cols, startR, startC) {
  const next = board.map((row) => row.map((cell) => ({ ...cell })))
  const queue = [[startR, startC]]
  const visited = new Set([`${startR},${startC}`])

  while (queue.length > 0) {
    const [r, c] = queue.shift()
    const cell = next[r][c]
    if (cell.isFlagged || cell.isMine) continue
    cell.isRevealed = true

    if (cell.adjacent === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr
          const nc = c + dc
          const key = `${nr},${nc}`
          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            !visited.has(key) &&
            !next[nr][nc].isRevealed &&
            !next[nr][nc].isFlagged
          ) {
            visited.add(key)
            queue.push([nr, nc])
          }
        }
      }
    }
  }

  return next
}

export default function MinesweeperGame({ onBack }) {
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isMinimized = useOSStore((s) => s.windows.games?.isMinimized)
  const notify = useOSStore((s) => s.notify)
  const isPaused = activeAppId !== 'games' || Boolean(isMinimized)

  const [difficultyId, setDifficultyId] = useState('easy')
  const config = DIFFICULTIES[difficultyId]

  const [board, setBoard] = useState(() => createEmptyBoard(config.rows, config.cols))
  const [hasStarted, setHasStarted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isGameOver, setIsGameOver] = useState(false)
  const [hasWon, setHasWon] = useState(false)
  const [bestTime, setBestTime] = useState(() => getLowestScore(`minesweeper_${difficultyId}`))

  const longPressTimerRef = useRef(null)
  const longPressTriggeredRef = useRef(false)

  const resetGame = useCallback(
    (nextDiffId = difficultyId) => {
      const cfg = DIFFICULTIES[nextDiffId]
      setBoard(createEmptyBoard(cfg.rows, cfg.cols))
      setHasStarted(false)
      setElapsedSeconds(0)
      setIsGameOver(false)
      setHasWon(false)
      setBestTime(getLowestScore(`minesweeper_${nextDiffId}`))
    },
    [difficultyId]
  )

  const handleDifficultyChange = (nextDiff) => {
    playClickSound()
    setDifficultyId(nextDiff)
    resetGame(nextDiff)
  }

  // Live timer (pauses when window loses focus)
  useEffect(() => {
    if (!hasStarted || isPaused || isGameOver || hasWon) return
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [hasStarted, isPaused, isGameOver, hasWon])

  const checkWin = (nextBoard) => {
    let unrevealedSafe = 0
    for (let r = 0; r < config.rows; r++) {
      for (let c = 0; c < config.cols; c++) {
        const cell = nextBoard[r][c]
        if (!cell.isMine && !cell.isRevealed) {
          unrevealedSafe++
        }
      }
    }
    return unrevealedSafe === 0
  }

  const handleCellReveal = (r, c) => {
    if (isPaused || isGameOver || hasWon) return
    const target = board[r][c]
    if (target.isRevealed || target.isFlagged) return

    playGameMoveSound()
    let workingBoard = board

    if (!hasStarted) {
      workingBoard = populateMines(board, config.rows, config.cols, config.mines, r, c)
      setHasStarted(true)
    }

    if (workingBoard[r][c].isMine) {
      playGameOverSound()
      const lostBoard = workingBoard.map((row) =>
        row.map((cell) => (cell.isMine ? { ...cell, isRevealed: true } : cell))
      )
      setBoard(lostBoard)
      setIsGameOver(true)
      return
    }

    const revealedBoard = floodReveal(workingBoard, config.rows, config.cols, r, c)
    setBoard(revealedBoard)

    if (checkWin(revealedBoard)) {
      playGameScoreSound()
      setHasWon(true)
      const finalTime = Math.max(1, elapsedSeconds)
      const { best, isNewRecord } = saveLowestScore(`minesweeper_${difficultyId}`, finalTime)
      setBestTime(best)
      if (isNewRecord) {
        notify(`New high score in Minesweeper (${config.label})!`, 'success')
      }
    }
  }

  const handleToggleFlag = (r, c, e) => {
    if (e) e.preventDefault()
    if (isPaused || isGameOver || hasWon) return
    if (board[r][c].isRevealed) return

    playClickSound()
    setBoard((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c ? { ...cell, isFlagged: !cell.isFlagged } : cell
        )
      )
    )
  }

  const handleTouchStart = (r, c) => {
    longPressTriggeredRef.current = false
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true
      handleToggleFlag(r, c)
    }, 420)
  }

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const flagsPlaced = board.reduce(
    (sum, row) => sum + row.filter((c) => c.isFlagged).length,
    0
  )
  const minesRemaining = Math.max(0, config.mines - flagsPlaced)

  const cellSizeClass =
    difficultyId === 'hard'
      ? 'w-4 h-4 sm:w-[18px] sm:h-[18px] text-[9px]'
      : difficultyId === 'medium'
      ? 'w-5 h-5 sm:w-6 sm:h-6 text-[11px]'
      : 'w-7 h-7 sm:w-8 sm:h-8 text-xs'

  const winOverlay = hasWon ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      className="absolute inset-0 z-40 bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="p-6 rounded-2xl glass-window text-center space-y-4 max-w-xs w-full shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-[var(--status-success)] flex items-center justify-center mx-auto">
          <Trophy className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">Field Cleared!</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono">
            Completed {config.label} in {elapsedSeconds}s
          </p>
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
      title="Minesweeper"
      score={`${elapsedSeconds}s`}
      scoreLabel="TIME"
      bestScore={bestTime ? `${bestTime}s` : '--'}
      onRestart={() => resetGame()}
      onBack={onBack}
      isGameOver={isGameOver}
      isPaused={isPaused}
      extraOverlay={winOverlay}
    >
      <div className="flex flex-col items-center gap-3 max-w-full">
        {/* Controls Bar: Difficulty + Mines Remaining */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
            {Object.values(DIFFICULTIES).map((d) => (
              <button
                key={d.id}
                onClick={() => handleDifficultyChange(d.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                  difficultyId === d.id
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-mono flex items-center gap-1.5">
            <Bomb className="w-3.5 h-3.5 text-rose-500" />
            <span className="font-bold text-[var(--text-primary)]">{minesRemaining}</span>
            <span className="text-[var(--text-muted)]">left</span>
          </div>

          <div className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-mono flex items-center gap-1.5 sm:hidden">
            <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{elapsedSeconds}s</span>
          </div>
        </div>

        {/* Minefield Grid */}
        <div className="max-w-full overflow-auto p-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-lg">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
              gap: '2px',
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    if (longPressTriggeredRef.current) {
                      longPressTriggeredRef.current = false
                      return
                    }
                    handleCellReveal(r, c)
                  }}
                  onContextMenu={(e) => handleToggleFlag(r, c, e)}
                  onTouchStart={() => handleTouchStart(r, c)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                  className={`${cellSizeClass} rounded-[4px] font-mono font-bold flex items-center justify-center transition-colors cursor-pointer ${
                    cell.isRevealed
                      ? cell.isMine
                        ? 'bg-rose-500/25 border border-rose-500/50 text-rose-500'
                        : 'bg-[var(--bg-base)] border border-[var(--border)]'
                      : 'bg-[var(--bg-elevated)] hover:bg-[var(--accent-soft)] border border-[var(--border-strong)]'
                  }`}
                >
                  {cell.isRevealed ? (
                    cell.isMine ? (
                      <Bomb className="w-3 h-3" />
                    ) : cell.adjacent > 0 ? (
                      <span className={NUMBER_COLORS[cell.adjacent] || ''}>
                        {cell.adjacent}
                      </span>
                    ) : null
                  ) : cell.isFlagged ? (
                    <Flag className="w-3 h-3 text-rose-500 fill-rose-500" />
                  ) : null}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="text-[11px] font-mono text-[var(--text-muted)] text-center">
          Left-click to reveal • Right-click (or long press) to flag
        </div>
      </div>
    </GameShell>
  )
}
