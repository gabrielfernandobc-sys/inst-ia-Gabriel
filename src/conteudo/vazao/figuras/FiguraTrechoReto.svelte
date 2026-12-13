<script lang="ts">
  // Depois de uma curva o fluxo gira (swirl) e o perfil fica torto; o condicionador e o trecho reto "arrumam" o perfil.
  const ys = [-24, -12, 0, 12, 24]
  const torto = (y: number) => 30 + (y + 30) * 0.9
  const bom = (y: number) => 60 * Math.pow(1 - Math.abs(y) / 32, 1 / 7)
</script>

<svg viewBox="0 0 440 180" role="img" aria-label="Curva gera redemoinho e perfil distorcido; condicionador de fluxo e trecho reto devolvem o perfil desenvolvido ao medidor">
  <path d="M34 0 V36 Q34 86 84 86 H96" class="cotovelo-borda" />
  <path d="M34 0 V36 Q34 86 84 86 H98" class="cotovelo" />
  <rect x="92" y="54" width="340" height="64" class="tubo-dentro" />
  <rect x="88" y="55.5" width="10" height="61" class="emenda" />
  <g class="swirl"><circle cx="110" cy="86" r="16" class="giro" /><path d="M110 70 l6 -4 M110 70 l6 4" class="ponta" /></g>
  <text x="110" y="135" class="t">curva: redemoinho</text>
  <g class="perfil">{#each ys as y (y)}<line x1="150" y1={86 + y} x2={150 + torto(y) * 0.5} y2={86 + y} class="seta" />{/each}</g>
  <text x="170" y="152" class="t">perfil torto</text>
  {#each [0, 1, 2, 3] as i (i)}<rect x="215" y={58 + i * 15} width="26" height="12" class="cond" />{/each}
  <text x="228" y="135" class="t">condicionador</text>
  <line x1="250" y1="140" x2="380" y2="140" class="cota" />
  <text x="315" y="156" class="t">trecho reto</text>
  <g>{#each ys as y (y)}<line x1="360" y1={86 + y} x2={360 + bom(y) * 0.6} y2={86 + y} class="seta ok" />{/each}</g>
  <rect x="345" y="48" width="10" height="76" class="medidor" />
  <text x="350" y="40" class="t">medidor</text>
  {#each [0, 1, 2, 3, 4, 5] as k (k)}
    <circle r="2.5" class="part"><animateMotion dur="3.2s" begin="{-k * 0.53}s" repeatCount="indefinite" path="M34 {-10 + (k % 3) * 4} V36 Q34 {70 + (k % 3) * 16} 84 {70 + (k % 3) * 16} H430" /></circle>
  {/each}
</svg>

<style>
  .cotovelo-borda { fill: none; stroke: var(--tubo); stroke-width: 67; }
  .cotovelo { fill: none; stroke: var(--superficie-2); stroke-width: 61; }
  .emenda { fill: var(--superficie-2); }
  .tubo-dentro { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 3; }
  .swirl { transform-origin: 110px 86px; animation: girar 1.4s linear infinite; }
  .giro { fill: none; stroke: var(--perigo); stroke-width: 2.5; stroke-dasharray: 70 30; }
  .ponta { stroke: var(--perigo); stroke-width: 2.5; }
  .seta { stroke: var(--perigo); stroke-width: 2; }
  .seta.ok { stroke: var(--ok); }
  .cond { fill: none; stroke: var(--texto-2); stroke-width: 1.5; }
  .cota { stroke: var(--texto-2); stroke-dasharray: 4 3; }
  .medidor { fill: var(--destaque); opacity: 0.6; }
  .part { fill: var(--fluido); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  @keyframes girar { to { transform: rotate(360deg); } }
</style>
