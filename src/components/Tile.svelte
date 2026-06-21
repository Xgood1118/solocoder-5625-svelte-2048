<script>
  export let tile
  export let cellSize
  export let gap
  
  $: tileSize = cellSize
  $: left = tile.col * (cellSize + gap)
  $: top = tile.row * (cellSize + gap)
  $: valueClass = tile.value <= 2048 ? tile.value : 'super'
  $: fontSize = tile.value < 100 ? cellSize * 0.45 : tile.value < 1000 ? cellSize * 0.38 : cellSize * 0.3
</script>

<div
  class="tile tile-{valueClass}"
  class:tile-new={tile.isNew}
  class:tile-merged={tile.isMerged}
  style="
    width: {tileSize}px;
    height: {tileSize}px;
    left: {left}px;
    top: {top}px;
    font-size: {fontSize}px;
  "
>
  {tile.value}
</div>

<style>
  .tile {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    border-radius: 6px;
    transition: left 200ms ease-in-out, top 200ms ease-in-out;
    z-index: 10;
    line-height: 1;
  }
  
  .tile-new {
    animation: appear 200ms ease-in-out;
  }
  
  .tile-merged {
    animation: pop 200ms ease-in-out;
    z-index: 20;
  }
  
  @keyframes appear {
    0% { opacity: 0; transform: scale(0); }
    100% { opacity: 1; transform: scale(1); }
  }
  
  @keyframes pop {
    0% { transform: scale(1); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }
  
  .tile-2 { background: var(--tile-2-bg); color: var(--tile-2-text); }
  .tile-4 { background: var(--tile-4-bg); color: var(--tile-4-text); }
  .tile-8 { background: var(--tile-8-bg); color: var(--tile-8-text); }
  .tile-16 { background: var(--tile-16-bg); color: var(--tile-16-text); }
  .tile-32 { background: var(--tile-32-bg); color: var(--tile-32-text); }
  .tile-64 { background: var(--tile-64-bg); color: var(--tile-64-text); }
  .tile-128 { background: var(--tile-128-bg); color: var(--tile-128-text); }
  .tile-256 { background: var(--tile-256-bg); color: var(--tile-256-text); }
  .tile-512 { background: var(--tile-512-bg); color: var(--tile-512-text); }
  .tile-1024 { background: var(--tile-1024-bg); color: var(--tile-1024-text); }
  .tile-2048 { background: var(--tile-2048-bg); color: var(--tile-2048-text); box-shadow: 0 0 30px 10px var(--tile-2048-bg); }
  .tile-super { background: var(--tile-super-bg); color: var(--tile-super-text); }
</style>
