import { useState, useMemo } from 'react'
import {
  Trophy,
  Medal,
  Star,
  Award,
  Sparkles,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react'
import useOSStore from '../../store/useOSStore'
import { playClickSound } from '../../utils/sound'
import EditableField from '../../components/EditableField'

const TABS = ['All', 'Competitions', 'Certifications', 'Recognition', 'Activities']

const CATEGORY_ICONS = {
  Competitions: Trophy,
  Certifications: Medal,
  Recognition: Star,
  Activities: Award,
}

const CATEGORY_COLORS = {
  Competitions: 'text-amber-500',
  Certifications: 'text-cyan-500',
  Recognition: 'text-[var(--accent)]',
  Activities: 'text-emerald-500',
}

export default function AchievementsApp() {
  const [activeTab, setActiveTab] = useState('All')
  const [visibleCount, setVisibleCount] = useState(18)

  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const achievementsData = useOSStore((s) => s.portfolioData.achievements)
  const updatePortfolioSection = useOSStore((s) => s.updatePortfolioSection)

  const items = useMemo(
    () => achievementsData.achievements || [],
    [achievementsData]
  )

  const filteredItems = useMemo(() => {
    if (activeTab === 'All') return items
    return items.filter((item) => item.category === activeTab)
  }, [items, activeTab])

  const handleTabClick = (tab) => {
    playClickSound()
    setActiveTab(tab)
    setVisibleCount(18)
  }

  const handleScroll = (e) => {
    const el = e.currentTarget
    if (
      visibleCount < filteredItems.length &&
      el.scrollTop + el.clientHeight >= el.scrollHeight - 160
    ) {
      setVisibleCount((prev) => Math.min(filteredItems.length, prev + 12))
    }
  }

  const displayedItems = filteredItems.slice(0, visibleCount)

  const updateAchievementField = (id, field, value) => {
    updatePortfolioSection('achievements', (prev) => ({
      ...prev,
      achievements: (prev.achievements || []).map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  const handleAddAchievement = () => {
    playClickSound()
    const category = activeTab !== 'All' ? activeTab : 'Competitions'
    const newItem = {
      id: `ach-${Date.now()}`,
      title: 'New Achievement Title',
      organization: 'Organization / Event',
      year: '2025',
      description: 'Click to describe this milestone or honor.',
      category,
    }
    updatePortfolioSection('achievements', (prev) => ({
      ...prev,
      achievements: [newItem, ...(prev.achievements || [])],
    }))
  }

  const handleDeleteAchievement = (id) => {
    playClickSound()
    updatePortfolioSection('achievements', (prev) => ({
      ...prev,
      achievements: (prev.achievements || []).filter((item) => item.id !== id),
    }))
  }

  return (
    <div
      onScroll={handleScroll}
      className="w-full h-full overflow-y-auto p-5 md:p-8 text-[var(--text-primary)] font-sans select-none flex flex-col justify-between"
    >
      <div className="space-y-6">
        {/* Top Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[var(--accent)]" />
              <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
                Honors &amp; Achievements
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                {items.length} Honors
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
              Competitive hackathon awards, academic distinctions, and leadership milestones.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {TABS.map((tab) => {
              const isActive = activeTab === tab
              const count =
                tab === 'All' ? items.length : items.filter((i) => i.category === tab).length

              return (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium tracking-tight whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                      : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                      isActive ? 'bg-black/15 text-[var(--accent-contrast)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Admin Add Achievement Button */}
        {isAdminMode && (
          <div className="flex items-center justify-end">
            <button
              onClick={handleAddAchievement}
              className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Achievement</span>
            </button>
          </div>
        )}

        {/* Grid of Achievement Cards */}
        {filteredItems.length === 0 ? (
          <div className="py-20 text-center text-[var(--text-muted)] text-xs font-mono">
            No achievements found under category &quot;{activeTab}&quot;
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedItems.map((item) => {
              const Icon = CATEGORY_ICONS[item.category] || Sparkles
              const iconColor = CATEGORY_COLORS[item.category] || 'text-[var(--accent)]'

              return (
                <div
                  key={item.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between group shadow-md hover:glow-accent-subtle relative overflow-hidden"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                        <Icon className={`w-4 h-4 ${iconColor}`} />
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isAdminMode ? (
                          <select
                            value={item.category}
                            onChange={(e) =>
                              updateAchievementField(item.id, 'category', e.target.value)
                            }
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--accent)] border border-[var(--accent-border)] outline-none cursor-pointer"
                          >
                            {TABS.filter((t) => t !== 'All').map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                            {item.category}
                          </span>
                        )}

                        <span className="text-[11px] font-mono text-[var(--accent)] font-medium">
                          <EditableField
                            value={item.year}
                            isAdmin={isAdminMode}
                            onSave={(val) => updateAchievementField(item.id, 'year', val)}
                            inputClassName="text-[11px] w-16 text-right"
                          />
                        </span>

                        {isAdminMode && (
                          <button
                            onClick={() => handleDeleteAchievement(item.id)}
                            title="Delete achievement"
                            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-[var(--text-primary)] tracking-tight group-hover:text-[var(--accent)] transition-colors mb-1">
                      <EditableField
                        value={item.title}
                        isAdmin={isAdminMode}
                        onSave={(val) => updateAchievementField(item.id, 'title', val)}
                        inputClassName="text-xs font-bold"
                      />
                    </h3>

                    <div className="text-xs font-mono text-[var(--text-muted)] mb-3 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-[var(--accent)] opacity-75 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <EditableField
                          value={item.organization}
                          isAdmin={isAdminMode}
                          onSave={(val) => updateAchievementField(item.id, 'organization', val)}
                          inputClassName="text-xs"
                        />
                      </div>
                    </div>

                    <EditableField
                      as="p"
                      multiline
                      rows={3}
                      value={item.description}
                      isAdmin={isAdminMode}
                      onSave={(val) => updateAchievementField(item.id, 'description', val)}
                      className="text-xs text-[var(--text-secondary)] leading-relaxed block"
                      inputClassName="text-xs"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
        <span>Verified collegiate and competitive recognitions</span>
        <span className="text-[var(--accent)]">Afsal OS Portfolio</span>
      </div>
    </div>
  )
}
