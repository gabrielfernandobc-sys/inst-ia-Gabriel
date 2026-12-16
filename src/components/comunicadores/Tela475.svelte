<script lang="ts">
  // Tela do comunicador tipo 475 (desenho genérico): barra de título, lista numerada, valores pendentes
  // em amarelo com asterisco e as teclas de função (softkeys) que mudam conforme a tela.
  import { tx, type No } from '../../lib/comunicadores/menus'
  import type { Navegador, Quadro } from '../../lib/comunicadores/navegador.svelte'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'

  let { sim, nav, ajudaAberta = $bindable(false) }: { sim: Simulacao; nav: Navegador; ajudaAberta?: boolean } = $props()

  const L = (x: { en: string; pt: string } | string) => tx(x, sim.idioma)
  const q = $derived(nav.topo)
  const itens = $derived(q?.tipo === 'menu' ? nav.itens(q.no) : [])
  const VISIVEIS = 7
  const inicio = $derived(q?.tipo === 'menu' ? Math.max(0, Math.min(q.sel - 3, itens.length - VISIVEIS)) : 0)

  const titulo = $derived.by(() => {
    if (sim.conexao === 'hart') return `Generic: ${sim.hart.tag}`
    if (sim.conexao === 'ff') return `FF: ${sim.equipamentoFF}`
    return sim.idioma === 'en' ? 'Field Communicator' : 'Comunicador de campo'
  })

  function textoItem(no: No): string {
    if (no.tipo === 'valor') return nav.textoDe(no).texto
    if (no.tipo === 'menu' && no.resumo) return no.resumo(sim)
    return ''
  }

  // Tecla MODE: em um bloco FF, abre o TARGET do MODE_BLK
  const modoNo = $derived.by(() => {
    if (q?.tipo !== 'menu' || !q.no.bloco || !q.no.id.startsWith('ff-')) return undefined
    const primeiro = nav.itens(q.no)[0]
    if (primeiro?.tipo !== 'menu' || !primeiro.id.endsWith('-mode')) return undefined
    return nav.itens(primeiro)[0]
  })

  type Soft = { rotulo: string; acao: () => void; destaque?: boolean }
  const softkeys = $derived.by((): Soft[] => {
    if (nav.popup) {
      const p = nav.popup
      return p.cancelavel
        ? [{ rotulo: 'ABORT', acao: () => nav.fecharPopup(false) }, { rotulo: 'OK', acao: () => nav.fecharPopup(true), destaque: true }]
        : [{ rotulo: 'OK', acao: () => nav.fecharPopup(true), destaque: true }]
    }
    if (!q) return []
    const help = { rotulo: 'HELP', acao: () => (ajudaAberta = !ajudaAberta) }
    switch (q.tipo) {
      case 'menu': {
        const k: Soft[] = [help]
        if (nav.pendentes.length) k.push({ rotulo: 'SEND', acao: () => nav.enviar(), destaque: true })
        if (modoNo) k.push({ rotulo: 'MODE', acao: () => nav.abrir(modoNo!) })
        if (nav.pilha.length > 1) k.push({ rotulo: 'HOME', acao: () => irHome() })
        k.push({ rotulo: 'BACK', acao: () => nav.voltar() })
        return k
      }
      case 'valor':
        return [help, { rotulo: 'EXIT', acao: () => nav.voltar() }]
      case 'edicao':
        return q.no.editar?.tipo === 'lista'
          ? [help, { rotulo: 'ESC', acao: () => nav.voltar() }, { rotulo: 'ENTER', acao: () => nav.selecionar(), destaque: true }]
          : [help, { rotulo: 'DEL', acao: () => nav.apagar() }, { rotulo: 'ESC', acao: () => nav.voltar() }, { rotulo: 'ENTER', acao: () => nav.selecionar(), destaque: true }]
      case 'metodo': {
        const tela = q.tela
        if (tela.tipo === 'espera') return [{ rotulo: 'ABORT', acao: () => nav.responder('abort') }]
        if (tela.tipo === 'info')
          return tela.abortavel
            ? [{ rotulo: 'ABORT', acao: () => nav.responder('abort') }, { rotulo: 'OK', acao: () => nav.selecionar(), destaque: true }]
            : [{ rotulo: 'OK', acao: () => nav.selecionar(), destaque: true }]
        if (tela.tipo === 'numero')
          return [{ rotulo: 'ABORT', acao: () => nav.responder('abort') }, { rotulo: 'DEL', acao: () => nav.apagar() }, { rotulo: 'ENTER', acao: () => nav.selecionar(), destaque: true }]
        return [{ rotulo: 'ABORT', acao: () => nav.responder('abort') }, { rotulo: 'ENTER', acao: () => nav.selecionar(), destaque: true }]
      }
      default:
        return [{ rotulo: 'BACK', acao: () => nav.voltar() }]
    }
  })

  function irHome() {
    // HOME volta ao menu raiz do protocolo (Online ou lista de equipamentos)
    const i = nav.pilha.findIndex((x: Quadro) => x.no.id === 'online' || x.no.id === 'ff-live')
    if (i >= 0) nav.pilha = nav.pilha.slice(0, i + 1)
    else nav.inicio()
  }

  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/ '.split('')
  const ajudaNo = $derived(nav.emFoco)
