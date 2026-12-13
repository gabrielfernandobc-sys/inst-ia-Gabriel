<script lang="ts">
  // O nível sobe e desce; a pressão no fundo acompanha (ΔP = ρ·g·h) e o transmissor converte em nível.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(2)
  const H = 4 // m
  const nivel = $derived(0.5 + 0.4 * Math.sin(relogio.t * 0.6)) // fração
  const h = $derived(nivel * H)
  const dp = $derived(0.8 * 9.81 * h) // kPa, densidade 0,8
  const f = (n: number, c = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<svg viewBox="0 0 420 205" role="img" aria-label="Tanque com nível variando e transmissor de pressão diferencial no fundo">
  <rect x="90" y="20" width="130" height="180" rx="6" class="tanque" />
  <rect x="92" y={198 - nivel * 176} width="126" height={nivel * 176} class="liq" />
  <path d="M92 {198 - nivel * 176} q16 -4 31.5 0 t31.5 0 t31.5 0 t31.5 0" class="onda" />
  <line x1="80" y1="198" x2="80" y2={198 - nivel * 176} class="cota" />
  <text x="74" y={202 - nivel * 88} class="t esq">h = {f(h, 2)} m</text>
  <path d="M220 190 H258 V184" class="imp" />
  <rect x="236" y="160" width="44" height="24" rx="4" class="tx" />
  <text x="258" y="176" class="l">LT</text>
  <text x="258" y="198" class="t">baixa: atmosfera</text>
  <g transform="translate(300 40)">
    <rect width="100" height="150" rx="8" class="painel" />
    <text x="50" y="22" class="t">ΔP medido</text>
    <rect x="35" y="32" width="30" height="100" rx="4" class="barra" />
    <rect x="35" y={132 - (dp / 31.4) * 100} width="30" height={(dp / 31.4) * 100} rx="4" class="barra-cheia" />
    <text x="50" y="146" class="v">{f(dp)} kPa</text>
  </g>
  <text x="155" y="13" class="t">ΔP = ρ · g · h (ρ = 800 kg/m³)</text>
</svg>

<style>
  .tanque { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .liq { fill: var(--p-diesel); opacity: 0.55; }
  .onda { fill: none; stroke: var(--p-diesel); stroke-width: 2; }
  .cota { stroke: var(--destaque); stroke-width: 2; }
  .imp { fill: none; stroke: var(--texto-2); stroke-width: 4; }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .l { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .barra { fill: var(--superficie-2); }
  .barra-cheia { fill: var(--fluido); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: end; fill: var(--destaque); font-weight: 700; }
  .v { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
</style>
