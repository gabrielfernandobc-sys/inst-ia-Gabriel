<script lang="ts">
  // O mesmo tag percorre os documentos do projeto; em cada um, faixa e ação precisam bater.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const DOCS = ['P&ID', 'Lista de instrumentos', 'Folha de dados', 'Diagrama de malha', 'Típico de instalação', 'Configuração do SDCD']
  const relogio = usarTempo(8)
  const n = $derived(Math.floor(relogio.t / 1.4) % (DOCS.length + 2))
  const pos = (i: number) => ({ x: 20 + (i % 3) * 140, y: 30 + Math.floor(i / 3) * 90 })
  const atual = $derived(Math.min(n, DOCS.length - 1))
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Tag FT-12101 conferido em seis documentos do projeto">
  {#each DOCS as d, i (d)}
    {@const p = pos(i)}
    <g transform="translate({p.x} {p.y})">
      <path d="M0 0 H100 L120 20 V70 H0 Z" class="doc" class:ok={i < n} />
      <text x="60" y="24" class="d">{d}</text>
      <text x="60" y="44" class="tag">FT-12101</text>
      <text x="60" y="60" class="f">0–250 m³/h</text>
      {#if i < n}<text x="110" y="64" class="check">✓</text>{/if}
    </g>
  {/each}
  {#if n < DOCS.length}
    {@const p = pos(atual)}
    <rect x={p.x - 4} y={p.y - 4} width="128" height="78" rx="6" class="lupa" />
  {/if}
  <text x="220" y="214" class="t">{n >= DOCS.length ? 'Tudo confere: faixa, unidade e ação iguais em todos os documentos' : `Conferindo: ${DOCS[atual]}`}</text>
</svg>

<style>
  .doc { fill: var(--superficie-2); stroke: var(--borda); stroke-width: 1.5; transition: all 0.3s; }
  .doc.ok { stroke: var(--ok); }
  .d { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .tag { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .f { fill: var(--texto-2); font: 10px var(--fonte-mono); text-anchor: middle; }
  .check { fill: var(--ok); font: 700 14px var(--fonte); text-anchor: middle; }
  .lupa { fill: none; stroke: var(--destaque); stroke-width: 3; }
  .t { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
</style>
