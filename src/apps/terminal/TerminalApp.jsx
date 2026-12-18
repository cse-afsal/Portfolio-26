import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import useOSStore, { WALLPAPERS } from '../../store/useOSStore'
import { playKeySound } from '../../utils/sound'
import { verifyAdminPassword, isAdminPasswordConfigured } from '../../utils/crypto'
import { getAllHighScoresSummary } from '../games/scores'

const ASCII_LOGO = [
  '    /\\          ',
  '   /  \\         ',
  '  / /\\ \\        ',
  ' / /  \\ \\       ',
  '/ / /\\ \\ \\      ',
  '\\ \\ \\/ / /      ',
  ' \\ \\  / /       ',
  '  \\ \\/ /        ',
  '   \\  /         ',
  '    \\/          ',
]

const KNOWN_COMMANDS = [
  'help',
  'whoami',
  'whoami --verbose',
  'skills',
  'projects',
  'education',
  'contact',
  'open',
  'clear',
  'neofetch',
  'theme',
  'wallpaper',
  'date',
  'echo',
  'history',
  'ls',
  'cat about.txt',
  'uptime',
  'matrix',
  'games',
  'play',
  'highscores',
  'hire me',
  'sudo admin',
  'sudo hire afsal',
  'sudo rm -rf /',
  'logout',
]

const VALID_APPS = [
  'about',
  'projects',
  'skills',
  'education',
  'achievements',
  'contact',
  'finder',
  'wallpapers',
  'settings',
  'games',
]

const VALID_GAMES = [
  { id: 'snake', name: 'Snake', desc: 'Classic grid-based snake with speed scaling.' },
  { id: '2048', name: '2048', desc: 'Slide and merge tiles on a 4x4 grid to reach 2048.' },
  { id: 'minesweeper', name: 'Minesweeper', desc: 'Easy/Medium/Hard minefield with flood fill.' },
  { id: 'memory', name: 'Memory Match', desc: 'AI/ML Edition 4x4 card pair matching game.' },
  { id: 'tictactoe', name: 'Tic-Tac-Toe vs AI', desc: 'Easy, Medium, or unbeatable Minimax AI.' },
]

