import { useState } from 'react'
import { Gamepad2, Grid3X3, Trophy, Play, Sparkles } from 'lucide-react'
import { getBestScore } from './scores'
import { playClickSound } from '../../utils/sound'
import SnakeGame from './snake/SnakeGame'
import Game2048 from './game2048/Game2048'

const GAMES_LIST = [
  {
    id: 'snake',
    name: 'Snake',
    description: 'Classic grid-based arcade snake with progressive speed scaling.',
    icon: Sparkles,
    color: 'text-emerald-500',
    controls: 'Arrow Keys / WASD',
  },
  {
    id: '2048',
    name: '2048',
    description: 'Slide and merge numbered tiles on a 4×4 board to reach 2048.',
    icon: Grid3X3,
    color: 'text-[var(--accent)]',
    controls: 'Arrow Keys / WASD / Swipe',
  },
]

export default function GamesApp() {
  const [activeGameId, setActiveGameId] = useState(null)
  const [scoresVersion, setScoresVersion] = useState(0)

  const handleBackToArcade = () => {
    setActiveGameId(null)
    setScoresVersion((v) => v + 1)
  }

  if (activeGameId === 'snake') {
    return <SnakeGame onBack={handleBackToArcade} />
  }

  if (activeGameId === '2048') {
    return <Game2048 onBack={handleBackToArcade} />
  }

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

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GAMES_LIST.map((game) => {
            const Icon = game.icon
            const best = getBestScore(game.id)

            return (
              <div
                key={game.id}
                onClick={() => {
                  playClickSound()
                  setActiveGameId(game.id)
                }}
                className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 group shadow-md hover:glow-accent-subtle"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className={`w-5 h-5 ${game.color}`} />
                    </div>

                    <div className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[11px] font-mono flex items-center gap-1.5 text-[var(--accent)]">
                      <Trophy className="w-3 h-3" />
                      <span>Best: {best}</span>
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

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    {game.controls}
                  </span>

                  <span className="px-3 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1 shadow-sm">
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
