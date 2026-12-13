<script lang="ts">
  // Tubo de Bourdon: com a pressão, o tubo curvo tende a se endireitar e a ponta move o ponteiro.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(1)
  const p = $derived(0.5 + 0.5 * Math.sin(relogio.t * 0.9)) // 0 a 1 da escala
  const cx = 130, cy = 100, R = 56
  const inicio = 215 // graus (entrada do tubo, embaixo à esquerda)
  const varredura = $derived(250 - p * 22) // o tubo "abre" com a pressão
  const rad = (g: number) => (g * Math.PI) / 180
  const ponto = (g: number, r = R) => [cx + r * Math.cos(rad(g)), cy - r * Math.sin(rad(g))]
  const arco = $derived.by(() => {
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const g = inicio - (varredura * i) / 40
      const r = R + (i / 40) * p * 10
      const [x, y] = ponto(g, r)
      pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    }
    return pts.join(' ')
  })
  const ponta = $derived(ponto(inicio - varredura, R + p * 10))
  const angPonteiro = $derived(-135 + p * 270)
</script>

<svg viewBox="0 0 420 220" role="img" aria-label="Manômetro de tubo de Bourdon: o tubo se abre com a pressão e move o ponteiro">
  <circle cx={cx} cy={cy} r="84" class="caixa" />
  <path d={arco} class="tubo" />
  <line x1={ponta[0]} y1={ponta[1]} x2={cx + 6} y2={cy - 4} class="biela" />
  <rect x={cx - 10} y={cy + 80} width="20" height="16" class="soquete" />
  <line x1={cx} y1={cy + 96} x2={cx} y2="218" class="entrada" />
  <circle cx={cx} cy={cy} r="5" class="eixo" />
  <text x={cx + 10} y="212" class="t esq">pressão do processo</text>

  <g transform="translate(300 105)">
    <circle r="70" class="mostrador" />
    {#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
      {@const a = rad(-135 + i * 27 - 90)}
      <line x1={58 * Math.cos(a)} y1={58 * Math.sin(a)} x2={66 * Math.cos(a)} y2={66 * Math.sin(a)} class="marca" />
      {#if i % 2 === 0}<text x={46 * Math.cos(a)} y={46 * Math.sin(a) + 4} class="n">{i}</text>{/if}
    {/each}
    <line x1="0" y1="0" x2="0" y2="-58" class="ponteiro" transform="rotate({angPonteiro})" />
    <circle r="5" class="eixo" />
    <text y="30" class="n un">bar</text>
  </g>
  <text x="300" y="196" class="t">{(p * 10).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} bar</text>
</svg>

<style>
  .caixa { fill: var(--superficie-2); stroke: var(--borda); stroke-width: 2; }
  .tubo { fill: none; stroke: var(--destaque); stroke-width: 9; stroke-linecap: round; }
  .biela { stroke: var(--texto-2); stroke-width: 2; }
  .soquete { fill: var(--texto-2); }
  .entrada { stroke: var(--fluido); stroke-width: 5; }
  .eixo { fill: var(--texto); }
  .mostrador { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 3; }
  .marca { stroke: var(--texto-2); stroke-width: 2; }
  .n { fill: var(--texto); font: 11px var(--fonte-mono); text-anchor: middle; }
  .un { fill: var(--texto-2); }
  .ponteiro { stroke: var(--perigo); stroke-width: 3; stroke-linecap: round; }
  .esq { text-anchor: start; }
  .t { fill: var(--texto-2); font: 12px var(--fonte); text-anchor: middle; }
  .t.esq { text-anchor: start; }
</style>
