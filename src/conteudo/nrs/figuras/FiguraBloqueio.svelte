<script lang="ts">
  // A sequência de desenergização da NR-10, passo a passo, num circuito.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const PASSOS = [
    'Circuito energizado',
    '1. Seccionamento: abrir o disjuntor',
    '2. Impedimento: cadeado e etiqueta',
    '3. Constatar ausência de tensão com detector testado',
    '4. Aterramento temporário e equipotencialização',
    '5. Proteger elementos energizados próximos',
    '6. Sinalizar o impedimento de reenergização',
  ]
  const relogio = usarTempo(13)
  const p = $derived(Math.floor(relogio.t / 2.2) % PASSOS.length)
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Sequência de desenergização: seccionar, bloquear, testar, aterrar, proteger e sinalizar">
  <line x1="20" y1="70" x2="140" y2="70" class="fio vivo" />
  <text x="20" y="60" class="t esq">alimentação</text>
  <!-- disjuntor -->
  <circle cx="140" cy="70" r="4" class="no" />
  <line x1="140" y1="70" x2={p >= 1 ? 170 : 180} y2={p >= 1 ? 48 : 70} class="faca" />
  <circle cx="180" cy="70" r="4" class="no" />
  <line x1="180" y1="70" x2="400" y2="70" class="fio" class:vivo={p < 1} />
  <line x1="180" y1="110" x2="400" y2="110" class="fio" class:vivo={p < 1} />
  <line x1="20" y1="110" x2="180" y2="110" class="fio vivo" />
  <rect x="380" y="60" width="44" height="60" rx="6" class="carga" />
  <text x="402" y="94" class="t">painel</text>
  {#if p >= 2}
    <g transform="translate(150 20)"><rect x="0" y="10" width="18" height="14" rx="2" class="cadeado" /><path d="M3 10 v-5 a6 6 0 0 1 12 0 v5" class="arco" /></g>
    <rect x="175" y="18" width="40" height="24" rx="3" class="etiqueta" /><text x="195" y="34" class="mini">NÃO LIGUE</text>
  {/if}
  {#if p >= 3}
    <g transform="translate(260 120)"><rect width="46" height="56" rx="6" class="detector" /><text x="23" y="24" class="v">0 V</text><text x="23" y="44" class="mini">detector</text></g>
    <line x1="270" y1="120" x2="270" y2="110" class="ponta" /><line x1="296" y1="120" x2="296" y2="70" class="ponta" />
  {/if}
  {#if p >= 4}
    <path d="M330 70 V150 M330 110 V150" class="terra" /><path d="M318 150 h24 M322 156 h16 M326 162 h8" class="terra" />
  {/if}
  {#if p >= 5}<rect x="40" y="88" width="90" height="36" rx="4" class="anteparo" /><text x="85" y="140" class="mini">anteparo</text>{/if}
  {#if p >= 6}<rect x="356" y="128" width="72" height="34" rx="4" class="placa" /><text x="392" y="149" class="mini">EM MANUTENÇÃO</text>{/if}
  <rect x="10" y="190" width="420" height="26" rx="6" class="faixa" />
  <text x="220" y="207" class="legenda">{PASSOS[p]}</text>
</svg>

<style>
  .fio { stroke: var(--texto-2); stroke-width: 3; transition: stroke 0.3s; }
  .fio.vivo { stroke: var(--perigo); }
  .no { fill: var(--texto); }
  .faca { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; transition: all 0.4s; }
  .carga { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .cadeado { fill: var(--destaque); }
  .arco { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .etiqueta { fill: var(--perigo); }
  .detector { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .ponta { stroke: var(--ok); stroke-width: 2; }
  .terra { fill: none; stroke: var(--ok); stroke-width: 3; }
  .anteparo { fill: color-mix(in srgb, var(--p-nafta) 35%, transparent); stroke: var(--p-nafta); stroke-width: 2; }
  .placa { fill: var(--p-nafta); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .mini { fill: var(--texto); font: 700 8px var(--fonte); text-anchor: middle; }
  .etiqueta + .mini { fill: #fff; }
  .v { fill: var(--ok); font: 700 13px var(--fonte-mono); text-anchor: middle; }
  .faixa { fill: var(--superficie); stroke: var(--borda); }
  .legenda { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
</style>
