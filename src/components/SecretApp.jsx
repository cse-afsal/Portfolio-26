import { Sparkles } from 'lucide-react'
import easterData from '../data/easter.json'

export default function SecretApp() {
  return (
    <div className="w-full h-full overflow-y-auto p-6 bg-[var(--bg-base)] text-[var(--text-primary)] font-mono flex flex-col justify-between select-text">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-[10px] font-bold tracking-wider">
          <Sparkles className="w-3 h-3" />
          <span>{easterData.badge}</span>
        </div>

        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          {easterData.heading}
        </h2>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-3.5">
          {easterData.message}
        </p>

        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          {easterData.funFact}
        </p>
      </div>

      <div className="pt-3 border-t border-[var(--border)] text-[11px] text-[var(--accent)] text-right">
        {easterData.signature}
      </div>
    </div>
  )
}
