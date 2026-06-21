export const GameState = {
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
  PAUSED: 'paused',
  CONTINUING: 'continuing'
}

export const GameMode = {
  CLASSIC: 'classic',
  INFINITE: 'infinite',
  TIME_CHALLENGE: 'time_challenge',
  MOVES_CHALLENGE: 'moves_challenge',
  RACE: 'race'
}

export const Direction = {
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right'
}

export const MODE_CONFIG = {
  [GameMode.CLASSIC]: { name: '经典', target: 2048, timeLimit: null, movesLimit: null, raceTarget: null },
  [GameMode.INFINITE]: { name: '无限', target: null, timeLimit: null, movesLimit: null, raceTarget: null },
  [GameMode.TIME_CHALLENGE]: { name: '时间挑战', target: null, timeLimit: 60, movesLimit: null, raceTarget: null },
  [GameMode.MOVES_CHALLENGE]: { name: '步数挑战', target: null, timeLimit: null, movesLimit: 30, raceTarget: null },
  [GameMode.RACE]: { name: '竞速', target: null, timeLimit: null, movesLimit: null, raceTarget: 1024 }
}

let tileIdCounter = 0

export function createTile(value, row, col) {
  return {
    id: ++tileIdCounter,
    value,
    row,
    col,
    isNew: true,
    isMerged: false,
    previousRow: row,
    previousCol: col
  }
}

export function createEmptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill(null))
}

export function getEmptyCells(grid) {
  const empty = []
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (!grid[r][c]) empty.push({ row: r, col: c })
    }
  }
  return empty
}

export function addRandomTile(grid) {
  const empty = getEmptyCells(grid)
  if (empty.length === 0) return null
  const { row, col } = empty[Math.floor(Math.random() * empty.length)]
  const value = Math.random() < 0.9 ? 2 : 4
  const tile = createTile(value, row, col)
  grid[row][col] = tile
  return tile
}

export function cloneGrid(grid) {
  return grid.map(row => row.map(tile => tile ? { ...tile, isNew: false, isMerged: false } : null))
}

function prepareTilesForMove(grid) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c]) {
        grid[r][c].isNew = false
        grid[r][c].isMerged = false
        grid[r][c].previousRow = grid[r][c].row
        grid[r][c].previousCol = grid[r][c].col
      }
    }
  }
}

function buildTraversals(size, direction) {
  const rows = Array.from({ length: size }, (_, i) => i)
  const cols = Array.from({ length: size }, (_, i) => i)
  if (direction === Direction.DOWN) rows.reverse()
  if (direction === Direction.RIGHT) cols.reverse()
  return { rows, cols }
}

function getVector(direction) {
  const vectors = {
    [Direction.UP]: { row: -1, col: 0 },
    [Direction.DOWN]: { row: 1, col: 0 },
    [Direction.LEFT]: { row: 0, col: -1 },
    [Direction.RIGHT]: { row: 0, col: 1 }
  }
  return vectors[direction]
}

function findFarthestPosition(grid, row, col, vector, size) {
  let prevRow = row
  let prevCol = col
  let r = row + vector.row
  let c = col + vector.col
  while (r >= 0 && r < size && c >= 0 && c < size && !grid[r][c]) {
    prevRow = r
    prevCol = c
    r += vector.row
    c += vector.col
  }
  return {
    farthest: { row: prevRow, col: prevCol },
    next: { row: r, col: c }
  }
}

function withinBounds(row, col, size) {
  return row >= 0 && row < size && col >= 0 && col < size
}

export function move(grid, direction) {
  const size = grid.length
  const vector = getVector(direction)
  const { rows, cols } = buildTraversals(size, direction)
  const newGrid = cloneGrid(grid)
  prepareTilesForMove(newGrid)
  
  let moved = false
  let scoreGained = 0
  let mergedValues = []
  
  for (const row of rows) {
    for (const col of cols) {
      const tile = newGrid[row][col]
      if (!tile) continue
      
      const { farthest, next } = findFarthestPosition(newGrid, row, col, vector, size)
      const nextTile = withinBounds(next.row, next.col, size) ? newGrid[next.row][next.col] : null
      
      if (nextTile && nextTile.value === tile.value && !nextTile.isMerged) {
        const mergedValue = tile.value * 2
        const merged = createTile(mergedValue, next.row, next.col)
        merged.isNew = false
        merged.isMerged = true
        merged.previousRow = tile.row
        merged.previousCol = tile.col
        
        newGrid[next.row][next.col] = merged
        newGrid[row][col] = null
        
        scoreGained += mergedValue
        mergedValues.push(mergedValue)
        moved = true
      } else if (farthest.row !== row || farthest.col !== col) {
        tile.row = farthest.row
        tile.col = farthest.col
        newGrid[farthest.row][farthest.col] = tile
        newGrid[row][col] = null
        moved = true
      }
    }
  }
  
  return { grid: newGrid, moved, scoreGained, mergedValues }
}

export function canMove(grid) {
  const size = grid.length
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) return true
      const value = grid[r][c].value
      if (r + 1 < size && grid[r + 1][c] && grid[r + 1][c].value === value) return true
      if (c + 1 < size && grid[r][c + 1] && grid[r][c + 1].value === value) return true
    }
  }
  return false
}

export function hasWon(grid, target) {
  if (!target) return false
  for (const row of grid) {
    for (const tile of row) {
      if (tile && tile.value >= target) return true
    }
  }
  return false
}

export function getMaxTile(grid) {
  let max = 0
  for (const row of grid) {
    for (const tile of row) {
      if (tile && tile.value > max) max = tile.value
    }
  }
  return max
}

export function getScorePenetration(grid) {
  const size = grid.length
  let maxCornerScore = 0
  const corners = [
    { row: 0, col: 0 },
    { row: 0, col: size - 1 },
    { row: size - 1, col: 0 },
    { row: size - 1, col: size - 1 }
  ]
  for (const corner of corners) {
    const tile = grid[corner.row][corner.col]
    if (tile && tile.value > maxCornerScore) {
      maxCornerScore = tile.value
    }
  }
  return maxCornerScore
}

export function evaluateDirection(grid, direction) {
  const { grid: newGrid, moved, scoreGained } = move(grid, direction)
  if (!moved) return -Infinity
  
  const emptyCount = getEmptyCells(newGrid).length
  const maxTile = getMaxTile(newGrid)
  const cornerScore = getScorePenetration(newGrid)
  
  let monotonicity = 0
  const size = newGrid.length
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) {
      const a = newGrid[r][c]?.value || 0
      const b = newGrid[r][c + 1]?.value || 0
      if (a && b) monotonicity += a >= b ? 1 : -2
    }
  }
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size - 1; r++) {
      const a = newGrid[r][c]?.value || 0
      const b = newGrid[r + 1][c]?.value || 0
      if (a && b) monotonicity += a >= b ? 1 : -2
    }
  }
  
  return scoreGained * 2 + emptyCount * 10 + maxTile + cornerScore * 3 + monotonicity * 2
}

export function getBestHint(grid) {
  const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT]
  let bestDir = null
  let bestScore = -Infinity
  
  for (const dir of directions) {
    const score = evaluateDirection(grid, dir)
    if (score > bestScore) {
      bestScore = score
      bestDir = dir
    }
  }
  
  return bestDir
}

export function initialGrid(size) {
  const grid = createEmptyGrid(size)
  addRandomTile(grid)
  addRandomTile(grid)
  return grid
}
