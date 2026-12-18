import { useState } from 'react'
import {
  Palette,
  Volume2,
  Eye,
  Info,
  Sun,
  Moon,
  Monitor,
  Image as ImageIcon,
  RotateCcw,
  Check,
  Terminal,
  Gamepad2,
  Trash2,
} from 'lucide-react'
import useOSStore, { ACCENT_PRESETS } from '../../store/useOSStore'
import { playClickSound } from '../../utils/sound'
import { clearAllGameData } from '../games/scores'

const PANELS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'sound', label: 'Sound', icon: Volume2 },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'accessibility', label: 'Accessibility', icon: Eye },
  { id: 'about', label: 'About', icon: Info },
]

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => {
        playClickSound()
        onChange(!checked)
      }}
      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shrink-0 ${
        checked ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)] border border-[var(--border-strong)]'
      }`}
    >
      <span
        className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

export default function SettingsApp() {
  const [activePanel, setActivePanel] = useState('appearance')

  const settings = useOSStore((s) => s.settings)
  const theme = useOSStore((s) => s.theme)
  const updateSettings = useOSStore((s) => s.updateSettings)
  const soundEnabled = useOSStore((s) => s.soundEnabled)
  const setSoundEnabled = useOSStore((s) => s.setSoundEnabled)
  const openApp = useOSStore((s) => s.openApp)
  const resetAllSettings = useOSStore((s) => s.resetAllSettings)
  const notify = useOSStore((s) => s.notify)

  return (
    <div className="w-full h-full flex bg-[var(--bg-base)] text-[var(--text-primary)] font-sans select-none overflow-hidden">
      {/* Left Sidebar (macOS System Preferences style) */}
      <aside className="w-44 sm:w-52 bg-[var(--bg-surface)] border-r border-[var(--border)] p-3 flex flex-col justify-between shrink-0">
        <div className="space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] px-2.5 py-1.5">
            Preferences
          </div>
          {PANELS.map((panel) => {
            const Icon = panel.icon
            const isActive = activePanel === panel.id
            return (
              <button
                key={panel.id}
                onClick={() => {
                  playClickSound()
                  setActivePanel(panel.id)
                }}
                className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{panel.label}</span>
              </button>
            )
          })}
        </div>

        <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[10px] font-mono text-[var(--text-muted)]">
          Saved automatically to <span className="text-[var(--accent)]">localStorage</span>.
        </div>
      </aside>

      {/* Right Content Panel */}
      <main className="flex-1 overflow-y-auto p-5 md:p-7 space-y-6">
        {activePanel === 'appearance' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Appearance</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Customize theme, accent colors, typography scale, and dock layout.
              </p>
            </div>

            {/* Theme Mode */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-[var(--text-primary)]">Theme Mode</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ].map((opt) => {
                  const Icon = opt.icon
                  const isActive = settings.themeMode === opt.id
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        playClickSound()
                        updateSettings({ themeMode: opt.id })
                      }}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                          : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent-border)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Accent Color Picker */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-[var(--text-primary)]">Accent Color</div>
              <div className="flex flex-wrap gap-3">
                {ACCENT_PRESETS.map((preset) => {
                  const swatchColor = theme === 'light' ? preset.light : preset.dark
                  const isSelected = settings.accentColor === preset.id
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        playClickSound()
                        updateSettings({ accentColor: preset.id })
                      }}
                      title={preset.name}
                      className="flex flex-col items-center gap-1 cursor-pointer group"
                    >
                      <div
                        style={{ backgroundColor: swatchColor }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${
                          isSelected ? 'ring-2 ring-offset-2 ring-[var(--text-primary)] ring-offset-[var(--bg-surface)]' : ''
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                      </div>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {preset.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Font Size & Dock Position */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">Font Size</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Scales base interface text</div>
                </div>
                <div className="flex items-center gap-1 bg-[var(--bg-elevated)] p-1 rounded-xl border border-[var(--border)]">
                  {['small', 'medium', 'large'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        playClickSound()
                        updateSettings({ fontSize: sz })
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                        settings.fontSize === sz
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">Dock Position</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Choose screen edge alignment</div>
                </div>
                <div className="flex items-center gap-1 bg-[var(--bg-elevated)] p-1 rounded-xl border border-[var(--border)]">
                  {['bottom', 'left', 'right'].map((pos) => (
                    <button
                      key={pos}
                      onClick={() => {
                        playClickSound()
                        updateSettings({ dockPosition: pos })
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                        settings.dockPosition === pos
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Wallpaper Shortcut */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Desktop Wallpaper</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Browse 8 animated dark &amp; light wallpapers
                </div>
              </div>
              <button
                onClick={() => {
                  playClickSound()
                  openApp('wallpapers')
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Open Wallpapers</span>
              </button>
            </div>
          </div>
        )}

        {activePanel === 'sound' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Sound</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Configure Web Audio API sound effects and master volume.
              </p>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">Master System Audio</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Enable or mute all OS sounds</div>
                </div>
                <ToggleSwitch
                  label="Master System Audio"
                  checked={soundEnabled}
                  onChange={(val) => setSoundEnabled(val)}
                />
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">Master Volume</span>
                  <span className="font-mono text-[var(--accent)]">{settings.volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.volume}
                  onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)] cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-primary)]">Window open / close sounds</span>
                <ToggleSwitch
                  label="Window sounds"
                  checked={settings.windowSounds}
                  onChange={(val) => updateSettings({ windowSounds: val })}
                />
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-primary)]">Terminal keystroke sounds</span>
                <ToggleSwitch
                  label="Terminal sounds"
                  checked={settings.terminalSounds}
                  onChange={(val) => updateSettings({ terminalSounds: val })}
                />
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-primary)]">Notification chimes</span>
                <ToggleSwitch
                  label="Notification sounds"
                  checked={settings.notificationSounds}
                  onChange={(val) => updateSettings({ notificationSounds: val })}
                />
              </div>
            </div>
          </div>
        )}

        {activePanel === 'games' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Games &amp; Arcade</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Configure Arcade audio effects and manage saved high scores.
              </p>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    Game Sound Effects
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Play subtle move, score, and game-over Web Audio tones (requires Master Audio on)
                  </div>
                </div>
                <ToggleSwitch
                  label="Game Sound Effects"
                  checked={settings.gameSounds !== false}
                  onChange={(val) => updateSettings({ gameSounds: val })}
                />
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    Clear All Game Data
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Removes all saved high scores, Tic-Tac-Toe tallies, and recent game history
                  </div>
                </div>
                <button
                  onClick={() => {
                    playClickSound()
                    clearAllGameData()
                    notify('All game scores and history cleared.', 'info')
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-[var(--status-danger)] text-xs font-mono font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear all game data</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activePanel === 'accessibility' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Accessibility</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Adjust motion and contrast preferences for comfortable reading.
              </p>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">Reduced Motion</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Disables window transitions, dock bounce, and CSS animations
                  </div>
                </div>
                <ToggleSwitch
                  label="Reduced Motion"
                  checked={settings.reducedMotion}
                  onChange={(val) => {
                    updateSettings({ reducedMotion: val })
                    notify(`Reduced motion ${val ? 'enabled' : 'disabled'}`)
                  }}
                />
              </div>

              <div className="h-px bg-[var(--border)]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">High Contrast</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Increases border visibility and muted text legibility
                  </div>
                </div>
                <ToggleSwitch
                  label="High Contrast"
                  checked={settings.highContrast}
                  onChange={(val) => {
                    updateSettings({ highContrast: val })
                    notify(`High contrast ${val ? 'enabled' : 'disabled'}`)
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activePanel === 'about' && (
          <div className="space-y-6 max-w-xl">
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 flex flex-col items-center text-center space-y-3 shadow-md">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)] glow-accent-subtle">
                <Terminal className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-mono text-[var(--text-primary)]">
                  AFSAL OS
                </h2>
                <p className="text-xs font-mono text-[var(--accent)]">
                  Version 1.0.0 • Build December 2026
                </p>
              </div>
              <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">
                An interactive web operating system portfolio crafted to showcase AI/ML engineering, Deep Learning systems, and software craft.
              </p>
              <div className="pt-2 text-[11px] font-mono text-[var(--text-muted)]">
                Built by Afsal with React, Framer Motion, Tailwind
              </div>
            </div>

            <div className="bg-[var(--bg-surface)] border border-rose-500/25 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Reset All Settings
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Clears all localStorage preferences, saved edits, and reloads AFSAL OS.
                </div>
              </div>
              <button
                onClick={() => {
                  playClickSound()
                  resetAllSettings()
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-[var(--status-danger)] text-xs font-mono font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Settings</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
