<script lang="ts">
  // Almoxarifado: peças para tirar e colocar na planta (toque para adicionar; com mouse, dá para arrastar).
  import { CATALOGO, ORDEM_ALMOXARIFADO, type Categoria } from '../../lib/simulacao/catalogo'
  import type { Peca, TipoPeca } from '../../lib/simulacao/tipos'
  import SimboloPeca from './SimboloPeca.svelte'

  let {
    aoEscolher,
    aoArrastar,
  }: {
    aoEscolher: (tipo: TipoPeca) => void
    aoArrastar: (tipo: TipoPeca, e: PointerEvent) => void
  } = $props()

  const GRUPOS: { categoria: Categoria; titulo: string }[] = [
    { categoria: 'equipamento', titulo: 'Equipamentos' },
    { categoria: 'linha', titulo: 'Na linha' },
    { categoria: 'instrumento', titulo: 'Instrumentos' },
  ]

  const TAGS: Partial<Record<TipoPeca, { letras: string; numero: string }>> = {
    transmissor: { letras: 'FT', numero: '' },
    controlador: { letras: 'FIC', numero: '' },
    indicador: { letras: 'FI', numero: '' },
  }

  function exemplo(tipo: TipoPeca): Peca {
    return { id: `mini-${tipo}`, tipo, x: 0, y: 0, ...CATALOGO[tipo].padrao }
  }

  function caixa(tipo: TipoPeca) {
    const { w, h } = CATALOGO[tipo]
    const lado = Math.max(w, h, 44) + 14
    return `${-lado / 2} ${-lado / 2 - (tipo === 'valvula-controle' ? 8 : 0)} ${lado} ${lado}`
  }

  function baixar(tipo: TipoPeca, e: PointerEvent) {
    if (e.pointerType === 'mouse' && e.button === 0) {
      e.preventDefault()
      aoArrastar(tipo, e)
    }
  }
</script>

<div class="almoxarifado">
  {#each GRUPOS as g (g.categoria)}
    <h4>{g.titulo}</h4>
    <div class="itens">
      {#each ORDEM_ALMOXARIFADO.filter((t) => CATALOGO[t].categoria === g.categoria) as tipo (tipo)}
        <button
          class="item"
          onclick={() => aoEscolher(tipo)}
          onpointerdown={(e) => baixar(tipo, e)}
          title={CATALOGO[tipo].ajuda}
        >
          <svg viewBox={caixa(tipo)} aria-hidden="true">
            <SimboloPeca peca={exemplo(tipo)} tag={TAGS[tipo]} miniatura />
          </svg>
          <span>{CATALOGO[tipo].rotulo}</span>
        </button>
      {/each}
    </div>
  {/each}
</div>

<style>
  .almoxarifado {
    display: grid;
    gap: 0.4rem;
  }
  h4 {
    margin: 0.3rem 0 0;
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--texto-2);
  }
  .itens {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    gap: 0.4rem;
  }
  .item {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    padding: 0.45rem 0.3rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie-2);
    color: var(--texto);
    font: inherit;
    font-size: 0.74rem;
    line-height: 1.2;
    text-align: center;
    cursor: grab;
    touch-action: manipulation;
  }
  .item:hover {
    border-color: var(--destaque);
  }
  .item:active {
    cursor: grabbing;
  }
  svg {
    width: 48px;
    height: 48px;
  }
</style>
