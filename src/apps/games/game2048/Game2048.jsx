import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Play, RotateCcw } from 'lucide-react'
import GameShell from '../GameShell'
import { getBestScore, saveBestScore } from '../scores'
import useOSStore from '../../../store/useOSStore'
import {
  playClickSound,
  playGameMoveSound,
  playGameScoreSound,
  playGameOverSound,
} from '../../../utils/sound'

let nextTileId = 1
const makeTileId = () => `tile-${nextTileId++}`

function createEmptyGrid() {
  return Array.from({ length: 4 }, () => Array(4).fill(null))
}

function addRandomTile(grid) {
  const empty = []
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!grid[r][c]) empty.push({ r, c })
    }
  }
  if (empty.length === 0) return grid
  const { r, c } = empty[Math.floor(Math.random() * empty.length)]
  const next = grid.map((row) => [...row])
  next[r][c] = {
    id: makeTileId(),
    value: Math.random() < 0.9 ? 2 : 4,
    merged: false,
    isNew: true,
  }
  return next
}

function createInitialState() {
  let grid = createEmptyGrid()
  grid = addRandomTile(grid)
  grid = addRandomTile(grid)
  return grid
}

function slideRowLeft(row) {
  const compact = row.filter(Boolean).map((t) => ({ ...t, merged: false, isNew: false }))
  const result = []
  let points = 0
  let i = 0

  while (i < compact.length) {
    if (i + 1 < compact.length && compact[i].value === compact[i + 1].value) {
      const mergedVal = compact[i].value * 2
      points += mergedVal
      result.push({
        id: compact[i].id,
        value: mergedVal,
        merged: true,
        isNew: false,
      })
      i += 2
    } else {
      result.push(compact[i])
      i += 1
    }
  }

  while (result.length < 4) result.push(null)
  return { row: result, points }
}

function gridsEqual(a, b) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const ta = a[r][c]
      const tb = b[r][c]
      if (!ta && !tb) continue
      if (!ta || !tb || ta.value !== tb.value || ta.id !== tb.id) return false
    }
  }
  return true
}

function rotateGridClockwise(grid) {
  const next = createEmptyGrid()
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      next[c][3 - r] = grid[r][c]
    }
  }
  return next
}

function moveGrid(grid, direction) {
  // direction: 'left' | 'right' | 'up' | 'down'
  const rotations =
    direction === 'left' ? 0 : direction === 'down' ? 1 : direction === 'right' ? 2 : 3

  let work = grid.map((r) => [...r])
  for (let i = 0; i < rotations; i++) {
    work = rotateGridClockwise(work)
  }

  let totalPoints = 0
  work = work.map((row) => {
    const { row: slid, points } = slideRowLeft(row)
    totalPoints += points
    return slid
  })

  for (let i = 0; i < (4 - rotations) % 4; i++) {
    work = rotateGridClockwise(work)
  }

  const changed = !gridsEqual(grid, work)
  return { nextGrid: work, points: totalPoints, changed }
}

function hasMovesAvailable(grid) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cell = grid[r][c]
      if (!cell) return true
      if (r < 3 && grid[r + 1][c]?.value === cell.value) return true
      if (c < 3 && grid[r][c + 1]?.value === cell.value) return true
    }
  }
  return false
}

function getTileStyle(value) {
  // Progression from muted surface tones to var(--accent)
  const styles = {
    2: { background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)' },
    4: { background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-strong)' },
    8: { background: 'color-mix(in srgb, var(--accent) 22%, var(--bg-elevated))', color: 'var(--text-primary)', border: '1px solid var(--accent-border)' },
    16: { background: 'color-mix(in srgb, var(--accent) 34%, var(--bg-elevated))', color: 'var(--text-primary)', border: '1px solid var(--accent-border)' },
    32: { background: 'color-mix(in srgb, var(--accent) 48%, var(--bg-elevated))', color: 'var(--text-primary)', border: '1px solid var(--accent)' },
    64: { background: 'color-mix(in srgb, var(--accent) 65%, var(--bg-elevated))', color: '#ffffff', border: '1px solid var(--accent)' },
    128: { background: 'color-mix(in srgb, var(--accent) 78%, var(--bg-base))', color: '#ffffff', border: '1px solid var(--accent)' },
    256: { background: 'color-mix(in srgb, var(--accent) 88%, var(--bg-base))', color: '#ffffff', border: '1px solid var(--accent)' },
    512: { background: 'var(--accent)', color: 'var(--accent-contrast)', border: '1px solid var(--accent)' },
    1024: { background: 'var(--accent)', color: 'var(--accent-contrast)', border: '2px solid var(--text-primary)' },
    2048: { background: 'var(--accent)', color: 'var(--accent-contrast)', border: '2px solid #fbbf24' },
  }
  return (
    styles[value] || {
      background: 'var(--accent)',
      color: 'var(--accent-contrast)',
      border: '2px solid #fbbf24',
    }
  )
}

