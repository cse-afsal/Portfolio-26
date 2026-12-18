import { create } from 'zustand'
import defaultAbout from '../data/about.json'
import defaultSkills from '../data/skills.json'
import defaultProjects from '../data/projects.json'
import defaultEducation from '../data/education.json'
import defaultAchievements from '../data/achievements.json'
import defaultContact from '../data/contact.json'
import { recordRecentGame, markGamePlayed } from '../apps/games/scores'

export const WALLPAPERS = [
  {
    id: 'particle_field',
    name: 'Particle Field',
    theme: 'dark',
    description: 'Neural-network dots & dynamic filaments (Canvas)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    theme: 'dark',
    description: 'Organic flowing blue, teal & indigo radial blobs',
  },
  {
    id: 'matrix_rain',
    name: 'Matrix Rain',
    theme: 'dark',
    description: 'Slow electric-blue digital character cascade',
  },
  {
    id: 'deep_space',
    name: 'Deep Space',
    theme: 'dark',
    description: 'Parallax starfield with deep nebula orbs',
  },
  {
    id: 'geometric_pulse',
    name: 'Geometric Pulse',
    theme: 'dark',
    description: 'Breathing dark hexagonal lattice animation',
  },
  {
    id: 'liquid_dark',
    name: 'Liquid Dark',
    theme: 'dark',
    description: 'Smooth shifting deep navy, charcoal & dark teal gradient',
  },
  {
    id: 'morning_mist',
    name: 'Morning Mist',
    theme: 'light',
    description: 'Soft slow-moving pale blue & lavender gradients',
  },
  {
    id: 'paper_grid',
    name: 'Paper Grid',
    theme: 'light',
    description: 'Clean notebook dot-and-line grid pattern',
  },
]

export const ACCENT_PRESETS = [
  { id: 'blue', name: 'Blue', dark: '#4f9eff', light: '#2563eb', soft: 'rgba(79, 158, 255, 0.14)', border: 'rgba(79, 158, 255, 0.35)' },
  { id: 'purple', name: 'Purple', dark: '#a855f7', light: '#7c3aed', soft: 'rgba(168, 85, 247, 0.14)', border: 'rgba(168, 85, 247, 0.38)' },
  { id: 'green', name: 'Green', dark: '#34d399', light: '#059669', soft: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.38)' },
  { id: 'orange', name: 'Orange', dark: '#fb923c', light: '#ea580c', soft: 'rgba(251, 146, 60, 0.14)', border: 'rgba(251, 146, 60, 0.38)' },
  { id: 'red', name: 'Red', dark: '#f87171', light: '#dc2626', soft: 'rgba(248, 113, 113, 0.14)', border: 'rgba(248, 113, 113, 0.38)' },
  { id: 'pink', name: 'Pink', dark: '#f472b6', light: '#db2777', soft: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.38)' },
]

export const DEFAULT_SETTINGS = {
  themeMode: 'system', // 'light' | 'dark' | 'system'
  accentColor: 'blue',
  fontSize: 'medium', // 'small' | 'medium' | 'large'
  dockPosition: 'bottom', // 'bottom' | 'left' | 'right'
  volume: 70,
  windowSounds: true,
  terminalSounds: true,
  notificationSounds: true,
  gameSounds: true,
  reducedMotion: false,
  highContrast: false,
}

