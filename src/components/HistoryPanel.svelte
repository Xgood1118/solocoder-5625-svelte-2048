<script>
  import { createEventDispatcher } from 'svelte'
  
  export let history = []
  export let open = false
  export let replayingIndex = -1
  export let isReplaying = false
  
  const dispatch = createEventDispatcher()
  
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  function formatDate(timestamp) {
    const d = new Date(timestamp)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }
  
  function getDirectionIcon(dir) {
    return { up: '↑', down: '↓', left: '←', right: '→' }[dir] || '?'
  }
</script>

{#if open}
  <div class="history-overlay" on:click={() => dispatch('close')}>
    <div class="history-panel" on:click|stopPropagation>
      <div class="history-header">
        <h3>历史记录</h3>
        <button class="close-btn" on:click={() => dispatch('close')}>✕</button>
      </div>
      
      <div class="history-content">
        {#if history.length === 0}
          <div class="empty">暂无历史记录</div>
        {:else}
          {#each history as record, idx}
            <div class="history-item" class:replaying={replayingIndex === idx}>
              <div class="history-info">
                <div class="history-score">
                  <span class="label">分数</span>
                  <span class="value">{record.finalScore}</span>
                </div>
                <div class="history-max">
                  <span class="label">最大</span>
                  <span class="value">{record.maxTile}</span>
                </div>
                <div class="history-moves">
                  <span class="label">步数</span>
                  <span class="value">{record.totalMoves}</span>
                </div>
                <div class="history-time">
                  <span class="label">用时</span>
                  <span class="value">{formatTime(record.elapsedTime)}</span>
                </div>
              </div>
              <div class="history-date">{formatDate(record.timestamp)}</div>
              <div class="history-actions">
                <button
                  class="replay-btn"
                  disabled={isReplaying && replayingIndex !== idx}
                  on:click={() => dispatch('replay', { index: idx, record })}
                >
                  {replayingIndex === idx && isReplaying ? '重播中...' : '复盘'}
                </button>
              </div>
              {#if replayingIndex === idx && isReplaying}
                <div class="replay-moves">
                  {#each record.moves as move}
                    <span class="move-icon">{getDirectionIcon(move)}</span>
                  {/each}
                </div>
              {/if}
            </div>
          {/each}
        {/if}
      </div>
      
      {#if isReplaying}
        <div class="replay-controls">
          <button class="btn btn-secondary" on:click={() => dispatch('stopReplay')}>
            退出复盘
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .history-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    backdrop-filter: blur(4px);
  }
  
  .history-panel {
    background: var(--bg-primary);
    border-radius: 16px;
    width: 90%;
    max-width: 420px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
  
  .history-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    border-bottom: 1px solid var(--bg-cell);
    flex-shrink: 0;
  }
  
  .history-header h3 {
    margin: 0;
    font-size: 22px;
    color: var(--text-primary);
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 20px;
    color: var(--text-primary);
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 4px;
  }
  
  .close-btn:hover {
    background: var(--bg-cell);
  }
  
  .history-content {
    padding: 12px;
    overflow-y: auto;
    flex: 1;
  }
  
  .empty {
    text-align: center;
    padding: 40px;
    color: var(--text-primary);
    opacity: 0.6;
  }
  
  .history-item {
    background: var(--bg-cell);
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 10px;
    transition: all 150ms ease;
  }
  
  .history-item.replaying {
    border: 2px solid var(--accent);
  }
  
  .history-info {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 8px;
  }
  
  .history-info > div {
    text-align: center;
  }
  
  .history-info .label {
    display: block;
    font-size: 11px;
    color: var(--text-primary);
    opacity: 0.6;
  }
  
  .history-info .value {
    display: block;
    font-size: 16px;
    font-weight: bold;
    color: var(--text-primary);
  }
  
  .history-date {
    font-size: 12px;
    color: var(--text-primary);
    opacity: 0.6;
    text-align: center;
    margin-bottom: 8px;
  }
  
  .history-actions {
    display: flex;
    justify-content: center;
  }
  
  .replay-btn {
    background: var(--btn-bg);
    color: var(--btn-text);
    border: none;
    padding: 8px 24px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 150ms ease;
  }
  
  .replay-btn:hover:not(:disabled) {
    background: var(--btn-hover);
  }
  
  .replay-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .replay-moves {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--bg-secondary);
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    justify-content: center;
  }
  
  .move-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    background: var(--bg-secondary);
    border-radius: 4px;
    font-size: 14px;
    color: var(--text-secondary);
    font-weight: bold;
  }
  
  .replay-controls {
    padding: 12px;
    border-top: 1px solid var(--bg-cell);
    flex-shrink: 0;
  }
  
  .btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  
  .btn-secondary {
    background: var(--bg-cell);
    color: var(--text-primary);
  }
  
  .btn-secondary:hover {
    background: var(--bg-secondary);
  }
</style>
