import useOSStore from '../store/useOSStore'

let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function getMasterGainMultiplier() {
  const { soundEnabled, settings } = useOSStore.getState()
  if (!soundEnabled) return 0
  const vol = typeof settings?.volume === 'number' ? settings.volume : 70
  return Math.max(0, Math.min(1, vol / 100))
}

function isGameAudioEnabled() {
  const { settings } = useOSStore.getState()
  return settings?.gameSounds !== false && getMasterGainMultiplier() > 0
}

// Gentle soft OS click
export function playClickSound() {
  const mult = getMasterGainMultiplier()
  if (mult <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(800, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.04)

    gain.gain.setValueAtTime(0.04 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.04)
  } catch {
    // ignore
  }
}

// Window open swoosh
export function playWindowOpenSound() {
  const { settings } = useOSStore.getState()
  if (settings?.windowSounds === false) return
  const mult = getMasterGainMultiplier()
  if (mult <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(320, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 0.08)

    gain.gain.setValueAtTime(0.035 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.08)
  } catch {
    // ignore
  }
}

// Soft whoosh when closing a window
export function playWindowCloseSound() {
  const { settings } = useOSStore.getState()
  if (settings?.windowSounds === false) return
  const mult = getMasterGainMultiplier()
  if (mult <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(540, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.09)

    gain.gain.setValueAtTime(0.03 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.09)
  } catch {
    // ignore
  }
}

// Soft terminal keystroke sound
export function playKeySound() {
  const { settings } = useOSStore.getState()
  if (settings?.terminalSounds === false) return
  const mult = getMasterGainMultiplier()
  if (mult <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(1100, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + 0.018)

    gain.gain.setValueAtTime(0.014 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.018)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.018)
  } catch {
    // ignore
  }
}

// Subtle notification chime
export function playNotificationSound() {
  const { settings } = useOSStore.getState()
  if (settings?.notificationSounds === false) return
  const mult = getMasterGainMultiplier()
  if (mult <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(587.33, ctx.currentTime)
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.05)

    gain.gain.setValueAtTime(0.028 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.14)
  } catch {
    // ignore
  }
}

// Game Sound 1: Soft blip for moves
export function playGameMoveSound() {
  if (!isGameAudioEnabled()) return
  const mult = getMasterGainMultiplier()
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.025)

    gain.gain.setValueAtTime(0.022 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.025)
  } catch {
    // ignore
  }
}

// Game Sound 2: Pleasant chime for scoring / matching / winning
export function playGameScoreSound() {
  if (!isGameAudioEnabled()) return
  const mult = getMasterGainMultiplier()
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.setValueAtTime(990, ctx.currentTime + 0.045)

    gain.gain.setValueAtTime(0.03 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.11)
  } catch {
    // ignore
  }
}

// Game Sound 3: Soft low tone for game over
export function playGameOverSound() {
  if (!isGameAudioEnabled()) return
  const mult = getMasterGainMultiplier()
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(240, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(125, ctx.currentTime + 0.18)

    gain.gain.setValueAtTime(0.035 * mult, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.18)
  } catch {
    // ignore
  }
}
