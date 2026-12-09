import { useState } from 'react'
import { FileText, FileCode } from 'lucide-react'
import useOSStore, { WALLPAPERS } from '../store/useOSStore'
import { playClickSound, playWindowOpenSound } from '../utils/sound'
import WallpaperEngine from './WallpaperEngine'

export default function Desktop({ children }) {
  const openApp = useOSStore((s) => s.openApp)
  const openContextMenu = useOSStore((s) => s.openContextMenu)
  const closeContextMenu = useOSStore((s) => s.closeContextMenu)
  const wallpaperIndex = useOSStore((s) => s.wallpaperIndex)
  const notify = useOSStore((s) => s.notify)
  const customResumeBase64 = useOSStore((s) => s.portfolioData.customResumeBase64)
  const customResumeName = useOSStore((s) => s.portfolioData.customResumeName)

  const [selectedIconId, setSelectedIconId] = useState(null)
  const activeWallpaper = WALLPAPERS[wallpaperIndex] || WALLPAPERS[0]

  const handleDesktopClick = () => {
    setSelectedIconId(null)
    closeContextMenu()
  }

  const handleContextMenu = (e) => {
    e.preventDefault()
    openContextMenu(e.clientX, e.clientY)
  }

  const handleResumeDownload = (e) => {
    e.stopPropagation()
    playClickSound()
    setSelectedIconId('resume')
    const fileName = customResumeName || 'Afsal_Resume.pdf'
    notify(`Downloading ${fileName}...`)

    const link = document.createElement('a')
    link.href = customResumeBase64 || '/resume.pdf'
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleReadmeClick = (e) => {
    e.stopPropagation()
    playClickSound()
    playWindowOpenSound()
    setSelectedIconId('readme')
    openApp('readme')
  }

  return (
    <div
      onClick={handleDesktopClick}
      onContextMenu={handleContextMenu}
      className="w-full h-full relative overflow-hidden select-none bg-[var(--bg-base)]"
    >
      {/* Dynamic 8-Variant Wallpaper Engine */}
      <WallpaperEngine />

      {/* Desktop File Shortcuts (Top Left) */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-4">
        {/* Shortcut 1: Resume.pdf */}
        <div
          onClick={handleResumeDownload}
          onDoubleClick={handleResumeDownload}
          title="Click to download Afsal_Resume.pdf"
          className={`w-20 p-2 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer group text-center ${
            selectedIconId === 'resume'
              ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
              : 'hover:bg-[var(--hover-bg)]'
          }`}
        >
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[var(--bg-surface)]/90 border border-[var(--window-border)] shadow-lg group-hover:scale-105 transition-transform relative">
            <FileText className="w-5 h-5 text-rose-500" />
            <span className="absolute bottom-1 right-1 text-[7px] font-mono font-bold bg-rose-500/20 text-rose-500 px-0.5 rounded border border-rose-500/30">
              PDF
            </span>
          </div>

          <span
            className={`text-[10px] font-mono tracking-tight px-1.5 py-0.5 rounded leading-tight truncate max-w-full ${
              selectedIconId === 'resume'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'text-[var(--text-primary)] bg-[var(--bg-surface)]/75 backdrop-blur-sm border border-[var(--border)]'
            }`}
          >
            Resume.pdf
          </span>
        </div>

        {/* Shortcut 2: README.txt */}
        <div
          onClick={handleReadmeClick}
          onDoubleClick={handleReadmeClick}
          title="Open README.txt"
          className={`w-20 p-2 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer group text-center ${
            selectedIconId === 'readme'
              ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
              : 'hover:bg-[var(--hover-bg)]'
          }`}
        >
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[var(--bg-surface)]/90 border border-[var(--window-border)] shadow-lg group-hover:scale-105 transition-transform relative">
            <FileCode className="w-5 h-5 text-[var(--accent)]" />
            <span className="absolute bottom-1 right-1 text-[7px] font-mono font-bold bg-[var(--accent-soft)] text-[var(--accent)] px-0.5 rounded border border-[var(--accent-border)]">
              TXT
            </span>
          </div>

          <span
            className={`text-[10px] font-mono tracking-tight px-1.5 py-0.5 rounded leading-tight truncate max-w-full ${
              selectedIconId === 'readme'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'text-[var(--text-primary)] bg-[var(--bg-surface)]/75 backdrop-blur-sm border border-[var(--border)]'
            }`}
          >
            README.txt
          </span>
        </div>
      </div>

      {/* Subtle Watermark in bottom right */}
      <div className="absolute bottom-20 right-8 pointer-events-none text-right z-0 opacity-25">
        <div className="text-2xl font-light tracking-widest text-[var(--text-primary)] font-mono">
          AFSAL OS
        </div>
        <div className="text-[10px] font-mono text-[var(--accent)]">
          {activeWallpaper.name} • v1.0
        </div>
      </div>

      {/* Windows Layer Container */}
      <div className="w-full h-full relative z-20 pointer-events-none">
        <div className="w-full h-full relative pointer-events-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
