<script lang="ts">
  // O carimbo do documento muda de revisão; só a revisão vigente deve ir para o campo.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const REVS = [
    { rev: '0', status: 'Para comentários', cor: 'var(--texto-2)' },
    { rev: 'A', status: 'Aprovado para construção', cor: 'var(--destaque)' },
    { rev: 'B', status: 'Revisado: faixa do FT alterada', cor: 'var(--destaque)' },
    { rev: 'C', status: 'Conforme construído (as built)', cor: 'var(--ok)' },
  ]
  const relogio = usarTempo(6)
  const i = $derived(Math.floor(relogio.t / 2.2) % REVS.length)
</script>

<svg viewBox="0 0 440 200" role="img" aria-label="Carimbo de documento com a revisão e o status mudando">
  {#each REVS as _, k (k)}
    <rect x={30 + k * 8} y={20 + k * 6} width="260" height="150" rx="4" class="folha" class:antiga={k < i} style:opacity={k <= i ? 1 : 0} />
  {/each}
  <g transform="translate({30 + i * 8} {20 + i * 6})">
    <line x1="20" y1="30" x2="200" y2="30" class="linha" />
    <line x1="20" y1="45" x2="160" y2="45" class="linha" />
    <line x1="20" y1="60" x2="180" y2="60" class="linha" />
    <rect x="68" y="88" width="186" height="58" class="carimbo" />
    <text x="76" y="106" class="c">DE-1200-INS-0101 (exemplo)</text>
    <text x="76" y="124" class="c">Rev. <tspan class="rev" style:fill={REVS[i].cor}>{REVS[i].rev}</tspan></text>
    <text x="76" y="140" class="c">{REVS[i].status}</text>
  </g>
  <text x="380" y="90" class="t">use sempre</text>
  <text x="380" y="106" class="t">a revisão</text>
  <text x="380" y="122" class="t">vigente</text>
</svg>

<style>
  .folha { fill: var(--superficie); stroke: var(--borda); transition: opacity 0.4s; }
  .folha.antiga { fill: var(--superficie-2); }
  .linha { stroke: var(--borda); stroke-width: 3; }
  .carimbo { fill: var(--superficie-2); stroke: var(--texto-2); }
  .c { fill: var(--texto); font: 9px var(--fonte-mono); }
  .rev { font-weight: 700; font-size: 13px; }
  .t { fill: var(--texto-2); font: 12px var(--fonte); text-anchor: middle; }
</style>