export const APP_CONFIGS = {
  terminal: {
    id: 'terminal',
    title: 'Terminal — zsh',
    name: 'Terminal',
    iconName: 'Terminal',
    defaultSize: { width: 720, height: 480 },
    defaultPosition: { x: 100, y: 70 },
    minSize: { width: 400, height: 300 },
    phaseNote: 'Interactive Shell',
  },
  about: {
    id: 'about',
    title: 'About Me',
    name: 'About Me',
    iconName: 'User',
    defaultSize: { width: 760, height: 500 },
    defaultPosition: { x: 140, y: 75 },
    minSize: { width: 400, height: 300 },
    phaseNote: 'Profile & Background',
  },
  finder: {
    id: 'finder',
    title: 'Finder — Projects',
    name: 'Finder',
    iconName: 'FolderTree',
    defaultSize: { width: 780, height: 520 },
    defaultPosition: { x: 120, y: 70 },
    minSize: { width: 450, height: 320 },
    phaseNote: 'Project Browser',
  },
  skills: {
    id: 'skills',
    title: 'Skills.exe',
    name: 'Skills',
    iconName: 'Cpu',
    defaultSize: { width: 740, height: 500 },
    defaultPosition: { x: 200, y: 75 },
    minSize: { width: 420, height: 320 },
    phaseNote: 'Technical Stack',
  },
  education: {
    id: 'education',
    title: 'Education',
    name: 'Education',
    iconName: 'GraduationCap',
    defaultSize: { width: 740, height: 500 },
    defaultPosition: { x: 160, y: 80 },
    minSize: { width: 400, height: 300 },
    phaseNote: 'Academic Background',
  },
  achievements: {
    id: 'achievements',
    title: 'Achievements',
    name: 'Achievements',
    iconName: 'Award',
    defaultSize: { width: 760, height: 510 },
    defaultPosition: { x: 180, y: 85 },
    minSize: { width: 400, height: 300 },
    phaseNote: 'Honors & Distinctions',
  },
  contact: {
    id: 'contact',
    title: 'Mail — Contact Afsal',
    name: 'Contact',
    iconName: 'Mail',
    defaultSize: { width: 740, height: 500 },
    defaultPosition: { x: 210, y: 90 },
    minSize: { width: 400, height: 320 },
    phaseNote: 'Send a Message',
  },
  wallpapers: {
    id: 'wallpapers',
    title: 'Wallpapers',
    name: 'Wallpapers',
    iconName: 'Image',
    defaultSize: { width: 760, height: 520 },
    defaultPosition: { x: 150, y: 75 },
    minSize: { width: 420, height: 320 },
    phaseNote: 'Desktop Appearance',
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    name: 'Settings',
    iconName: 'Settings',
    defaultSize: { width: 740, height: 500 },
    defaultPosition: { x: 165, y: 80 },
    minSize: { width: 460, height: 340 },
    phaseNote: 'System Preferences',
  },
  games: {
    id: 'games',
    title: 'Arcade',
    name: 'Games',
    iconName: 'Gamepad2',
    defaultSize: { width: 640, height: 560 },
    defaultPosition: { x: 180, y: 65 },
    minSize: { width: 420, height: 440 },
    phaseNote: 'Arcade & Mini-Games',
  },
  readme: {
    id: 'readme',
    title: 'README.txt',
    name: 'README.txt',
    iconName: 'FileText',
    defaultSize: { width: 560, height: 420 },
    defaultPosition: { x: 160, y: 95 },
    minSize: { width: 380, height: 280 },
    phaseNote: 'Portfolio Guide',
  },
  secret: {
    id: 'secret',
    title: 'Secret',
    name: 'Secret',
    iconName: 'Sparkles',
    defaultSize: { width: 420, height: 300 },
    defaultPosition: { x: 300, y: 150 },
    minSize: { width: 360, height: 260 },
    phaseNote: 'Hidden Easter Egg',
  },
}

const STORAGE_KEYS = {
  WALLPAPER: 'afsal_os_wallpaper',
  THEME: 'afsal_os_theme',
  SOUND: 'afsal_os_sound',
  FIRST_BOOT: 'afsal_os_first_boot_done',
  OPEN_WINDOWS: 'afsal_os_open_windows',
  PORTFOLIO_DATA: 'afsal_os_data',
  SETTINGS: 'afsal_os_settings',
}

const safeGetStorage = (key, fallback) => {
  if (typeof window === 'undefined') return fallback
  try {
    const val = localStorage.getItem(key)
    if (val === null) return fallback
    return JSON.parse(val)
  } catch {
    return fallback
  }
}

const safeSetStorage = (key, value) => {
  if (typeof window === 'undefined') return true
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const safeRemoveStorage = (key) => {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(key)
  } catch {
    // Ignore storage removal errors
  }
}

const applyThemeToDom = (theme) => {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
  document.documentElement.style.colorScheme = theme
  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'light' ? '#f0f0f5' : '#0d0d0f')
  }
}

const applySettingsToDom = (settings, theme) => {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  // Accent color
  const preset = ACCENT_PRESETS.find((p) => p.id === settings.accentColor) || ACCENT_PRESETS[0]
  const accentHex = theme === 'light' ? preset.light : preset.dark
  root.style.setProperty('--accent', accentHex)
  root.style.setProperty('--accent-hover', accentHex)
  root.style.setProperty('--accent-soft', preset.soft)
  root.style.setProperty('--accent-border', preset.border)

  // Font size scaling
  const fontScale =
    settings.fontSize === 'small' ? '14px' : settings.fontSize === 'large' ? '18px' : '16px'
  root.style.fontSize = fontScale

  // Accessibility flags
  root.setAttribute('data-reduced-motion', settings.reducedMotion ? 'true' : 'false')
  root.setAttribute('data-high-contrast', settings.highContrast ? 'true' : 'false')
}

