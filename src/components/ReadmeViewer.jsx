import { FileText, Terminal, Command, MousePointer } from 'lucide-react'

export default function ReadmeViewer() {
  return (
    <div className="w-full h-full overflow-y-auto p-5 md:p-7 text-[var(--text-primary)] font-mono text-xs leading-relaxed select-text bg-[var(--bg-base)]">
      {/* File Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-[var(--border)] mb-5 text-[var(--text-muted)]">
        <FileText className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-[var(--text-primary)] font-bold">README.txt</span>
        <span className="text-[10px] text-[var(--text-muted)]">— User Guide &amp; Documentation</span>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Intro */}
        <div>
          <div className="text-[var(--text-primary)] font-bold text-sm mb-1">
            === AFSAL OS v1.0 — PORTFOLIO ENVIRONMENT ===
          </div>
          <p className="text-[var(--text-secondary)]">
            Welcome to my interactive desktop operating system portfolio. This environment is designed to showcase my deep learning engineering projects, technical skills, and research background in a hands-on, realistic interface.
          </p>
        </div>

        {/* Navigation & Controls */}
        <div className="space-y-2">
          <div className="text-[var(--accent)] font-bold flex items-center gap-2">
            <MousePointer className="w-3.5 h-3.5" />
            <span>[ NAVIGATION &amp; CONTROLS ]</span>
          </div>
          <ul className="space-y-1.5 pl-4 list-disc text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Desktop Windows:</strong> Windows can be freely dragged by their title bar, minimized to the bottom dock, maximized to fullscreen, and brought to focus by clicking anywhere inside.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Bottom Dock:</strong> Hover over dock icons to experience macOS-style spring magnification. Click any icon to launch or restore its window.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Right-Click Menu:</strong> Right-click anywhere on the desktop wallpaper to open the OS context menu to cycle wallpapers, toggle theme, or launch a new terminal.
            </li>
          </ul>
        </div>

        {/* Shortcuts */}
        <div className="space-y-2">
          <div className="text-[var(--accent)] font-bold flex items-center gap-2">
            <Command className="w-3.5 h-3.5" />
            <span>[ SYSTEM SHORTCUTS ]</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-[var(--text-primary)] font-semibold block">Cmd/Ctrl + K</span>
              <span className="text-[var(--text-muted)]">Toggle Spotlight Search overlay</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-[var(--text-primary)] font-semibold block">Esc Key</span>
              <span className="text-[var(--text-muted)]">Dismiss modals &amp; spotlight search</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-[var(--text-primary)] font-semibold block">Terminal: Up/Down</span>
              <span className="text-[var(--text-muted)]">Cycle through typed command history</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-[var(--text-primary)] font-semibold block">Terminal: Tab</span>
              <span className="text-[var(--text-muted)]">Autocomplete known commands</span>
            </div>
          </div>
        </div>

        {/* Terminal Easter Eggs */}
        <div className="space-y-2">
          <div className="text-[var(--status-success)] font-bold flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>[ TERMINAL COMMANDS &amp; SECRETS ]</span>
          </div>
          <p className="text-[var(--text-secondary)]">
            Launch the Terminal app and try typing commands like:
          </p>
          <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] space-y-1 text-[var(--text-muted)]">
            <div>• <span className="text-[var(--accent)]">neofetch</span> — Render styled system hardware &amp; OS banner</div>
            <div>• <span className="text-[var(--accent)]">skills</span> — Inspect categorized technical capabilities</div>
            <div>• <span className="text-[var(--accent)]">sudo hire afsal</span> — Unlock direct recruiter authorization</div>
            <div>• <span className="text-[var(--accent)]">open [app]</span> — Launch any portfolio application</div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[var(--border)] text-[10px] text-[var(--text-muted)]">
          AFSAL OS Kernel 6.8 • Built with React 19, Vite 8, Tailwind CSS, Framer Motion &amp; Zustand.
        </div>
      </div>
    </div>
  )
}
