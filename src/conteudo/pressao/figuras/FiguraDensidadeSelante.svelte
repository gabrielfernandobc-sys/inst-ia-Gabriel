<script lang="ts">
  // Selante mais pesado que o processo: transmissor abaixo do tê (gotas de processo sobem de volta).
  // Selante mais leve: transmissor acima do tê (gotas de processo descem de volta).
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(1.2)
  const GOTAS = [0, 0.34, 0.68]
  const ciclo = (k: number) => (relogio.t / 2.6 + k) % 1
</script>

<svg viewBox="0 0 440 250" role="img" aria-label="À esquerda, glicerina mais pesada que o hidrocarboneto com o transmissor abaixo do tê; à direita, um selante mais leve que o processo com o transmissor acima do tê">
  <!-- Painel 1: selante mais pesado -->
  <text x="110" y="16" class="tit">Selante mais pesado</text>
  <line x1="20" y1="44" x2="200" y2="44" class="tubo hc" />
  <text x="110" y="34" class="t">hidrocarboneto 0,6 a 0,9</text>
  <line x1="110" y1="52" x2="110" y2="96" class="perna hc-s" />
  <rect x="98" y="84" width="24" height="22" rx="3" class="te" />
  <line x1="98" y1="96" x2="122" y2="96" class="interface" />
  <line x1="110" y1="106" x2="110" y2="176" class="perna gli-s" />
  <rect x="86" y="176" width="48" height="28" rx="5" class="tx" />
  <text x="110" y="195" class="l">PT</text>
  {#each GOTAS as k (k)}
    <circle cx="110" cy={94 - ciclo(k) * 44} r="3" class="gota hc-f" style:opacity={1 - ciclo(k) * 0.8} />
  {/each}
  <text x="134" y="100" class="t-esq">interface</text>
  <text x="122" y="140" class="t-esq">glicerina</text>
  <text x="122" y="152" class="t-esq">1,26</text>
  <text x="110" y="226" class="res">transmissor ABAIXO do tê</text>

  <line x1="220" y1="26" x2="220" y2="236" class="div" />

  <!-- Painel 2: selante mais leve -->
  <text x="330" y="16" class="tit">Selante mais leve</text>
  <rect x="306" y="34" width="48" height="28" rx="5" class="tx" />
  <text x="330" y="53" class="l">PT</text>
  <line x1="330" y1="62" x2="330" y2="140" class="perna sil-s" />
  <rect x="318" y="140" width="24" height="22" rx="3" class="te" />
  <line x1="318" y1="150" x2="342" y2="150" class="interface" />
  <line x1="330" y1="162" x2="330" y2="198" class="perna ac-s" />
  <line x1="240" y1="206" x2="420" y2="206" class="tubo ac" />
  <text x="330" y="228" class="t">processo mais pesado</text>
  {#each GOTAS as k (k)}
    <circle cx="330" cy={152 + ciclo(k) * 48} r="3" class="gota ac-f" style:opacity={1 - ciclo(k) * 0.8} />
  {/each}
  <text x="354" y="154" class="t-esq">interface</text>
  <text x="354" y="104" class="t-esq">selante</text>
  <text x="354" y="116" class="t-esq">mais leve</text>
  <text x="330" y="246" class="res">transmissor ACIMA do tê</text>
</svg>

<style>
  .tit { fill: var(--texto); font: 700 12px var(--fonte); text-anchor: middle; }
  .t { fill: var(--texto-2); font: 10.5px var(--fonte); text-anchor: middle; }
  .t-esq { fill: var(--texto-2); font: 10.5px var(--fonte); text-anchor: start; }
  .res { fill: var(--destaque); font: 700 11px var(--fonte); text-anchor: middle; }
  .tubo { stroke-width: 14; opacity: 0.8; }
  .hc { stroke: var(--p-nafta); }
  .ac { stroke: #86efac; }
  .perna { stroke-width: 6; }
  .hc-s { stroke: var(--p-nafta); }
  .gli-s { stroke: #a78bfa; }
  .sil-s { stroke: #f472b6; }
  .ac-s { stroke: #86efac; }
  .hc-f { fill: var(--p-nafta); }
  .ac-f { fill: #4ade80; }
  .te { fill: none; stroke: var(--texto-2); stroke-width: 2; }
  .interface { stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 3 2; }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .l { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .div { stroke: var(--borda); stroke-width: 1; }
  .gota { stroke: var(--superficie); stroke-width: 0.8; }
</style>
