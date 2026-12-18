import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Terminal,
  User,
  FolderTree,
  Cpu,
  GraduationCap,
  Award,
  Mail,
  FileCode,
  Image as ImageIcon,
  Settings,
  Gamepad2,
  Sparkles,
  Grid3X3,
  Bomb,
  Brain,
  Hash,
  ArrowRight,
  Command,
} from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound, playWindowOpenSound } from '../utils/sound'

const SEARCH_APPS = [
  { id: 'terminal', name: 'Terminal', desc: 'Interactive zsh developer console & commands', icon: Terminal, color: 'text-emerald-500' },
  { id: 'about', name: 'About Me', desc: 'Bio, background, stats & active projects', icon: User, color: 'text-[var(--accent)]' },
  { id: 'finder', name: 'Finder — Projects', desc: 'File-explorer project catalog & architecture specs', icon: FolderTree, color: 'text-blue-500' },
  { id: 'skills', name: 'Skills.exe', desc: 'Technical stack, neural frameworks & tools', icon: Cpu, color: 'text-indigo-500' },
  { id: 'education', name: 'Education', desc: 'Academic timeline, degrees & certifications', icon: GraduationCap, color: 'text-amber-500' },
  { id: 'achievements', name: 'Achievements', desc: 'Competitive hackathon awards & distinctions', icon: Award, color: 'text-yellow-500' },
  { id: 'contact', name: 'Mail — Contact', desc: 'Direct message dispatcher & verification links', icon: Mail, color: 'text-teal-500' },
  { id: 'wallpapers', name: 'Wallpapers', desc: 'Animated dark & light desktop wallpapers', icon: ImageIcon, color: 'text-violet-500' },
  { id: 'games', name: 'Games — Arcade', desc: 'Play Snake, 2048, Minesweeper, Memory & Tic-Tac-Toe', icon: Gamepad2, color: 'text-rose-500' },
  { id: 'game-snake', gameId: 'snake', name: 'Play Snake', desc: 'Arcade game • Grid snake with speed scaling', icon: Sparkles, color: 'text-emerald-500' },
  { id: 'game-2048', gameId: '2048', name: 'Play 2048', desc: 'Arcade game • Slide and merge tiles to 2048', icon: Grid3X3, color: 'text-[var(--accent)]' },
  { id: 'game-minesweeper', gameId: 'minesweeper', name: 'Play Minesweeper', desc: 'Arcade game • Easy, Medium & Hard minefields', icon: Bomb, color: 'text-rose-500' },
  { id: 'game-memory', gameId: 'memory', name: 'Play Memory Match', desc: 'Arcade game • AI/ML Edition 4×4 card pairs', icon: Brain, color: 'text-violet-500' },
  { id: 'game-tictactoe', gameId: 'tictactoe', name: 'Play Tic-Tac-Toe vs AI', desc: 'Arcade game • Minimax AI opponent', icon: Hash, color: 'text-amber-500' },
  { id: 'settings', name: 'Settings', desc: 'System preferences, accent colors & accessibility', icon: Settings, color: 'text-[var(--text-secondary)]' },
  { id: 'readme', name: 'README.txt', desc: 'How to use and navigate AFSAL OS portfolio', icon: FileCode, color: 'text-rose-500' },
]

function SpotlightModal({ onClose }) {
  const openApp = useOSStore((s) => s.openApp)
  const launchGame = useOSStore((s) => s.launchGame)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filteredApps = SEARCH_APPS.filter(
    (app) =>
      app.name.toLowerCase().includes(query.toLowerCase()) ||
      app.desc.toLowerCase().includes(query.toLowerCase())
  )

  const handleLaunch = (item) => {
    playClickSound()
    playWindowOpenSound()
    if (item.gameId) {
      launchGame(item.gameId)
    } else {
      openApp(item.id)
    }
    onClose()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredApps.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredApps.length - 1) : prev - 1
      )
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredApps.length > 0) {
        const target = filteredApps[selectedIndex] || filteredApps[0]
        handleLaunch(target)
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-[var(--overlay-bg)] backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4 select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -15 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl glass-window overflow-hidden text-[var(--text-primary)] font-sans"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
          <Search className="w-5 h-5 text-[var(--accent)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search apps, commands, or sections..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none font-mono"
          />
          <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-elevated)] px-2 py-0.5 rounded border border-[var(--border)] shrink-0">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredApps.length === 0 ? (
            <div className="py-10 text-center text-xs font-mono text-[var(--text-muted)]">
              No application found matching &quot;{query}&quot;
            </div>
          ) : (
            filteredApps.map((app, idx) => {
              const Icon = app.icon
              const isSelected = selectedIndex === idx

              return (
                <div
                  key={app.id}
                  onClick={() => handleLaunch(app)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-3 py-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer group ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-md'
                      : 'hover:bg-[var(--hover-bg)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-black/15 border-black/15 text-[var(--accent-contrast)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-[var(--accent-contrast)]' : app.color}`} />
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold truncate ${
                          isSelected ? 'text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {app.name}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isSelected ? 'opacity-80' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {app.desc}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-black/15 text-[var(--accent-contrast)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Launch
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? 'text-[var(--accent-contrast)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="px-4 py-2 bg-[var(--bg-surface)] border-t border-[var(--border)] flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
          <span>Spotlight Search</span>
        </div>
      </motion.div>
    </div>
  )
}

export default function SpotlightSearch() {
  const isSpotlightOpen = useOSStore((s) => s.isSpotlightOpen)
  const setSpotlightOpen = useOSStore((s) => s.setSpotlightOpen)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen(!isSpotlightOpen)
      } else if (e.key === 'Escape' && isSpotlightOpen) {
        e.preventDefault()
        setSpotlightOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSpotlightOpen, setSpotlightOpen])

  return (
    <AnimatePresence>
      {isSpotlightOpen && (
        <SpotlightModal onClose={() => setSpotlightOpen(false)} />
      )}
    </AnimatePresence>
  )
}
