<script lang="ts">
  // SIF simples: PT de segurança → lógica do SIS → válvula de bloqueio (SDV). Pulso animado.
</script>

<svg viewBox="0 0 420 170" role="img" aria-label="SIF: transmissor de pressão envia sinal à lógica do SIS, que fecha a válvula de bloqueio">
  <line x1="10" y1="135" x2="410" y2="135" class="tubo" />
  <line x1="10" y1="135" x2="410" y2="135" class="fluxo" />

  <!-- Sensor -->
  <line x1="70" y1="135" x2="70" y2="92" class="impulso" />
  <circle cx="70" cy="72" r="20" class="balao" />
  <text x="70" y="69" class="l">PT</text>
  <text x="70" y="83" class="n">201B</text>
  <text x="70" y="30" class="rot">1. Sensor</text>

  <!-- Lógica -->
  <rect x="180" y="50" width="44" height="44" class="caixa" />
  <path d="M202 52 L222 72 L202 92 L182 72 Z" class="caixa" />
  <text x="202" y="69" class="l">I</text>
  <text x="202" y="83" class="n">201</text>
  <text x="202" y="30" class="rot">2. Lógica (SIS)</text>

  <!-- Válvula -->
  <rect x="318" y="88" width="24" height="16" class="caixa" />
  <line x1="330" y1="104" x2="330" y2="122" class="impulso" />
  <path d="M312 125 v20 l18 -10 Z M348 125 v20 l-18 -10 Z" class="valv" />
  <text x="330" y="80" class="l">SDV-201</text>
  <text x="330" y="30" class="rot">3. Elemento final</text>

  <path d="M90 72 H180" class="sinal" />
  <path d="M224 72 H330 V88" class="sinal" />
  <circle r="4" class="pulso"><animateMotion dur="3s" repeatCount="indefinite" path="M90 72 H180 M224 72 H330 V88" /></circle>
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .tubo { stroke: var(--tubo); stroke-width: 10; }
  .fluxo { stroke: var(--fluido); stroke-width: 3; stroke-dasharray: 10 14; animation: f 1.2s linear infinite; }
  .impulso { stroke: var(--texto-2); stroke-width: 1.5; }
  .balao, .caixa { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .valv { fill: var(--superficie); stroke: var(--perigo); stroke-width: 1.8; }
  .sinal { fill: none; stroke: var(--texto-2); stroke-width: 1.5; stroke-dasharray: 6 4; }
  .pulso { fill: var(--perigo); }
  .l { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .n { fill: var(--texto-2); font: 600 9px var(--fonte-mono); text-anchor: middle; }
  .rot { fill: var(--destaque); font: 700 11px var(--fonte); text-anchor: middle; }
  @keyframes f { to { stroke-dashoffset: -24; } }
  @media (prefers-reduced-motion: reduce) { .fluxo { animation: none; } }
</style>
