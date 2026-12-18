import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Cpu, User } from 'lucide-react'
import GameShell from '../GameShell'
import { getTicTacToeTally, saveTicTacToeTally } from '../scores'
import useOSStore from '../../../store/useOSStore'
import {
  playClickSound,
  playGameMoveSound,
  playGameScoreSound,
  playGameOverSound,
} from '../../../utils/sound'

const WIN_LINES = [
  { cells: [0, 1, 2], x1: 10, y1: 50, x2: 290, y2: 50 },
  { cells: [3, 4, 5], x1: 10, y1: 150, x2: 290, y2: 150 },
  { cells: [6, 7, 8], x1: 10, y1: 250, x2: 290, y2: 250 },
  { cells: [0, 3, 6], x1: 50, y1: 10, x2: 50, y2: 290 },
  { cells: [1, 4, 7], x1: 150, y1: 10, x2: 150, y2: 290 },
  { cells: [2, 5, 8], x1: 250, y1: 10, x2: 250, y2: 290 },
  { cells: [0, 4, 8], x1: 14, y1: 14, x2: 286, y2: 286 },
  { cells: [2, 4, 6], x1: 286, y1: 14, x2: 14, y2: 286 },
]

function evaluateWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line.cells
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  if (board.every(Boolean)) {
    return { winner: 'draw', line: null }
  }
  return null
}

function getEmptyIndices(board) {
  const res = []
  for (let i = 0; i < 9; i++) {
    if (!board[i]) res.push(i)
  }
  return res
}

function findImmediateWinningMove(board, mark) {
  for (const idx of getEmptyIndices(board)) {
    const copy = [...board]
    copy[idx] = mark
    const result = evaluateWinner(copy)
    if (result?.winner === mark) return idx
  }
  return null
}

function minimax(board, depth, isMaximizing) {
  const res = evaluateWinner(board)
  if (res) {
    if (res.winner === 'O') return 10 - depth
    if (res.winner === 'X') return depth - 10
    return 0
  }

  const empties = getEmptyIndices(board)
  if (isMaximizing) {
    let best = -Infinity
    for (const idx of empties) {
      board[idx] = 'O'
      best = Math.max(best, minimax(board, depth + 1, false))
      board[idx] = null
    }
    return best
  } else {
    let best = Infinity
    for (const idx of empties) {
      board[idx] = 'X'
      best = Math.min(best, minimax(board, depth + 1, true))
      board[idx] = null
    }
    return best
  }
}

function pickAIMove(board, difficulty) {
  const empties = getEmptyIndices(board)
  if (empties.length === 0) return null

  if (difficulty === 'easy') {
    return empties[Math.floor(Math.random() * empties.length)]
  }

  if (difficulty === 'medium') {
    const winMove = findImmediateWinningMove(board, 'O')
    if (winMove !== null) return winMove
    const blockMove = findImmediateWinningMove(board, 'X')
    if (blockMove !== null) return blockMove
    if (!board[4]) return 4
    return empties[Math.floor(Math.random() * empties.length)]
  }

  // Hard: Unbeatable Minimax
  if (empties.length === 9) return 4 // Fast center opening
  let bestScore = -Infinity
  let bestMove = empties[0]
  for (const idx of empties) {
    const copy = [...board]
    copy[idx] = 'O'
    const score = minimax(copy, 0, false)
    if (score > bestScore) {
      bestScore = score
      bestMove = idx
    }
  }
  return bestMove
}

