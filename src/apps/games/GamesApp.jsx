import { lazy, Suspense, useState } from 'react'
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
  Trash2,
} from 'lucide-react'
import {
  getBestScore,
  getLowestScore,
  getTicTacToeTally,
  getRecentGames,
  getAllHighScoresSummary,
  clearAllGameData,
} from './scores'
import useOSStore from '../../store/useOSStore'
import { playClickSound } from '../../utils/sound'

// Lazy-loaded individual game modules
const SnakeGame = lazy(() => import('./snake/SnakeGame'))
const Game2048 = lazy(() => import('./game2048/Game2048'))
const MinesweeperGame = lazy(() => import('./minesweeper/MinesweeperGame'))
const MemoryMatchGame = lazy(() => import('./memory/MemoryMatchGame'))
const TicTacToeGame = lazy(() => import('./tictactoe/TicTacToeGame'))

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

function GameLoader() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center space-y-3 font-mono text-xs text-[var(--text-muted)]">
      <div className="w-6 h-6 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
      <span>Loading game...</span>
    </div>
  )
}

export default function GamesApp() {
  const activeGameId = useOSStore((s) => s.activeGameId)
  const setActiveGameId = useOSStore((s) => s.setActiveGameId)
  const launchGame = useOSStore((s) => s.launchGame)
  const notify = useOSStore((s) => s.notify)

  const [activeTab, setActiveTab] = useState('games') // 'games' | 'scores'
  const [recentIds, setRecentIds] = useState(() => getRecentGames())
  const [scoresVersion, setScoresVersion] = useState(0)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleLaunchGame = (gameId) => {
    playClickSound()
    launchGame(gameId)
    setRecentIds(getRecentGames())
  }

  const handleBackToArcade = () => {
    setActiveGameId(null)
    setRecentIds(getRecentGames())
    setScoresVersion((v) => v + 1)
  }

  const handleResetScores = () => {
    playClickSound()
    clearAllGameData()
    setRecentIds([])
    setScoresVersion((v) => v + 1)
    setConfirmReset(false)
    notify('All Arcade scores and history cleared.', 'info')
  }

  if (activeGameId) {
    return (
      <Suspense fallback={<GameLoader />}>
        {activeGameId === 'snake' && <SnakeGame onBack={handleBackToArcade} />}
        {activeGameId === '2048' && <Game2048 onBack={handleBackToArcade} />}
        {activeGameId === 'minesweeper' && <MinesweeperGame onBack={handleBackToArcade} />}
        {activeGameId === 'memory' && <MemoryMatchGame onBack={handleBackToArcade} />}
        {activeGameId === 'tictactoe' && <TicTacToeGame onBack={handleBackToArcade} />}
      </Suspense>
    )
  }

  const recentGames = recentIds
    .map((id) => GAMES_LIST.find((g) => g.id === id))
    .filter(Boolean)

  const highScoreRows = getAllHighScoresSummary()

  return (
    <div
      key={scoresVersion}
      className="w-full h-full overflow-y-auto p-5 md:p-7 bg-[var(--bg-base)] text-[var(--text-primary)] font-sans select-none flex flex-col justify-between"
    >
      <div className="space-y-6">
        {/* Arcade Header & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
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

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] self-start sm:self-auto">
            <button
              onClick={() => {
                playClickSound()
                setActiveTab('games')
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'games'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Games</span>
            </button>

            <button
              onClick={() => {
                playClickSound()
                setActiveTab('scores')
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'scores'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>High Scores</span>
            </button>
          </div>
        </div>

        {activeTab === 'games' ? (
          <>
            {/* Recently Played Row */}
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
          </>
        ) : (
          /* High Scores Panel */
          <div className="space-y-4">
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border)] font-mono text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Game</th>
                    <th className="py-3 px-4">Metric</th>
                    <th className="py-3 px-4 text-right">Best Result</th>
                  </tr>
                </thead>
                <tbody>
                  {highScoreRows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b last:border-b-0 border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">
                        {row.game}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-muted)]">
                        {row.metric}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[var(--accent)] text-right">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Reset Scores with Confirmation Step */}
            <div className="flex items-center justify-end gap-2">
              {confirmReset ? (
                <div className="flex items-center gap-2 bg-[var(--bg-surface)] border border-rose-500/35 rounded-xl px-3 py-2">
                  <span className="text-xs font-mono text-[var(--status-danger)]">
                    Clear all scores?
                  </span>
                  <button
                    onClick={handleResetScores}
                    className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    playClickSound()
                    setConfirmReset(true)
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[var(--status-danger)] text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Scores</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
        <span>Auto-pauses when window loses focus</span>
        <span>AFSAL OS Arcade</span>
      </div>
    </div>
  )
}
