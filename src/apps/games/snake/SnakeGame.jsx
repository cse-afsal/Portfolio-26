import { useState, useEffect, useRef, useCallback } from 'react'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import GameShell from '../GameShell'
import { getBestScore, saveBestScore } from '../scores'
import useOSStore from '../../../store/useOSStore'
import {
  playGameMoveSound,
  playGameScoreSound,
  playGameOverSound,
} from '../../../utils/sound'

const GRID_SIZE = 20
const CANVAS_PX = 360

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
]
const INITIAL_DIR = { x: 1, y: 0 }

function spawnFood(snake) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`))
  const freeCells = []
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y })
      }
    }
  }
  if (freeCells.length === 0) return null
  return freeCells[Math.floor(Math.random() * freeCells.length)]
}

export default function SnakeGame({ onBack }) {
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isOpen = useOSStore((s) => s.windows.games?.isOpen)
  const isMinimized = useOSStore((s) => s.windows.games?.isMinimized)
  const notify = useOSStore((s) => s.notify)
  const theme = useOSStore((s) => s.theme)
  const accentColor = useOSStore((s) => s.settings.accentColor)

  const isPaused = !isOpen || activeAppId !== 'games' || Boolean(isMinimized)

  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(() => getBestScore('snake'))
  const [isGameOver, setIsGameOver] = useState(false)
  const [foodEaten, setFoodEaten] = useState(0)
  const notifiedRecordRef = useRef(false)

  const canvasRef = useRef(null)
  const snakeRef = useRef([...INITIAL_SNAKE])
  const dirRef = useRef({ ...INITIAL_DIR })
  const nextDirRef = useRef({ ...INITIAL_DIR })
  const foodRef = useRef(spawnFood(INITIAL_SNAKE))
  const scoreRef = useRef(0)

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const styles = getComputedStyle(document.documentElement)
    const bgSurface = styles.getPropertyValue('--bg-surface').trim() || '#141418'
    const accent = styles.getPropertyValue('--accent').trim() || '#4f9eff'
    const borderCol = styles.getPropertyValue('--border').trim() || 'rgba(255,255,255,0.08)'

    const cellSize = CANVAS_PX / GRID_SIZE

    // Board background
    ctx.fillStyle = bgSurface
    ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX)

    // Subtle grid lines
    ctx.strokeStyle = borderCol
    ctx.lineWidth = 0.6
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = i * cellSize
      ctx.beginPath()
      ctx.moveTo(pos, 0)
      ctx.lineTo(pos, CANVAS_PX)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, pos)
      ctx.lineTo(CANVAS_PX, pos)
      ctx.stroke()
    }

    // Food (soft red circle)
    if (foodRef.current) {
      const fx = foodRef.current.x * cellSize + cellSize / 2
      const fy = foodRef.current.y * cellSize + cellSize / 2
      ctx.beginPath()
      ctx.arc(fx, fy, cellSize * 0.36, 0, Math.PI * 2)
      ctx.fillStyle = '#f87171'
      ctx.fill()
    }

    // Snake (var(--accent) rounded blocks)
    const snake = snakeRef.current
    snake.forEach((seg, idx) => {
      const pad = idx === 0 ? 1.5 : 2.2
      const x = seg.x * cellSize + pad
      const y = seg.y * cellSize + pad
      const size = cellSize - pad * 2
      ctx.globalAlpha = idx === 0 ? 1 : Math.max(0.55, 1 - idx * 0.015)
      ctx.fillStyle = accent
      ctx.beginPath()
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, size, size, 4)
      } else {
        ctx.rect(x, y, size, size)
      }
      ctx.fill()
    })
    ctx.globalAlpha = 1
  }, [])

  // Re-draw when theme or accent changes
  useEffect(() => {
    drawBoard()
  }, [drawBoard, theme, accentColor])

  const resetGame = useCallback(() => {
    snakeRef.current = INITIAL_SNAKE.map((s) => ({ ...s }))
    dirRef.current = { ...INITIAL_DIR }
    nextDirRef.current = { ...INITIAL_DIR }
    foodRef.current = spawnFood(snakeRef.current)
    scoreRef.current = 0
    notifiedRecordRef.current = false
    setScore(0)
    setFoodEaten(0)
    setIsGameOver(false)
    drawBoard()
  }, [drawBoard])

  const queueDirection = useCallback((dx, dy) => {
    const cur = dirRef.current
    if (cur.x + dx === 0 && cur.y + dy === 0) return
    if (nextDirRef.current.x !== dx || nextDirRef.current.y !== dy) {
      playGameMoveSound()
    }
    nextDirRef.current = { x: dx, y: dy }
  }, [])

  // Keyboard steering (only when focused & active)
  useEffect(() => {
    if (isPaused || isGameOver) return

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      if (
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)
      ) {
        e.preventDefault()
      }

      if (key === 'arrowup' || key === 'w') queueDirection(0, -1)
      else if (key === 'arrowdown' || key === 's') queueDirection(0, 1)
      else if (key === 'arrowleft' || key === 'a') queueDirection(-1, 0)
      else if (key === 'arrowright' || key === 'd') queueDirection(1, 0)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPaused, isGameOver, queueDirection])

  // Main game tick (speed increases every 5 food items)
  useEffect(() => {
    if (isPaused || isGameOver) return

    const tickMs = Math.max(60, 140 - Math.floor(foodEaten / 5) * 14)

    const timer = setInterval(() => {
      const dir = nextDirRef.current
      dirRef.current = dir

      const snake = snakeRef.current
      const head = snake[0]
      const nextHead = { x: head.x + dir.x, y: head.y + dir.y }

      // Wall collision
      if (
        nextHead.x < 0 ||
        nextHead.x >= GRID_SIZE ||
        nextHead.y < 0 ||
        nextHead.y >= GRID_SIZE
      ) {
        playGameOverSound()
        setIsGameOver(true)
        return
      }

      const eating =
        foodRef.current &&
        nextHead.x === foodRef.current.x &&
        nextHead.y === foodRef.current.y

      // Self collision (tail moves away unless eating)
      const bodyToCheck = eating ? snake : snake.slice(0, -1)
      if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
        playGameOverSound()
        setIsGameOver(true)
        return
      }

      const nextSnake = [nextHead, ...(eating ? snake : snake.slice(0, -1))]
      snakeRef.current = nextSnake

      if (eating) {
        playGameScoreSound()
        const nextScore = scoreRef.current + 10
        scoreRef.current = nextScore
        setScore(nextScore)
        setFoodEaten((c) => c + 1)
        const { best, isNewRecord, hadPrevious } = saveBestScore('snake', nextScore)
        setBestScore(best)
        if (isNewRecord && hadPrevious && !notifiedRecordRef.current) {
          notifiedRecordRef.current = true
          notify('New high score in Snake!', 'success')
        }
        foodRef.current = spawnFood(nextSnake)
      }

      drawBoard()
    }, tickMs)

    return () => clearInterval(timer)
  }, [isPaused, isGameOver, foodEaten, drawBoard, notify])

  return (
    <GameShell
      title="Snake"
      score={score}
      bestScore={bestScore}
      onRestart={resetGame}
      onBack={onBack}
      isGameOver={isGameOver}
      isPaused={isPaused}
    >
      <div className="flex flex-col items-center gap-3 w-full max-w-sm">
        <div className="rounded-2xl overflow-hidden border border-[var(--border-strong)] shadow-lg bg-[var(--bg-surface)]">
          <canvas
            ref={canvasRef}
            width={CANVAS_PX}
            height={CANVAS_PX}
            className="block w-[min(78vw,340px)] h-[min(78vw,340px)] sm:w-[360px] sm:h-[360px]"
          />
        </div>

        {/* On-screen D-Pad for narrow windows / touch */}
        <div className="grid grid-cols-3 gap-1.5 sm:hidden pt-1">
          <div />
          <button
            type="button"
            onClick={() => queueDirection(0, -1)}
            aria-label="Move up"
            className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] active:bg-[var(--accent)] active:text-[var(--accent-contrast)]"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => queueDirection(-1, 0)}
            aria-label="Move left"
            className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] active:bg-[var(--accent)] active:text-[var(--accent-contrast)]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection(0, 1)}
            aria-label="Move down"
            className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] active:bg-[var(--accent)] active:text-[var(--accent-contrast)]"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection(1, 0)}
            aria-label="Move right"
            className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] active:bg-[var(--accent)] active:text-[var(--accent-contrast)]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="text-[11px] font-mono text-[var(--text-muted)] text-center hidden sm:block">
          Use <span className="text-[var(--text-primary)]">Arrow Keys</span> or{' '}
          <span className="text-[var(--text-primary)]">WASD</span> • Speeds up every 5 foods
        </div>
      </div>
    </GameShell>
  )
}
