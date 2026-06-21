<script>
  import { onMount, onDestroy, tick } from 'svelte'
  import Board from './components/Board.svelte'
  import Header from './components/Header.svelte'
  import Toolbar from './components/Toolbar.svelte'
  import Dpad from './components/Dpad.svelte'
  import GameModal from './components/GameModal.svelte'
  import SettingsPanel from './components/SettingsPanel.svelte'
  import HistoryPanel from './components/HistoryPanel.svelte'
  import {
    GameState, GameMode, MODE_CONFIG, Direction,
    initialGrid, move, addRandomTile, canMove, hasWon,
    getMaxTile, getBestHint, cloneGrid
  } from './lib/game.js'
  import {
    loadSettings, saveSettings, loadHistory, saveHistoryRecord,
    updateHighScore, getMaxHighScore, exportStatsJSON, downloadJSON
  } from './lib/storage.js'
  import { SoundManager } from './lib/sound.js'
  
  let settings = loadSettings()
  SoundManager.setEnabled(settings.soundEnabled)
  
  let grid = initialGrid(settings.gridSize)
  let gameState = GameState.PLAYING
  let score = 0
  let moves = 0
  let startTime = Date.now()
  let elapsedTime = 0
  let timerInterval = null
  let timeLeft = null
  let movesLeft = null
  let historyStack = []
  let moveSequence = []
  let history = loadHistory()
  let bestScore = 0
  let hintDirection = null
  let hintTimer = null
  
  let showSettings = false
  let showHistory = false
  let isNewRecord = false
  
  let isMobile = false
  let isReplaying = false
  let replayingIndex = -1
  let replayInterval = null
  let replayHeaderEl
  
  const MAX_UNDO = 5
  
  $: modeConfig = MODE_CONFIG[settings.gameMode]
  $: maxTile = getMaxTile(grid)
  $: targetTile = modeConfig.target || modeConfig.raceTarget
  $: dpadDisabled = isReplaying || (gameState !== GameState.PLAYING && gameState !== GameState.CONTINUING)
  
  function updateBestScore() {
    bestScore = getMaxHighScore(settings.gridSize, settings.gameMode)
  }
  
  function startTimer() {
    stopTimer()
    timerInterval = setInterval(() => {
      elapsedTime = Math.floor((Date.now() - startTime) / 1000)
      if (settings.gameMode === GameMode.TIME_CHALLENGE) {
        timeLeft = Math.max(0, modeConfig.timeLimit - elapsedTime)
        if (timeLeft <= 0) {
          endGame(false)
        }
      }
    }, 250)
  }
  
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }
  
  function initGame() {
    stopTimer()
    stopReplay()
    grid = initialGrid(settings.gridSize)
    gameState = GameState.PLAYING
    score = 0
    moves = 0
    elapsedTime = 0
    historyStack = []
    moveSequence = []
    hintDirection = null
    isNewRecord = false
    
    if (settings.gameMode === GameMode.TIME_CHALLENGE) {
      timeLeft = modeConfig.timeLimit
    } else {
      timeLeft = null
    }
    
    if (settings.gameMode === GameMode.MOVES_CHALLENGE) {
      movesLeft = modeConfig.movesLimit
    } else {
      movesLeft = null
    }
    
    updateBestScore()
    startTime = Date.now()
    startTimer()
    SoundManager.newTile()
  }
  
  function saveStateForUndo() {
    historyStack = [...historyStack, {
      grid: cloneGrid(grid),
      score,
      moves,
      elapsedTime
    }]
    if (historyStack.length > MAX_UNDO) {
      historyStack = historyStack.slice(1)
    }
  }
  
  function handleUndo() {
    if (historyStack.length === 0) return
    const prev = historyStack[historyStack.length - 1]
    historyStack = historyStack.slice(0, -1)
    grid = prev.grid
    score = prev.score
    moves = prev.moves
    elapsedTime = prev.elapsedTime
    if (movesLeft !== null) {
      movesLeft = modeConfig.movesLimit - moves
    }
    SoundManager.undo()
    clearHint()
  }
  
  function clearHint() {
    hintDirection = null
    if (hintTimer) {
      clearTimeout(hintTimer)
      hintTimer = null
    }
  }
  
  function showHint() {
    if (gameState !== GameState.PLAYING && gameState !== GameState.CONTINUING) return
    clearHint()
    hintDirection = getBestHint(grid)
    if (hintDirection) {
      hintTimer = setTimeout(() => {
        hintDirection = null
      }, 2000)
    }
  }
  
  async function handleMove(e) {
    if (isReplaying) return
    if (gameState !== GameState.PLAYING && gameState !== GameState.CONTINUING) return
    
    const { direction } = e.detail
    const snapshot = {
      grid: cloneGrid(grid),
      score,
      moves,
      elapsedTime
    }
    
    const result = move(grid, direction)
    if (!result.moved) return
    
    historyStack = [...historyStack, snapshot]
    if (historyStack.length > MAX_UNDO) historyStack = historyStack.slice(1)
    
    grid = result.grid
    score += result.scoreGained
    moves++
    moveSequence = [...moveSequence, direction]
    
    if (result.scoreGained > 0) {
      SoundManager.merge(result.mergedValues[0])
      if (replayHeaderEl) {
        replayHeaderEl.addScoreAnimation(result.scoreGained, 40, 10)
      }
    } else {
      SoundManager.move()
    }
    
    if (settings.gameMode === GameMode.MOVES_CHALLENGE) {
      movesLeft = modeConfig.movesLimit - moves
      if (movesLeft <= 0) {
        addRandomTile(grid)
        SoundManager.newTile()
        endGame(false)
        return
      }
    }
    
    await tick()
    
    addRandomTile(grid)
    SoundManager.newTile()
    
    clearHint()
    
    checkWinLose()
  }
  
  function checkWinLose() {
    const currentMax = getMaxTile(grid)
    
    if (settings.gameMode === GameMode.RACE && modeConfig.raceTarget && currentMax >= modeConfig.raceTarget) {
      endGame(true)
      return
    }
    
    if (gameState === GameState.PLAYING && modeConfig.target && currentMax >= modeConfig.target) {
      stopTimer()
      const tileRecord = updateHighScore(settings.gridSize, settings.gameMode, currentMax, score)
      if (score > bestScore) {
        updateHighScore(settings.gridSize, settings.gameMode, currentMax, score)
        updateBestScore()
        isNewRecord = true
      }
      gameState = GameState.WON
      SoundManager.win()
      return
    }
    
    if (!canMove(grid)) {
      endGame(false)
    }
  }
  
  function endGame(won) {
    stopTimer()
    stopReplay()
    gameState = won ? GameState.WON : GameState.LOST
    
    const currentMax = getMaxTile(grid)
    const tileRecord = updateHighScore(settings.gridSize, settings.gameMode, currentMax, score)
    if (score > bestScore) {
      isNewRecord = true
    }
    updateBestScore()
    
    if (!won) SoundManager.lose()
    else SoundManager.win()
    
    const record = {
      timestamp: Date.now(),
      gridSize: settings.gridSize,
      gameMode: settings.gameMode,
      finalScore: score,
      maxTile: currentMax,
      totalMoves: moves,
      elapsedTime,
      moves: [...moveSequence],
      won
    }
    history = saveHistoryRecord(record)
  }
  
  function continueGame() {
    gameState = GameState.CONTINUING
    isNewRecord = false
    startTime = Date.now() - elapsedTime * 1000
    startTimer()
  }
  
  function pauseGame() {
    if (gameState === GameState.PLAYING || gameState === GameState.CONTINUING) {
      stopTimer()
      gameState = GameState.PAUSED
    }
  }
  
  function resumeGame() {
    if (gameState === GameState.PAUSED) {
      startTime = Date.now() - elapsedTime * 1000
      gameState = historyStack.length > 0 || moves > 0 ? GameState.CONTINUING : GameState.PLAYING
      startTimer()
    }
  }
  
  function handleSettingsUpdate(newSettings) {
    const wasSound = settings.soundEnabled
    settings = newSettings
    saveSettings(settings)
    if (wasSound !== settings.soundEnabled) {
      SoundManager.setEnabled(settings.soundEnabled)
    }
  }
  
  function applySettings() {
    showSettings = false
    initGame()
  }
  
  function handleExport() {
    const json = exportStatsJSON()
    downloadJSON(`2048-stats-${Date.now()}.json`, json)
  }
  
  function startReplay(index, record) {
    stopReplay()
    showHistory = false
    isReplaying = true
    replayingIndex = index
    settings.gridSize = record.gridSize
    settings.gameMode = record.gameMode
    
    grid = initialGrid(record.gridSize)
    score = 0
    moves = 0
    elapsedTime = 0
    moveSequence = []
    historyStack = []
    gameState = GameState.CONTINUING
    
    let moveIdx = 0
    replayInterval = setInterval(() => {
      if (moveIdx >= record.moves.length) {
        stopReplay()
        return
      }
      
      const dir = record.moves[moveIdx]
      const result = move(grid, dir)
      if (result.moved) {
        grid = result.grid
        score += result.scoreGained
        moves++
        moveSequence = [...moveSequence, dir]
        addRandomTile(grid)
      }
      moveIdx++
    }, 400)
  }
  
  function stopReplay() {
    if (replayInterval) {
      clearInterval(replayInterval)
      replayInterval = null
    }
    isReplaying = false
    replayingIndex = -1
  }
  
  function checkMobile() {
    isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      || window.innerWidth < 600
  }
  
  onMount(() => {
    updateBestScore()
    initGame()
    checkMobile()
    window.addEventListener('resize', checkMobile)
  })
  
  onDestroy(() => {
    stopTimer()
    stopReplay()
    window.removeEventListener('resize', checkMobile)
  })
