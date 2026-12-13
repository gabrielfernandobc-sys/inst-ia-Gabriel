<script lang="ts">
  // Diagrama de blocos de malha fechada com sinais animados.
</script>

<svg viewBox="0 0 500 170" role="img" aria-label="Diagrama de blocos: setpoint, comparador, controlador, válvula, processo e realimentação pelo transmissor">
  <defs>
    <marker id="seta-mf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" class="ponta" /></marker>
  </defs>
  <text x="18" y="58" class="t">SP</text>
  <line x1="30" y1="54" x2="70" y2="54" class="l" marker-end="url(#seta-mf)" />
  <circle cx="82" cy="54" r="12" class="caixa" />
  <text x="82" y="58" class="t">Σ</text>
  <text x="66" y="78" class="mini">−</text>
  <line x1="94" y1="54" x2="130" y2="54" class="l" marker-end="url(#seta-mf)" />
  <text x="112" y="46" class="mini">erro</text>
  <rect x="130" y="34" width="90" height="40" rx="6" class="caixa destaque" />
  <text x="175" y="58" class="t">Controlador</text>
  <line x1="220" y1="54" x2="255" y2="54" class="l" marker-end="url(#seta-mf)" />
  <text x="238" y="46" class="mini">MV</text>
  <rect x="255" y="34" width="80" height="40" rx="6" class="caixa" />
  <text x="295" y="58" class="t">Válvula</text>
  <line x1="335" y1="54" x2="370" y2="54" class="l" marker-end="url(#seta-mf)" />
  <rect x="370" y="34" width="80" height="40" rx="6" class="caixa" />
  <text x="410" y="58" class="t">Processo</text>
  <line x1="450" y1="54" x2="490" y2="54" class="l" marker-end="url(#seta-mf)" />
  <text x="478" y="46" class="mini">PV</text>
  <path d="M470 54 V130 H82 V68" class="l" marker-end="url(#seta-mf)" />
  <rect x="236" y="112" width="90" height="36" rx="6" class="caixa" />
  <text x="281" y="134" class="t">Transmissor</text>
  <text x="420" y="24" class="mini">perturbação ↓</text>
  <circle r="4" class="pulso"><animateMotion dur="4s" repeatCount="indefinite" path="M30 54 H470 V130 H82 V66" /></circle>
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .l { stroke: var(--texto-2); stroke-width: 1.6; fill: none; }
  .ponta { fill: var(--texto-2); }
  .caixa { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; }
  .destaque { stroke: var(--destaque); stroke-width: 2; }
  .t { fill: var(--texto); font: 600 11px var(--fonte); text-anchor: middle; }
  .mini { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .pulso { fill: var(--destaque); }
</style>