export default function Game2048({ onBack }) {
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isMinimized = useOSStore((s) => s.windows.games?.isMinimized)
  const notify = useOSStore((s) => s.notify)
  const isPaused = activeAppId !== 'games' || Boolean(isMinimized)

  const [grid, setGrid] = useState(() => createInitialState())
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(() => getBestScore('2048'))
  const [isGameOver, setIsGameOver] = useState(false)
  const [hasWon, setHasWon] = useState(false)
  const [showWinOverlay, setShowWinOverlay] = useState(false)

  const touchStartRef = useRef(null)
  const notifiedRecordRef = useRef(false)

  const resetGame = useCallback(() => {
    setGrid(createInitialState())
    setScore(0)
    notifiedRecordRef.current = false
    setIsGameOver(false)
    setHasWon(false)
    setShowWinOverlay(false)
  }, [])

  const applyMove = useCallback(
    (direction) => {
      if (isPaused || isGameOver || showWinOverlay) return

      setGrid((prevGrid) => {
        const { nextGrid, points, changed } = moveGrid(prevGrid, direction)
        if (!changed) return prevGrid

        if (points > 0) {
          playGameScoreSound()
        } else {
          playGameMoveSound()
        }
        const withSpawn = addRandomTile(nextGrid)

        setScore((prevScore) => {
          const nextScore = prevScore + points
          const { best, isNewRecord, hadPrevious } = saveBestScore('2048', nextScore)
          setBestScore(best)
          if (isNewRecord && hadPrevious && !notifiedRecordRef.current) {
            notifiedRecordRef.current = true
            notify('New high score in 2048!', 'success')
          }
          return nextScore
        })

        // Check 2048 win condition (only trigger overlay once)
        if (!hasWon) {
          const reached2048 = withSpawn.some((row) =>
            row.some((cell) => cell && cell.value >= 2048)
          )
          if (reached2048) {
            playGameScoreSound()
            setHasWon(true)
            setShowWinOverlay(true)
          }
        }

        if (!hasMovesAvailable(withSpawn)) {
          playGameOverSound()
          setIsGameOver(true)
        }

        return withSpawn
      })
    },
    [isPaused, isGameOver, showWinOverlay, hasWon, notify]
  )

  // Keyboard controls (only when window is focused & active)
  useEffect(() => {
    if (isPaused || isGameOver || showWinOverlay) return

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      if (
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)
      ) {
        e.preventDefault()
      }

      if (key === 'arrowleft' || key === 'a') applyMove('left')
      else if (key === 'arrowright' || key === 'd') applyMove('right')
      else if (key === 'arrowup' || key === 'w') applyMove('up')
      else if (key === 'arrowdown' || key === 's') applyMove('down')
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPaused, isGameOver, showWinOverlay, applyMove])

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0]
    if (!touch) return
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches?.[0]
    if (!touch) return

    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    if (Math.abs(dx) > Math.abs(dy)) {
      applyMove(dx > 0 ? 'right' : 'left')
    } else {
      applyMove(dy > 0 ? 'down' : 'up')
    }
  }

  // Flatten active tiles with row/col coordinates for smooth Framer Motion layout sliding
  const tiles = []
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c]) {
        tiles.push({ ...grid[r][c], r, c })
      }
    }
  }

  const winOverlay = showWinOverlay ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-40 bg-[var(--overlay-bg)] backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="p-6 rounded-2xl glass-window text-center space-y-4 max-w-xs w-full shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center mx-auto">
          <Trophy className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">You win!</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono">
            You reached the 2048 tile with {score} points.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => {
              playClickSound()
              setShowWinOverlay(false)
            }}
            className="w-full py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Keep Going</span>
          </button>

          <button
            onClick={() => {
              playClickSound()
              resetGame()
            }}
            className="w-full py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-xs font-mono text-[var(--text-primary)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </motion.div>
  ) : null

  return (
    <GameShell
      title="2048"
      score={score}
      bestScore={bestScore}
      onRestart={resetGame}
      onBack={onBack}
      isGameOver={isGameOver}
      isPaused={isPaused}
      extraOverlay={winOverlay}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-[min(82vw,340px)] h-[min(82vw,340px)] sm:w-[348px] sm:h-[348px] p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-lg touch-none"
        >
          {/* 4x4 Background Slot Grid */}
          <div className="grid grid-cols-4 grid-rows-4 gap-2.5 w-full h-full">
            {Array.from({ length: 16 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[var(--bg-base)] border border-[var(--border)]"
              />
            ))}
          </div>

          {/* Animated Foreground Tiles */}
          <div className="absolute inset-2.5 pointer-events-none">
            {tiles.map((tile) => {
              const tileStyle = getTileStyle(tile.value)
              const fontSize =
                tile.value >= 1024
                  ? 'text-lg'
                  : tile.value >= 128
                  ? 'text-xl'
                  : 'text-2xl'

              return (
                <motion.div
                  key={tile.id}
                  layout
                  initial={tile.isNew ? { scale: 0.4, opacity: 0 } : false}
                  animate={{
                    scale: tile.merged ? [1, 1.16, 1] : 1,
                    opacity: 1,
                  }}
                  transition={{
                    layout: { duration: 0.12, ease: 'easeOut' },
                    scale: { duration: 0.18 },
                  }}
                  style={{
                    ...tileStyle,
                    position: 'absolute',
                    width: 'calc((100% - 30px) / 4)',
                    height: 'calc((100% - 30px) / 4)',
                    left: `calc(${tile.c} * ((100% - 30px) / 4 + 10px))`,
                    top: `calc(${tile.r} * ((100% - 30px) / 4 + 10px))`,
                  }}
                  className={`rounded-xl flex items-center justify-center font-mono font-bold shadow-sm ${fontSize}`}
                >
                  {tile.value}
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="text-[11px] font-mono text-[var(--text-muted)] text-center">
          Use <span className="text-[var(--text-primary)]">Arrow Keys</span>,{' '}
          <span className="text-[var(--text-primary)]">WASD</span>, or{' '}
          <span className="text-[var(--text-primary)]">Swipe</span> to merge tiles
        </div>
      </div>
    </GameShell>
  )
}
