<script>
  import { createEventDispatcher } from 'svelte'
  import { GameMode, MODE_CONFIG } from '../lib/game.js'
  
  export let settings
  export let open = false
  
  const dispatch = createEventDispatcher()
  
  const themes = [
    { id: 'default', name: '默认' },
    { id: 'dark', name: '暗黑' },
    { id: 'candy', name: '糖果' },
    { id: 'forest', name: '森林' },
    { id: 'ocean', name: '海洋' }
  ]
  
  const gridSizes = [3, 4, 5, 6]
  
  const modes = Object.entries(MODE_CONFIG).map(([key, val]) => ({ id: key, name: val.name }))
  
  function close() {
    dispatch('close')
  }
</script>

{#if open}
  <div class="settings-overlay" on:click={close}>
    <div class="settings-panel" on:click|stopPropagation>
      <div class="settings-header">
        <h3>设置</h3>
        <button class="close-btn" on:click={close}>✕</button>
      </div>
      
      <div class="settings-content">
        <div class="setting-group">
          <label class="setting-label">主题</label>
          <div class="theme-grid">
            {#each themes as theme (theme.id)}
              <button
                class="theme-btn"
                class:active={settings.theme === theme.id}
                data-theme={theme.id}
                on:click={() => dispatch('update', { ...settings, theme: theme.id })}
              >
                {theme.name}
              </button>
            {/each}
          </div>
        </div>
        
        <div class="setting-group">
          <label class="setting-label">棋盘大小</label>
          <div class="size-grid">
            {#each gridSizes as size (size)}
              <button
                class="size-btn"
                class:active={settings.gridSize === size}
                on:click={() => dispatch('update', { ...settings, gridSize: size })}
              >
                {size}×{size}
              </button>
            {/each}
          </div>
        </div>
        
        <div class="setting-group">
          <label class="setting-label">游戏模式</label>
          <div class="mode-list">
            {#each modes as mode (mode.id)}
              <button
                class="mode-btn"
                class:active={settings.gameMode === mode.id}
                on:click={() => dispatch('update', { ...settings, gameMode: mode.id })}
              >
                {mode.name}
              </button>
            {/each}
          </div>
        </div>
        
        <div class="setting-group toggle-group">
          <label class="setting-label">音效</label>
          <button
            class="toggle"
            class:on={settings.soundEnabled}
            on:click={() => dispatch('update', { ...settings, soundEnabled: !settings.soundEnabled })}
          >
            <span class="toggle-slider"></span>
          </button>
        </div>
        
        <div class="setting-group toggle-group">
          <label class="setting-label">AI 提示</label>
          <button
            class="toggle"
            class:on={settings.showHint}
            on:click={() => dispatch('update', { ...settings, showHint: !settings.showHint })}
          >
            <span class="toggle-slider"></span>
          </button>
        </div>
      </div>
      
      <div class="settings-footer">
        <button class="btn btn-danger" on:click={() => dispatch('export')}>
          导出统计
        </button>
        <button class="btn btn-primary" on:click={() => { close(); dispatch('apply') }}>
            开始新游戏
          </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .settings-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    backdrop-filter: blur(4px);
  }
  
  .settings-panel {
    background: var(--bg-primary);
    border-radius: 16px;
    width: 90%;
    max-width: 400px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
  
  .settings-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    border-bottom: 1px solid var(--bg-cell);
  }
  
  .settings-header h3 {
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
  
  .settings-content {
    padding: 20px;
  }
  
  .setting-group {
    margin-bottom: 20px;
  }
  
  .setting-label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 10px;
  }
  
  .theme-grid, .size-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
    gap: 8px;
  }
  
  .theme-btn, .size-btn {
    padding: 10px;
    border: 2px solid transparent;
    border-radius: 8px;
    background: var(--bg-cell);
    color: var(--text-primary);
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    transition: all 150ms ease;
  }
  
  .theme-btn.active, .size-btn.active {
    border-color: var(--accent);
    background: var(--bg-secondary);
  }
  
  .mode-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  
  .mode-btn {
    padding: 12px;
    border: 2px solid transparent;
    border-radius: 8px;
    background: var(--bg-cell);
    color: var(--text-primary);
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    text-align: left;
    transition: all 150ms ease;
  }
  
  .mode-btn.active {
    border-color: var(--accent);
    background: var(--bg-secondary);
  }
  
  .toggle-group {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .toggle {
    width: 52px;
    height: 28px;
    border-radius: 14px;
    border: none;
    background: var(--bg-cell);
    cursor: pointer;
    position: relative;
    transition: background 150ms ease;
    padding: 0;
  }
  
  .toggle.on {
    background: var(--accent);
  }
  
  .toggle-slider {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 22px;
    height: 22px;
    background: white;
    border-radius: 50%;
    transition: transform 150ms ease;
  }
  
  .toggle.on .toggle-slider {
    transform: translateX(24px);
  }
  
  .settings-footer {
    display: flex;
    gap: 10px;
    padding: 16px 20px;
    border-top: 1px solid var(--bg-cell);
  }
  
  .btn {
    flex: 1;
    padding: 12px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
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
  
  .btn-danger {
    background: var(--bg-cell);
    color: var(--text-primary);
  }
  
  .btn-danger:hover {
    background: var(--bg-secondary);
  }
</style>
