<script lang="ts">
  // Esquema animado do sistema de amostragem com fast loop.
</script>

<svg viewBox="0 0 520 190" role="img" aria-label="Sistema de amostragem: tomada na tubulação, fast loop, condicionamento, analisador no abrigo e retorno">
  <rect x="10" y="150" width="500" height="18" class="tubo" />
  <text x="30" y="182" class="t">tubulação de processo</text>
  <!-- tomada e retorno -->
  <path id="ida" d="M80 150 V40 H330" class="linha" />
  <path d="M330 40 H380 V150" class="linha" />
  <text x="220" y="32" class="t">fast loop (alta vazão)</text>
  <!-- derivação -->
  <path d="M300 40 V70" class="linha fina" />
  <rect x="270" y="70" width="60" height="34" rx="4" class="caixa" />
  <text x="300" y="91" class="t">filtro / PCV</text>
  <path d="M330 87 H400" class="linha fina" />
  <rect x="400" y="60" width="100" height="70" rx="6" class="abrigo" />
  <text x="450" y="80" class="t">abrigo</text>
  <rect x="420" y="88" width="60" height="30" rx="4" class="caixa an" />
  <text x="450" y="107" class="t forte">AT</text>
  <path d="M450 130 V150" class="linha fina" />
  {#each [0, 1, 2, 3, 4] as i (i)}
    <circle r="3.5" class="gota"><animateMotion dur="2.5s" begin="{i * 0.5}s" repeatCount="indefinite" path="M80 150 V40 H380 V150" /></circle>
  {/each}
  {#each [0, 1] as i (i)}
    <circle r="2.5" class="gota2"><animateMotion dur="4s" begin="{i * 2}s" repeatCount="indefinite" path="M300 40 V87 H450 V150" /></circle>
  {/each}
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .tubo { fill: color-mix(in srgb, var(--p-diesel) 30%, var(--superficie)); stroke: var(--tubo); stroke-width: 2; }
  .linha { fill: none; stroke: var(--tubo); stroke-width: 5; }
  .linha.fina { stroke-width: 3; }
  .caixa { fill: var(--superficie); stroke: var(--texto-2); }
  .an { stroke: var(--destaque); stroke-width: 2; }
  .abrigo { fill: var(--superficie-2); stroke: var(--texto-2); stroke-dasharray: 4 3; }
  .t { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .t.forte { fill: var(--texto); font: 700 11px var(--fonte-mono); }
  .gota { fill: var(--p-diesel); }
  .gota2 { fill: var(--destaque); }
</style>
