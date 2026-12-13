<script lang="ts">
  // Como os requisitos descem: leis e NRs → normas internacionais/ABNT → normas N- → especificação do projeto → campo.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const NIVEIS = [
    { t: 'Leis e NRs', d: 'obrigatórias para todos' },
    { t: 'ISA · IEC · API · ABNT', d: 'base técnica internacional e nacional' },
    { t: 'Normas Petrobras (N-)', d: 'adotam e completam as escolhas' },
    { t: 'Especificação do projeto', d: 'cita as N- e vira contrato' },
    { t: 'Instrumento no campo', d: 'montado e testado conforme tudo isso' },
  ]
  const relogio = usarTempo(4)
  const nivel = $derived(Math.floor(relogio.t / 1.6) % (NIVEIS.length + 1))
</script>

<svg viewBox="0 0 440 240" role="img" aria-label="Hierarquia de normas: das leis às normas Petrobras e ao projeto">
  {#each NIVEIS as n, i (n.t)}
    {@const w = 400 - i * 50}
    <rect x={220 - w / 2} y={10 + i * 44} width={w} height="36" rx="8" class="nivel" class:on={i < nivel} class:atual={i === nivel - 1} />
    <text x="220" y={26 + i * 44} class="tt">{n.t}</text>
    <text x="220" y={40 + i * 44} class="d">{n.d}</text>
  {/each}
  {#if nivel > 0 && nivel <= NIVEIS.length}
    <circle cx={220 + (400 - (nivel - 1) * 50) / 2 - 14} cy={28 + (nivel - 1) * 44} r="6" class="req" />
  {/if}
</svg>

<style>
  .nivel { fill: var(--superficie-2); stroke: var(--borda); stroke-width: 1.5; transition: all 0.3s; }
  .nivel.on { stroke: var(--destaque); }
  .nivel.atual { fill: var(--destaque-fundo); stroke-width: 3; }
  .tt { fill: var(--texto); font: 700 12px var(--fonte); text-anchor: middle; }
  .d { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .req { fill: var(--destaque); }
</style>
