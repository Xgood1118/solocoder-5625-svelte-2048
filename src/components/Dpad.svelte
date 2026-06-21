<script>
  import { createEventDispatcher } from 'svelte'
  
  export let disabled = false
  
  const dispatch = createEventDispatcher()
  
  function handleClick(direction) {
    if (disabled) return
    dispatch('move', { direction })
  }
</script>

<div class="dpad">
  <button class="dpad-btn dpad-up" on:click={() => handleClick('up')} disabled={disabled}>
    ↑
  </button>
  <div class="dpad-row">
    <button class="dpad-btn dpad-left" on:click={() => handleClick('left')} disabled={disabled}>
      ←
    </button>
    <button class="dpad-btn dpad-down" on:click={() => handleClick('down')} disabled={disabled}>
      ↓
    </button>
    <button class="dpad-btn dpad-right" on:click={() => handleClick('right')} disabled={disabled}>
      →
    </button>
  </div>
</div>

<style>
  .dpad {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    margin-top: 12px;
  }
  
  .dpad-row {
    display: flex;
    gap: 4px;
  }
  
  .dpad-btn {
    width: 56px;
    height: 56px;
    border: none;
    border-radius: 10px;
    background: var(--btn-bg);
    color: var(--btn-text);
    font-size: 24px;
    font-weight: bold;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 100ms ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
  
  .dpad-btn:hover:not(:disabled) {
    background: var(--btn-hover);
  }
  
  .dpad-btn:active:not(:disabled) {
    transform: scale(0.92);
  }
  
  .dpad-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