const resolveSystemTheme = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  return 'dark'
}

const savedSettings = safeGetStorage(STORAGE_KEYS.SETTINGS, {})
const initialSettings = { ...DEFAULT_SETTINGS, ...(savedSettings || {}) }

const getInitialTheme = () => {
  const saved = safeGetStorage(STORAGE_KEYS.THEME, null)
  if (saved === 'light' || saved === 'dark') {
    applyThemeToDom(saved)
    return saved
  }
  const resolved =
    initialSettings.themeMode === 'light' || initialSettings.themeMode === 'dark'
      ? initialSettings.themeMode
      : resolveSystemTheme()
  applyThemeToDom(resolved)
  return resolved
}

const initialTheme = getInitialTheme()
applySettingsToDom(initialSettings, initialTheme)

const getInitialWallpaperIndex = () => {
  const saved = safeGetStorage(STORAGE_KEYS.WALLPAPER, null)
  if (typeof saved === 'number' && saved >= 0 && saved < WALLPAPERS.length) {
    return saved
  }
  if (typeof saved === 'string') {
    const found = WALLPAPERS.findIndex((w) => w.id === saved)
    if (found !== -1) return found
  }
  return initialTheme === 'light' ? 6 : 0
}

const cloneDefaultPortfolioData = () => ({
  about: JSON.parse(JSON.stringify(defaultAbout)),
  skills: JSON.parse(JSON.stringify(defaultSkills)),
  projects: JSON.parse(JSON.stringify(defaultProjects)),
  education: JSON.parse(JSON.stringify(defaultEducation)),
  achievements: JSON.parse(JSON.stringify(defaultAchievements)),
  contact: JSON.parse(JSON.stringify(defaultContact)),
  customResumeBase64: null,
  customResumeName: 'Afsal_Resume.pdf',
})

const loadInitialPortfolioData = () => {
  const defaults = cloneDefaultPortfolioData()
  const saved = safeGetStorage(STORAGE_KEYS.PORTFOLIO_DATA, null)
  if (!saved || typeof saved !== 'object') return defaults

  return {
    about: saved.about ? { ...defaults.about, ...saved.about } : defaults.about,
    skills: saved.skills ? { ...defaults.skills, ...saved.skills } : defaults.skills,
    projects: saved.projects ? { ...defaults.projects, ...saved.projects } : defaults.projects,
    education: saved.education ? { ...defaults.education, ...saved.education } : defaults.education,
    achievements: saved.achievements
      ? { ...defaults.achievements, ...saved.achievements }
      : defaults.achievements,
    contact: saved.contact ? { ...defaults.contact, ...saved.contact } : defaults.contact,
    customResumeBase64: saved.customResumeBase64 || null,
    customResumeName: saved.customResumeName || 'Afsal_Resume.pdf',
  }
}

const validWallpaperIdx = getInitialWallpaperIndex()
const savedSoundEnabled = safeGetStorage(STORAGE_KEYS.SOUND, false)
const savedFirstBootDone = safeGetStorage(STORAGE_KEYS.FIRST_BOOT, false) === true
const savedOpenWindows = safeGetStorage(STORAGE_KEYS.OPEN_WINDOWS, ['about'])

const buildInitialWindows = () => {
  const initial = {}
  let maxZ = 10
  const openList = Array.isArray(savedOpenWindows) ? savedOpenWindows : ['about']

  Object.keys(APP_CONFIGS).forEach((appId) => {
    const isOpen = appId !== 'secret' && openList.includes(appId)
    const zIndex = isOpen ? ++maxZ : 1
    initial[appId] = {
      ...APP_CONFIGS[appId],
      isOpen,
      isMinimized: false,
      isMaximized: false,
      snappedSide: null,
      zIndex,
    }
  })

  return { windows: initial, highestZIndex: maxZ }
}

const { windows: initialWindows, highestZIndex: initialHighestZIndex } = buildInitialWindows()

const persistOpenWindows = (windows) => {
  const openIds = Object.keys(windows).filter((id) => id !== 'secret' && windows[id]?.isOpen)
  safeSetStorage(STORAGE_KEYS.OPEN_WINDOWS, openIds)
}

