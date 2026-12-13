<script lang="ts">
  // Vórtex: atrás de um obstáculo, redemoinhos se soltam alternadamente; a frequência é proporcional à velocidade.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(3)
  const vel = $derived(1 + 0.6 * Math.sin(relogio.t * 0.35)) // velocidade relativa
  // posição acumulada (integral da velocidade) para os vórtices andarem com o fluxo
  let fase = 0, tAnt = 0
  const deslocamento = $derived.by(() => {
    const dt = Math.max(0, Math.min(0.1, relogio.t - tAnt))
    tAnt = relogio.t
    fase += dt * vel
    return fase
  })
  const PERIODO = 0.5 // em unidades de deslocamento
  const vortices = $derived.by(() => {
    const n0 = Math.floor(deslocamento / PERIODO)
    return Array.from({ length: 9 }, (_, k) => {
      const n = n0 - k
      const idade = deslocamento - n * PERIODO
      return { n, x: 150 + idade * 120, y: n % 2 === 0 ? 72 : 108, giro: (n % 2 === 0 ? 1 : -1) * idade * 400 }
    }).filter((v) => v.x < 410)
  })
  const freq = $derived((vel / PERIODO) * 2)
  const pulso = $derived((deslocamento % PERIODO) / PERIODO < 0.2)
</script>

<svg viewBox="0 0 420 200" role="img" aria-label="Medidor vórtex: redemoinhos alternados atrás do obstáculo e frequência proporcional à vazão">
  <rect x="10" y="40" width="400" height="100" class="tubo" />
  <path d="M120 60 L150 70 L150 110 L120 120 Z" class="corpo" />
  {#each vortices as v (v.n)}
    <g transform="translate({v.x} {v.y}) rotate({v.giro})">
      <path d="M0 -12 A12 12 0 1 1 -12 0 M0 -6 A6 6 0 1 1 -6 0" class="vortice" />
    </g>
  {/each}
  <rect x="200" y="140" width="30" height="16" class="sensor" class:ativo={pulso} />
  <text x="215" y="174" class="t">sensor conta os pulsos</text>
  <text x="20" y="30" class="t esq">velocidade: {(vel * 2).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} m/s</text>
  <text x="400" y="30" class="t fim">frequência: {freq.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} Hz</text>
</svg>

<style>
  .tubo { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 3; }
  .corpo { fill: var(--texto-2); }
  .vortice { fill: none; stroke: var(--fluido); stroke-width: 2.5; stroke-linecap: round; }
  .sensor { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .sensor.ativo { fill: var(--ok); }
  .t { fill: var(--texto-2); font: 12px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .fim { text-anchor: end; }
</style>
