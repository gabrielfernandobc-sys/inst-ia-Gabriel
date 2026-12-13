<script lang="ts">
  // Os tipos de linha "em funcionamento": processo, elétrico, pneumático e dados numa malha só.
  import Balao from '../../../components/isa/Balao.svelte'
  import LinhaSinal from '../../../components/isa/LinhaSinal.svelte'
  import Valvula from '../../../components/isa/Valvula.svelte'
</script>

<svg viewBox="0 0 440 220" role="img" aria-label="Malha com linha de processo, sinal elétrico, sinal pneumático e link de dados, todos com o fluxo animado">
  <line x1="10" y1="190" x2="430" y2="190" class="tubo" />
  <line x1="10" y1="190" x2="430" y2="190" class="fluxo" />
  <text x="20" y="212" class="rot">processo</text>

  <line x1="80" y1="190" x2="80" y2="152" class="tomada" />
  <Balao x={80} y={130} letras="FT" numero="10" />
  <LinhaSinal pontos={[[102, 130], [200, 130]]} tipo="eletrico" pulso duracao={2} />
  <text x="150" y="122" class="rot meio">elétrico 4–20 mA</text>

  <Balao x={222} y={130} letras="FIC" numero="10" local="central" funcao="compartilhado" />
  <LinhaSinal pontos={[[222, 108], [222, 50], [300, 50]]} tipo="dados" pulso duracao={2.6} />
  <text x="262" y="42" class="rot meio">dados</text>
  <rect x="300" y="34" width="70" height="32" rx="4" class="caixa" />
  <text x="335" y="54" class="rot meio">SIS / rede</text>

  <LinhaSinal pontos={[[244, 130], [330, 130]]} tipo="eletrico" pulso duracao={2} />
  <rect x="330" y="118" width="28" height="24" rx="3" class="caixa" />
  <text x="344" y="134" class="rot meio">I/P</text>
  <LinhaSinal pontos={[[344, 142], [344, 162]]} tipo="pneumatico" passo={9} />
  <circle r="3" class="ar"><animateMotion dur="1.2s" repeatCount="indefinite" path="M344 142 V162" /></circle>
  <text x="352" y="158" class="rot">ar</text>
  <Valvula x={344} y={190} animada />
</svg>

<style>
  .tubo { stroke: var(--tubo); stroke-width: 10; }
  .fluxo { stroke: var(--fluido); stroke-width: 3; stroke-dasharray: 10 12; animation: correr 1s linear infinite; }
  .tomada { stroke: var(--texto-2); stroke-width: 2; }
  .rot { fill: var(--texto-2); font: 11px var(--fonte); }
  .meio { text-anchor: middle; }
  .caixa { fill: var(--superficie-2); stroke: var(--texto-2); }
  .ar { fill: var(--fluido); }
  @keyframes correr { to { stroke-dashoffset: -22; } }
</style>
