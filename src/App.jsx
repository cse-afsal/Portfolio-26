import { lazy, Suspense, useState, useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import {
  Terminal,
  User,
  Cpu,
  GraduationCap,
  Award,
  Mail,
  FolderTree,
  FileCode,
  Image as ImageIcon,
  Settings,
  Gamepad2,
  Sparkles,
  Smartphone,
} from 'lucide-react'
import useOSStore from './store/useOSStore'
import BootScreen from './components/BootScreen'
import AdminBanner from './components/AdminBanner'
import TopBar from './components/TopBar'
import Desktop from './components/Desktop'
import Dock from './components/Dock'
import Window from './components/Window'
import ContextMenu from './components/ContextMenu'
import Notifications from './components/Notifications'
import SpotlightSearch from './components/SpotlightSearch'
import AboutThisOSModal from './components/AboutThisOSModal'
import MobilePortfolio from './components/MobilePortfolio'

// Lazy-loaded App Chunks
const TerminalApp = lazy(() => import('./apps/terminal/TerminalApp'))
const AboutApp = lazy(() => import('./apps/about/AboutApp'))
const FinderApp = lazy(() => import('./apps/finder/FinderApp'))
const SkillsApp = lazy(() => import('./apps/skills/SkillsApp'))
const EducationApp = lazy(() => import('./apps/education/EducationApp'))
const AchievementsApp = lazy(() => import('./apps/achievements/AchievementsApp'))
const ContactApp = lazy(() => import('./apps/contact/ContactApp'))
const WallpapersApp = lazy(() => import('./apps/wallpapers/WallpapersApp'))
const SettingsApp = lazy(() => import('./apps/settings/SettingsApp'))
const GamesApp = lazy(() => import('./apps/games/GamesApp'))
const ReadmeViewer = lazy(() => import('./components/ReadmeViewer'))
const SecretApp = lazy(() => import('./components/SecretApp'))

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

function WindowLoader() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center space-y-3 font-mono text-xs text-[var(--text-muted)] select-none">
      <div className="w-6 h-6 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
      <span>Loading application...</span>
    </div>
  )
}

export default function App() {
  const isBooted = useOSStore((s) => s.isBooted)
  const setBooted = useOSStore((s) => s.setBooted)
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const reducedMotion = useOSStore((s) => s.settings.reducedMotion)
  const isKonamiGlitch = useOSStore((s) => s.isKonamiGlitch)
  const triggerKonamiGlitch = useOSStore((s) => s.triggerKonamiGlitch)

  const [isMobileScreen, setIsMobileScreen] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [forceDesktop, setForceDesktop] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth < 768)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Global Konami Code listener (↑ ↑ ↓ ↓ ← → ← → B A)
  useEffect(() => {
    let buffer = []
    const handleKeyDown = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      buffer = [...buffer, key].slice(-KONAMI_SEQUENCE.length)
      if (
        buffer.length === KONAMI_SEQUENCE.length &&
        buffer.every((val, idx) => val === KONAMI_SEQUENCE[idx])
      ) {
        buffer = []
        triggerKonamiGlitch()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [triggerKonamiGlitch])

  if (isMobileScreen && !forceDesktop) {
    return (
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        <MobilePortfolio onSwitchToDesktop={() => setForceDesktop(true)} />
      </MotionConfig>
    )
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div
        className={`w-screen h-screen overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)] font-sans select-none flex flex-col relative transition-colors duration-300 ${
          isKonamiGlitch ? 'konami-glitch-active' : ''
        }`}
      >
        {/* 1. Animated Boot Sequence */}
        {!isBooted && (
          <BootScreen onBootComplete={() => setBooted(true)} />
        )}

        {/* Floating Toggle on Mobile if user is currently in Forced Desktop mode */}
        {isMobileScreen && forceDesktop && (
          <button
            onClick={() => setForceDesktop(false)}
            className="fixed bottom-20 left-4 z-50 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] backdrop-blur-md border border-[var(--accent-border)] text-[var(--accent)] text-xs font-mono shadow-2xl flex items-center gap-1.5 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile View</span>
          </button>
        )}

        {/* 2. Desktop Environment */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isBooted ? 1 : 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full h-full flex flex-col relative overflow-hidden"
        >
          <AdminBanner />
          <TopBar />

          <div
            className={`flex-1 w-full relative overflow-hidden transition-[padding] duration-150 ${
              isAdminMode ? 'pt-[50px]' : 'pt-[22px]'
            }`}
          >
            <Desktop>
              <Window id="terminal" title="Terminal — zsh" icon={Terminal}>
                <Suspense fallback={<WindowLoader />}>
                  <TerminalApp />
                </Suspense>
              </Window>

              <Window id="about" title="About Me" icon={User}>
                <Suspense fallback={<WindowLoader />}>
                  <AboutApp />
                </Suspense>
              </Window>

              <Window id="finder" title="Finder — Projects" icon={FolderTree}>
                <Suspense fallback={<WindowLoader />}>
                  <FinderApp />
                </Suspense>
              </Window>

              <Window id="skills" title="Skills.exe" icon={Cpu}>
                <Suspense fallback={<WindowLoader />}>
                  <SkillsApp />
                </Suspense>
              </Window>

              <Window id="education" title="Education" icon={GraduationCap}>
                <Suspense fallback={<WindowLoader />}>
                  <EducationApp />
                </Suspense>
              </Window>

              <Window id="achievements" title="Achievements" icon={Award}>
                <Suspense fallback={<WindowLoader />}>
                  <AchievementsApp />
                </Suspense>
              </Window>

              <Window id="contact" title="Mail — Contact Afsal" icon={Mail}>
                <Suspense fallback={<WindowLoader />}>
                  <ContactApp />
                </Suspense>
              </Window>

              <Window id="wallpapers" title="Wallpapers" icon={ImageIcon}>
                <Suspense fallback={<WindowLoader />}>
                  <WallpapersApp />
                </Suspense>
              </Window>

              <Window id="settings" title="Settings" icon={Settings}>
                <Suspense fallback={<WindowLoader />}>
                  <SettingsApp />
                </Suspense>
              </Window>

              <Window id="games" title="Arcade" icon={Gamepad2}>
                <Suspense fallback={<WindowLoader />}>
                  <GamesApp />
                </Suspense>
              </Window>

              <Window id="readme" title="README.txt" icon={FileCode}>
                <Suspense fallback={<WindowLoader />}>
                  <ReadmeViewer />
                </Suspense>
              </Window>

              <Window id="secret" title="Secret" icon={Sparkles}>
                <Suspense fallback={<WindowLoader />}>
                  <SecretApp />
                </Suspense>
              </Window>
            </Desktop>
          </div>

          <Dock />
          <ContextMenu />
          <Notifications />
          <SpotlightSearch />
          <AboutThisOSModal />
        </motion.div>
      </div>
    </MotionConfig>
  )
}
