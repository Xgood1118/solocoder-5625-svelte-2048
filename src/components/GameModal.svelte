<script>
  import { createEventDispatcher } from 'svelte'
  
  export let type
  export let score
  export let maxTile
  export let moves
  export let elapsedTime
  export let isNewRecord = false
  
  const dispatch = createEventDispatcher()
  
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}分${secs}秒`
  }
  
  $: title = type === 'won' ? '🎉 你赢了！' : type === 'lost' ? '💔 游戏结束' : type === 'paused' ? '⏸ 已暂停' : ''
</script>

<div class="modal-overlay" on:click={() => type === 'paused' && dispatch('resume')}>
  <div class="modal" on:click|stopPropagation>
    <h2 class="modal-title">{title}</h2>
    
    {#if type !== 'paused'}
      {#if isNewRecord}
        <div class="new-record">🏆 新纪录！</div>
      {/if}
      
      <div class="stats">
        <div class="stat">
          <span class="stat-label">分数</span>
          <span class="stat-value">{score}</span>
        </div>
        <div class="stat">
          <span class="stat-label">最大方块</span>
          <span class="stat-value">{maxTile}</span>
        </div>
        <div class="stat">
          <span class="stat-label">步数</span>
          <span class="stat-value">{moves}</span>
        </div>
        {#if elapsedTime > 0}
          <div class="stat">
            <span class="stat-label">用时</span>
            <span class="stat-value">{formatTime(elapsedTime)}</span>
          </div>
        {/if}
      </div>
    {/if}
    
    <div class="modal-buttons">
      {#if type === 'won'}
        <button class="btn btn-secondary" on:click={() => dispatch('continue')}>
          继续挑战
        </button>
      {/if}
      {#if type === 'paused'}
        <button class="btn btn-primary" on:click={() => dispatch('resume')}>
          继续游戏
        </button>
      {/if}
      <button class="btn btn-primary" on:click={() => dispatch('restart')}>
        {type === 'paused' ? '重新开始' : '再来一局'}
      </button>
      {#if type !== 'paused'}
        <button class="btn btn-secondary" on:click={() => dispatch('replay')}>
          复盘本局
        </button>
      {/if}
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: absolute;
    inset: 0;
    background: var(--overlay-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    border-radius: 8px;
    backdrop-filter: blur(4px);
    animation: fadeIn 200ms ease;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  .modal {
    background: var(--bg-primary);
    border-radius: 12px;
    padding: 28px;
    text-align: center;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    max-width: 90%;
    width: 320px;
    animation: slideUp 300ms ease;
  }
  
  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  
  .modal-title {
    font-size: 28px;
    color: var(--text-primary);
    margin-bottom: 16px;
  }
  
  .new-record {
    background: var(--accent);
    color: var(--text-dark);
    padding: 6px 16px;
    border-radius: 20px;
    font-weight: bold;
    display: inline-block;
    margin-bottom: 16px;
    animation: bounce 1s ease infinite;
  }
  
  @keyframes bounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  
  .stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 20px;
  }
  
  .stat {
    background: var(--bg-cell);
    padding: 10px;
    border-radius: 8px;
  }
  
  .stat-label {
    display: block;
    font-size: 12px;
    color: var(--text-primary);
    opacity: 0.7;
    margin-bottom: 4px;
  }
  
  .stat-value {
    display: block;
    font-size: 22px;
    font-weight: bold;
    color: var(--text-primary);
  }
  
  .modal-buttons {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .btn {
    border: none;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    transition: all 150ms ease;
  }
  
  .btn-primary {
    background: var(--btn-bg);
    color: var(--btn-text);
  }
  
  .btn-primary:hover {
    background: var(--btn-hover);
  }
  
  .btn-secondary {
    background: var(--bg-cell);
    color: var(--text-primary);
  }
  
  .btn-secondary:hover {
    background: var(--bg-secondary);
  }
</style>
