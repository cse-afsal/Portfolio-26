import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap,
  Calendar,
  Award,
  ExternalLink,
  BookOpen,
  Info,
  Plus,
  Trash2,
} from 'lucide-react'
import useOSStore from '../../store/useOSStore'
import { playClickSound } from '../../utils/sound'
import EditableField from '../../components/EditableField'

export default function EducationApp() {
  const [toastMessage, setToastMessage] = useState(null)

  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const educationData = useOSStore((s) => s.portfolioData.education)
  const updatePortfolioSection = useOSStore((s) => s.updatePortfolioSection)

  const timeline = educationData.timeline || educationData.education || []
  const certifications = educationData.certifications || []

  const handleCertificateClick = (cert) => {
    playClickSound()
    if (cert.link && cert.link.startsWith('http')) {
      window.open(cert.link, '_blank', 'noopener,noreferrer')
    } else {
      setToastMessage(`Certificate link for "${cert.name}" is a placeholder`)
      setTimeout(() => setToastMessage(null), 3000)
    }
  }

  const updateTimelineItem = (idx, field, value) => {
    updatePortfolioSection('education', (prev) => {
      const source = prev.timeline || prev.education || []
      const nextTimeline = source.map((item, i) => {
        if (i !== idx) return item
        const updated = { ...item, [field]: value }
        if (field === 'yearRange') updated.period = value
        if (field === 'description') updated.details = value
        return updated
      })
      return {
        ...prev,
        timeline: nextTimeline,
        education: nextTimeline,
      }
    })
  }

  const handleAddTimelineItem = () => {
    playClickSound()
    updatePortfolioSection('education', (prev) => {
      const source = prev.timeline || prev.education || []
      const newItem = {
        id: `edu-${Date.now()}`,
        institution: 'New Institution',
        degree: 'Degree / Course Name',
        yearRange: '2024 – Present',
        period: '2024 – Present',
        description: 'Click to add key coursework or achievements.',
        details: 'Click to add key coursework or achievements.',
      }
      const nextTimeline = [...source, newItem]
      return {
        ...prev,
        timeline: nextTimeline,
        education: nextTimeline,
      }
    })
  }

  const handleDeleteTimelineItem = (idx) => {
    playClickSound()
    updatePortfolioSection('education', (prev) => {
      const source = prev.timeline || prev.education || []
      const nextTimeline = source.filter((_, i) => i !== idx)
      return {
        ...prev,
        timeline: nextTimeline,
        education: nextTimeline,
      }
    })
  }

  const updateCertItem = (idx, field, value) => {
    updatePortfolioSection('education', (prev) => ({
      ...prev,
      certifications: (prev.certifications || []).map((cert, i) =>
        i === idx ? { ...cert, [field]: value } : cert
      ),
    }))
  }

  const handleAddCert = () => {
    playClickSound()
    updatePortfolioSection('education', (prev) => ({
      ...prev,
      certifications: [
        ...(prev.certifications || []),
        {
          id: `cert-${Date.now()}`,
          name: 'New Certification',
          issuer: 'Issuing Organization',
          year: '2025',
          link: 'https://coursera.org',
        },
      ],
    }))
  }

  const handleDeleteCert = (idx) => {
    playClickSound()
    updatePortfolioSection('education', (prev) => ({
      ...prev,
      certifications: (prev.certifications || []).filter((_, i) => i !== idx),
    }))
  }

  return (
    <div className="w-full h-full overflow-y-auto p-5 md:p-8 text-[var(--text-primary)] font-sans relative select-none">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[var(--bg-surface)] border border-[var(--accent-border)] px-4 py-2 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono text-[var(--text-primary)]"
          >
            <Info className="w-4 h-4 text-[var(--accent)]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div className="pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
              Academic Background
            </h1>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
            Formal engineering degree, academic coursework, and verified technical credentials.
          </p>
        </div>

        {/* Section 1: Vertical Timeline */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Education Timeline</span>
          </h2>

          <div className="relative pl-6 md:pl-8 space-y-8 before:absolute before:left-2.5 md:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-[var(--accent)] before:via-[var(--accent-border)] before:to-transparent">
            {timeline.map((item, idx) => (
              <div key={item.id || idx} className="relative group">
                {/* Timeline Node Dot */}
                <div className="absolute -left-6 md:-left-8 top-1.5 w-5 h-5 rounded-full bg-[var(--bg-surface)] border-2 border-[var(--accent)] flex items-center justify-center shadow-[0_0_10px_var(--accent-soft)] group-hover:scale-110 transition-transform">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                </div>

                {/* Timeline Item Content Card */}
                <div className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-2xl p-5 md:p-6 transition-all shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="text-base md:text-lg font-bold text-[var(--text-primary)] tracking-tight flex-1 min-w-0">
                      <EditableField
                        value={item.institution}
                        isAdmin={isAdminMode}
                        onSave={(val) => updateTimelineItem(idx, 'institution', val)}
                        inputClassName="text-base font-bold"
                      />
                    </h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-md border border-[var(--accent-border)]">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <EditableField
                          value={item.yearRange || item.period}
                          isAdmin={isAdminMode}
                          onSave={(val) => updateTimelineItem(idx, 'yearRange', val)}
                          inputClassName="text-xs w-28"
                        />
                      </div>
                      {isAdminMode && (
                        <button
                          onClick={() => handleDeleteTimelineItem(idx)}
                          title="Delete timeline item"
                          className="px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[10px] font-mono text-[var(--status-danger)] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-xs md:text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    <EditableField
                      value={item.degree}
                      isAdmin={isAdminMode}
                      onSave={(val) => updateTimelineItem(idx, 'degree', val)}
                      inputClassName="text-xs font-semibold"
                    />
                  </div>

                  <EditableField
                    as="p"
                    multiline
                    rows={3}
                    value={item.description || item.details}
                    isAdmin={isAdminMode}
                    onSave={(val) => updateTimelineItem(idx, 'description', val)}
                    className="text-xs text-[var(--text-muted)] leading-relaxed block"
                    inputClassName="text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {isAdminMode && (
            <div className="pl-6 md:pl-8 pt-2">
              <button
                onClick={handleAddTimelineItem}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Timeline Item</span>
              </button>
            </div>
          )}
        </div>

        {/* Section 2: Certifications & Workshops Grid */}
        <div className="space-y-4 pt-4 border-t border-[var(--border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Certifications &amp; Workshops
              </h2>
            </div>

            {isAdminMode && (
              <button
                onClick={handleAddCert}
                className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Certificate</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {certifications.map((cert, idx) => (
              <div
                key={cert.id || idx}
                className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-xl p-4.5 transition-all flex flex-col justify-between group shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-xs font-semibold text-[var(--text-primary)] tracking-tight group-hover:text-[var(--accent)] transition-colors flex-1 min-w-0">
                      <EditableField
                        value={cert.name}
                        isAdmin={isAdminMode}
                        onSave={(val) => updateCertItem(idx, 'name', val)}
                        inputClassName="text-xs font-semibold"
                      />
                    </h4>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                        <EditableField
                          value={cert.year}
                          isAdmin={isAdminMode}
                          onSave={(val) => updateCertItem(idx, 'year', val)}
                          inputClassName="text-[10px] w-14 text-center"
                        />
                      </span>
                      {isAdminMode && (
                        <button
                          onClick={() => handleDeleteCert(idx)}
                          title="Delete certificate"
                          className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-[var(--text-muted)] font-mono mb-3">
                    Issuer:{' '}
                    <EditableField
                      value={cert.issuer}
                      isAdmin={isAdminMode}
                      onSave={(val) => updateCertItem(idx, 'issuer', val)}
                      inputClassName="text-[11px] w-40"
                    />
                  </p>

                  {isAdminMode && (
                    <div className="mb-3 text-[10px] font-mono text-[var(--text-muted)]">
                      URL:{' '}
                      <EditableField
                        value={cert.link}
                        isAdmin={true}
                        placeholder="https://..."
                        onSave={(val) => updateCertItem(idx, 'link', val)}
                        className="text-[var(--accent)]"
                        inputClassName="text-[10px]"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-end">
                  <button
                    onClick={() => handleCertificateClick(cert)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--hover-bg)] border border-[var(--border)] hover:border-[var(--accent-border)] text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>View Certificate</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
