<script lang="ts">
  // Do campo à sala de controle: o sinal sai do transmissor (sem linha) e chega ao controlador no SDCD (linha cheia).
  import Balao from '../../../components/isa/Balao.svelte'
  import LinhaSinal from '../../../components/isa/LinhaSinal.svelte'
</script>

<svg viewBox="0 0 440 200" role="img" aria-label="Transmissor no campo enviando sinal ao controlador na sala de controle e ao intertravamento no SIS">
  <rect x="8" y="10" width="170" height="180" rx="10" class="area campo" />
  <text x="93" y="30" class="rot">CAMPO</text>
  <rect x="230" y="10" width="202" height="180" rx="10" class="area sala" />
  <text x="331" y="30" class="rot">SALA DE CONTROLE</text>

  <line x1="20" y1="160" x2="170" y2="160" class="tubo" />
  <line x1="20" y1="160" x2="170" y2="160" class="fluxo" />
  <line x1="70" y1="160" x2="70" y2="122" class="tomada" />
  <Balao x={70} y={100} letras="PT" numero="201" local="campo" />
  <text x="70" y="65" class="nota">sem linha</text>

  <LinhaSinal pontos={[[92, 100], [282, 100]]} tipo="eletrico" pulso duracao={2.4} />
  <LinhaSinal pontos={[[200, 100], [200, 160], [282, 160]]} tipo="eletrico" pulso duracao={2.4} />

  <Balao x={304} y={100} letras="PIC" numero="201" local="central" funcao="compartilhado" />
  <text x="370" y="96" class="nota esq">SDCD</text>
  <text x="370" y="110" class="nota esq">linha cheia</text>
  <Balao x={304} y={160} letras="PZ" numero="201" local="central" funcao="logico" />
  <text x="370" y="156" class="nota esq">SIS</text>
  <text x="370" y="170" class="nota esq">lógica</text>
</svg>

<style>
  .area { fill: none; stroke-width: 1.5; stroke-dasharray: 6 5; }
  .campo { stroke: var(--ok); }
  .sala { stroke: var(--destaque); }
  .rot { fill: var(--texto-2); font: 700 11px var(--fonte); text-anchor: middle; letter-spacing: 0.08em; }
  .tubo { stroke: var(--tubo); stroke-width: 10; }
  .fluxo { stroke: var(--fluido); stroke-width: 3; stroke-dasharray: 10 12; animation: correr 1s linear infinite; }
  .tomada { stroke: var(--texto-2); stroke-width: 2; }
  .nota { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .nota.esq { text-anchor: start; }
  @keyframes correr { to { stroke-dashoffset: -22; } }
</style>
