<script lang="ts">
  // Linha de processo ou de sinal (estilo ISA 5.1) ao longo de uma poligonal.
  // As marcas de cada tipo (traços, xis, círculos) são distribuídas pelo comprimento.
  import type { TipoSinal } from './tipos'

  let {
    pontos,
    tipo = 'eletrico',
    passo = 16,
    pulso = false,
    duracao = 2.2,
    classe = '',
  }: {
    pontos: [number, number][]
    tipo?: TipoSinal
    /** Distância entre marcas, em unidades do SVG. */
    passo?: number
    /** Mostra um pulso andando pela linha (sinal "vivo"). */
    pulso?: boolean
    duracao?: number
    classe?: string
  } = $props()

  const d = $derived(pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '))

  interface Marca {
    x: number
    y: number
    ux: number
    uy: number
  }

  const marcas = $derived.by(() => {
    if (tipo === 'processo' || tipo === 'eletrico') return []
    const r: Marca[] = []
    for (let i = 1; i < pontos.length; i++) {
      const [x0, y0] = pontos[i - 1]
      const [x1, y1] = pontos[i]
      const comp = Math.hypot(x1 - x0, y1 - y0)
      if (!comp) continue
      const ux = (x1 - x0) / comp
      const uy = (y1 - y0) / comp
      for (let s = passo / 2; s < comp - passo / 4; s += passo) {
        r.push({ x: x0 + ux * s, y: y0 + uy * s, ux, uy })
      }
    }
    return r
  })

  // Normal à linha: (-uy, ux)
  function seg(m: Marca, ax: number, an: number, bx: number, bn: number) {
    const nx = -m.uy
    const ny = m.ux
    return `M${m.x + m.ux * ax + nx * an} ${m.y + m.uy * ax + ny * an}L${m.x + m.ux * bx + nx * bn} ${m.y + m.uy * bx + ny * bn}`
  }
</script>

<g class="linha {tipo} {classe}">
  <path {d} class="traco" />
  {#each marcas as m, i (i)}
    {#if tipo === 'pneumatico'}
      <path d={seg(m, -3, -4, 1, 4) + seg(m, 1, -4, 5, 4)} class="marca" />
    {:else if tipo === 'capilar'}
      <path d={seg(m, -3, -3.5, 3, 3.5) + seg(m, -3, 3.5, 3, -3.5)} class="marca" />
    {:else if tipo === 'hidraulico'}
      <path d={seg(m, 0, -4.5, 0, 4.5) + seg(m, 0, 4.5, 4, 4.5)} class="marca" />
    {:else if tipo === 'dados'}
      <circle cx={m.x} cy={m.y} r="2.6" class="bolinha" />
    {/if}
  {/each}
  {#if pulso}
    <circle r="3.2" class="pulso">
      <animateMotion dur="{duracao}s" repeatCount="indefinite" path={d} />
    </circle>
  {/if}
</g>

<style>
  .traco {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linejoin: round;
  }
  .processo .traco {
    stroke-width: 2.6;
  }
  .eletrico .traco {
    stroke-dasharray: 6 4;
  }
  .dados .traco {
    stroke-width: 1.1;
  }
  .marca {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.3;
  }
  .bolinha {
    fill: var(--superficie);
    stroke: currentColor;
    stroke-width: 1.2;
  }
  .pulso {
    fill: var(--destaque);
  }
  @media (prefers-reduced-motion: reduce) {
    .pulso {
      display: none;
    }
  }
</style>
