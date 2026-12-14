import { useState } from 'react'
import {
  Gamepad2,
  Grid3X3,
  Trophy,
  Play,
  Sparkles,
  Bomb,
  Brain,
  Hash,
  Clock,
} from 'lucide-react'
import {
  getBestScore,
  getLowestScore,
  getTicTacToeTally,
  getRecentGames,
  recordRecentGame,
} from './scores'
import { playClickSound } from '../../utils/sound'
import SnakeGame from './snake/SnakeGame'
import Game2048 from './game2048/Game2048'
import MinesweeperGame from './minesweeper/MinesweeperGame'
import MemoryMatchGame from './memory/MemoryMatchGame'
import TicTacToeGame from './tictactoe/TicTacToeGame'

const GAMES_LIST = [
  {
    id: 'snake',
    name: 'Snake',
    description: 'Classic grid-based arcade snake with progressive speed scaling.',
    icon: Sparkles,
    color: 'text-emerald-500',
    controls: 'Arrow Keys / WASD',
    getBestLabel: () => `Best: ${getBestScore('snake')}`,
  },
  {
    id: '2048',
    name: '2048',
    description: 'Slide and merge numbered tiles on a 4×4 board to reach 2048.',
    icon: Grid3X3,
    color: 'text-[var(--accent)]',
    controls: 'Arrow Keys / WASD / Swipe',
    getBestLabel: () => `Best: ${getBestScore('2048')}`,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    description: 'Clear the minefield using logic, flood-fill reveals, and flags.',
    icon: Bomb,
    color: 'text-rose-500',
    controls: 'Click / Right-Click / Long Press',
    getBestLabel: () => {
      const best = getLowestScore('minesweeper_easy')
      return best ? `Easy: ${best}s` : 'Easy: --'
    },
  },
  {
    id: 'memory',
    name: 'Memory Match',
    description: 'AI/ML Edition: flip and match 8 neural & data science pairs.',
    icon: Brain,
    color: 'text-violet-500',
    controls: 'Click / Tap Cards',
    getBestLabel: () => {
      const best = getLowestScore('memory')
      return best ? `Best: ${best} moves` : 'Best: --'
    },
  },
  {
    id: 'tictactoe',
    name: 'Tic-Tac-Toe vs AI',
    description: 'Challenge Easy, Medium, or unbeatable Minimax AI.',
    icon: Hash,
    color: 'text-amber-500',
    controls: 'Easy / Medium / Hard AI',
    getBestLabel: () => {
      const t = getTicTacToeTally()
      return `${t.wins}W-${t.losses}L-${t.draws}D`
    },
  },
]

export default function GamesApp() {
  const [activeGameId, setActiveGameId] = useState(null)
  const [recentIds, setRecentIds] = useState(() => getRecentGames())
  const [scoresVersion, setScoresVersion] = useState(0)

  const handleLaunchGame = (gameId) => {
    playClickSound()
    setRecentIds(recordRecentGame(gameId))
    setActiveGameId(gameId)
  }

  const handleBackToArcade = () => {
    setActiveGameId(null)
    setRecentIds(getRecentGames())
    setScoresVersion((v) => v + 1)
  }

  if (activeGameId === 'snake') {
    return <SnakeGame onBack={handleBackToArcade} />
  }
  if (activeGameId === '2048') {
    return <Game2048 onBack={handleBackToArcade} />
  }
  if (activeGameId === 'minesweeper') {
    return <MinesweeperGame onBack={handleBackToArcade} />
  }
  if (activeGameId === 'memory') {
    return <MemoryMatchGame onBack={handleBackToArcade} />
  }
  if (activeGameId === 'tictactoe') {
    return <TicTacToeGame onBack={handleBackToArcade} />
  }

  const recentGames = recentIds
    .map((id) => GAMES_LIST.find((g) => g.id === id))
    .filter(Boolean)

  return (
    <div
      key={scoresVersion}
      className="w-full h-full overflow-y-auto p-5 md:p-7 bg-[var(--bg-base)] text-[var(--text-primary)] font-sans select-none flex flex-col justify-between"
    >
      <div className="space-y-6">
        {/* Arcade Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[var(--accent)]" />
              <h1 className="text-xl font-bold tracking-tight font-mono text-[var(--text-primary)]">
                Arcade
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                {GAMES_LIST.length} Games
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
              Take a quick break. High scores are saved automatically in localStorage.
            </p>
          </div>
        </div>

        {/* Recently Played Row (Last 3 games opened) */}
        {recentGames.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Recently Played</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {recentGames.map((game) => {
                const Icon = game.icon
                return (
                  <button
                    key={`recent-${game.id}`}
                    onClick={() => handleLaunchGame(game.id)}
                    className="p-3 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent-border)] flex items-center justify-between gap-2 transition-all cursor-pointer text-left group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                        <Icon className={`w-4 h-4 ${game.color}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                          {game.name}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                          {game.getBestLabel()}
                        </div>
                      </div>
                    </div>
                    <Play className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 opacity-70 group-hover:opacity-100" />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* All Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_LIST.map((game) => {
            const Icon = game.icon

            return (
              <div
                key={game.id}
                onClick={() => handleLaunchGame(game.id)}
                className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 group shadow-md hover:glow-accent-subtle"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                      <Icon className={`w-5 h-5 ${game.color}`} />
                    </div>

                    <div className="px-2 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[10px] font-mono flex items-center gap-1 text-[var(--accent)] truncate">
                      <Trophy className="w-3 h-3 shrink-0" />
                      <span className="truncate">{game.getBestLabel()}</span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {game.name}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
                      {game.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                    {game.controls}
                  </span>

                  <span className="px-2.5 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1 shadow-sm shrink-0">
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play</span>
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
        <span>Auto-pauses when window loses focus</span>
        <span>AFSAL OS Arcade</span>
      </div>
    </div>
  )
}
