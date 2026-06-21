<script>
  import { onMount, onDestroy, createEventDispatcher, setContext, getContext } from 'svelte'
  import Tile from './Tile.svelte'
  
  export let grid
  export let size
  export let gameState
  export let hintDirection = null
  export let isReplaying = false
  
  const dispatch = createEventDispatcher()
  
  let boardEl
  let cellSize = 100
  let gap = 12
  let boardPadding = 12
  
  let touchStartX = 0
  let touchStartY = 0
  let mouseStartX = 0
  let mouseStartY = 0
  let isMouseDown = false
  
  const SWIPE_THRESHOLD = 30
  
  $: boardSize = size * cellSize + (size + 1) * gap
  
  function updateBoardSize() {
    if (!boardEl) return
    const containerWidth = boardEl.parentElement?.clientWidth || window.innerWidth
    const maxWidth = Math.min(containerWidth - 24, window.innerWidth - 24, 500)
    const availableForCells = maxWidth - (size + 1) * gap
    cellSize = Math.floor(availableForCells / size)
    gap = Math.max(6, Math.floor(cellSize * 0.12))
    boardPadding = gap
  }
  
  function handleKeydown(e) {
    if (isReplaying) return
    if (gameState !== 'playing' && gameState !== 'continuing') return
    
    const keyMap = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
      W: 'up', S: 'down', A: 'left', D: 'right'
    }
    
    const dir = keyMap[e.key]
    if (dir) {
      e.preventDefault()
      dispatch('move', { direction: dir })
    }
  }
  
  function getDirection(dx, dy) {
    const absX = Math.abs(dx)
    const absY = Math.abs(dy)
    if (Math.max(absX, absY) < SWIPE_THRESHOLD) return null
    if (absX > absY) return dx > 0 ? 'right' : 'left'
    return dy > 0 ? 'down' : 'up'
  }
  
  function handleTouchStart(e) {
    const touch = e.touches[0]
    touchStartX = touch.clientX
    touchStartY = touch.clientY
  }
  
  function handleTouchEnd(e) {
    if (isReplaying) return
    if (gameState !== 'playing' && gameState !== 'continuing') return
    
    const touch = e.changedTouches[0]
    const dx = touch.clientX - touchStartX
    const dy = touch.clientY - touchStartY
    const dir = getDirection(dx, dy)
    if (dir) dispatch('move', { direction: dir })
  }
  
  function handleMouseDown(e) {
    isMouseDown = true
    mouseStartX = e.clientX
    mouseStartY = e.clientY
  }
  
  function handleMouseUp(e) {
    if (!isMouseDown) return
    isMouseDown = false
    if (isReplaying) return
    if (gameState !== 'playing' && gameState !== 'continuing') return
    
    const dx = e.clientX - mouseStartX
    const dy = e.clientY - mouseStartY
    const dir = getDirection(dx, dy)
    if (dir) dispatch('move', { direction: dir })
  }
  
  function handleMouseLeave() {
    isMouseDown = false
  }
  
  function getAllTiles() {
    const tiles = []
    for (const row of grid) {
      for (const tile of row) {
        if (tile) tiles.push(tile)
      }
    }
    return tiles
  }
  
  function getHintClass() {
    if (!hintDirection) return ''
    return `hint-${hintDirection}`
  }
  
  onMount(() => {
    updateBoardSize()
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('resize', updateBoardSize)
  })
  
  onDestroy(() => {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', updateBoardSize)
  })
</script>

<div
  class="board-container"
  bind:this={boardEl}
  on:touchstart={handleTouchStart}
  on:touchend={handleTouchEnd}
  on:mousedown={handleMouseDown}
  on:mouseup={handleMouseUp}
  on:mouseleave={handleMouseLeave}
>
  <div
    class="board {getHintClass()}"
    style="
      width: {boardSize}px;
      height: {boardSize}px;
      padding: {boardPadding}px;
      gap: {gap}px;
    "
  >
    {#each Array.from({ length: size * size }) as _, i}
      <div
        class="cell"
        style="width: {cellSize}px; height: {cellSize}px;"
      />
    {/each}
    
    {#each getAllTiles() as tile (tile.id)}
      <Tile {tile} {cellSize} {gap} />
    {/each}
    
    {#if hintDirection}
      <div class="hint-arrow hint-arrow-{hintDirection}">
        {hintDirection === 'up' ? '↑' : hintDirection === 'down' ? '↓' : hintDirection === 'left' ? '←' : '→'}
      </div>
    {/if}
  </div>
</div>

<style>
  .board-container {
    display: flex;
    justify-content: center;
    align-items: center;
    touch-action: none;
  }
  
  .board {
    position: relative;
    background: var(--bg-secondary);
    border-radius: 8px;
    display: grid;
    grid-template-columns: repeat(var(--size, 4), 1fr);
  }
  
  .cell {
    background: var(--bg-cell);
    border-radius: 6px;
  }
  
  .hint-up { box-shadow: inset 0 8px 20px -8px var(--accent); }
  .hint-down { box-shadow: inset 0 -8px 20px -8px var(--accent); }
  .hint-left { box-shadow: inset 8px 0 20px -8px var(--accent); }
  .hint-right { box-shadow: inset -8px 0 20px -8px var(--accent); }
  
  .hint-arrow {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 80px;
    color: var(--accent);
    opacity: 0.5;
    pointer-events: none;
    animation: hintPulse 1s ease-in-out infinite;
    font-weight: bold;
    z-index: 30;
  }
  
  @keyframes hintPulse {
    0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) scale(1); }
    50% { opacity: 0.7; transform: translate(-50%, -50%) scale(1.1); }
  }
</style>
