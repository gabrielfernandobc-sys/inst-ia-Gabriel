<script lang="ts">
  // Pt100: a resistência da platina cresce com a temperatura (R ≈ 100 · (1 + 0,00385 · T)).
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(2)
  const T = $derived(150 + 140 * Math.sin(relogio.t * 0.5))
  const R = $derived(100 * (1 + 0.00385 * T))
  const espiras = Array.from({ length: 6 }, (_, i) => i)
  const f = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
</script>

<svg viewBox="0 0 420 200" role="img" aria-label="Elemento Pt100 aquecendo e a resistência aumentando com a temperatura">
  <rect x="30" y="70" width="190" height="50" rx="25" class="bainha" />
  <rect x="30" y="70" width="190" height="50" rx="25" class="calor" style:opacity={T / 400} />
  <path d={"M64 95 " + espiras.map((i) => `q6 -14 12 0 q6 14 12 0`).join(' ')} class="fio" />
  <line x1="220" y1="88" x2="300" y2="88" class="cabo" />
  <line x1="220" y1="102" x2="300" y2="102" class="cabo" />
  <text x="125" y="56" class="t">fio de platina</text>
  <text x="125" y="146" class="v">{f(T)} °C</text>
  <g transform="translate(300 55)">
    <rect width="100" height="80" rx="8" class="painel" />
    <text x="50" y="26" class="t">resistência</text>
    <text x="50" y="54" class="v">{f(R)} Ω</text>
  </g>
  <text x="210" y="186" class="t">0 °C → 100 Ω · 100 °C → 138,5 Ω</text>
</svg>

<style>
  .bainha { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .calor { fill: var(--p-quente); }
  .fio { fill: none; stroke: var(--texto); stroke-width: 2; }
  .cabo { stroke: var(--texto-2); stroke-width: 3; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .v { fill: var(--texto); font: 700 15px var(--fonte-mono); text-anchor: middle; }
</style>
