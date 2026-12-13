<script lang="ts">
  // Votação 2oo3 em cenários: falha espúria de um sensor não derruba; demanda real com um sensor falho ainda atua.
  import { usarTempo } from '../../../lib/tempo.svelte'

  type Est = 'ok' | 'trip' | 'falho'
  const CENARIOS: { nome: string; s: Est[]; demanda: boolean }[] = [
    { nome: 'Operação normal', s: ['ok', 'ok', 'ok'], demanda: false },
    { nome: 'Um sensor indica trip sem motivo (falha segura)', s: ['trip', 'ok', 'ok'], demanda: false },
    { nome: 'Demanda real: pressão alta', s: ['trip', 'trip', 'trip'], demanda: true },
    { nome: 'Demanda real com um sensor em falha oculta', s: ['falho', 'trip', 'trip'], demanda: true },
  ]
  const relogio = usarTempo(0)
  const c = $derived(CENARIOS[Math.floor(relogio.t / 3) % CENARIOS.length])
  const votos = $derived(c.s.filter((x) => x === 'trip').length)
  const atua = $derived(votos >= 2)
  const ROT: Record<Est, string> = { ok: 'normal', trip: 'TRIP', falho: 'travado' }
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Lógica 2 de 3: três transmissores, votação e válvula de bloqueio">
  {#each c.s as s, i (i)}
    <g transform="translate(20 {24 + i * 60})">
      <circle cx="24" cy="20" r="20" class="sensor {s}" />
      <text x="24" y="24" class="l">PT{i + 1}</text>
      <text x="54" y="24" class="t esq {s}">{ROT[s]}</text>
      <line x1="110" y1="20" x2="190" y2={86 - 24 - i * 60 + 20 + 24} class="sinal" class:ativo={s === 'trip'} />
    </g>
  {/each}
  <rect x="210" y="70" width="80" height="60" rx="8" class="logica" class:atua />
  <text x="250" y="96" class="l">2oo3</text>
  <text x="250" y="116" class="t">{votos} de 3</text>
  <line x1="290" y1="100" x2="340" y2="100" class="sinal" class:ativo={atua} />
  <path d="M340 90 l16 10 -16 10 Z M372 90 l-16 10 16 10 Z" class="sdv" class:fechada={atua} />
  <text x="356" y="130" class="t">{atua ? 'SDV fechada' : 'SDV aberta'}</text>
  <rect x="10" y="190" width="420" height="26" rx="6" class="faixa" />
  <text x="220" y="207" class="legenda">{c.nome}</text>
</svg>

<style>
  .sensor { fill: var(--superficie); stroke: var(--ok); stroke-width: 2.5; transition: all 0.3s; }
  .sensor.trip { stroke: var(--perigo); fill: color-mix(in srgb, var(--perigo) 20%, var(--superficie)); }
  .sensor.falho { stroke: var(--texto-2); stroke-dasharray: 4 3; }
  .l { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .t.trip { fill: var(--perigo); font-weight: 700; }
  .sinal { stroke: var(--borda); stroke-width: 2; stroke-dasharray: 5 4; }
  .sinal.ativo { stroke: var(--perigo); stroke-width: 3; }
  .logica { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .logica.atua { stroke: var(--perigo); }
  .sdv { fill: var(--superficie-2); stroke: var(--ok); stroke-width: 2; }
  .sdv.fechada { fill: var(--perigo); stroke: var(--perigo); }
  .faixa { fill: var(--superficie); stroke: var(--borda); }
  .legenda { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
</style>
