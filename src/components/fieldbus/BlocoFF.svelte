<script lang="ts">
  // Desenho SVG de um bloco Foundation Fieldbus (use dentro de um <svg>).
  // Mostra sigla, tag, conectores de entrada/saída, modo atual e, se pedido, valores nas saídas.
  // Para ligar blocos, use geometria() e caminhoLigacao() de src/lib/fieldbus/desenho.ts com o mesmo x, y e largura.
  import { bloco, CATEGORIAS, type BlocoId, type Modo } from '../../lib/fieldbus/blocos'
  import { geometria } from '../../lib/fieldbus/desenho'

  let {
    id,
    x,
    y,
    largura = 116,
    tag = '',
    entradas,
    saidas,
    modo,
    executando = false,
    selecionado = false,
    falha = false,
    valores = {},
    destaques = [],
    onclick,
  }: {
    id: BlocoId
    x: number
    y: number
    largura?: number
    /** Texto ao lado da sigla, ex.: "FT-101". */
    tag?: string
    entradas?: string[]
    saidas?: string[]
    /** Modo atual (MODE_BLK.Actual), mostrado no rodapé. */
    modo?: Modo
    /** Brilho de "executando agora" (macrociclo). */
    executando?: boolean
    selecionado?: boolean
    /** Contorno vermelho: bloco com erro ou status Bad. */
    falha?: boolean
    /** Texto curto ao lado de cada conector, por nome do parâmetro. */
    valores?: Record<string, string>
    /** Conectores em destaque. */
    destaques?: string[]
    onclick?: () => void
  } = $props()

  const def = $derived(bloco(id)!)
  const g = $derived(geometria(def, x, y, largura, entradas, saidas))
  const cor = $derived(CATEGORIAS[def.categoria].cor)
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (o papel vira button quando há onclick) -->
<g
  class="bloco"
  class:executando
  class:selecionado
  class:falha
  class:clicavel={!!onclick}
  style:--cor={cor}
  role={onclick ? 'button' : 'img'}
  tabindex={onclick ? 0 : undefined}
  aria-label="{def.sigla} {tag} {def.nome}{modo ? `, modo ${modo}` : ''}"
  {onclick}
  onkeydown={onclick
    ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onclick()
        }
      }
    : undefined}
>
  <rect class="caixa" x={g.x} y={g.y} width={g.largura} height={g.altura} rx="5" />
  <rect class="faixa" x={g.x} y={g.y} width={g.largura} height="18" rx="5" />
  <rect class="faixa" x={g.x} y={g.y + 10} width={g.largura} height="8" />
  <text class="sigla" x={g.x + 6} y={g.y + 13}>{def.sigla}</text>
  {#if tag}<text class="tag" x={g.x + g.largura - 6} y={g.y + 13}>{tag}</text>{/if}

  {#each g.entradas as nome (nome)}
    {@const [px, py] = g.entrada(nome)}
    <line class="pino" class:realce={destaques.includes(nome)} x1={px - 6} y1={py} x2={px} y2={py} />
    <text class="porta" x={px + 4} y={py + 3.5}>{nome}</text>
    {#if valores[nome]}<text class="valor esq" x={px - 8} y={py - 3}>{valores[nome]}</text>{/if}
  {/each}
  {#each g.saidas as nome (nome)}
    {@const [px, py] = g.saida(nome)}
    <line class="pino" class:realce={destaques.includes(nome)} x1={px} y1={py} x2={px + 6} y2={py} />
    <text class="porta dir" x={px - 4} y={py + 3.5}>{nome}</text>
    {#if valores[nome]}<text class="valor" x={px + 8} y={py - 3}>{valores[nome]}</text>{/if}
  {/each}

  {#if modo}
    <g class="modo" class:oos={modo === 'OOS'} class:alerta={modo === 'IMan' || modo === 'LO' || modo === 'Man'}>
      <rect x={g.x + g.largura - 40} y={g.y + g.altura - 4} width="34" height="13" rx="6.5" />
      <text x={g.x + g.largura - 23} y={g.y + g.altura + 5.5}>{modo}</text>
    </g>
  {/if}
</g>

<style>
  .bloco {
    outline: none;
  }
  .caixa {
    fill: var(--superficie);
    stroke: var(--cor);
    stroke-width: 1.6;
    transition:
      stroke-width 0.2s,
      filter 0.2s;
  }
  .faixa {
    fill: var(--cor);
    opacity: 0.9;
  }
  .sigla {
    font: 700 11px var(--fonte);
    fill: #0f1720;
  }
  .tag {
    font: 600 9.5px var(--fonte-mono);
    fill: #0f1720;
    text-anchor: end;
  }
  .porta {
    font: 8.5px var(--fonte-mono);
    fill: var(--texto-2);
  }
  .porta.dir {
    text-anchor: end;
  }
  .valor {
    font: 600 9px var(--fonte-mono);
    fill: var(--texto);
  }
  .valor.esq {
    text-anchor: end;
  }
  .pino {
    stroke: var(--cor);
    stroke-width: 2;
  }
  .pino.realce {
    stroke: var(--destaque);
    stroke-width: 3;
  }
  .executando .caixa {
    stroke-width: 3;
    filter: drop-shadow(0 0 6px var(--cor));
  }
  .selecionado .caixa {
    stroke: var(--destaque);
    stroke-width: 3;
  }
  .falha .caixa {
    stroke: var(--perigo);
    stroke-width: 2.4;
    stroke-dasharray: 5 3;
  }
  .clicavel {
    cursor: pointer;
  }
  .clicavel:hover .caixa,
  .clicavel:focus-visible .caixa {
    stroke-width: 3;
  }
  .modo rect {
    fill: var(--ok);
  }
  .modo.alerta rect {
    fill: var(--destaque);
  }
  .modo.oos rect {
    fill: var(--perigo);
  }
  .modo text {
    font: 700 8.5px var(--fonte);
    fill: #0f1720;
    text-anchor: middle;
  }
</style>
