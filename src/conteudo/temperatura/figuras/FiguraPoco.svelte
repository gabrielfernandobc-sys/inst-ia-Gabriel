<script lang="ts">
  // Poço termométrico: a temperatura do processo muda em degrau e o sensor dentro do poço responde com atraso.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(12)
  const CICLO = 24
  const tc = $derived(relogio.t % CICLO)
  const proc = (t: number) => (t < 3 ? 200 : t < 15 ? 260 : 200)
  const TAU = 3.5
  // resposta de 1ª ordem do sensor
  const SENSOR: number[] = []
  for (let i = 0, s = 200; i <= CICLO * 5; i++) { SENSOR.push(s); for (let k = 0; k < 2; k++) s += ((proc(i / 5 + k * 0.1) - s) / TAU) * 0.1 }
  const sensor = (t: number) => SENSOR[Math.min(SENSOR.length - 1, Math.round(t * 5))]
  const W = 230, X0 = 180
  const px = (t: number) => X0 + (t / CICLO) * W
  const py = (T: number) => 170 - (T - 190) * 1.6
  const curvaP = $derived(Array.from({ length: Math.floor(tc * 5) + 1 }, (_, i) => i / 5).map((t, i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(proc(t)).toFixed(1)}`).join(' '))
  const curvaS = $derived(Array.from({ length: Math.floor(tc * 5) + 1 }, (_, i) => i / 5).map((t, i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(sensor(t)).toFixed(1)}`).join(' '))
  const quente = $derived(proc(tc) > 230)
</script>

<svg viewBox="0 0 420 200" role="img" aria-label="Poço termométrico na tubulação e gráfico mostrando o sensor respondendo com atraso à temperatura do processo">
  <rect x="10" y="90" width="150" height="70" class="tubo" class:quente />
  {#each [0, 1, 2] as k (k)}
    <circle r="3" class="part"><animateMotion dur="2s" begin="{-k * 0.66}s" repeatCount="indefinite" path="M12 {110 + k * 15} H158" /></circle>
  {/each}
  <rect x="74" y="40" width="22" height="100" rx="10" class="poco" />
  <rect x="82" y="50" width="6" height="82" class="sensor" />
  <rect x="64" y="20" width="42" height="22" rx="4" class="cab" />
  <text x="85" y="35" class="l">TT</text>
  <text x="85" y="186" class="t">poço + sensor</text>
  <line x1={X0} y1="170" x2={X0 + W} y2="170" class="eixo" />
  <path d={curvaP} class="cp" />
  <path d={curvaS} class="cs" />
  <text x={X0} y="30" class="t esq lp">processo</text>
  <text x={X0 + 70} y="30" class="t esq ls">leitura do sensor</text>
  <text x={X0 + W / 2} y="186" class="t">tempo</text>
</svg>

<style>
  .tubo { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 3; transition: fill 0.6s; }
  .tubo.quente { fill: color-mix(in srgb, var(--p-quente) 25%, var(--superficie-2)); }
  .part { fill: var(--fluido); }
  .poco { fill: var(--texto-2); }
  .sensor { fill: var(--destaque); }
  .cab { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .l { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .eixo { stroke: var(--borda); stroke-width: 1.5; }
  .cp { fill: none; stroke: var(--p-quente); stroke-width: 2.5; }
  .cs { fill: none; stroke: var(--destaque); stroke-width: 2.5; stroke-dasharray: 5 3; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; font-weight: 700; }
  .lp { fill: var(--p-quente); }
  .ls { fill: var(--destaque); }
</style>
