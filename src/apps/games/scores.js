const SCORES_KEY = 'afsal_os_game_scores'

export function getBestScore(gameId) {
  if (typeof window === 'undefined') return 0
  try {
    const raw = localStorage.getItem(SCORES_KEY)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    const val = Number(parsed?.[gameId])
    return Number.isFinite(val) && val > 0 ? val : 0
  } catch {
    return 0
  }
}

export function saveBestScore(gameId, score) {
  if (typeof window === 'undefined') return 0
  try {
    const raw = localStorage.getItem(SCORES_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    const currentBest = Number(parsed?.[gameId]) || 0
    const nextBest = Math.max(currentBest, score)
    localStorage.setItem(
      SCORES_KEY,
      JSON.stringify({
        ...parsed,
        [gameId]: nextBest,
      })
    )
    return nextBest
  } catch {
    return score
  }
}
