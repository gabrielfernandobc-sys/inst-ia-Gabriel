<script lang="ts">
  // Cascata no forno: a pressão do gás cai, o FIC (escravo) corrige antes de a temperatura sentir.
  import Balao from '../../../components/isa/Balao.svelte'
  import LinhaSinal from '../../../components/isa/LinhaSinal.svelte'
  import Valvula from '../../../components/isa/Valvula.svelte'
  import { usarTempo } from '../../../lib/tempo.svelte'

  const PASSOS = [
    'Operação normal: o TIC (mestre) manda o SP de vazão de gás para o FIC (escravo).',
    '1. A pressão do gás combustível cai. A vazão de gás começa a diminuir.',
    '2. O FIC percebe em segundos e abre mais a válvula.',
    '3. A vazão volta ao SP. A temperatura do forno quase não sentiu.',
  ]
  const relogio = usarTempo(9)
  const passo = $derived(Math.floor(relogio.t / 3) % PASSOS.length)
</script>

<div class="cascata">
  <svg viewBox="0 0 440 210" role="img" aria-label="Controle em cascata de temperatura do forno com vazão de gás combustível">
    <rect x="250" y="40" width="120" height="120" rx="6" class="forno" />
    <text x="310" y="60" class="rot">forno</text>
    {#each [0, 1, 2] as i (i)}<path d="M{285 + i * 25} 150 q-6 -14 0 -26 q6 12 0 26" class="chama" style:transform="scaleY({passo === 1 ? 0.75 : 1})" style:transform-origin="{285 + i * 25}px 150px" />{/each}
    <line x1="10" y1="180" x2="300" y2="180" class="tubo" class:baixo={passo === 1} />
    <line x1="300" y1="180" x2="300" y2="160" class="tubo" />
    <text x="20" y="200" class="rot esq" class:alerta={passo === 1}>gás combustível {passo === 1 ? '(pressão caiu!)' : ''}</text>
    <line x1="90" y1="180" x2="90" y2="148" class="tomada" />
    <Balao x={90} y={128} letras="FT" numero="1" />
    <Valvula x={180} y={180} animada />
    <Balao x={150} y={60} letras="FIC" numero="1" local="central" funcao="compartilhado" />
    <line x1="310" y1="36" x2="310" y2="48" class="tomada" />
    <Balao x={310} y={20} r={16} letras="TT" numero="2" />
    <LinhaSinal pontos={[[90, 106], [90, 60], [128, 60]]} pulso duracao={passo === 1 || passo === 2 ? 0.8 : 2.4} />
    <LinhaSinal pontos={[[172, 60], [180, 60], [180, 152]]} pulso duracao={passo === 2 ? 0.8 : 2.4} />
    <Balao x={40} y={30} letras="TIC" numero="2" local="central" funcao="compartilhado" />
    <LinhaSinal pontos={[[294, 20], [62, 20]]} pulso duracao={3.4} />
    <LinhaSinal pontos={[[40, 52], [40, 60], [128, 60]]} tipo="dados" />
    <text x="60" y="76" class="rot esq mini">SP remoto</text>
  </svg>
  <p class="passo" aria-live="polite">{PASSOS[passo]}</p>
</div>

<style>
  .forno { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .chama { fill: var(--p-quente); transition: transform 0.6s; }
  .tubo { stroke: var(--p-gas); stroke-width: 8; transition: stroke 0.4s; }
  .tubo.baixo { stroke: var(--perigo); }
  .tomada { stroke: var(--texto-2); stroke-width: 2; }
  .rot { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .mini { font-size: 10px; }
  .alerta { fill: var(--perigo); font-weight: 700; }
  .passo { margin: 0.4rem 0 0; min-height: 2.6em; font-size: 0.92rem; text-align: center; }
</style>
