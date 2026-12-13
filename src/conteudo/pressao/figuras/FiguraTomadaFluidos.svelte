<script lang="ts">
  // Gás: transmissor acima, o condensado escorre de volta. Líquido: transmissor abaixo, a bolha sobe de volta.
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Em gás o transmissor fica acima da tomada e o condensado volta ao tubo; em líquido fica abaixo e as bolhas voltam ao tubo">
  <!-- Gás -->
  <text x="110" y="16" class="tit">Gás: transmissor acima</text>
  <line x1="10" y1="160" x2="210" y2="160" class="tubo gas" />
  <line x1="110" y1="152" x2="110" y2="70" class="imp" />
  <rect x="88" y="40" width="44" height="30" rx="5" class="tx" />
  <text x="110" y="60" class="l">PT</text>
  {#each [0, 1.3, 2.6] as atraso (atraso)}
    <circle cx="110" r="4" class="gota">
      <animate attributeName="cy" values="74;160" dur="3.9s" begin="{atraso}s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" dur="3.9s" begin="{atraso}s" repeatCount="indefinite" />
    </circle>
  {/each}
  <text x="122" y="118" class="nota">condensado volta</text>

  <!-- Líquido -->
  <text x="330" y="16" class="tit">Líquido: transmissor abaixo</text>
  <line x1="230" y1="70" x2="430" y2="70" class="tubo liq" />
  <path d="M330 78 V150" class="imp cheio" />
  <rect x="308" y="150" width="44" height="30" rx="5" class="tx" />
  <text x="330" y="170" class="l">PT</text>
  {#each [0, 1.5] as atraso (atraso)}
    <circle cx="330" r="4.5" class="bolha">
      <animate attributeName="cy" values="146;72" dur="3s" begin="{atraso}s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" dur="3s" begin="{atraso}s" repeatCount="indefinite" />
    </circle>
  {/each}
  <text x="342" y="118" class="nota">bolha volta</text>
</svg>

<style>
  .tit { fill: var(--texto); font: 700 12px var(--fonte); text-anchor: middle; }
  .tubo { stroke-width: 16; }
  .gas { stroke: var(--p-gas); }
  .liq { stroke: var(--fluido); }
  .imp { stroke: var(--texto-2); stroke-width: 6; }
  .imp.cheio { stroke: var(--fluido); opacity: 0.7; }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .l { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .gota { fill: var(--fluido); }
  .bolha { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .nota { fill: var(--texto-2); font: 11px var(--fonte); }
</style>
