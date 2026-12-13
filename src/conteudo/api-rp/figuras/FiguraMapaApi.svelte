<script lang="ts">
  // Mini-planta: cada parte da instrumentação acende com a RP da API que trata dela.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const ITENS = [
    { id: '551', txt: 'RP 551: medição (transmissor e tomadas)', x: 90, y: 120 },
    { id: '552', txt: 'RP 552: transmissão (cabos, aterramento)', x: 170, y: 70 },
    { id: '554', txt: 'RP 554: sistema de controle (SDCD)', x: 260, y: 40 },
    { id: '553', txt: 'RP 553: válvulas e acessórios', x: 300, y: 140 },
    { id: '555', txt: 'RP 555: analisadores e amostragem', x: 180, y: 160 },
    { id: '556', txt: 'RP 556: fornos e queimadores', x: 380, y: 110 },
  ]
  const relogio = usarTempo(0)
  const atual = $derived(Math.floor(relogio.t / 2.2) % ITENS.length)
  const ativo = (id: string) => ITENS[atual].id === id
</script>

<svg viewBox="0 0 440 230" role="img" aria-label="Planta simplificada em que cada parte acende junto com a prática recomendada API correspondente">
  <line x1="20" y1="150" x2="350" y2="150" class="tubo" />
  <line x1="20" y1="150" x2="350" y2="150" class="fluxo" />
  <rect x="350" y="80" width="70" height="90" rx="6" class="forno" class:on={ativo('556')} />
  <path d="M372 165 q-5 -12 0 -22 q5 10 0 22 M398 165 q-5 -12 0 -22 q5 10 0 22" class="chama" />
  <line x1="90" y1="150" x2="90" y2="132" class="tomada" />
  <circle cx="90" cy="118" r="14" class="inst" class:on={ativo('551')} /><text x="90" y="122" class="l">FT</text>
  <path d="M104 118 H160 V55 H232" class="cabo" class:on={ativo('552')} />
  <rect x="232" y="30" width="60" height="34" rx="4" class="inst" class:on={ativo('554')} /><text x="262" y="51" class="l">SDCD</text>
  <path d="M292 47 H300 V122" class="cabo" class:on={ativo('552')} />
  <path d="M288 140 l12 10 -12 10 Z M312 140 l-12 10 12 10 Z" class="inst" class:on={ativo('553')} />
  <path d="M286 130 a14 14 0 0 1 28 0 Z" class="inst" class:on={ativo('553')} />
  <line x1="180" y1="150" x2="180" y2="172" class="tomada" />
  <rect x="160" y="172" width="40" height="26" rx="4" class="inst" class:on={ativo('555')} /><text x="180" y="189" class="l">AT</text>
  <rect x="10" y="206" width="420" height="22" rx="6" class="faixa" />
  <text x="220" y="221" class="legenda">{ITENS[atual].txt}</text>
</svg>

<style>
  .tubo { stroke: var(--tubo); stroke-width: 10; }
  .fluxo { stroke: var(--fluido); stroke-width: 3; stroke-dasharray: 10 12; animation: correr 1s linear infinite; }
  .forno, .inst { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; transition: all 0.3s; }
  .on { stroke: var(--destaque); stroke-width: 4; fill: var(--destaque-fundo); }
  .chama { fill: var(--p-quente); }
  .tomada { stroke: var(--texto-2); stroke-width: 2; }
  .cabo { fill: none; stroke: var(--texto-2); stroke-width: 2; stroke-dasharray: 6 4; transition: all 0.3s; }
  .cabo.on { stroke: var(--destaque); stroke-width: 3.5; fill: none; }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .faixa { fill: var(--superficie); stroke: var(--borda); }
  .legenda { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
  @keyframes correr { to { stroke-dashoffset: -22; } }
</style>
