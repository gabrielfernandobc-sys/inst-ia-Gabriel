<script lang="ts">
  // Ciclo de alívio de uma PSV: pressão sobe, abre no set, cai até o fechamento (blowdown). Loop de 8 s.
  let t = $state(0)
  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 3.5; return }
    let id = 0
    const inicio = performance.now()
    const loop = (agora: number) => {
      t = ((agora - inicio) / 1000) % 8
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  })
  // pressão em % do set: sobe 80→103 (0–3.5 s), alivia 103→93 (3.5–6 s), volta a 80 (6–8 s)
  const p = $derived(t < 3.5 ? 80 + (t / 3.5) * 23 : t < 6 ? 103 - ((t - 3.5) / 2.5) * 10 : 93 - ((t - 6) / 2) * 13)
  const aberta = $derived(t >= 3.2 && t < 6)
</script>

<svg viewBox="0 0 400 200" role="img" aria-label="Vaso com PSV aliviando para a tocha quando a pressão atinge o ajuste">
  <rect x="40" y="60" width="90" height="120" rx="30" class="vaso" />
  <clipPath id="clip-psv"><rect x="40" y="60" width="90" height="120" rx="30" /></clipPath>
  <rect x="40" y={180 - (p - 70) * 3} width="90" height={(p - 70) * 3} clip-path="url(#clip-psv)" class="pressao" style:opacity={0.3 + (p - 80) / 40} />
  <text x="85" y="125" class="valor">{p.toFixed(0)}%</text>
  <text x="85" y="140" class="rot">do set</text>
  <line x1="85" y1="60" x2="85" y2="40" class="tubo" />
  <!-- PSV -->
  <path d="M75 40 l10 -16 l10 16 Z" class="psv" class:aberta />
  <rect x="80" y="4" width="10" height="20" class="mola" />
  <line x1="95" y1="30" x2="330" y2="30" class="tubo" />
  <text x="210" y="22" class="rot">coletor de alívio → tocha</text>
  {#if aberta}
    {#each [0, 1, 2, 3] as i (i)}
      <circle r="4" class="gas"><animateMotion dur="1s" begin="{i * 0.25}s" repeatCount="indefinite" path="M95 30 H330" /></circle>
    {/each}
  {/if}
  <path d="M330 30 V80" class="tubo" />
  <path d="M322 80 q8 -24 16 0 q-8 -12 -16 0Z" class="chama" class:forte={aberta} />
  <text x="160" y="120" class="estado" class:aberta>{aberta ? 'PSV ABERTA: aliviando' : p > 95 ? 'pressão subindo…' : 'PSV fechada'}</text>
  <text x="160" y="140" class="rot inicio">abre a 100% do set · fecha ~93% (blowdown)</text>
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .vaso { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .pressao { fill: var(--perigo); }
  .valor { fill: var(--texto); font: 700 16px var(--fonte-mono); text-anchor: middle; }
  .rot { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .tubo { stroke: var(--tubo); stroke-width: 6; fill: none; }
  .psv { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .psv.aberta { fill: var(--perigo); }
  .mola { fill: none; stroke: var(--texto-2); }
  .gas { fill: var(--p-gas); }
  .chama { fill: var(--destaque); transform-origin: 330px 80px; transition: transform 0.3s; }
  .chama.forte { transform: scale(2.2); fill: var(--p-quente); }
  .estado { fill: var(--texto); font: 700 13px var(--fonte); }
  .inicio { text-anchor: start; }
  .estado.aberta { fill: var(--perigo); }
</style>