export default function TerminalApp() {
  const openApp = useOSStore((s) => s.openApp)
  const activeAppId = useOSStore((s) => s.activeAppId)
  const isAdminMode = useOSStore((s) => s.isAdminMode)
  const activateAdminMode = useOSStore((s) => s.activateAdminMode)
  const logoutAdminMode = useOSStore((s) => s.logoutAdminMode)
  const portfolioData = useOSStore((s) => s.portfolioData)
  const setTheme = useOSStore((s) => s.setTheme)
  const setWallpaperIndex = useOSStore((s) => s.setWallpaperIndex)
  const toggleMatrixWallpaper = useOSStore((s) => s.toggleMatrixWallpaper)
  const triggerSystemDestruct = useOSStore((s) => s.triggerSystemDestruct)
  const launchGame = useOSStore((s) => s.launchGame)

  const aboutData = portfolioData.about
  const skillsData = portfolioData.skills
  const projectsData = portfolioData.projects
  const educationData = portfolioData.education
  const contactData = portfolioData.contact

  const [inputVal, setInputVal] = useState('')
  const [history, setHistory] = useState([
    {
      type: 'boot',
      lines: [
        'Welcome to AFSAL OS Terminal',
        "Type 'help' to see available commands.",
        "Try 'neofetch' to get started.",
      ],
    },
  ])
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isAccessGranted, setIsAccessGranted] = useState(false)

  const [authPhase, setAuthPhase] = useState('idle')
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [lockoutSeconds, setLockoutSeconds] = useState(0)

  const terminalEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (lockoutSeconds <= 0) return
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [lockoutSeconds])

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history, isAccessGranted, authPhase, lockoutSeconds])

  const focusInput = useCallback(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (activeAppId === 'terminal') {
      focusInput()
    }
  }, [activeAppId, authPhase, focusInput])

  const handlePasswordSubmit = async (passwordInput) => {
    playKeySound()
    if (lockoutSeconds > 0) return

    if (!isAdminPasswordConfigured()) {
      setHistory((prev) => [
        ...prev,
        { type: 'prompt_echo', label: 'Enter password:', masked: '•'.repeat(passwordInput.length) },
        {
          type: 'error',
          msg: '[ ERROR ] Admin password is not configured in .env (VITE_ADMIN_PASSWORD).',
        },
      ])
      setAuthPhase('idle')
      return
    }

    setAuthPhase('verifying')
    const valid = await verifyAdminPassword(passwordInput)

    if (valid) {
      setFailedAttempts(0)
      setAuthPhase('idle')
      setHistory((prev) => [
        ...prev,
        { type: 'prompt_echo', label: 'Enter password:', masked: '•'.repeat(passwordInput.length) },
        { type: 'admin_ok', msg: '[ OK ] Admin mode activated.' },
      ])
      activateAdminMode()
    } else {
      const nextFailures = failedAttempts + 1
      setFailedAttempts(nextFailures)
      setHistory((prev) => [
        ...prev,
        { type: 'prompt_echo', label: 'Enter password:', masked: '•'.repeat(passwordInput.length) },
        { type: 'error', msg: '[ ERROR ] Access denied.' },
      ])

      if (nextFailures >= 3) {
        setLockoutSeconds(30)
        setAuthPhase('idle')
      } else {
        setHistory((prev) => [
          ...prev,
          {
            type: 'muted',
            msg: `${3 - nextFailures} attempt${3 - nextFailures === 1 ? '' : 's'} remaining.`,
          },
        ])
        setAuthPhase('password')
      }
    }
  }

  const executeCommand = (cmdStr) => {
    const raw = cmdStr.trim()
    if (!raw) {
      setHistory((prev) => [...prev, { type: 'cmd', cmd: '', isAdmin: isAdminMode }])
      return
    }

    playKeySound()
    const nextCmdHistory = [...commandHistory, raw]
    setCommandHistory(nextCmdHistory)
    setHistoryIndex(-1)

    const lower = raw.toLowerCase()
    const parts = raw.split(/\s+/).filter(Boolean)
    const baseCmd = parts[0].toLowerCase()
    const rawArgs = raw.slice(parts[0].length).trim()
    const argsLower = rawArgs.toLowerCase()

    if (lower === 'hire me') {
      setHistory((prev) => [
        ...prev,
        { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
        { type: 'success', msg: "That's the spirit. Try: sudo hire afsal" },
      ])
      return
    }

    if (lower === 'sudo rm -rf /' || lower === 'sudo rm -rf /*') {
      setHistory((prev) => [
        ...prev,
        { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
        { type: 'error', msg: '[ CRITICAL ] Initiating root filesystem purge...' },
      ])
      triggerSystemDestruct()
      setTimeout(() => {
        setHistory((prev) => [
          ...prev,
          { type: 'admin_ok', msg: 'Nice try. AFSAL OS is indestructible.' },
        ])
      }, 3050)
      return
    }

    if (lower === 'sudo admin') {
      if (lockoutSeconds > 0) {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'error',
            msg: `[ ERROR ] Authentication locked. Try again in ${lockoutSeconds}s.`,
          },
        ])
        return
      }
      if (isAdminMode) {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'admin_ok', msg: '[ OK ] Admin mode is already active.' },
        ])
        return
      }
      setHistory([
        {
          type: 'auth_header',
          lines: ['AFSAL OS — Admin Authentication'],
        },
      ])
      setAuthPhase('password')
      return
    }

    if (lower === 'logout') {
      if (isAdminMode) {
        logoutAdminMode()
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: true },
          { type: 'admin_ok', msg: '[ OK ] Exited admin mode. Returned to visitor view.' },
        ])
      } else {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: false },
          { type: 'muted', msg: 'Not currently logged into admin mode.' },
        ])
      }
      return
    }

    if (lower === 'sudo hire afsal') {
      setHistory((prev) => [
        ...prev,
        { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
        { type: 'sudo_hire' },
      ])
      setIsAccessGranted(true)
      setTimeout(() => {
        openApp('contact')
        setIsAccessGranted(false)
      }, 1800)
      return
    }

    switch (baseCmd) {
      case 'help': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'help',
            commands: [
              { name: 'help', desc: 'Lists all available commands.' },
              { name: 'whoami [--verbose]', desc: 'Displays personal introduction (add --verbose for full profile).' },
              { name: 'skills', desc: "Displays Afsal's technical skills organized by category." },
              { name: 'projects', desc: 'Lists all projects with short descriptions.' },
              { name: 'education', desc: 'Displays academic background and qualifications.' },
              { name: 'contact', desc: 'Displays contact and profile links.' },
              { name: 'open [appname]', desc: 'Opens an app (e.g., open settings, open wallpapers).' },
              { name: 'theme [dark|light]', desc: 'Switches OS theme immediately.' },
              { name: 'wallpaper [1-8]', desc: 'Applies desktop wallpaper by index (1–8).' },
              { name: 'matrix', desc: 'Toggles the Matrix Rain wallpaper on and off.' },
              { name: 'games / highscores', desc: 'Lists Arcade games or prints best high scores table.' },
              { name: 'play [game]', desc: 'Launches a game directly (snake, 2048, minesweeper, memory, tictactoe).' },
              { name: 'ls', desc: 'Lists available .app bundles.' },
              { name: 'cat about.txt', desc: 'Prints full bio text from about data.' },
              { name: 'date / uptime', desc: 'Shows current date/time or system uptime.' },
              { name: 'echo [text]', desc: 'Prints the provided text back.' },
              { name: 'history / clear', desc: 'Lists command history or clears terminal output.' },
              { name: 'neofetch', desc: 'Displays styled system info panel.' },
              { name: 'sudo admin / logout', desc: 'Enter or exit inline Admin Mode.' },
            ],
          },
        ])
        break
      }

      case 'whoami': {
        const isVerbose = argsLower === '--verbose' || argsLower === '-v'
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: isVerbose ? 'whoami_verbose' : 'whoami',
            name: aboutData.name,
            role: aboutData.title || aboutData.role,
            location: aboutData.location,
            bio: aboutData.bio,
            interests: aboutData.interests || [],
            currentlyWorkingOn: aboutData.currentlyWorkingOn || [],
            currentlyLearning: aboutData.stats?.currentlyLearning || 'Diffusion & LLM Agents',
          },
        ])
        break
      }

      case 'skills': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'skills',
            categories: skillsData.categories,
          },
        ])
        break
      }

      case 'projects': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'projects',
            projects: projectsData.projects || [],
          },
        ])
        break
      }

      case 'education': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'education',
            items: educationData.timeline || educationData.education || [],
          },
        ])
        break
      }

      case 'contact': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'contact',
            links: contactData.links || [],
          },
        ])
        break
      }

      case 'open': {
        if (!argsLower) {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            {
              type: 'error',
              msg: `Usage: open [appname]. Valid apps: ${VALID_APPS.join(', ')}`,
            },
          ])
          break
        }

        const mappedApp = argsLower === 'projects' ? 'finder' : argsLower
        if (VALID_APPS.includes(argsLower)) {
          openApp(mappedApp)
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'success', msg: `Opening ${argsLower}...` },
          ])
        } else {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            {
              type: 'error',
              msg: `App '${argsLower}' not found. Valid apps: ${VALID_APPS.join(', ')}`,
            },
          ])
        }
        break
      }

      case 'theme': {
        if (argsLower === 'dark' || argsLower === 'light') {
          setTheme(argsLower)
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'success', msg: `Theme switched to ${argsLower} mode.` },
          ])
        } else {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'error', msg: 'Usage: theme [dark|light]' },
          ])
        }
        break
      }

      case 'wallpaper': {
        const num = Number.parseInt(argsLower, 10)
        if (!Number.isNaN(num) && num >= 1 && num <= WALLPAPERS.length) {
          setWallpaperIndex(num - 1)
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'success', msg: `Wallpaper #${num} applied: ${WALLPAPERS[num - 1].name}` },
          ])
        } else {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'error', msg: `Usage: wallpaper [1-${WALLPAPERS.length}]` },
          ])
        }
        break
      }

      case 'matrix': {
        const enabled = toggleMatrixWallpaper()
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'success',
            msg: enabled
              ? 'Wake up, Neo... Matrix Rain activated.'
              : 'Matrix Rain deactivated.',
          },
        ])
        break
      }

      case 'date': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'muted', msg: new Date().toString() },
        ])
        break
      }

      case 'echo': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'muted', msg: rawArgs },
        ])
        break
      }

      case 'history': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'history_list', items: nextCmdHistory },
        ])
        break
      }

      case 'ls': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'ls',
            files: [
              'about.app',
              'skills.app',
              'projects.app',
              'education.app',
              'achievements.app',
              'contact.app',
              'terminal.app',
              'finder.app',
              'settings.app',
              'games.app',
            ],
          },
        ])
        break
      }

      case 'games': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'games_list', games: VALID_GAMES },
        ])
        break
      }

      case 'play': {
        const gameTarget = argsLower.trim()
        const validIds = VALID_GAMES.map((g) => g.id)
        if (!gameTarget || !validIds.includes(gameTarget)) {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            {
              type: 'error',
              msg: `Usage: play [${validIds.join('|')}]`,
            },
          ])
        } else {
          launchGame(gameTarget)
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'success', msg: `Launching ${gameTarget} in Arcade...` },
          ])
        }
        break
      }

      case 'highscores': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          { type: 'highscores_table', rows: getAllHighScoresSummary() },
        ])
        break
      }

      case 'cat': {
        if (argsLower === 'about.txt') {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'muted', msg: aboutData.bio },
          ])
        } else {
          setHistory((prev) => [
            ...prev,
            { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
            { type: 'error', msg: `cat: ${rawArgs || '(empty)'}: No such file or directory` },
          ])
        }
        break
      }

      case 'uptime': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'uptime',
            lines: [
              'System uptime: 847 days, 3 hours, 12 minutes',
              'Status: Still hustling.',
            ],
          },
        ])
        break
      }

      case 'clear': {
        setHistory([])
        break
      }

      case 'neofetch': {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'neofetch',
            data: {
              os: 'AFSAL OS v1.0',
              role: aboutData.title || 'AI/ML Engineer',
              stack: 'Python • React • TensorFlow • PyTorch',
              status: aboutData.status || 'Open to opportunities',
              location: aboutData.location || 'Kerala, India',
              github: aboutData.socialLinks?.github || contactData.github || 'github.com/YOUR_GITHUB',
              linkedin:
                aboutData.socialLinks?.linkedin || contactData.linkedin || 'linkedin.com/in/YOUR_LINKEDIN',
            },
          },
        ])
        break
      }

      default: {
        setHistory((prev) => [
          ...prev,
          { type: 'cmd', cmd: raw, isAdmin: isAdminMode },
          {
            type: 'error',
            msg: `command not found: ${raw}. Type 'help' for available commands.`,
          },
        ])
        break
      }
    }
  }

  const handleKeyDown = (e) => {
    if (authPhase === 'password') {
      if (e.key === 'Enter') {
        e.preventDefault()
        const pwd = inputVal
        setInputVal('')
        handlePasswordSubmit(pwd)
      } else if (e.key === 'Escape' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
        e.preventDefault()
        setInputVal('')
        setAuthPhase('idle')
        setHistory((prev) => [
          ...prev,
          { type: 'muted', msg: 'Authentication cancelled.' },
        ])
      }
      return
    }

    if (authPhase === 'verifying' || lockoutSeconds > 0) {
      e.preventDefault()
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      executeCommand(inputVal)
      setInputVal('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length === 0) return
      const nextIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInputVal(commandHistory[nextIndex] || '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex === -1) return
      const nextIndex = historyIndex + 1
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1)
        setInputVal('')
      } else {
        setHistoryIndex(nextIndex)
        setInputVal(commandHistory[nextIndex] || '')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const trimmed = inputVal.trimStart()
      if (!trimmed) return

      if (trimmed.startsWith('open ')) {
        const appPrefix = trimmed.slice(5).toLowerCase()
        const match = VALID_APPS.find((app) => app.startsWith(appPrefix))
        if (match) {
          setInputVal(`open ${match}`)
        }
        return
      }

      if (trimmed.startsWith('play ')) {
        const gamePrefix = trimmed.slice(5).toLowerCase()
        const match = VALID_GAMES.find((g) => g.id.startsWith(gamePrefix))
        if (match) {
          setInputVal(`play ${match.id}`)
        }
        return
      }

      const lower = trimmed.toLowerCase()
      const match = KNOWN_COMMANDS.find((cmd) => cmd.startsWith(lower))
      if (match) {
        setInputVal(match)
      }
    }
  }

  const CATEGORY_COLORS = {
    Languages: 'text-[var(--accent)]',
    Frontend: 'text-cyan-500',
    Backend: 'text-indigo-500',
    Databases: 'text-purple-500',
    Tools: 'text-emerald-500',
    'Currently Learning': 'text-amber-500',
  }

  return (
    <div
      onClick={focusInput}
      style={{
        backgroundColor: 'var(--terminal-bg)',
        backgroundImage:
          'repeating-linear-gradient(0deg, var(--terminal-scanline), var(--terminal-scanline) 1px, transparent 1px, transparent 2px)',
      }}
      className="flex-1 w-full h-full overflow-y-auto p-4 md:p-6 font-mono text-xs md:text-sm select-text flex flex-col justify-start cursor-text text-[var(--terminal-text)] transition-colors duration-300"
    >
      {/* History Items */}
      <div className="space-y-3.5">
        {history.map((item, idx) => {
          if (item.type === 'boot') {
            return (
              <div key={idx} className="text-[var(--terminal-output)] space-y-1 mb-4 leading-relaxed">
                {item.lines.map((line, lIdx) => (
                  <div key={lIdx}>{line}</div>
                ))}
              </div>
            )
          }

          if (item.type === 'auth_header') {
            return (
              <div key={idx} className="space-y-1 mb-2 pb-2 border-b border-[var(--border)]">
                {item.lines.map((line, lIdx) => (
                  <div key={lIdx} className="text-[var(--accent)] font-bold tracking-wide">
                    {line}
                  </div>
                ))}
              </div>
            )
          }

          if (item.type === 'prompt_echo') {
            return (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-[var(--accent)] font-semibold shrink-0">{item.label}</span>
                <span className="text-[var(--terminal-text)] tracking-widest">{item.masked}</span>
              </div>
            )
          }

          if (item.type === 'admin_ok') {
            return (
              <div key={idx} className="text-[var(--status-success)] font-semibold pl-1">
                {item.msg}
              </div>
            )
          }

          if (item.type === 'muted') {
            return (
              <div key={idx} className="text-[var(--terminal-output)] pl-1 text-xs leading-relaxed">
                {item.msg}
              </div>
            )
          }

          if (item.type === 'cmd') {
            return (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-[var(--accent)] font-semibold shrink-0">
                  {item.isAdmin ? 'root@afsal-os:~#' : 'afsal@portfolio:~$'}
                </span>
                <span className="text-[var(--terminal-text)]">{item.cmd}</span>
              </div>
            )
          }

          if (item.type === 'help') {
            return (
              <div key={idx} className="text-[var(--terminal-output)] space-y-2 pl-2">
                <div className="text-[var(--terminal-text)] font-semibold mb-1">Available commands:</div>
                <div className="grid grid-cols-1 gap-1">
                  {item.commands.map((c, cIdx) => (
                    <div key={cIdx} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                      <span className="text-[var(--accent)] font-bold w-40 shrink-0">{c.name}</span>
                      <span className="text-[var(--terminal-output)]">{c.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          if (item.type === 'whoami') {
            return (
              <div key={idx} className="text-[var(--terminal-output)] space-y-2 pl-2 max-w-2xl leading-relaxed">
                <div className="text-[var(--terminal-text)] font-semibold">
                  {item.name} — <span className="text-[var(--accent)]">{item.role}</span> ({item.location})
                </div>
                <p className="text-[var(--terminal-output)]">{item.bio}</p>
              </div>
            )
          }

          if (item.type === 'whoami_verbose') {
            return (
              <div key={idx} className="text-[var(--terminal-output)] space-y-2.5 pl-2 max-w-2xl leading-relaxed">
                <div className="text-[var(--terminal-text)] font-semibold">
                  {item.name} — <span className="text-[var(--accent)]">{item.role}</span> ({item.location})
                </div>
                <p>{item.bio}</p>
                <div>
                  <span className="text-[var(--accent)] font-semibold">Current Focus: </span>
                  <span>{item.currentlyLearning}</span>
                </div>
                {item.currentlyWorkingOn?.length > 0 && (
                  <div>
                    <span className="text-[var(--accent)] font-semibold">Active Projects: </span>
                    <span>
                      {item.currentlyWorkingOn.map((p) => p.name || p.title).join(' • ')}
                    </span>
                  </div>
                )}
                {item.interests?.length > 0 && (
                  <div>
                    <span className="text-[var(--accent)] font-semibold">Interests: </span>
                    <span>{item.interests.join(', ')}</span>
                  </div>
                )}
                <div className="text-[var(--status-success)] text-xs pt-1">
                  ⚡ Fun fact: Fueled by clean gradients, late-night PyTorch runs, and coffee.
                </div>
              </div>
            )
          }

          if (item.type === 'history_list') {
            return (
              <div key={idx} className="pl-2 space-y-0.5 text-xs text-[var(--terminal-output)]">
                {item.items.map((cmd, hIdx) => (
                  <div key={hIdx} className="flex gap-3">
                    <span className="text-[var(--text-muted)] w-6 text-right">{hIdx + 1}</span>
                    <span className="text-[var(--terminal-text)]">{cmd}</span>
                  </div>
                ))}
              </div>
            )
          }

          if (item.type === 'ls') {
            return (
              <div key={idx} className="pl-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--accent)] font-semibold">
                {item.files.map((f) => (
                  <span key={f}>{f}</span>
                ))}
              </div>
            )
          }

          if (item.type === 'games_list') {
            return (
              <div key={idx} className="pl-2 space-y-1.5 text-xs">
                <div className="text-[var(--terminal-text)] font-semibold">Available Arcade Games:</div>
                {item.games.map((g) => (
                  <div key={g.id} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                    <span className="text-[var(--accent)] font-bold w-32 shrink-0">{g.id}</span>
                    <span className="text-[var(--terminal-output)]">{g.desc}</span>
                  </div>
                ))}
                <div className="text-[var(--accent)] pt-1">
                  Run <span className="font-bold">play [game]</span> to launch directly.
                </div>
              </div>
            )
          }

          if (item.type === 'highscores_table') {
            return (
              <div key={idx} className="pl-2 space-y-1.5 text-xs max-w-lg">
                <div className="text-[var(--terminal-text)] font-semibold">Arcade High Scores:</div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
                  {item.rows.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between px-3 py-1.5 border-b last:border-b-0 border-[var(--border)]"
                    >
                      <span className="text-[var(--terminal-text)] font-medium">{r.game}</span>
                      <span className="text-[var(--accent)] font-bold">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          if (item.type === 'uptime') {
            return (
              <div key={idx} className="pl-2 space-y-0.5 text-xs">
                <div className="text-[var(--terminal-text)]">{item.lines[0]}</div>
                <div className="text-[var(--status-success)] font-semibold">{item.lines[1]}</div>
              </div>
            )
          }

          if (item.type === 'skills') {
            return (
              <div key={idx} className="space-y-3 pl-2 max-w-3xl">
                <div className="text-[var(--terminal-text)] font-semibold mb-1">Technical Skills by Category:</div>
                {Object.entries(item.categories || {}).map(([cat, list]) => {
                  const colorClass = CATEGORY_COLORS[cat] || 'text-[var(--accent)]'
                  return (
                    <div key={cat} className="space-y-1">
                      <div className={`${colorClass} font-bold text-xs uppercase tracking-wider`}>
                        {cat}
                      </div>
                      <div className="flex flex-wrap gap-2 pl-2">
                        {list.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="bg-[var(--bg-surface)] border border-[var(--border)] px-2 py-0.5 rounded text-[11px] text-[var(--terminal-text)]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          }

          if (item.type === 'projects') {
            return (
              <div key={idx} className="space-y-3 pl-2 max-w-3xl">
                <div className="text-[var(--terminal-text)] font-semibold mb-1">Featured Projects:</div>
                <div className="space-y-2.5">
                  {item.projects.map((p, pIdx) => (
                    <div key={pIdx} className="border-l-2 border-[var(--accent-border)] pl-3 py-0.5 space-y-0.5">
                      <div className="text-[var(--terminal-text)] font-semibold flex items-center gap-2">
                        <span>{p.title}</span>
                        {p.badge && (
                          <span className="text-[10px] text-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.2 rounded border border-[var(--accent-border)]">
                            {p.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[var(--terminal-output)] text-[11px]">{p.shortDescription || p.summary}</p>
                    </div>
                  ))}
                </div>
                <div className="text-[var(--accent)] text-xs pt-1">
                  💡 Hint: Type &apos;open finder&apos; or click Finder in the dock for full details and live demos.
                </div>
              </div>
            )
          }

          if (item.type === 'education') {
            return (
              <div key={idx} className="space-y-3 pl-2 max-w-2xl">
                <div className="text-[var(--terminal-text)] font-semibold mb-1">Academic Background:</div>
                {item.items.map((edu, eIdx) => (
                  <div key={eIdx} className="border-l-2 border-[var(--accent-border)] pl-3 py-1 space-y-0.5">
                    <div className="text-[var(--terminal-text)] font-semibold">{edu.degree}</div>
                    <div className="text-[var(--accent)] text-xs">
                      {edu.institution} • {edu.yearRange || edu.period}
                    </div>
                    <p className="text-[var(--terminal-output)] text-[11px] mt-0.5">{edu.description || edu.details}</p>
                  </div>
                ))}
              </div>
            )
          }

          if (item.type === 'contact') {
            return (
              <div key={idx} className="space-y-2 pl-2">
                <div className="text-[var(--terminal-text)] font-semibold mb-1">Contact &amp; Verification Channels:</div>
                <div className="space-y-1.5">
                  {item.links.map((link, lIdx) => (
                    <div key={lIdx} className="flex items-center gap-3">
                      <span className="text-[var(--text-muted)] w-24 shrink-0">{link.name}:</span>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent)] hover:underline transition-colors"
                      >
                        {link.handle}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          if (item.type === 'neofetch') {
            return (
              <div key={idx} className="pl-2 py-2 flex flex-col sm:flex-row items-start gap-6">
                <pre className="text-[var(--accent)] font-mono text-xs leading-none select-none shrink-0 font-bold">
                  {ASCII_LOGO.join('\n')}
                </pre>

                <div className="space-y-1 text-xs">
                  <div className="text-[var(--terminal-text)] font-bold tracking-wide">
                    afsal<span className="text-[var(--accent)]">@</span>portfolio
                  </div>
                  <div className="text-[var(--text-muted)] text-[11px]">------------------------</div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">OS:</span>
                    <span className="text-[var(--terminal-text)]">{item.data.os}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">Role:</span>
                    <span className="text-[var(--terminal-text)]">{item.data.role}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">Stack:</span>
                    <span className="text-[var(--terminal-text)]">{item.data.stack}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">Status:</span>
                    <span className="text-[var(--status-success)] font-semibold">{item.data.status}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">Location:</span>
                    <span className="text-[var(--terminal-text)]">{item.data.location}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">GitHub:</span>
                    <a
                      href={item.data.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] hover:underline"
                    >
                      {item.data.github}
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[var(--accent)] font-semibold w-24">LinkedIn:</span>
                    <a
                      href={item.data.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] hover:underline"
                    >
                      {item.data.linkedin}
                    </a>
                  </div>

                  <div className="flex gap-1.5 pt-2">
                    <span className="w-4 h-3 bg-[var(--bg-base)] border border-[var(--border)]" />
                    <span className="w-4 h-3 bg-[#ff6b6b]" />
                    <span className="w-4 h-3 bg-[#27c93f]" />
                    <span className="w-4 h-3 bg-[#fbbf24]" />
                    <span className="w-4 h-3 bg-[var(--accent)]" />
                    <span className="w-4 h-3 bg-[#818cf8]" />
                    <span className="w-4 h-3 bg-[#38bdf8]" />
                    <span className="w-4 h-3 bg-[var(--text-primary)]" />
                  </div>
                </div>
              </div>
            )
          }

          if (item.type === 'sudo_hire') {
            return (
              <div key={idx} className="space-y-1.5 pl-2 my-1">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-block px-3 py-1 bg-emerald-500/15 border border-emerald-500/40 text-[var(--status-success)] font-bold tracking-wider rounded"
                >
                  [ ACCESS GRANTED ]
                </motion.div>
                <div className="text-[var(--status-success)] font-semibold text-xs">
                  Smart choice. Opening contact...
                </div>
              </div>
            )
          }

          if (item.type === 'success') {
            return (
              <div key={idx} className="text-[var(--status-success)] pl-2">
                {item.msg}
              </div>
            )
          }

          if (item.type === 'error') {
            return (
              <div key={idx} className="text-[var(--terminal-error)] pl-2">
                {item.msg}
              </div>
            )
          }

          return null
        })}
      </div>

      {/* Lockout Countdown Banner */}
      {lockoutSeconds > 0 ? (
        <div className="mt-3.5 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[var(--terminal-error)] text-xs font-mono shrink-0">
          [ LOCKED ] Too many failed attempts. Authentication locked for {lockoutSeconds}s...
        </div>
      ) : (
        <div className="flex items-center gap-2 mt-3.5 shrink-0">
          <span className="text-[var(--accent)] font-semibold shrink-0 select-none">
            {authPhase === 'password'
              ? 'Enter password:'
              : authPhase === 'verifying'
              ? 'Verifying...'
              : isAdminMode
              ? 'root@afsal-os:~#'
              : 'afsal@portfolio:~$'}
          </span>
          <div className="relative flex-1 flex items-center">
            {authPhase === 'password' ? (
              <div className="relative w-full flex items-center">
                <input
                  ref={inputRef}
                  type="password"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full bg-transparent text-transparent caret-[var(--accent)] outline-none border-none p-0 font-mono text-xs md:text-sm tracking-widest"
                  autoFocus
                  spellCheck={false}
                  autoComplete="off"
                />
                <span className="pointer-events-none absolute left-0 top-0 text-[var(--terminal-text)] font-mono text-xs md:text-sm tracking-widest">
                  {'•'.repeat(inputVal.length)}
                </span>
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                disabled={authPhase === 'verifying'}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-[var(--terminal-text)] outline-none border-none p-0 font-mono text-xs md:text-sm caret-[var(--accent)]"
                autoFocus
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
              />
            )}
          </div>
        </div>
      )}

      <div ref={terminalEndRef} className="h-4" />
    </div>
  )
}