const useOSStore = create((set, get) => ({
  // Boot state: always animates on load; first load shows Dark/Light theme choice
  isBooted: false,
  hasCompletedFirstBoot: savedFirstBootDone,
  setBooted: (val) => {
    if (val) {
      safeSetStorage(STORAGE_KEYS.FIRST_BOOT, true)
      set({ isBooted: true, hasCompletedFirstBoot: true })
    } else {
      set({ isBooted: false })
    }
  },

  // Settings state (persisted in afsal_os_settings)
  settings: initialSettings,
  updateSettings: (partial) => {
    const nextSettings = { ...get().settings, ...partial }
    safeSetStorage(STORAGE_KEYS.SETTINGS, nextSettings)

    let nextTheme = get().theme
    if (partial.themeMode) {
      nextTheme =
        partial.themeMode === 'system' ? resolveSystemTheme() : partial.themeMode
      applyThemeToDom(nextTheme)
      safeSetStorage(STORAGE_KEYS.THEME, nextTheme)
    }

    applySettingsToDom(nextSettings, nextTheme)
    set({ settings: nextSettings, theme: nextTheme })
  },
  resetAllSettings: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.clear()
      } catch {
        // ignore
      }
      window.location.reload()
    }
  },

  // Theme state ('dark' | 'light')
  theme: initialTheme,
  setTheme: (nextTheme, options = { updateMode: true }) => {
    if (nextTheme !== 'dark' && nextTheme !== 'light') return
    applyThemeToDom(nextTheme)
    safeSetStorage(STORAGE_KEYS.THEME, nextTheme)

    const nextSettings = options.updateMode
      ? { ...get().settings, themeMode: nextTheme }
      : get().settings
    if (options.updateMode) {
      safeSetStorage(STORAGE_KEYS.SETTINGS, nextSettings)
    }
    applySettingsToDom(nextSettings, nextTheme)

    const { wallpaperIndex } = get()
    const currentWp = WALLPAPERS[wallpaperIndex] || WALLPAPERS[0]
    let nextWpIdx = wallpaperIndex
    if (nextTheme === 'light' && currentWp.theme !== 'light') {
      const firstLight = WALLPAPERS.findIndex((w) => w.theme === 'light')
      if (firstLight !== -1) nextWpIdx = firstLight
    } else if (nextTheme === 'dark' && currentWp.theme !== 'dark') {
      nextWpIdx = 0
    }
    safeSetStorage(STORAGE_KEYS.WALLPAPER, nextWpIdx)

    set({ theme: nextTheme, settings: nextSettings, wallpaperIndex: nextWpIdx })
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(next)
    get().notify(`Theme switched to ${next === 'light' ? 'Light' : 'Dark'} mode`)
  },

  // Admin Mode State
  isAdminMode: false,
  hasUnsavedChanges: false,
  activateAdminMode: () => {
    set({ isAdminMode: true })
    get().notify('Admin Mode activated. Click any content to edit.', 'success')
  },
  logoutAdminMode: () => {
    set({ isAdminMode: false })
    get().notify('Exited Admin Mode.', 'info')
  },

  // Easter Egg States
  isKonamiGlitch: false,
  triggerKonamiGlitch: () => {
    if (get().isKonamiGlitch) return
    set({ isKonamiGlitch: true })
    setTimeout(() => {
      set({ isKonamiGlitch: false })
      get().notify('You found the secret. Nice moves.', 'easter_egg')
    }, 2000)
  },

  isDestructing: false,
  triggerSystemDestruct: () => {
    if (get().isDestructing) return
    set({ isDestructing: true })
    setTimeout(() => {
      set({ isDestructing: false })
      get().notify('Nice try. AFSAL OS is indestructible.', 'success')
    }, 3000)
  },

  // Live Editable Portfolio Data
  portfolioData: loadInitialPortfolioData(),

  updatePortfolioSection: (section, updater) => {
    set((state) => {
      const prevSection = state.portfolioData[section]
      const nextSection =
        typeof updater === 'function' ? updater(prevSection) : { ...prevSection, ...updater }
      return {
        portfolioData: {
          ...state.portfolioData,
          [section]: nextSection,
        },
        hasUnsavedChanges: true,
      }
    })
  },

  setAvatarBase64: (base64Data) => {
    const nextPortfolioData = {
      ...get().portfolioData,
      about: {
        ...get().portfolioData.about,
        avatarBase64: base64Data,
      },
    }
    const ok = safeSetStorage(STORAGE_KEYS.PORTFOLIO_DATA, nextPortfolioData)
    set({ portfolioData: nextPortfolioData, hasUnsavedChanges: !ok })
    if (ok) {
      get().notify('Profile avatar updated and saved.', 'success')
    } else {
      get().notify('Avatar image is too large for localStorage. Try a smaller image.', 'error')
    }
  },

  setCustomResume: (base64Data, fileName) => {
    const nextPortfolioData = {
      ...get().portfolioData,
      customResumeBase64: base64Data,
      customResumeName: fileName || 'Afsal_Resume.pdf',
    }
    const ok = safeSetStorage(STORAGE_KEYS.PORTFOLIO_DATA, nextPortfolioData)
    set({ portfolioData: nextPortfolioData, hasUnsavedChanges: !ok })
    if (ok) {
      get().notify(`Resume "${fileName || 'Afsal_Resume.pdf'}" replaced and saved.`, 'success')
    } else {
      get().notify('PDF exceeds localStorage quota (~5MB). Consider compressing it.', 'error')
    }
  },

  saveAllPortfolioData: () => {
    const { portfolioData, notify } = get()
    const ok = safeSetStorage(STORAGE_KEYS.PORTFOLIO_DATA, portfolioData)
    if (ok) {
      set({ hasUnsavedChanges: false })
      notify('All changes saved.', 'success')
    } else {
      notify('Failed to save: localStorage quota exceeded.', 'error')
    }
  },

  resetToDefaultData: () => {
    safeRemoveStorage(STORAGE_KEYS.PORTFOLIO_DATA)
    set({
      portfolioData: cloneDefaultPortfolioData(),
      hasUnsavedChanges: false,
    })
    get().notify('Portfolio data reset to defaults.', 'info')
  },

  // Windows state map
  windows: initialWindows,
  activeAppId: savedOpenWindows?.[0] || 'about',
  highestZIndex: initialHighestZIndex,
  bouncingAppId: null,

  // Wallpaper state & cycle
  wallpaperIndex: validWallpaperIdx,
  previousNonMatrixWallpaper: validWallpaperIdx === 2 ? 0 : validWallpaperIdx,
  setWallpaperIndex: (idx) => {
    const bounded = Math.max(0, Math.min(WALLPAPERS.length - 1, idx))
    safeSetStorage(STORAGE_KEYS.WALLPAPER, bounded)
    set({ wallpaperIndex: bounded })
  },
  setWallpaperById: (id) => {
    const idx = WALLPAPERS.findIndex((w) => w.id === id)
    if (idx === -1) return
    safeSetStorage(STORAGE_KEYS.WALLPAPER, idx)
    set({ wallpaperIndex: idx })
    get().notify(`Wallpaper set to: ${WALLPAPERS[idx].name}`)
  },
  toggleMatrixWallpaper: () => {
    const matrixIdx = WALLPAPERS.findIndex((w) => w.id === 'matrix_rain')
    const currentIdx = get().wallpaperIndex
    if (currentIdx === matrixIdx) {
      const restore = get().previousNonMatrixWallpaper ?? 0
      safeSetStorage(STORAGE_KEYS.WALLPAPER, restore)
      set({ wallpaperIndex: restore })
      return false
    } else {
      safeSetStorage(STORAGE_KEYS.WALLPAPER, matrixIdx)
      set({ previousNonMatrixWallpaper: currentIdx, wallpaperIndex: matrixIdx })
      return true
    }
  },
  cycleWallpaper: () => {
    const { wallpaperIndex, notify } = get()
    const nextIdx = (wallpaperIndex + 1) % WALLPAPERS.length
    safeSetStorage(STORAGE_KEYS.WALLPAPER, nextIdx)
    set({ wallpaperIndex: nextIdx })
    notify(`Wallpaper set to: ${WALLPAPERS[nextIdx].name}`)
  },

  // Audio state
  soundEnabled: savedSoundEnabled === true,
  toggleSound: () =>
    set((state) => {
      const next = !state.soundEnabled
      safeSetStorage(STORAGE_KEYS.SOUND, next)
      return { soundEnabled: next }
    }),
  setSoundEnabled: (val) => {
    safeSetStorage(STORAGE_KEYS.SOUND, Boolean(val))
    set({ soundEnabled: Boolean(val) })
  },

  // Menubar & Modals state
  isSpotlightOpen: false,
  setSpotlightOpen: (val) => set({ isSpotlightOpen: val }),
  toggleSpotlight: () => set((state) => ({ isSpotlightOpen: !state.isSpotlightOpen })),

  isAboutThisOSOpen: false,
  setAboutThisOSOpen: (val) => set({ isAboutThisOSOpen: val }),

  contextMenu: { visible: false, x: 0, y: 0 },
  openContextMenu: (x, y) => set({ contextMenu: { visible: true, x, y } }),
  closeContextMenu: () => set({ contextMenu: { visible: false, x: 0, y: 0 } }),

  // System Notifications
  notifications: [],
  notify: (message, type = 'info', action = null) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6)
    const newNotif = { id, message, type, action }
    set((state) => ({
      notifications: [...state.notifications, newNotif],
    }))

    import('../utils/sound')
      .then((m) => m.playNotificationSound())
      .catch(() => {})

    setTimeout(() => {
      get().dismissNotification(id)
    }, action ? 6000 : 3200)
  },
  dismissNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }))
  },

  // Arcade direct game launcher state
  activeGameId: null,
  setActiveGameId: (gameId) => set({ activeGameId: gameId }),
  launchGame: (gameId) => {
    const names = {
      snake: 'Snake',
      2048: '2048',
      minesweeper: 'Minesweeper',
      memory: 'Memory Match',
      tictactoe: 'Tic-Tac-Toe vs AI',
    }
    const label = names[gameId]
    if (label) {
      recordRecentGame(gameId)
      const { isFirstTime, reachedThreeGames } = markGamePlayed(gameId)
      if (isFirstTime) {
        get().notify(`Achievement unlocked: First game of ${label}`, 'easter_egg')
      }
      if (reachedThreeGames) {
        get().notify("You've played 3 games. Now go hire Afsal.", 'easter_egg', {
          label: 'Open Contact',
          appId: 'contact',
        })
      }
    }
    set({ activeGameId: gameId || null })
    get().openApp('games')
  },

  // Window Actions
  openApp: (appId) => {
    const resolvedId = appId === 'projects' ? 'finder' : appId
    const { windows, highestZIndex } = get()
    const target = windows[resolvedId] || APP_CONFIGS[resolvedId]
    if (!target) return

    const newZ = highestZIndex + 1
    const nextWindows = {
      ...windows,
      [resolvedId]: {
        ...target,
        isOpen: true,
        isMinimized: false,
        zIndex: newZ,
      },
    }

    persistOpenWindows(nextWindows)

    set({
      windows: nextWindows,
      activeAppId: resolvedId,
      highestZIndex: newZ,
      bouncingAppId: null,
      isSpotlightOpen: false,
      contextMenu: { visible: false, x: 0, y: 0 },
    })
  },

  closeApp: (appId) => {
    const { windows } = get()
    if (!windows[appId]) return

    const nextWindows = {
      ...windows,
      [appId]: {
        ...windows[appId],
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        snappedSide: null,
      },
    }

    persistOpenWindows(nextWindows)

    set({
      windows: nextWindows,
      activeAppId: get().activeAppId === appId ? null : get().activeAppId,
    })
  },

  minimizeApp: (appId) => {
    const { windows } = get()
    if (!windows[appId]) return

    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          isMinimized: true,
        },
      },
      activeAppId: get().activeAppId === appId ? null : get().activeAppId,
      bouncingAppId: appId,
    })

    setTimeout(() => {
      if (get().bouncingAppId === appId) {
        set({ bouncingAppId: null })
      }
    }, 1200)
  },

  toggleMaximizeApp: (appId) => {
    const { windows } = get()
    if (!windows[appId]) return

    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          isMaximized: !windows[appId].isMaximized,
          snappedSide: null,
        },
      },
      activeAppId: appId,
    })
  },

  focusApp: (appId) => {
    const { windows, highestZIndex } = get()
    if (!windows[appId]) return

    const newZ = highestZIndex + 1
    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          isMinimized: false,
          zIndex: newZ,
        },
      },
      activeAppId: appId,
      highestZIndex: newZ,
      contextMenu: { visible: false, x: 0, y: 0 },
    })
  },

  updateWindowPosition: (appId, pos) => {
    const { windows } = get()
    if (!windows[appId]) return

    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          position: pos,
          snappedSide: null,
        },
      },
    })
  },

  updateWindowGeometry: (appId, pos, size) => {
    const { windows } = get()
    if (!windows[appId]) return

    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          position: pos,
          size,
          isMaximized: false,
          snappedSide: null,
        },
      },
    })
  },

  snapWindow: (appId, side) => {
    const { windows } = get()
    if (!windows[appId]) return

    set({
      windows: {
        ...windows,
        [appId]: {
          ...windows[appId],
          isMaximized: false,
          snappedSide: side,
        },
      },
      activeAppId: appId,
    })
  },
}))

export default useOSStore
