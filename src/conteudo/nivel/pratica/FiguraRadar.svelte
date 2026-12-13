<script lang="ts">
  // Pulso de radar descendo até a superfície e voltando, com nível oscilando devagar.
</script>

<svg viewBox="0 0 240 220" role="img" aria-label="Radar no topo do tanque enviando pulso até a superfície do líquido">
  <rect x="40" y="30" width="160" height="180" rx="6" class="tanque" />
  <rect x="40" y="110" width="160" height="100" class="liq">
    <animate attributeName="y" values="110;80;110" dur="8s" repeatCount="indefinite" />
    <animate attributeName="height" values="100;130;100" dur="8s" repeatCount="indefinite" />
  </rect>
  <path d="M110 30 l-12 -14 h24 Z" class="antena" />
  <rect x="104" y="4" width="12" height="12" class="antena" />
  <circle cx="110" cy="34" r="4" class="pulso">
    <animate attributeName="cy" values="34;106;34" dur="1.4s" repeatCount="indefinite" />
  </circle>
  <line x1="215" y1="30" x2="215" y2="110" class="cota"><animate attributeName="y2" values="110;80;110" dur="8s" repeatCount="indefinite" /></line>
  <text x="222" y="70" class="t">d</text>
  <line x1="25" y1="210" x2="25" y2="110" class="cota"><animate attributeName="y2" values="110;80;110" dur="8s" repeatCount="indefinite" /></line>
  <text x="10" y="165" class="t">h</text>
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .tanque { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .liq { fill: var(--p-querosene); opacity: 0.6; }
  .antena { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .pulso { fill: var(--destaque); }
  .cota { stroke: var(--texto-2); stroke-dasharray: 3 3; }
  .t { fill: var(--texto); font: italic 700 13px var(--fonte); }
</style>