export default function TicTacToeGame({ onBack }) {
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isMinimized = useOSStore((s) => s.windows.games?.isMinimized)
  const isPaused = activeAppId !== 'games' || Boolean(isMinimized)

  const [difficulty, setDifficulty] = useState('medium') // 'easy' | 'medium' | 'hard'
  const [firstPlayer, setFirstPlayer] = useState('X') // 'X' (human) | 'O' (AI)
  const [board, setBoard] = useState(() => Array(9).fill(null))
  const [isAITurn, setIsAITurn] = useState(false)
  const [outcome, setOutcome] = useState(null) // { winner: 'X' | 'O' | 'draw', line }
  const [tally, setTally] = useState(() => getTicTacToeTally())

  const recordOutcome = useCallback((result) => {
    if (result.winner === 'X') {
      playGameScoreSound()
    } else if (result.winner === 'O') {
      playGameOverSound()
    }
    setOutcome(result)
    setTally((prev) => {
      const next = {
        wins: prev.wins + (result.winner === 'X' ? 1 : 0),
        losses: prev.losses + (result.winner === 'O' ? 1 : 0),
        draws: prev.draws + (result.winner === 'draw' ? 1 : 0),
      }
      return saveTicTacToeTally(next)
    })
  }, [])

  const resetRound = useCallback(
    (nextFirst = firstPlayer) => {
      setBoard(Array(9).fill(null))
      setOutcome(null)
      setIsAITurn(nextFirst === 'O')
    },
    [firstPlayer]
  )

  // Handle AI turn automatically
  useEffect(() => {
    if (!isAITurn || outcome || isPaused) return

    const timer = setTimeout(() => {
      const move = pickAIMove(board, difficulty)
      if (move === null) {
        setIsAITurn(false)
        return
      }
      playClickSound()
      const nextBoard = [...board]
      nextBoard[move] = 'O'
      setBoard(nextBoard)
      setIsAITurn(false)

      const res = evaluateWinner(nextBoard)
      if (res) {
        recordOutcome(res)
      }
    }, 320)

    return () => clearTimeout(timer)
  }, [isAITurn, outcome, isPaused, board, difficulty, recordOutcome])

  const handleCellClick = (idx) => {
    if (isPaused || outcome || isAITurn || board[idx]) return

    playGameMoveSound()
    const nextBoard = [...board]
    nextBoard[idx] = 'X'
    setBoard(nextBoard)

    const res = evaluateWinner(nextBoard)
    if (res) {
      recordOutcome(res)
    } else {
      setIsAITurn(true)
    }
  }

  return (
    <GameShell
      title="Tic-Tac-Toe vs AI"
      score={`${tally.wins}W-${tally.losses}L-${tally.draws}D`}
      scoreLabel="RECORD"
      bestScore={tally.wins}
      bestLabel="WINS"
      onRestart={() => resetRound()}
      onBack={onBack}
      isPaused={isPaused}
    >
      <div className="flex flex-col items-center gap-4 w-full max-w-sm">
        {/* Difficulty & First Player Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
            {['easy', 'medium', 'hard'].map((d) => (
              <button
                key={d}
                onClick={() => {
                  playClickSound()
                  setDifficulty(d)
                  resetRound()
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                  difficulty === d
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              playClickSound()
              const nextFirst = firstPlayer === 'X' ? 'O' : 'X'
              setFirstPlayer(nextFirst)
              resetRound(nextFirst)
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-secondary)] hover:border-[var(--accent-border)] flex items-center gap-1.5 cursor-pointer"
          >
            {firstPlayer === 'X' ? (
              <>
                <User className="w-3 h-3 text-[var(--accent)]" />
                <span>First: You (X)</span>
              </>
            ) : (
              <>
                <Cpu className="w-3 h-3 text-rose-500" />
                <span>First: AI (O)</span>
              </>
            )}
          </button>
        </div>

        {/* 3x3 Board + Animated Winning Line SVG */}
        <div className="relative w-[270px] h-[270px] sm:w-[300px] sm:h-[300px] p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-lg">
          <div className="grid grid-cols-3 grid-rows-3 gap-2.5 w-full h-full">
            {board.map((mark, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                className="rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--hover-bg)] border border-[var(--border)] flex items-center justify-center text-3xl font-mono font-bold transition-colors cursor-pointer"
              >
                {mark && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.16 }}
                    className={
                      mark === 'X' ? 'text-[var(--accent)]' : 'text-rose-500'
                    }
                  >
                    {mark}
                  </motion.span>
                )}
              </button>
            ))}
          </div>

          {/* Animated Winning Line */}
          {outcome?.line && (
            <svg
              viewBox="0 0 300 300"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <motion.line
                x1={outcome.line.x1}
                y1={outcome.line.y1}
                x2={outcome.line.x2}
                y2={outcome.line.y2}
                stroke={outcome.winner === 'X' ? 'var(--accent)' : '#f43f5e'}
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </svg>
          )}
        </div>

        {/* Status & Play Again */}
        <div className="flex items-center justify-between w-full max-w-[300px] px-1">
          <div className="text-xs font-mono">
            {outcome ? (
              <span
                className={`font-bold ${
                  outcome.winner === 'X'
                    ? 'text-[var(--status-success)]'
                    : outcome.winner === 'O'
                    ? 'text-[var(--status-danger)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {outcome.winner === 'X'
                  ? 'You won!'
                  : outcome.winner === 'O'
                  ? 'AI wins!'
                  : "It's a draw!"}
              </span>
            ) : isAITurn ? (
              <span className="text-[var(--text-muted)]">AI is thinking...</span>
            ) : (
              <span className="text-[var(--accent)]">Your turn (X)</span>
            )}
          </div>

          {outcome && (
            <button
              onClick={() => {
                playClickSound()
                resetRound()
              }}
              className="px-3 py-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3 h-3" />
              <span>New Round</span>
            </button>
          )}
        </div>
      </div>
    </GameShell>
  )
}
