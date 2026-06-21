<script>
  import { createEventDispatcher } from 'svelte'
  
  export let canUndo = false
  export let gameState
  export let undoCount = 0
  export let isReplaying = false
  
  const dispatch = createEventDispatcher()
  
  function getUndoLabel() {
    return isReplaying ? '复盘中' : undoCount > 0 ? `撤销 (${undoCount})` : '撤销'
  }
</script>

<div class="toolbar">
  <div class="toolbar-left">
    <button
      class="tool-btn"
      on:click={() => dispatch('undo')}
      disabled={!canUndo || isReplaying}
      title="撤销上一步（最多5步）"
    >
      <span class="tool-icon">↶</span>
      <span class="tool-label">{getUndoLabel()}</span>
    </button>
  </div>
  
  <div class="toolbar-center">
    <p class="tip">
      <span class="desktop">方向键 / WASD / 拖动棋盘</span>
      <span class="mobile">滑动或使用下方方向键</span>
       移动方块
    </p>
  </div>
  
  <div class="toolbar-right">
    <button class="tool-btn" on:click={() => dispatch('hint')} disabled={isReplaying} title="AI 提示">
      <span class="tool-icon">💡</span>
    </button>
    <button class="tool-btn" on:click={() => dispatch('pause')} disabled={isReplaying || (gameState !== 'playing' && gameState !== 'continuing')} title="暂停">
      <span class="tool-icon">⏸</span>
    </button>
    <button class="tool-btn" on:click={() => dispatch('history')} title="历史记录">
      <span class="tool-icon">📜</span>
    </button>
    <button class="tool-btn" on:click={() => dispatch('settings')} title="设置">
      <span class="tool-icon">⚙</span>
    </button>
    <button class="tool-btn" on:click={() => dispatch('restart')} title="重新开始">
      <span class="tool-icon">🔄</span>
    </button>
  </div>
</div>

<style>
  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 16px;
    padding: 8px;
    background: var(--bg-secondary);
    border-radius: 10px;
    width: 100%;
    max-width: 500px;
    flex-wrap: wrap;
  }
  
  .toolbar-left, .toolbar-right {
    display: flex;
    gap: 4px;
  }
  
  .toolbar-center {
    flex: 1;
    text-align: center;
    min-width: 120px;
  }
  
  .tip {
    color: var(--text-secondary);
    font-size: 13px;
    margin: 0;
  }
  
  .desktop {
    display: inline;
  }
  
  .mobile {
    display: none;
  }
  
  @media (max-width: 600px) {
    .desktop {
      display: none;
    }
    .mobile {
      display: inline;
    }
  }
  
  .tool-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: var(--bg-cell);
    border: none;
    padding: 8px 12px;
    border-radius: 6px;
    color: var(--text-primary);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 120ms ease;
  }
  
  .tool-btn:hover:not(:disabled) {
    background: var(--bg-primary);
    transform: translateY(-1px);
  }
  
  .tool-btn:active:not(:disabled) {
    transform: translateY(0);
  }
  
  .tool-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  
  .tool-icon {
    font-size: 16px;
    line-height: 1;
  }
  
  .tool-label {
    font-size: 12px;
  }
</style>
