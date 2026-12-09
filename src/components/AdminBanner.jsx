import { Save, LogOut } from 'lucide-react'
import useOSStore from '../store/useOSStore'
import { playClickSound } from '../utils/sound'

export default function AdminBanner() {
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const hasUnsavedChanges = useOSStore((s) => s.hasUnsavedChanges)
  const saveAllPortfolioData = useOSStore((s) => s.saveAllPortfolioData)
  const logoutAdminMode = useOSStore((s) => s.logoutAdminMode)

  if (!isAdminMode) return null

  return (
    <div className="fixed top-0 left-0 right-0 h-[28px] z-[60] bg-[var(--accent)] text-[var(--accent-contrast)] px-3 flex items-center justify-between text-[11px] font-mono font-semibold shadow-md select-none">
      <div className="flex items-center gap-2 truncate">
        <span>🔐 Admin Mode Active</span>
        <span className="opacity-50 hidden sm:inline">|</span>
        <span className="hidden sm:inline font-medium">
          Click any content to edit
        </span>
        {hasUnsavedChanges && (
          <span className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/15 text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
            Unsaved changes
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => {
            playClickSound()
            saveAllPortfolioData()
          }}
          className="px-2 py-0.5 rounded bg-[var(--bg-base)] hover:bg-[var(--bg-elevated)] text-[var(--accent)] border border-[var(--border)] text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Save className="w-2.5 h-2.5" />
          <span>Save All</span>
        </button>

        <button
          onClick={() => {
            playClickSound()
            logoutAdminMode()
          }}
          className="px-2 py-0.5 rounded bg-black/15 hover:bg-black/25 text-[var(--accent-contrast)] text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
        >
          <LogOut className="w-2.5 h-2.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}
