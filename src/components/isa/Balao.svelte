<script lang="ts">
  // Balão de instrumento (estilo ISA 5.1), desenhado dentro de um <svg>.
  // Forma = tipo de função; linhas horizontais = localização.
  import type { LocalInstrumento, TipoFuncao } from './tipos'

  let {
    x = 0,
    y = 0,
    r = 20,
    letras,
    numero = '',
    local = 'campo',
    funcao = 'discreto',
  }: {
    x?: number
    y?: number
    r?: number
    letras: string
    numero?: string
    local?: LocalInstrumento
    funcao?: TipoFuncao
  } = $props()

  const linhas = $derived(
    local === 'campo' ? [] : local === 'central' || local === 'central-oculto' ? [0] : [-r * 0.12, r * 0.12],
  )
  const tracejada = $derived(local.endsWith('oculto'))
  const hexagono = $derived(
    [0, 60, 120, 180, 240, 300]
      .map((a) => {
        const rad = (a * Math.PI) / 180
        return `${x + r * Math.cos(rad)},${y + r * Math.sin(rad)}`
      })
      .join(' '),
  )
  const tamLetras = $derived(letras.length > 3 ? r * 0.5 : r * 0.6)
</script>

<g class="balao">
  {#if funcao === 'compartilhado' || funcao === 'logico'}
    <rect x={x - r} y={y - r} width={r * 2} height={r * 2} class="forma" />
  {/if}
  {#if funcao === 'discreto' || funcao === 'compartilhado'}
    <circle cx={x} cy={y} {r} class="forma" />
  {:else if funcao === 'computador'}
    <polygon points={hexagono} class="forma" />
  {:else if funcao === 'logico'}
    <polygon points="{x},{y - r} {x + r},{y} {x},{y + r} {x - r},{y}" class="forma" />
  {/if}
  {#each linhas as dy (dy)}
    <line x1={x - r} x2={x + r} y1={y + dy} y2={y + dy} class="divisa" class:tracejada />
  {/each}
  <text {x} y={y - r * (linhas.length > 1 ? 0.3 : 0.18)} class="letras" style:font-size="{tamLetras}px">{letras}</text>
  {#if numero}
    <text {x} y={y + r * (linhas.length > 1 ? 0.7 : 0.62)} class="numero" style:font-size="{r * 0.48}px">{numero}</text>
  {/if}
</g>

<style>
  .forma {
    fill: var(--superficie);
    stroke: currentColor;
    stroke-width: 1.8;
  }
  .divisa {
    stroke: currentColor;
    stroke-width: 1.4;
  }
  .tracejada {
    stroke-dasharray: 3 2.5;
  }
  text {
    font-family: var(--fonte-mono);
    fill: currentColor;
    text-anchor: middle;
  }
  .letras {
    font-weight: 700;
  }
</style>