</script>

<div class="tela">
  <div class="barra-titulo">
    <span class="nome">{titulo}</span>
    {#if sim.conexao}
      <span class="com" title="Comunicando" aria-label="Comunicando">
        <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M1 6h3l2-4 3 8 3-8 2 4h5" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
      </span>
    {/if}
  </div>

  {#if q}
    <div class="subtitulo">{L(q.no.titulo)}</div>
    <div class="corpo">
      {#if q.tipo === 'menu'}
        <ol class="lista">
          {#each itens.slice(inicio, inicio + VISIVEIS) as item, j (item.id)}
            {@const i = inicio + j}
            {@const valorTxt = textoItem(item)}
            {@const pend = item.tipo === 'valor' && nav.textoDe(item).pendente}
            <li>
              <button class="item" class:sel={i === q.sel} class:pendente={pend} onclick={() => nav.escolherItem(i)}>
                <span class="num">{i + 1}</span>
                <span class="rot">{L(item.titulo)}{#if item.tipo === 'menu' && !item.resumo}<span class="seta"> ▸</span>{/if}</span>
                {#if valorTxt}<span class="val">{valorTxt}{pend ? '*' : ''}</span>{/if}
              </button>
            </li>
          {/each}
        </ol>
        {#if itens.length > VISIVEIS}
          <div class="rolagem" aria-hidden="true">{q.sel + 1}/{itens.length}</div>
        {/if}
      {:else if q.tipo === 'valor'}
        <div class="valor-grande">{nav.textoDe(q.no).texto}</div>
        <p class="nota">{sim.idioma === 'en' ? 'Read only' : 'Só leitura'}</p>
      {:else if q.tipo === 'edicao' && q.no.editar}
        {@const e = q.no.editar}
        <p class="nota">{sim.idioma === 'en' ? 'Device value:' : 'No equipamento:'} <strong>{q.no.ler(sim)}</strong></p>
        {#if e.tipo === 'lista'}
          <ol class="lista">
            {#each e.opcoes(sim) as op, i (i)}
              <li>
                <button class="item" class:sel={i === q.sel} onclick={() => nav.escolherItem(i)}>
                  <span class="radio" class:on={i === q.sel}></span>
                  <span class="rot">{L(op)}</span>
                </button>
              </li>
            {/each}
          </ol>
        {:else}
          <div class="campo">
            <span class="texto-campo">{q.texto}<span class="cursor"></span></span>
            {#if e.tipo === 'numero' && e.unidade}<span class="un">{e.unidade(sim)}</span>{/if}
          </div>
          {#if e.tipo === 'texto'}
            <div class="teclado-tela">
              {#each LETRAS as c (c)}
                <button onclick={() => nav.digitar(c)}>{c === ' ' ? '␣' : c}</button>
              {/each}
            </div>
          {:else}
            <p class="nota">{sim.idioma === 'en' ? 'Type with the keypad' : 'Digite no teclado do aparelho'}</p>
          {/if}
        {/if}
      {:else if q.tipo === 'metodo'}
        {@const tela = q.tela}
        <div class="metodo" class:alerta={tela.tipo === 'info' && tela.alerta}>
          <p class="msg">{L(tela.texto)}</p>
          {#if tela.tipo === 'espera'}
            <button class="espera" onclick={() => nav.pularEspera()} aria-label="Pular espera"><span class="giro"></span></button>
          {:else if tela.tipo === 'escolha'}
            <ol class="lista">
              {#each tela.opcoes as op, i (i)}
                <li>
                  <button class="item" class:sel={i === q.sel} onclick={() => nav.escolherItem(i)}>
                    <span class="num">{i + 1}</span><span class="rot">{L(op)}</span>
                  </button>
                </li>
              {/each}
            </ol>
          {:else if tela.tipo === 'numero'}
            <div class="campo">
              <span class="texto-campo">{q.texto}<span class="cursor"></span></span>
              {#if tela.unidade}<span class="un">{tela.unidade}</span>{/if}
            </div>
          {/if}
        </div>
      {/if}

      {#if nav.popup}
        <div class="popup" class:erro={nav.popup.erro} role="alertdialog" aria-live="assertive">
          <p>{L(nav.popup.texto)}</p>
        </div>
      {/if}
      {#if ajudaAberta && ajudaNo?.ajuda}
        <button class="ajuda" onclick={() => (ajudaAberta = false)}>
          <strong>{L(ajudaNo.titulo)}</strong>
          <span>{ajudaNo.ajuda}</span>
          <small>{sim.idioma === 'en' ? 'Tap to close' : 'Toque para fechar'}</small>
        </button>
      {/if}
    </div>
    <div class="softkeys">
      {#each softkeys as k (k.rotulo)}
        <button class:destaque={k.destaque} onclick={k.acao}>{k.rotulo}</button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .tela {
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    height: 100%;
    background: #e8edf2;
    color: #10202f;
    font: 13px/1.25 var(--fonte);
    overflow: hidden;
  }
  .barra-titulo {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.5rem;
    background: #1d4f8f;
    color: #fff;
    font-weight: 600;
    font-size: 12px;
  }
  .nome {
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .com {
    color: #7ee0a7;
    display: grid;
  }
  .subtitulo {
    padding: 0.25rem 0.5rem;
    background: #c8d4e2;
    font-weight: 700;
    font-size: 12.5px;
    border-bottom: 1px solid #a9b8ca;
  }
  .corpo {
    position: relative;
    overflow: hidden;
    padding: 0.2rem 0;
  }
  .lista {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .item {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    width: 100%;
    padding: 0.32rem 0.5rem;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .item.sel {
    background: #2f6db5;
    color: #fff;
  }
  .item.pendente .val {
    background: #ffe46b;
    color: #3a2c00;
    padding: 0 0.2rem;
    border-radius: 2px;
  }
  .num {
    width: 1.1em;
    flex: none;
    font-weight: 700;
    text-align: right;
  }
  .rot {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .seta {
    opacity: 0.6;
  }
  .val {
    flex: none;
    max-width: 52%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
  .rolagem {
    position: absolute;
    right: 4px;
    bottom: 2px;
    font-size: 10px;
    color: #4b5d72;
  }
  .valor-grande {
    margin: 1rem 0.6rem 0.3rem;
    font: 700 20px var(--fonte-mono);
    word-break: break-word;
  }
  .nota {
    margin: 0.4rem 0.6rem;
    color: #42566d;
    font-size: 12px;
  }
  .campo {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0.4rem 0.6rem;
    padding: 0.35rem 0.45rem;
    border: 2px solid #2f6db5;
    background: #fff;
    font: 600 16px var(--fonte-mono);
  }
  .texto-campo {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
  }
  .cursor {
    display: inline-block;
    width: 2px;
    height: 1em;
    margin-left: 1px;
    vertical-align: -2px;
    background: #10202f;
    animation: pisca 1s steps(1) infinite;
  }
  @keyframes pisca {
    50% {
      opacity: 0;
    }
  }
  .un {
    color: #42566d;
    font-size: 13px;
  }
  .radio {
    width: 10px;
    height: 10px;
    flex: none;
    border: 2px solid currentColor;
    border-radius: 50%;
  }
  .radio.on {
    background: currentColor;
  }
  .teclado-tela {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 2px;
    margin: 0.3rem 0.4rem;
  }
  .teclado-tela button {
    padding: 0.28rem 0;
    border: 1px solid #9fb0c3;
    border-radius: 3px;
    background: #fff;
    color: #10202f;
    font: 600 11px var(--fonte-mono);
    cursor: pointer;
  }
  .metodo {
    padding: 0.4rem 0.6rem;
  }
  .metodo.alerta .msg {
    color: #9b1c1c;
    font-weight: 700;
  }
  .msg {
    margin: 0 0 0.5rem;
    white-space: pre-line;
  }
  .metodo .lista .item {
    padding-left: 0;
  }
  .espera {
    display: grid;
    place-items: center;
    width: 100%;
    padding: 1rem 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .giro {
    width: 26px;
    height: 26px;
    border: 3px solid #9fb0c3;
    border-top-color: #1d4f8f;
    border-radius: 50%;
    animation: gira 0.8s linear infinite;
  }
  @keyframes gira {
    to {
      transform: rotate(360deg);
    }
  }
  .popup {
    position: absolute;
    inset: 18% 8% auto;
    padding: 0.7rem 0.8rem;
    border: 2px solid #1d4f8f;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 6px 18px rgb(0 0 0 / 0.35);
  }
  .popup.erro {
    border-color: #b42318;
  }
  .popup p {
    margin: 0;
    white-space: pre-line;
    font-weight: 600;
  }
  .ajuda {
    position: absolute;
    inset: 0;
    display: grid;
    align-content: start;
    gap: 0.35rem;
    padding: 0.6rem;
    border: 0;
    background: #fffbe6;
    color: #10202f;
    font: inherit;
    text-align: left;
    overflow: auto;
    cursor: pointer;
  }
  .ajuda small {
    color: #6b5d00;
  }
  .softkeys {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 2px;
    padding: 3px;
    background: #9fb0c3;
  }
  .softkeys button {
    padding: 0.38rem 0.1rem;
    border: 1px solid #7d90a7;
    border-radius: 3px;
    background: linear-gradient(#f4f7fa, #d4dde8);
    color: #10202f;
    font: 700 11px var(--fonte);
    cursor: pointer;
  }
  .softkeys button.destaque {
    background: linear-gradient(#ffe98a, #f2c94c);
  }
</style>
