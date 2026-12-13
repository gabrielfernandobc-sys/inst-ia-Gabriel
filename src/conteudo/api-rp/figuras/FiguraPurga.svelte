<script lang="ts">
  // Partida segura de forno: purga com ar até o gás sair, depois piloto, depois queimador principal.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const FASES = [
    { nome: '1. Purga: o ventilador troca o ar da câmara', dur: 5 },
    { nome: '2. Teste das válvulas de bloqueio e piloto aceso', dur: 3 },
    { nome: '3. Chama do piloto confirmada pelo detector (BSL)', dur: 2.5 },
    { nome: '4. Queimador principal liberado', dur: 3.5 },
  ]
  const TOTAL = FASES.reduce((s, f) => s + f.dur, 0)
  const relogio = usarTempo(9)
  const estado = $derived.by(() => {
    let r = relogio.t % TOTAL
    for (let i = 0; i < FASES.length; i++) { if (r < FASES[i].dur) return { i, p: r / FASES[i].dur }; r -= FASES[i].dur }
    return { i: 0, p: 0 }
  })
  const gas = $derived(estado.i === 0 ? Math.max(0, 1 - estado.p * 1.2) : 0)
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Sequência de partida do forno: purga, piloto, confirmação de chama e queimador principal">
  <rect x="120" y="30" width="200" height="140" rx="8" class="camara" />
  <rect x="122" y="32" width="196" height="136" rx="6" class="gas" style:opacity={gas * 0.6} />
  {#if estado.i === 0}
    {#each [0, 1, 2, 3] as k (k)}
      <path d="M{80 + ((estado.p * 300 + k * 60) % 240)} {60 + k * 28} h18" class="ar" />
    {/each}
  {/if}
  <rect x="40" y="70" width="50" height="40" rx="6" class="vent" class:on={estado.i === 0} />
  <text x="65" y="95" class="t">ar</text>
  {#if estado.i >= 1}<path d="M190 168 q-4 -10 0 -18 q4 8 0 18" class="piloto" />{/if}
  {#if estado.i >= 3}{#each [0, 1, 2] as k (k)}<path d="M{230 + k * 25} 168 q-8 -26 0 -46 q8 20 0 46" class="chama" />{/each}{/if}
  <circle cx="300" cy="140" r="8" class="bsl" class:on={estado.i >= 2} />
  <text x="300" y="125" class="t">BSL</text>
  <text x="220" y="20" class="t">câmara de combustão {estado.i === 0 ? `· gás residual ${Math.round(gas * 100)}%` : ''}</text>
  <rect x="10" y="186" width="420" height="26" rx="6" class="faixa" />
  <text x="220" y="203" class="legenda">{FASES[estado.i].nome}</text>
</svg>

<style>
  .camara { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .gas { fill: var(--perigo); }
  .ar { stroke: var(--fluido); stroke-width: 3; stroke-linecap: round; }
  .vent { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 2; }
  .vent.on { stroke: var(--fluido); }
  .piloto { fill: var(--p-nafta); }
  .chama { fill: var(--p-quente); }
  .bsl { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 2; }
  .bsl.on { fill: var(--ok); stroke: var(--ok); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .faixa { fill: var(--superficie); stroke: var(--borda); }
  .legenda { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
</style>
