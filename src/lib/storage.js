const STORAGE_KEYS = {
  HIGH_SCORES: 'game_2048_high_scores',
  SETTINGS: 'game_2048_settings',
  HISTORY: 'game_2048_history'
}

const DEFAULT_SETTINGS = {
  theme: 'default',
  soundEnabled: true,
  gridSize: 4,
  gameMode: 'classic',
  showHint: false
}

export function loadHighScores() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HIGH_SCORES)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

export function saveHighScores(scores) {
  localStorage.setItem(STORAGE_KEYS.HIGH_SCORES, JSON.stringify(scores))
}

export function updateHighScore(gridSize, mode, tileValue, score) {
  const scores = loadHighScores()
  const key = `${gridSize}x${gridSize}_${mode}`
  if (!scores[key]) scores[key] = {}
  if (!scores[key][tileValue] || scores[key][tileValue] < score) {
    scores[key][tileValue] = score
    saveHighScores(scores)
    return true
  }
  return false
}

export function getHighScore(gridSize, mode, tileValue) {
  const scores = loadHighScores()
  const key = `${gridSize}x${gridSize}_${mode}`
  if (scores[key] && scores[key][tileValue]) {
    return scores[key][tileValue]
  }
  return 0
}

export function getMaxHighScore(gridSize, mode) {
  const scores = loadHighScores()
  const key = `${gridSize}x${gridSize}_${mode}`
  if (!scores[key]) return 0
  let max = 0
  for (const val of Object.values(scores[key])) {
    if (val > max) max = val
  }
  return max
}

export function loadSettings() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : { ...DEFAULT_SETTINGS }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
}

export function loadHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveHistoryRecord(record) {
  const history = loadHistory()
  history.unshift(record)
  if (history.length > 10) history.pop()
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history))
  return history
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEYS.HISTORY)
}

export function exportStatsJSON() {
  const data = {
    exportTime: new Date().toISOString(),
    highScores: loadHighScores(),
    settings: loadSettings(),
    history: loadHistory()
  }
  return JSON.stringify(data, null, 2)
}

export function downloadJSON(filename, content) {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