</script>

<svelte:head>
</svelte:head>

<div class="app" data-theme={settings.theme}>
  <div class="game-container">
    <Header
      bind:this={replayHeaderEl}
      {score}
      {bestScore}
      {targetTile}
      {maxTile}
      {timeLeft}
      {movesLeft}
      gameMode={settings.gameMode}
      {elapsedTime}
    />
    
    <div class="board-wrapper">
      <Board
        {grid}
        size={settings.gridSize}
        {gameState}
        {hintDirection}
        {isReplaying}
        on:move={handleMove}
      />
      
      {#if gameState === GameState.WON || gameState === GameState.LOST || gameState === GameState.PAUSED}
        <GameModal
          type={gameState === GameState.PAUSED ? 'paused' : gameState === GameState.WON ? 'won' : 'lost'}
          {score}
          {maxTile}
          {moves}
          {elapsedTime}
          {isNewRecord}
          on:restart={initGame}
          on:continue={continueGame}
          on:resume={resumeGame}
          on:replay={() => { showHistory = true }}
        />
      {/if}
    </div>
    
    <Toolbar
      canUndo={historyStack.length > 0 && !isReplaying}
      {gameState}
      undoCount={historyStack.length}
      {isReplaying}
      on:undo={handleUndo}
      on:hint={showHint}
      on:pause={pauseGame}
      on:history={() => { showHistory = true }}
      on:settings={() => { showSettings = true }}
      on:restart={initGame}
    />
    
    {#if isMobile}
      <Dpad disabled={dpadDisabled} on:move={handleMove} />
    {/if}
  </div>
  
  <SettingsPanel
    bind:open={showSettings}
    {settings}
    on:update={(e) => handleSettingsUpdate(e.detail)}
    on:apply={applySettings}
    on:export={handleExport}
    on:close={() => { showSettings = false }}
  />
  
  <HistoryPanel
    bind:open={showHistory}
    {history}
    replayingIndex={isReplaying ? replayingIndex : -1}
    {isReplaying}
    on:replay={(e) => startReplay(e.detail.index, e.detail.record)}
    on:stopReplay={() => { stopReplay(); initGame() }}
    on:close={() => { showHistory = false }}
  />
</div>

<style>
  .app {
    min-height: 100%;
    width: 100%;
    background: var(--bg-primary);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px;
    overflow-y: auto;
    transition: background 300ms ease;
  }
  
  .game-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 500px;
    position: relative;
  }
  
  .board-wrapper {
    position: relative;
    width: 100%;
    display: flex;
    justify-content: center;
  }
</style>
