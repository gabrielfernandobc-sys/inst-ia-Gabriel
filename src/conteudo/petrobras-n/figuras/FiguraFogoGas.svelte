<script lang="ts">
  // Vazamento de gás: a nuvem cresce, o detector alarma em 20% do LIE e o sistema fecha a SDV em 40%.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(6)
  const CICLO = 10
  const tc = $derived(relogio.t % CICLO)
  const lie = $derived(tc < 1 ? 0 : Math.min(60, (tc - 1) * 10)) // % do LIE no detector
  const alarme = $derived(lie >= 20)
  const trip = $derived(lie >= 40)
  const raio = $derived(10 + lie * 1.4)
</script>

<svg viewBox="0 0 440 210" role="img" aria-label="Vazamento de gás detectado: alarme em 20% do LIE e fechamento da válvula de bloqueio em 40%">
  <line x1="10" y1="160" x2="300" y2="160" class="tubo" />
  <path d="M90 148 l12 12 -12 12 Z M114 148 l-12 12 12 12 Z" class="sdv" class:fechada={trip} />
  <rect x="92" y="126" width="20" height="14" class="sdv" class:fechada={trip} />
  <text x="102" y="118" class="t">SDV</text>
  {#if tc >= 1}<circle cx="200" cy="150" r={raio} class="nuvem" style:opacity={trip ? 0.25 : 0.45} />{/if}
  <circle cx="200" cy="160" r="4" class="furo" />
  <g transform="translate(250 70)"><rect width="34" height="26" rx="5" class="det" class:alarme /><text x="17" y="17" class="l">GD</text></g>
  <g transform="translate(320 30)">
    <rect width="110" height="130" rx="8" class="painel" />
    <text x="55" y="22" class="t">detector</text>
    <text x="55" y="48" class="v" class:alerta={alarme}>{Math.round(lie)}% LIE</text>
    <text x="55" y="76" class="t" class:alerta={alarme}>{alarme ? 'ALARME' : 'normal'}</text>
    <text x="55" y="100" class="t" class:alerta={trip}>{trip ? 'SDV fechada' : 'SDV aberta'}</text>
  </g>
  <text x="150" y="200" class="t">alarme em 20% · ação automática em 40% (exemplo)</text>
</svg>

<style>
  .tubo { stroke: var(--tubo); stroke-width: 10; }
  .sdv { fill: var(--superficie-2); stroke: var(--ok); stroke-width: 2; transition: all 0.3s; }
  .sdv.fechada { fill: var(--perigo); stroke: var(--perigo); }
  .nuvem { fill: var(--p-gas); transition: r 0.2s; }
  .furo { fill: var(--perigo); }
  .det { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 2; }
  .det.alarme { stroke: var(--perigo); fill: color-mix(in srgb, var(--perigo) 25%, var(--superficie)); }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .painel { fill: var(--superficie); stroke: var(--borda); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .v { fill: var(--texto); font: 700 16px var(--fonte-mono); text-anchor: middle; }
  .alerta { fill: var(--perigo); font-weight: 700; }
</style>
