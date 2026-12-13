<script lang="ts">
  // Válvula de segurança (PSV): entrada por baixo, saída para a esquerda, mola em cima.
  let { x, y }: { x: number; y: number } = $props()
</script>

<g class="psv">
  <path d="M{x - 8} {y + 8} h16 L{x} {y} Z" class="corpo" />
  <path d="M{x - 10} {y - 8} v16 L{x} {y} Z" class="corpo" />
  <path d="M{x} {y} v-4 l5 -2.5 -10 -3 10 -3 -10 -3 5 -2.5 v-4" class="mola" />
</g>

<style>
  .corpo {
    fill: var(--superficie);
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .mola {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
  }
</style>
