<script lang="ts">
  // Interface água/óleo subindo e descendo: o empuxo no deslocador muda e o transmissor lê a interface.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(1.5)
  const inter = $derived(0.5 + 0.35 * Math.sin(relogio.t * 0.5)) // fração da altura do deslocador submersa em água
  // empuxo relativo: óleo (0,8) + água (1,0) na parte de baixo
  const empuxo = $derived(0.8 * (1 - inter) + 1.0 * inter)
  const yTopo = 40, yFundo = 190
  const yInter = $derived(yFundo - 20 - inter * 110)
</script>

<svg viewBox="0 0 420 210" role="img" aria-label="Vaso separador com interface água e óleo e deslocador medindo pelo empuxo">
  <rect x="40" y={yTopo} width="200" height={yFundo - yTopo} rx="10" class="vaso" />
  <rect x="42" y={yTopo + 2} width="196" height={yInter - yTopo - 2} class="oleo" />
  <rect x="42" y={yInter} width="196" height={yFundo - yInter - 2} class="agua" />
  <path d="M42 {yInter} q24 -3 49 0 t49 0 t49 0 t49 0" class="borda-int" />
  <text x="70" y={yTopo + 24} class="t">óleo (ρ 0,8)</text>
  <text x="70" y={yFundo - 10} class="t">água (ρ 1,0)</text>
  <line x1="150" y1="20" x2="150" y2="60" class="haste" />
  <rect x="140" y="60" width="20" height="110" rx="8" class="deslocador" />
  <line x1="190" y1="140" x2="190" y2={140 - empuxo * 70} class="empuxo" />
  <path d="M184 {146 - empuxo * 70} l6 -8 6 8" class="ponta" />
  <text x="198" y={130 - empuxo * 40} class="t e">empuxo</text>
  <g transform="translate(280 50)">
    <rect width="120" height="110" rx="8" class="painel" />
    <text x="60" y="22" class="t c">interface</text>
    <rect x="45" y="32" width="30" height="60" rx="4" class="barra" />
    <rect x="45" y={92 - inter * 60} width="30" height={inter * 60} rx="4" class="barra-agua" />
    <text x="60" y="104" class="v">{Math.round(inter * 100)}%</text>
  </g>
</svg>

<style>
  .vaso { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .oleo { fill: var(--p-nafta); opacity: 0.4; }
  .agua { fill: var(--fluido); opacity: 0.45; }
  .borda-int { fill: none; stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .haste { stroke: var(--texto); stroke-width: 2; }
  .deslocador { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .empuxo, .ponta { stroke: var(--ok); stroke-width: 3; fill: none; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .barra { fill: var(--superficie-2); }
  .barra-agua { fill: var(--fluido); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); }
  .t.c { text-anchor: middle; }
  .t.e { fill: var(--ok); font-weight: 700; }
  .v { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
</style>
