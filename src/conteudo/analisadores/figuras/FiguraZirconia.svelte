<script lang="ts">
  // Sonda de zircônia: íons de oxigênio atravessam a cerâmica aquecida do lado com mais O₂ (ar) para o com menos (gás).
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(2)
  const o2 = $derived(3 + 2.5 * Math.sin(relogio.t * 0.4)) // % no gás de combustão
  // Nernst: E = (RT/4F)·ln(20,9/O2), a ~700 °C ≈ 48,2 mV × log10
  const mv = $derived(48.2 * Math.log10(20.9 / o2))
  const ions = $derived(Array.from({ length: 8 }, (_, k) => ({ k, y: 60 + (k % 4) * 30, x: 230 - ((relogio.t * (0.6 + 0.1 * (k % 3)) * 40 + k * 17) % 60) })))
</script>

<svg viewBox="0 0 440 200" role="img" aria-label="Célula de zircônia: íons de oxigênio atravessam a cerâmica e geram tensão conforme a diferença de oxigênio">
  <rect x="20" y="40" width="170" height="130" class="gas" />
  <text x="105" y="30" class="t">gás de combustão: {o2.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}% O₂</text>
  <rect x="200" y="40" width="40" height="130" class="zr" />
  <text x="220" y="186" class="t">ZrO₂ ~700 °C</text>
  <rect x="250" y="40" width="170" height="130" class="ar" />
  <text x="335" y="30" class="t">ar de referência: 20,9% O₂</text>
  {#each ions as i (i.k)}<circle cx={i.x} cy={i.y} r="4" class="ion" />{/each}
  <text x="220" y="56" class="mini">O²⁻ ←</text>
  <g transform="translate(290 80)">
    <rect width="100" height="50" rx="8" class="painel" />
    <text x="50" y="20" class="t">tensão</text>
    <text x="50" y="40" class="v">{mv.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mV</text>
  </g>
  {#each [0, 1, 2, 3, 4] as k (k)}<circle cx={40 + k * 30} cy={90 + (k % 2) * 30} r={3 + (o2 / 6) * 2} class="o2" />{/each}
</svg>

<style>
  .gas { fill: color-mix(in srgb, var(--p-gas) 30%, transparent); stroke: var(--borda); }
  .ar { fill: color-mix(in srgb, var(--fluido) 15%, transparent); stroke: var(--borda); }
  .zr { fill: var(--p-querosene); }
  .ion { fill: var(--perigo); }
  .o2 { fill: var(--fluido); opacity: 0.7; transition: r 0.3s; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .mini { fill: var(--texto); font: 700 10px var(--fonte); text-anchor: middle; }
  .v { fill: var(--texto); font: 700 14px var(--fonte-mono); text-anchor: middle; }
</style>
