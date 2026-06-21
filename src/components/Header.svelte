<script>
  export let score
  export let bestScore
  export let targetTile
  export let maxTile
  export let timeLeft = null
  export let movesLeft = null
  export let gameMode
  export let elapsedTime = 0
  
  let scoreAnimations = []
  
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  export function addScoreAnimation(delta, x, y) {
    const id = Date.now() + Math.random()
    scoreAnimations.push({ id, delta, x, y })
    setTimeout(() => {
      scoreAnimations = scoreAnimations.filter(a => a.id !== id)
    }, 600)
  }
</script>

<div class="header">
  <div class="title-section">
    <h1 class="title">2048</h1>
    <p class="subtitle">合成更大的方块！</p>
  </div>
  
  <div class="scores-section">
    <div class="score-box">
      <div class="score-label">分数</div>
      <div class="score-value">{score}</div>
      {#each scoreAnimations as anim (anim.id)}
        <div class="score-plus" style="left: {anim.x}px; top: {anim.y}px;">
          +{anim.delta}
        </div>
      {/each}
    </div>
    <div class="score-box best">
      <div class="score-label">最高</div>
      <div class="score-value">{bestScore}</div>
    </div>
  </div>
  
  <div class="info-section">
    <div class="info-item">
      <span class="info-label">目标</span>
      <span class="info-value target">{targetTile || '∞'}</span>
    </div>
    <div class="info-item">
      <span class="info-label">最大</span>
      <span class="info-value">{maxTile}</span>
    </div>
    {#if timeLeft !== null}
      <div class="info-item">
        <span class="info-label">时间</span>
        <span class="info-value" class:warning={timeLeft <= 10}>{formatTime(timeLeft)}</span>
      </div>
    {/if}
    {#if movesLeft !== null}
      <div class="info-item">
        <span class="info-label">步数</span>
        <span class="info-value" class:warning={movesLeft <= 5}>{movesLeft}</span>
      </div>
    {/if}
    {#if gameMode === 'race' && timeLeft === null}
      <div class="info-item">
        <span class="info-label">用时</span>
        <span class="info-value">{formatTime(elapsedTime)}</span>
      </div>
    {/if}
  </div>
</div>

<style>
  .header {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
    width: 100%;
    max-width: 500px;
  }
  
  @media (min-width: 500px) {
    .header {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
    }
  }
  
  .title-section {
    flex-shrink: 0;
  }
  
  .title {
    font-size: 56px;
    font-weight: 900;
    color: var(--text-primary);
    line-height: 1;
  }
  
  .subtitle {
    color: var(--text-primary);
    opacity: 0.7;
    font-size: 14px;
    margin-top: 4px;
  }
  
  .scores-section {
    display: flex;
    gap: 8px;
  }
  
  .score-box {
    position: relative;
    background: var(--bg-secondary);
    border-radius: 6px;
    padding: 8px 20px;
    min-width: 80px;
    text-align: center;
  }
  
  .score-label {
    font-size: 12px;
    color: var(--text-secondary);
    opacity: 0.8;
    text-transform: uppercase;
    font-weight: bold;
  }
  
  .score-value {
    font-size: 24px;
    font-weight: bold;
    color: var(--text-secondary);
  }
  
  .score-plus {
    position: absolute;
    font-size: 20px;
    font-weight: bold;
    color: var(--accent);
    pointer-events: none;
    animation: scoreFly 600ms ease-out forwards;
  }
  
  @keyframes scoreFly {
    0% { opacity: 1; transform: translateY(0); }
    100% { opacity: 0; transform: translateY(-40px); }
  }
  
  .info-section {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    width: 100%;
  }
  
  @media (min-width: 500px) {
    .info-section {
      width: auto;
    }
  }
  
  .info-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: var(--bg-cell);
    padding: 6px 12px;
    border-radius: 6px;
    min-width: 56px;
  }
  
  .info-label {
    font-size: 11px;
    color: var(--text-primary);
    opacity: 0.7;
    font-weight: 600;
  }
  
  .info-value {
    font-size: 18px;
    font-weight: bold;
    color: var(--text-primary);
  }
  
  .info-value.target {
    color: var(--accent);
  }
  
  .info-value.warning {
    color: #f44336;
    animation: pulse 0.5s ease-in-out infinite;
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
</style>
