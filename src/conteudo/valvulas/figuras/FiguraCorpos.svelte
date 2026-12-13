<script lang="ts">
  // Globo (movimento linear do obturador) e borboleta (disco que gira 90°), abrindo e fechando juntos.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(1.5)
  const ab = $derived(0.5 - 0.5 * Math.cos(relogio.t * 0.8)) // 0 a 1
</script>

<svg viewBox="0 0 440 200" role="img" aria-label="Válvula globo com obturador subindo e borboleta com disco girando">
  <!-- Globo -->
  <text x="110" y="16" class="tit">Globo: linear</text>
  <path d="M10 110 H60 Q70 70 110 70 Q150 70 160 110 H210 V150 H160 Q150 190 110 190 Q70 190 60 150 H10 Z" class="corpo" />
  <path d="M60 130 H100 V120 H120 V140 H160" class="septo" />
  <rect x="96" y={94 - ab * 20} width="28" height="20" rx="4" class="obt" />
  <line x1="110" y1={92 - ab * 26} x2="110" y2="30" class="haste" />
  <rect x="92" y="114" width="36" height="5" class="sede" />
  {#if ab > 0.05}
    <path d="M14 130 H90 Q110 {120 - ab * 20} 130 130 H206" class="fluxo" style:stroke-width={1 + ab * 7} />
  {/if}
  <text x="110" y="198" class="t">{Math.round(ab * 100)}% aberta</text>

  <!-- Borboleta -->
  <text x="330" y="16" class="tit">Borboleta: rotativa</text>
  <rect x="230" y="90" width="200" height="80" class="tubo" />
  <g transform="rotate({90 - ab * 90} 330 130)">
    <ellipse cx="330" cy="130" rx="6" ry="38" class="disco" />
  </g>
  <line x1="330" y1="90" x2="330" y2="40" class="haste" />
  {#if ab > 0.05}
    <path d="M234 116 H426 M234 144 H426" class="fluxo" style:stroke-width={1 + ab * 6} />
  {/if}
  <text x="330" y="198" class="t">{Math.round(ab * 90)}° de giro</text>
</svg>

<style>
  .tit { fill: var(--texto); font: 700 12px var(--fonte); text-anchor: middle; }
  .corpo, .tubo { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .septo { fill: none; stroke: var(--texto-2); stroke-width: 2; }
  .obt { fill: var(--texto); }
  .sede { fill: var(--texto-2); }
  .haste { stroke: var(--texto); stroke-width: 4; }
  .disco { fill: var(--texto); }
  .fluxo { fill: none; stroke: var(--fluido); opacity: 0.6; stroke-dasharray: 10 8; animation: correr 0.8s linear infinite; }
  .t { fill: var(--texto-2); font: 11px var(--fonte-mono); text-anchor: middle; }
  @keyframes correr { to { stroke-dashoffset: -18; } }
</style>
