<script lang="ts">
  // Caldeira com nível de água oscilando; abaixo do nível baixo-baixo o intertravamento corta o combustível.
  let t = $state(0)
  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 0; return }
    let id = 0
    const ini = performance.now()
    const loop = (a: number) => { t = ((a - ini) / 1000) % 10; id = requestAnimationFrame(loop) }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  })
  const nivel = $derived(t < 5 ? 60 - t * 9 : 15 + (t - 5) * 9)
  const trip = $derived(nivel < 25)
</script>

<svg viewBox="0 0 320 190" role="img" aria-label="Caldeira com controle de nível e intertravamento de nível baixo-baixo cortando o combustível">
  <rect x="60" y="30" width="160" height="90" rx="40" class="tambor" />
  <clipPath id="clip-cald"><rect x="60" y="30" width="160" height="90" rx="40" /></clipPath>
  <rect x="60" y={120 - nivel * 0.9} width="160" height={nivel * 0.9} class="agua" clip-path="url(#clip-cald)" />
  <line x1="56" y1={120 - 25 * 0.9} x2="224" y2={120 - 25 * 0.9} class="lim" />
  <text x="228" y={120 - 25 * 0.9 + 3} class="rot">LSLL</text>
  <text x="140" y="80" class="val">{nivel.toFixed(0)}%</text>
  <!-- queimador -->
  <rect x="100" y="140" width="80" height="14" class="queimador" />
  {#if !trip}
    <path d="M115 140 q8 -22 16 0 Z M135 140 q8 -28 16 0 Z M155 140 q8 -22 16 0 Z" class="chama" />
  {/if}
  <text x="140" y="172" class="estado" class:trip>{trip ? 'TRIP: combustível cortado' : 'Queimando'}</text>
  <circle cx="270" cy="60" r="18" class="balao" />
  <text x="270" y="58" class="l">LT</text>
  <text x="270" y="70" class="n">001</text>
  <line x1="220" y1="60" x2="252" y2="60" class="imp" />
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .tambor { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .agua { fill: var(--fluido); opacity: 0.6; }
  .lim { stroke: var(--perigo); stroke-dasharray: 5 4; }
  .rot { fill: var(--perigo); font: 700 10px var(--fonte-mono); }
  .val { fill: var(--texto); font: 700 16px var(--fonte-mono); text-anchor: middle; }
  .queimador { fill: var(--superficie); stroke: var(--texto-2); }
  .chama { fill: var(--p-quente); }
  .estado { fill: var(--ok); font: 700 12px var(--fonte); text-anchor: middle; }
  .estado.trip { fill: var(--perigo); }
  .balao { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .n { fill: var(--texto-2); font: 9px var(--fonte-mono); text-anchor: middle; }
  .imp { stroke: var(--texto-2); stroke-width: 1.5; }
</style>
