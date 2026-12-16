<script lang="ts">
  // Codificação Manchester do H1: toque nos bits para trocar; o cursor percorre o byte e mostra a transição.
  // Bit 1 = sobe no meio do bit; bit 0 = desce no meio. O sinal (±0,4 V) fica por cima dos ~24 V DC.
  import { usarTempo } from '../../lib/tempo.svelte'

  let bits = $state([1, 0, 1, 1, 0, 0, 1, 0])
  const X0 = 38
  const W = 44
  const Y_ALTO = 92
  const Y_BAIXO = 132
  const relogio = usarTempo(0.5)
  const cursor = $derived((relogio.t * 0.9) % bits.length)
  const bitAtual = $derived(Math.floor(cursor))

  const caminho = $derived.by(() => {
    let d = ''
    let yAnt = -1
    bits.forEach((b, i) => {
      const x = X0 + i * W
      const y1 = b ? Y_BAIXO : Y_ALTO
      const y2 = b ? Y_ALTO : Y_BAIXO
      if (i === 0) d += `M${x} ${y1}`
      else if (y1 !== yAnt) d += ` L${x} ${y1}`
      d += ` L${x + W / 2} ${y1} L${x + W / 2} ${y2} L${x + W} ${y2}`
      yAnt = y2
    })
    return d
  })

  function trocar(i: number) {
    bits[i] = bits[i] ? 0 : 1
  }
</script>

<div class="fig-anim manchester">
  <svg viewBox="0 0 400 204" role="group" aria-label="Codificação Manchester de um byte; toque nos bits para trocar">
    <text class="rot esq" x="2" y="22">bits</text>
    {#each bits as b, i (i)}
      <g
        class="bit"
        class:atual={i === bitAtual}
        role="button"
        tabindex="0"
        aria-label="Bit {i + 1}: {b}. Tocar para trocar"
        onclick={() => trocar(i)}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), trocar(i))}
      >
        <rect x={X0 + i * W + 4} y="6" width={W - 8} height="28" rx="6" />
        <text x={X0 + i * W + W / 2} y="26">{b}</text>
      </g>
      <line class="div" x1={X0 + i * W} y1="44" x2={X0 + i * W} y2="150" />
      <line class="meio" x1={X0 + i * W + W / 2} y1="52" x2={X0 + i * W + W / 2} y2="146" />
    {/each}
    <line class="div" x1={X0 + bits.length * W} y1="44" x2={X0 + bits.length * W} y2="150" />

    <text class="rot esq" x="2" y={Y_ALTO + 4}>+0,4</text>
    <text class="rot esq" x="2" y={Y_BAIXO + 4}>−0,4</text>
    <path class="onda" d={caminho} />
    <rect class="cursor" x={X0 + cursor * W - 1} y="46" width="2" height="104" />

    <!-- seta da transição do bit atual -->
    {#if bits[bitAtual] !== undefined}
      {@const xm = X0 + bitAtual * W + W / 2}
      <path class="seta" d={bits[bitAtual] ? `M${xm + 9} ${Y_BAIXO - 6} V${Y_ALTO + 8} m-4 6 l4 -6 l4 6` : `M${xm + 9} ${Y_ALTO + 6} V${Y_BAIXO - 8} m-4 -6 l4 6 l4 -6`} />
    {/if}

    <path class="cota" d="M{X0} 164 v6 M{X0} 167 H{X0 + W} M{X0 + W} 164 v6" />
    <text class="rot esq" x={X0} y="184">1 bit = 32 µs (31,25 kbit/s)</text>
    <text class="rot esq" x={X0} y="199">sinal de ±0,4 V sobre ~24 V DC</text>
  </svg>
  <p class="passo" aria-live="polite">
    Bit {bitAtual + 1} = {bits[bitAtual]}:
    {bits[bitAtual] ? 'o sinal sobe no meio do bit (baixo → alto).' : 'o sinal desce no meio do bit (alto → baixo).'}
    Toque nos bits para trocar.
  </p>
</div>

<style>
  .manchester {
    max-width: 520px;
  }
  .bit {
    cursor: pointer;
    outline: none;
  }
  .bit rect {
    fill: var(--superficie-2);
    stroke: var(--borda);
    transition:
      fill 0.2s,
      stroke 0.2s;
  }
  .bit:hover rect,
  .bit:focus-visible rect {
    stroke: var(--destaque);
  }
  .bit.atual rect {
    fill: var(--destaque-fundo);
    stroke: var(--destaque);
  }
  .bit text {
    font: 700 14px var(--fonte-mono);
    fill: var(--texto);
    text-anchor: middle;
  }
  .div {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .meio {
    stroke: var(--borda);
    stroke-dasharray: 2 4;
  }
  .onda {
    fill: none;
    stroke: #4ade80;
    stroke-width: 2.4;
    stroke-linejoin: round;
  }
  .cursor {
    fill: var(--destaque);
    opacity: 0.8;
  }
  .seta {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .cota {
    fill: none;
    stroke: var(--texto-2);
  }
  .rot {
    fill: var(--texto-2);
    font: 11px var(--fonte);
    text-anchor: middle;
  }
  .esq {
    text-anchor: start;
  }
  .passo {
    margin: 0.4rem 0 0;
    min-height: 2.6em;
    font-size: 0.92rem;
    text-align: center;
  }
</style>
