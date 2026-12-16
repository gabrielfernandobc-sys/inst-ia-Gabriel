<script lang="ts">
  // Tela de osciloscópio com o sinal H1 (Manchester) visto entre (+) e (−), acoplado em AC.
  // Ruído e jitter mudam a cada quadro, como na tela de um osciloscópio real.
  import { amostrasManchester, BITS_EXEMPLO, type ParamOnda } from '../../lib/fieldbus/anim'
  import { usarTempo } from '../../lib/tempo.svelte'

  let {
    onda,
    mvDiv = 250,
    rotulo = '',
  }: {
    onda: ParamOnda
    /** Escala vertical em mV por divisão (8 divisões na altura). */
    mvDiv?: number
    rotulo?: string
  } = $props()

  const L = 320
  const A = 160
  const BITS = BITS_EXEMPLO.slice(0, 10)
  const relogio = usarTempo(0)
  const quadro = $derived(Math.floor(relogio.t * 8))
  const caminho = $derived.by(() => {
    const amostras = amostrasManchester(onda, BITS, quadro, 0.5)
    const tMax = BITS.length * 32
    const escY = A / 2 / (mvDiv * 4)
    return amostras
      .map(([t, v], i) => {
        const x = (t / tMax) * L
        const y = Math.min(A - 1, Math.max(1, A / 2 - v * escY))
        return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')
  })
</script>

<div class="osc">
  <svg viewBox="0 0 {L} {A + 16}" role="img" aria-label="Osciloscópio: sinal de cerca de {onda.amplitude} milivolts pico a pico">
    <rect class="tela" x="0" y="0" width={L} height={A} rx="4" />
    {#each Array.from({ length: 9 }, (_, i) => i) as i (i)}
      <line class="grade" class:eixo={i === 4} x1="0" x2={L} y1={(i * A) / 8} y2={(i * A) / 8} />
    {/each}
    {#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
      <line class="grade" x1={(i * L) / 10} x2={(i * L) / 10} y1="0" y2={A} />
    {/each}
    <path class="traco" d={caminho} />
    <text class="info" x="4" y={A + 12}>{mvDiv} mV/div · 32 µs/div (1 bit)</text>
    {#if rotulo}<text class="info dir" x={L - 4} y={A + 12}>{rotulo}</text>{/if}
  </svg>
</div>

<style>
  .osc {
    width: 100%;
  }
  svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .tela {
    fill: #06110c;
    stroke: var(--borda);
  }
  .grade {
    stroke: #1d3a2c;
    stroke-width: 0.6;
  }
  .grade.eixo {
    stroke: #2f5c46;
  }
  .traco {
    fill: none;
    stroke: #4ade80;
    stroke-width: 1.4;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 2px rgb(74 222 128 / 0.6));
  }
  .info {
    font: 9px var(--fonte-mono);
    fill: var(--texto-2);
  }
  .info.dir {
    text-anchor: end;
  }
</style>
