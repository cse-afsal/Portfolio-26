import { useState } from 'react'
import { Image as ImageIcon, Check, Moon, Sun } from 'lucide-react'
import useOSStore, { WALLPAPERS } from '../../store/useOSStore'
import { WallpaperRenderer } from '../../components/WallpaperEngine'
import { playClickSound } from '../../utils/sound'

export default function WallpapersApp() {
  const wallpaperIndex = useOSStore((s) => s.wallpaperIndex)
  const setWallpaperById = useOSStore((s) => s.setWallpaperById)
  const theme = useOSStore((s) => s.theme)

  const activeWallpaper = WALLPAPERS[wallpaperIndex] || WALLPAPERS[0]
  const [activeTab, setActiveTab] = useState(
    activeWallpaper.theme === 'light' || theme === 'light' ? 'light' : 'dark'
  )

  const filteredWallpapers = WALLPAPERS.filter((wp) => wp.theme === activeTab)

  const handleSelectWallpaper = (wp) => {
    playClickSound()
    setWallpaperById(wp.id)
  }

  return (
    <div className="w-full h-full overflow-y-auto p-5 md:p-7 text-[var(--text-primary)] font-sans select-none flex flex-col justify-between">
      <div className="space-y-6">
        {/* Header & Dark / Light Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[var(--accent)]" />
              <h1 className="text-xl font-bold tracking-tight font-mono text-[var(--text-primary)]">
                Wallpapers
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                {WALLPAPERS.length} Dynamic
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
              Live procedural Canvas &amp; CSS desktop backgrounds. Click any preview to apply.
            </p>
          </div>

          {/* Dark / Light Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] self-start sm:self-auto">
            <button
              onClick={() => {
                playClickSound()
                setActiveTab('dark')
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'dark'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>

            <button
              onClick={() => {
                playClickSound()
                setActiveTab('light')
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'light'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
          </div>
        </div>

        {/* Live Animated Wallpaper Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWallpapers.map((wp) => {
            const isActive = activeWallpaper.id === wp.id

            return (
              <button
                key={wp.id}
                onClick={() => handleSelectWallpaper(wp)}
                className={`group text-left rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer bg-[var(--bg-surface)] flex flex-col shadow-md ${
                  isActive
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40 shadow-lg'
                    : 'border-[var(--border)] hover:border-[var(--accent-border)]'
                }`}
              >
                {/* Live Animated Preview Canvas / CSS Div */}
                <div className="relative w-full h-36 overflow-hidden border-b border-[var(--border)]">
                  <WallpaperRenderer wallpaperId={wp.id} compact />

                  {/* Active Checkmark Badge */}
                  {isActive && (
                    <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center shadow-lg">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  )}

                  {/* Subtle hover label */}
                  <div className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-sm text-[9px] font-mono text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    {isActive ? 'Active' : 'Click to Apply'}
                  </div>
                </div>

                {/* Info */}
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {wp.name}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                      {wp.theme}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                    {wp.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
        <span>Active: {activeWallpaper.name}</span>
        <span>Right-click desktop to quick-cycle</span>
      </div>
    </div>
  )
}
