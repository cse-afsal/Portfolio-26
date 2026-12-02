import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Download,
  Sparkles,
  FolderGit2,
  CheckCircle2,
  Plus,
  X,
  Camera,
  Upload,
  Trash2,
} from 'lucide-react'
import { GithubIcon, LinkedinIcon, KaggleIcon } from '../../components/BrandIcons'
import useOSStore from '../../store/useOSStore'
import { playClickSound } from '../../utils/sound'
import EditableField from '../../components/EditableField'

export default function AboutApp() {
  const [downloadToast, setDownloadToast] = useState(false)
  const [showResumeMenu, setShowResumeMenu] = useState(false)
  const [newInterest, setNewInterest] = useState('')
  const [isAddingInterest, setIsAddingInterest] = useState(false)

  const avatarInputRef = useRef(null)
  const resumeInputRef = useRef(null)

  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const aboutData = useOSStore((s) => s.portfolioData.about)
  const customResumeBase64 = useOSStore((s) => s.portfolioData.customResumeBase64)
  const customResumeName = useOSStore((s) => s.portfolioData.customResumeName)
  const updatePortfolioSection = useOSStore((s) => s.updatePortfolioSection)
  const setAvatarBase64 = useOSStore((s) => s.setAvatarBase64)
  const setCustomResume = useOSStore((s) => s.setCustomResume)
  const notify = useOSStore((s) => s.notify)

  const updateAboutField = (field, value) => {
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const updateStatField = (statKey, value) => {
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      stats: {
        ...(prev.stats || {}),
        [statKey]: value,
      },
    }))
  }

  const triggerResumeDownload = () => {
    playClickSound()
    const fileName = customResumeName || 'Afsal_Resume.pdf'
    const link = document.createElement('a')
    link.href = customResumeBase64 || '/resume.pdf'
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setDownloadToast(true)
    setShowResumeMenu(false)
    notify(`Downloading ${fileName}...`)
    setTimeout(() => setDownloadToast(false), 3500)
  }

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file.', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarBase64(reader.result)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleResumeFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify('Please select a valid PDF file.', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomResume(reader.result, file.name)
        setShowResumeMenu(false)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleAddInterest = () => {
    const trimmed = newInterest.trim()
    if (!trimmed) {
      setIsAddingInterest(false)
      return
    }
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      interests: [...(prev.interests || []), trimmed],
    }))
    setNewInterest('')
    setIsAddingInterest(false)
  }

  const handleUpdateInterest = (idx, val) => {
    updatePortfolioSection('about', (prev) => {
      const next = [...(prev.interests || [])]
      next[idx] = val
      return { ...prev, interests: next }
    })
  }

  const handleRemoveInterest = (idx) => {
    playClickSound()
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      interests: (prev.interests || []).filter((_, i) => i !== idx),
    }))
  }

  const handleAddWorkingItem = () => {
    playClickSound()
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      currentlyWorkingOn: [
        ...(prev.currentlyWorkingOn || []),
        {
          name: 'New Active Project',
          description: 'Click to describe what you are building.',
        },
      ],
    }))
  }

  const handleUpdateWorkingItem = (idx, key, val) => {
    updatePortfolioSection('about', (prev) => {
      const next = [...(prev.currentlyWorkingOn || [])]
      next[idx] = { ...next[idx], [key]: val }
      return { ...prev, currentlyWorkingOn: next }
    })
  }

  const handleRemoveWorkingItem = (idx) => {
    playClickSound()
    updatePortfolioSection('about', (prev) => ({
      ...prev,
      currentlyWorkingOn: (prev.currentlyWorkingOn || []).filter((_, i) => i !== idx),
    }))
  }

  return (
    <div className="w-full h-full overflow-y-auto p-6 md:p-8 text-[#e8e8f0] font-sans relative select-none">
      {/* Hidden File Pickers */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarFileChange}
        className="hidden"
      />
      <input
        ref={resumeInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleResumeFileChange}
        className="hidden"
      />

      {/* Toast Notification for Resume Download */}
      <AnimatePresence>
        {downloadToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#1e1e24] border border-[#4f9eff]/50 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono text-[#e8e8f0]"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{customResumeName || 'Afsal_Resume.pdf'} download initiated</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column (30% on md: 4 cols) */}
        <div className="md:col-span-4 bg-[#141418]/80 border border-white/8 rounded-2xl p-6 flex flex-col items-center text-center space-y-4 shadow-xl">
          {/* Circular Avatar (Clickable to upload image in Admin Mode) */}
          <div
            onClick={() => {
              if (isAdminMode) {
                playClickSound()
                avatarInputRef.current?.click()
              }
            }}
            title={isAdminMode ? 'Click to upload profile photo' : undefined}
            className={`relative group ${isAdminMode ? 'cursor-pointer' : ''}`}
          >
            {aboutData.avatarBase64 ? (
              <img
                src={aboutData.avatarBase64}
                alt={aboutData.name || 'Profile'}
                className="w-24 h-24 rounded-full object-cover border-2 border-[#4f9eff]/50 shadow-2xl glow-accent-subtle group-hover:scale-105 transition-transform"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#1e2840] to-[#121624] border-2 border-[#4f9eff]/40 flex items-center justify-center text-2xl font-bold font-mono text-[#4f9eff] shadow-2xl glow-accent-subtle group-hover:scale-105 transition-transform">
                {aboutData.initials || 'AM'}
              </div>
            )}

            {isAdminMode && (
              <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[#4f9eff] border-2 border-dashed border-[#4f9eff]">
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] font-mono font-semibold">Upload</span>
              </div>
            )}

            <div className="absolute inset-0 rounded-full bg-[#4f9eff]/10 blur-xl pointer-events-none" />
          </div>

          {/* Name & Title */}
          <div className="w-full space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
              <EditableField
                value={aboutData.name}
                isAdmin={isAdminMode}
                onSave={(val) => updateAboutField('name', val)}
                inputClassName="text-center text-xl font-bold"
              />
            </h1>
            <p className="text-xs text-[#4f9eff] font-medium mt-1 leading-relaxed">
              <EditableField
                value={aboutData.title}
                isAdmin={isAdminMode}
                onSave={(val) => updateAboutField('title', val)}
                inputClassName="text-center text-xs"
              />
            </p>
          </div>

          {/* Status Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181822] border border-emerald-500/30 text-[11px] font-medium text-emerald-400">
            <EditableField
              value={aboutData.status || '🟢 Open to Opportunities'}
              isAdmin={isAdminMode}
              onSave={(val) => updateAboutField('status', val)}
              inputClassName="text-center text-[11px] w-40"
            />
          </div>

          {/* Quick-Link Icon Buttons */}
          <div className="flex items-center justify-center gap-2.5 pt-2">
            {aboutData.socialLinks?.github && (
              <a
                href={aboutData.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playClickSound()
                  notify('Opening GitHub in a new tab...')
                }}
                title="GitHub Profile"
                className="w-9 h-9 rounded-xl bg-[#1e1e24] hover:bg-[#282834] border border-white/10 hover:border-[#4f9eff]/40 text-[#8e8ea0] hover:text-[#4f9eff] flex items-center justify-center transition-all cursor-pointer shadow-md"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}

            {aboutData.socialLinks?.linkedin && (
              <a
                href={aboutData.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playClickSound()
                  notify('Opening LinkedIn in a new tab...')
                }}
                title="LinkedIn Profile"
                className="w-9 h-9 rounded-xl bg-[#1e1e24] hover:bg-[#282834] border border-white/10 hover:border-[#4f9eff]/40 text-[#8e8ea0] hover:text-[#4f9eff] flex items-center justify-center transition-all cursor-pointer shadow-md"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
            )}

            {aboutData.socialLinks?.kaggle && (
              <a
                href={aboutData.socialLinks.kaggle}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playClickSound()
                  notify('Opening Kaggle in a new tab...')
                }}
                title="Kaggle Profile"
                className="w-9 h-9 rounded-xl bg-[#1e1e24] hover:bg-[#282834] border border-white/10 hover:border-[#4f9eff]/40 text-[#8e8ea0] hover:text-[#4f9eff] flex items-center justify-center transition-all cursor-pointer shadow-md"
              >
                <KaggleIcon className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Download Resume Button (Admin Mode shows Download / Replace Resume choice) */}
          <div className="w-full relative">
            {isAdminMode ? (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    playClickSound()
                    setShowResumeMenu((prev) => !prev)
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4f9eff] hover:bg-[#3d8ef5] text-black font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume</span>
                </button>

                <AnimatePresence>
                  {showResumeMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="grid grid-cols-2 gap-1.5 pt-1"
                    >
                      <button
                        onClick={triggerResumeDownload}
                        className="py-1.5 px-2 rounded-lg bg-[#1e1e24] hover:bg-[#282834] border border-white/10 text-[11px] font-mono text-[#e8e8f0] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3 text-[#4f9eff]" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => {
                          playClickSound()
                          resumeInputRef.current?.click()
                        }}
                        className="py-1.5 px-2 rounded-lg bg-[#1e1e24] hover:bg-[#282834] border border-[#4f9eff]/40 text-[11px] font-mono text-[#4f9eff] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Replace Resume</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={triggerResumeDownload}
                className="w-full py-2.5 px-4 rounded-xl bg-[#4f9eff] hover:bg-[#3d8ef5] text-black font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 cursor-pointer group"
              >
                <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                <span>Download Resume</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column (70% on md: 8 cols) */}
        <div className="md:col-span-8 space-y-6">
          {/* Bio Paragraph */}
          <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#6b6b80] mb-2">
              Biography
            </h2>
            <EditableField
              as="p"
              multiline
              rows={4}
              value={aboutData.bio}
              isAdmin={isAdminMode}
              onSave={(val) => updateAboutField('bio', val)}
              className="text-sm text-[#c8c8d8] leading-relaxed block"
              inputClassName="text-xs leading-relaxed"
            />
          </div>

          {/* Three Stat Cards in a Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
              <span className="text-[11px] font-mono text-[#6b6b80] uppercase tracking-wider">
                Projects Completed
              </span>
              <div className="text-2xl font-bold font-mono text-white mt-1">
                <EditableField
                  value={aboutData.stats?.projectsCompleted || '12+'}
                  isAdmin={isAdminMode}
                  onSave={(val) => updateStatField('projectsCompleted', val)}
                  inputClassName="text-lg font-bold"
                />
              </div>
            </div>

            <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
              <span className="text-[11px] font-mono text-[#6b6b80] uppercase tracking-wider">
                Technologies
              </span>
              <div className="text-2xl font-bold font-mono text-[#4f9eff] mt-1">
                <EditableField
                  value={aboutData.stats?.technologies || '24+'}
                  isAdmin={isAdminMode}
                  onSave={(val) => updateStatField('technologies', val)}
                  inputClassName="text-lg font-bold"
                />
              </div>
            </div>

            <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
              <span className="text-[11px] font-mono text-[#6b6b80] uppercase tracking-wider">
                Currently Learning
              </span>
              <div className="text-sm font-semibold text-white mt-2 truncate">
                <EditableField
                  value={aboutData.stats?.currentlyLearning || 'Agentic Workflows'}
                  isAdmin={isAdminMode}
                  onSave={(val) => updateStatField('currentlyLearning', val)}
                  inputClassName="text-xs"
                />
              </div>
            </div>
          </div>

          {/* Currently Working On Section */}
          <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-6 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6b6b80]">
                <Sparkles className="w-3.5 h-3.5 text-[#4f9eff]" />
                <span>Currently Working On</span>
              </div>
              {isAdminMode && (
                <button
                  onClick={handleAddWorkingItem}
                  className="px-2 py-1 rounded-lg bg-[#4f9eff]/15 hover:bg-[#4f9eff]/25 border border-[#4f9eff]/40 text-[#4f9eff] text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Item</span>
                </button>
              )}
            </div>

            <div className="space-y-3 pt-1">
              {(aboutData.currentlyWorkingOn || []).map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#1e1e24]/60 border border-white/5 hover:border-white/10 transition-colors flex items-start gap-3 group"
                >
                  <FolderGit2 className="w-4 h-4 text-[#4f9eff] mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-xs font-semibold text-white">
                      <EditableField
                        value={item.name ?? item.title ?? ''}
                        isAdmin={isAdminMode}
                        onSave={(val) => handleUpdateWorkingItem(idx, 'name', val)}
                        inputClassName="text-xs font-semibold"
                      />
                    </h4>
                    <EditableField
                      as="p"
                      multiline
                      rows={2}
                      value={item.description}
                      isAdmin={isAdminMode}
                      onSave={(val) => handleUpdateWorkingItem(idx, 'description', val)}
                      className="text-xs text-[#8e8ea0] mt-0.5 leading-normal block"
                      inputClassName="text-xs"
                    />
                  </div>
                  {isAdminMode && (
                    <button
                      onClick={() => handleRemoveWorkingItem(idx)}
                      title="Remove item"
                      className="p-1 rounded-md text-[#6b6b80] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interests Section */}
          <div className="bg-[#141418]/80 border border-white/8 rounded-2xl p-6 shadow-xl space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#6b6b80]">
              Interests & Focus Areas
            </h2>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(aboutData.interests || []).map((interest, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-full bg-[#1e1e24] border border-white/8 text-xs font-mono text-[#c8c8d8] hover:border-[#4f9eff]/40 hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <EditableField
                    value={interest}
                    isAdmin={isAdminMode}
                    onSave={(val) => handleUpdateInterest(idx, val)}
                    inputClassName="text-xs w-28"
                  />
                  {isAdminMode && (
                    <button
                      onClick={() => handleRemoveInterest(idx)}
                      title="Remove tag"
                      className="text-[#6b6b80] hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}

              {isAdminMode &&
                (isAddingInterest ? (
                  <input
                    type="text"
                    autoFocus
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onBlur={handleAddInterest}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddInterest()
                      if (e.key === 'Escape') {
                        setNewInterest('')
                        setIsAddingInterest(false)
                      }
                    }}
                    placeholder="New tag..."
                    className="px-3 py-1 rounded-full bg-[#1e1e26] border border-[#4f9eff] text-xs font-mono text-white outline-none w-28"
                  />
                ) : (
                  <button
                    onClick={() => {
                      playClickSound()
                      setIsAddingInterest(true)
                    }}
                    title="Add interest tag"
                    className="w-7 h-7 rounded-full bg-[#4f9eff]/15 hover:bg-[#4f9eff]/25 border border-[#4f9eff]/40 text-[#4f9eff] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
