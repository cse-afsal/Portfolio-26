const SCORES_KEY = 'afsal_os_game_scores'
const RECENT_KEY = 'afsal_os_recent_games'

function readScoresMap() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(SCORES_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writeScoresMap(next) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
}

export function getBestScore(gameId) {
  const map = readScoresMap()
  const val = Number(map?.[gameId])
  return Number.isFinite(val) && val > 0 ? val : 0
}

export function saveBestScore(gameId, score) {
  const map = readScoresMap()
  const currentBest = Number(map?.[gameId]) || 0
  const nextBest = Math.max(currentBest, score)
  writeScoresMap({ ...map, [gameId]: nextBest })
  return nextBest
}

export function getLowestScore(key) {
  const map = readScoresMap()
  const val = Number(map?.[key])
  return Number.isFinite(val) && val > 0 ? val : null
}

export function saveLowestScore(key, value) {
  const map = readScoresMap()
  const current = Number(map?.[key])
  const nextBest =
    Number.isFinite(current) && current > 0 ? Math.min(current, value) : value
  writeScoresMap({ ...map, [key]: nextBest })
  return nextBest
}

export function getTicTacToeTally() {
  const map = readScoresMap()
  const t = map?.ttt_tally
  if (t && typeof t === 'object') {
    return {
      wins: Number(t.wins) || 0,
      losses: Number(t.losses) || 0,
      draws: Number(t.draws) || 0,
    }
  }
  return { wins: 0, losses: 0, draws: 0 }
}

export function saveTicTacToeTally(tally) {
  const map = readScoresMap()
  writeScoresMap({ ...map, ttt_tally: tally })
  return tally
}

export function getRecentGames() {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.slice(0, 3) : []
  } catch {
    return []
  }
}

export function recordRecentGame(gameId) {
  if (typeof window === 'undefined') return []
  const prev = getRecentGames().filter((id) => id !== gameId)
  const next = [gameId, ...prev].slice(0, 3)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}
