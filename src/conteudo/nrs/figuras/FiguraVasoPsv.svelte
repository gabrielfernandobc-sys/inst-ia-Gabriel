<script lang="ts">
  // A pressão do vaso sobe; ao atingir a pressão de ajuste (≤ PMTA) a PSV abre, alivia e fecha de novo.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const PMTA = 20, AJUSTE = 19
  const relogio = usarTempo(5)
  const CICLO = 9
  const tc = $derived(relogio.t % CICLO)
  const p = $derived(tc < 5 ? 12 + (tc / 5) * 7.3 : Math.max(16.5, 19.3 - (tc - 5) * 1.3))
  const aberta = $derived(tc >= 5 && tc < 7)
  const ang = $derived(-120 + (p / 25) * 240)
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Vaso de pressão com manômetro e válvula de segurança abrindo ao atingir a pressão de ajuste">
  <rect x="60" y="60" width="160" height="120" rx="50" class="vaso" />
  <text x="140" y="125" class="t">vaso</text>
  <line x1="180" y1="60" x2="180" y2="40" class="bocal" />
  <path d="M170 40 h20 l-10 -14 Z" class="psv" class:aberta />
  <text x="200" y="34" class="t esq">PSV · ajuste {AJUSTE} bar</text>
  {#if aberta}{#each [0, 1, 2] as k (k)}<path d="M{176 + k * 4} 22 q{-6 + k * 6} -10 {-2 + k * 4} -20" class="jato" />{/each}{/if}
  <line x1="100" y1="60" x2="100" y2="44" class="bocal" />
  <g transform="translate(100 30)">
    <circle r="16" class="manometro" />
    <line x1="0" y1="0" x2="0" y2="-12" class="ponteiro" transform="rotate({ang})" />
  </g>
  <g transform="translate(260 50)">
    <rect width="160" height="120" rx="8" class="painel" />
    <text x="80" y="22" class="t">pressão</text>
    <text x="80" y="50" class="v" class:alerta={aberta}>{p.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} bar</text>
    <text x="80" y="76" class="t">PMTA {PMTA} bar</text>
    <text x="80" y="100" class="t" class:alerta={aberta}>{aberta ? 'PSV aliviando' : 'PSV fechada'}</text>
  </g>
</svg>

<style>
  .vaso { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .bocal { stroke: var(--texto-2); stroke-width: 6; }
  .psv { fill: var(--perigo); transition: transform 0.3s; transform-origin: 180px 40px; }
  .psv.aberta { transform: translateY(-3px); }
  .jato { fill: none; stroke: var(--p-gas); stroke-width: 3; stroke-linecap: round; }
  .manometro { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 2; }
  .ponteiro { stroke: var(--perigo); stroke-width: 2; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .v { fill: var(--texto); font: 700 18px var(--fonte-mono); text-anchor: middle; }
  .alerta { fill: var(--perigo); font-weight: 700; }
</style>
