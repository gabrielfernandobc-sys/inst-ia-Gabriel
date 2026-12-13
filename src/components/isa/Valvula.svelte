<script lang="ts">
  // Válvula numa linha horizontal: corpo "gravata borboleta" + atuador.
  // O sinal de comando chega no topo do atuador, em (x, y - 28).
  let {
    x,
    y,
    tipo = 'controle',
    animada = false,
  }: { x: number; y: number; tipo?: 'controle' | 'onoff'; animada?: boolean } = $props()
</script>

<g class="valvula" class:animada style:transform-origin="{x}px {y}px">
  <line x1={x} y1={y - 18} x2={x} y2={y} class="haste" />
  {#if tipo === 'controle'}
    <path d="M{x - 10} {y - 18} a10 10 0 0 1 20 0 Z" class="atuador" />
  {:else}
    <rect x={x - 9} y={y - 28} width="18" height="10" class="atuador" />
    <text x={x} y={y - 20.5} class="sigla">S</text>
  {/if}
  <path d="M{x - 10} {y - 8} v16 l20 -16 v16 Z" class="corpo" />
</g>

<style>
  .haste {
    stroke: currentColor;
    stroke-width: 1.6;
  }
  .atuador,
  .corpo {
    fill: var(--superficie);
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .sigla {
    font-size: 7px;
    font-family: var(--fonte-mono);
    font-weight: 700;
    fill: currentColor;
    text-anchor: middle;
  }
  .animada .corpo {
    transform-box: fill-box;
    transform-origin: center;
    animation: modular 2.6s ease-in-out infinite;
  }
  @keyframes modular {
    50% {
      transform: scaleY(0.75);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .animada .corpo {
      animation: none;
    }
  }
</style>
