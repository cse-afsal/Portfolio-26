const SCORES_KEY = 'afsal_os_game_scores'
const RECENT_KEY = 'afsal_os_recent_games'
const PLAYED_KEY = 'afsal_os_played_games'
const THREE_GAMES_NOTIFIED_KEY = 'afsal_os_3games_notified'

function readJsonStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJsonStorage(key, value) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}

export function getBestScore(gameId) {
  const map = readJsonStorage(SCORES_KEY, {})
  const val = Number(map?.[gameId])
  return Number.isFinite(val) && val > 0 ? val : 0
}

export function saveBestScore(gameId, score) {
  const map = readJsonStorage(SCORES_KEY, {})
  const currentBest = Number(map?.[gameId]) || 0
  const isNewRecord = score > 0 && score > currentBest
  const nextBest = Math.max(currentBest, score)
  writeJsonStorage(SCORES_KEY, { ...map, [gameId]: nextBest })
  return { best: nextBest, isNewRecord, hadPrevious: currentBest > 0 }
}

export function getLowestScore(key) {
  const map = readJsonStorage(SCORES_KEY, {})
  const val = Number(map?.[key])
  return Number.isFinite(val) && val > 0 ? val : null
}

export function saveLowestScore(key, value) {
  const map = readJsonStorage(SCORES_KEY, {})
  const current = Number(map?.[key])
  const hasCurrent = Number.isFinite(current) && current > 0
  const isNewRecord = value > 0 && (!hasCurrent || value < current)
  const nextBest = hasCurrent ? Math.min(current, value) : value
  writeJsonStorage(SCORES_KEY, { ...map, [key]: nextBest })
  return { best: nextBest, isNewRecord, hadPrevious: hasCurrent }
}

export function getTicTacToeTally() {
  const map = readJsonStorage(SCORES_KEY, {})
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
  const map = readJsonStorage(SCORES_KEY, {})
  writeJsonStorage(SCORES_KEY, { ...map, ttt_tally: tally })
  return tally
}

export function getRecentGames() {
  const parsed = readJsonStorage(RECENT_KEY, [])
  return Array.isArray(parsed) ? parsed.slice(0, 3) : []
}

export function recordRecentGame(gameId) {
  const prev = getRecentGames().filter((id) => id !== gameId)
  const next = [gameId, ...prev].slice(0, 3)
  writeJsonStorage(RECENT_KEY, next)
  return next
}

export function markGamePlayed(gameId) {
  const played = readJsonStorage(PLAYED_KEY, [])
  const list = Array.isArray(played) ? played : []
  const isFirstTime = !list.includes(gameId)
  const nextList = isFirstTime ? [...list, gameId] : list
  if (isFirstTime) {
    writeJsonStorage(PLAYED_KEY, nextList)
  }

  let reachedThreeGames = false
  const alreadyNotified3 = readJsonStorage(THREE_GAMES_NOTIFIED_KEY, false) === true
  if (!alreadyNotified3 && nextList.length >= 3) {
    reachedThreeGames = true
    writeJsonStorage(THREE_GAMES_NOTIFIED_KEY, true)
  }

  return { isFirstTime, reachedThreeGames, totalPlayed: nextList.length }
}

export function clearAllGameData() {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(SCORES_KEY)
    localStorage.removeItem(RECENT_KEY)
    localStorage.removeItem(PLAYED_KEY)
    localStorage.removeItem(THREE_GAMES_NOTIFIED_KEY)
  } catch {
    // ignore
  }
}

export function getAllHighScoresSummary() {
  const snakeBest = getBestScore('snake')
  const best2048 = getBestScore('2048')
  const msEasy = getLowestScore('minesweeper_easy')
  const msMed = getLowestScore('minesweeper_medium')
  const msHard = getLowestScore('minesweeper_hard')
  const memBest = getLowestScore('memory')
  const ttt = getTicTacToeTally()

  return [
    {
      id: 'snake',
      game: 'Snake',
      metric: 'High Score',
      value: snakeBest > 0 ? `${snakeBest} pts` : '—',
    },
    {
      id: '2048',
      game: '2048',
      metric: 'High Score',
      value: best2048 > 0 ? `${best2048} pts` : '—',
    },
    {
      id: 'minesweeper_easy',
      game: 'Minesweeper (Easy)',
      metric: 'Best Time',
      value: msEasy ? `${msEasy}s` : '—',
    },
    {
      id: 'minesweeper_medium',
      game: 'Minesweeper (Medium)',
      metric: 'Best Time',
      value: msMed ? `${msMed}s` : '—',
    },
    {
      id: 'minesweeper_hard',
      game: 'Minesweeper (Hard)',
      metric: 'Best Time',
      value: msHard ? `${msHard}s` : '—',
    },
    {
      id: 'memory',
      game: 'Memory Match (AI/ML)',
      metric: 'Fewest Moves',
      value: memBest ? `${memBest} moves` : '—',
    },
    {
      id: 'tictactoe',
      game: 'Tic-Tac-Toe vs AI',
      metric: 'W-L-D Record',
      value: `${ttt.wins}W - ${ttt.losses}L - ${ttt.draws}D`,
    },
  ]
}
