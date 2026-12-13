<script lang="ts">
  // Uma ligação do diagrama: tubulação (com fluxo animado na simulação), tomada de impulso ou sinal.
  import LinhaSinal from '../isa/LinhaSinal.svelte'
  import type { Ligacao } from '../../lib/simulacao/tipos'

  let {
    ligacao,
    pontos,
    selecionada = false,
    vazao = 0,
    vapor = 0,
    simulando = false,
    sinalVivo = false,
    aoTocar,
  }: {
    ligacao: Ligacao
    pontos: [number, number][]
    selecionada?: boolean
    vazao?: number
    vapor?: number
    simulando?: boolean
    sinalVivo?: boolean
    aoTocar?: (e: PointerEvent) => void
  } = $props()

  const d = $derived(pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '))

  // Seta no meio do trecho mais longo, no sentido do desenho
  const seta = $derived.by(() => {
    let melhor = -1
    let k = 0
    for (let i = 1; i < pontos.length; i++) {
      const c = Math.hypot(pontos[i][0] - pontos[i - 1][0], pontos[i][1] - pontos[i - 1][1])
      if (c > melhor) {
        melhor = c
        k = i
      }
    }
    if (melhor < 30) return ''
    const [x0, y0] = pontos[k - 1]
    const [x1, y1] = pontos[k]
    const ux = (x1 - x0) / melhor
    const uy = (y1 - y0) / melhor
    const mx = (x0 + x1) / 2
    const my = (y0 + y1) / 2
    const p = (a: number, n: number) => `${mx + ux * a - uy * n},${my + uy * a + ux * n}`
    return `${p(5, 0)} ${p(-4, -4.5)} ${p(-4, 4.5)}`
  })

  const fluxo = $derived(Math.abs(vazao))
  const duracao = $derived(Math.min(4, Math.max(0.25, 25 / Math.max(fluxo, 0.1))))
</script>

<g class="ligacao {ligacao.tipo}" class:selecionada>
  {#if ligacao.tipo === 'processo'}
    <path {d} class="tubo" />
    {#if simulando && fluxo > 0.3}
      <path
        {d}
        class="fluxo"
        class:vapor={vapor > 0.5}
        style:animation-duration="{duracao}s"
        style:animation-direction={vazao < 0 ? 'reverse' : 'normal'}
      />
    {/if}
    {#if seta}<polygon points={seta} class="seta" />{/if}
  {:else if ligacao.tipo === 'tomada'}
    <path {d} class="impulso" />
  {:else}
    <g class="sinal">
      <LinhaSinal {pontos} tipo={ligacao.meio ?? 'eletrico'} pulso={simulando && sinalVivo} duracao={1.6} />
    </g>
  {/if}
  <!-- área de toque larga, invisível -->
  <path {d} class="toque" onpointerdown={aoTocar} role="presentation" />
</g>

<style>
  .tubo {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 2.6;
    stroke-linejoin: round;
  }
  .fluxo {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 2.6;
    stroke-dasharray: 7 11;
    stroke-linejoin: round;
    animation: fluir linear infinite;
  }
  .fluxo.vapor {
    stroke: var(--p-vapor);
  }
  @keyframes fluir {
    from {
      stroke-dashoffset: 18;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  .seta {
    fill: var(--texto-2);
  }
  .impulso {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 1.2;
  }
  .sinal {
    color: var(--texto-2);
  }
  .selecionada .tubo,
  .selecionada .impulso {
    stroke: var(--destaque);
  }
  .selecionada .seta {
    fill: var(--destaque);
  }
  .selecionada .sinal {
    color: var(--destaque);
  }
  .toque {
    fill: none;
    stroke: transparent;
    stroke-width: 16;
    stroke-linejoin: round;
    cursor: pointer;
  }
  @media (prefers-reduced-motion: reduce) {
    .fluxo {
      animation: none;
    }
  }
</style>
