<script lang="ts">
  // Aba Simulações: editor livre de diagramas de processo, exemplos prontos e desafios guiados.
  import { onMount, untrack } from 'svelte'
  import EditorDiagrama from '../components/simulacao/EditorDiagrama.svelte'
  import {
    carregarDiagrama,
    desafiosConcluidos,
    esquecerDiagrama,
    marcarConcluido,
    salvarDiagrama,
  } from '../lib/simulacao/armazenamento'
  import { DESAFIOS, EXEMPLOS, avaliarDesafio, type Desafio } from '../lib/simulacao/modelos'
  import type { Motor } from '../lib/simulacao/motor'
  import type { Diagrama } from '../lib/simulacao/tipos'
  import { registrarAba, registrarPagina } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  let { tela, id }: { tela?: 'livre' | 'desafio' | 'exemplo'; id?: string } = $props()

  let concluidos = $state(desafiosConcluidos())
  const desafio = $derived(tela === 'desafio' ? DESAFIOS.find((x) => x.id === id) : undefined)
  const exemplo = $derived(tela === 'exemplo' ? EXEMPLOS.find((x) => x.id === id) : undefined)
  const indice = $derived(desafio ? DESAFIOS.indexOf(desafio) : -1)
  const proximo = $derived(indice >= 0 ? DESAFIOS[indice + 1] : undefined)

  // Progresso: exemplos abertos (os desafios vencidos já ficam em armazenamento.ts) e a página para "continuar".
  $effect(() => {
    const [dsf, ex, t] = [desafio, exemplo, tela]
    untrack(() => {
      if (ex) registrarAba('simulacoes', `exemplo:${ex.id}`)
      registrarPagina(
        dsf
          ? { caminho: `simulacoes/desafio/${dsf.id}`, titulo: dsf.titulo, onde: 'Simulações · Desafio' }
          : t === 'livre' || ex
            ? { caminho: 'simulacoes/livre', titulo: 'Editor de diagramas', onde: 'Simulações' }
            : { caminho: 'simulacoes', titulo: 'Monte a malha e veja funcionar', onde: 'Simulações' },
      )
    })
  })

  // Editor livre: abre o que estava salvo; exemplo: abre o livre e carrega o exemplo por cima (dá para desfazer)
  let editor = $state<ReturnType<typeof EditorDiagrama>>()
  const inicialLivre: Diagrama = carregarDiagrama('livre') ?? { pecas: [], ligacoes: [] }
  onMount(() => {
    if (!exemplo) return
    editor?.carregar(exemplo.criar())
    // O exemplo vira o diagrama livre: recarregar a página não deve abri-lo de novo por cima
    history.replaceState(null, '', link('simulacoes/livre'))
  })

  // ---------- Desafio ----------
  let versao = $state(0) // força recriar o editor ao recomeçar
  let segundos = $state(0)
  let falta = $state<string | undefined>()
  let venceu = $state(false)
  let mostrarDica = $state(false)
  // No celular a lista de tarefas começa fechada, para a planta aparecer sem rolar a tela.
  let tarefasAbertas = $state(typeof matchMedia === 'undefined' || matchMedia('(min-width: 760px)').matches)

  function inicialDesafio(dsf: Desafio): Diagrama {
    return carregarDiagrama(dsf.id) ?? dsf.criar()
  }

  function passoDesafio(d: Diagrama, motor: Motor, dt: number) {
    if (!desafio || venceu) return
    const r = avaliarDesafio(desafio, d, motor)
    falta = r.falta
    segundos = r.dentro ? segundos + dt : 0
    if (segundos >= desafio.segundos) {
      venceu = true
      marcarConcluido(desafio.id)
      concluidos = desafiosConcluidos()
    }
  }

  function recomecar() {
    if (!desafio) return
    esquecerDiagrama(desafio.id)
    segundos = 0
    venceu = false
    falta = undefined
    versao++
  }
</script>

{#if tela === 'livre' || tela === 'exemplo'}
  <nav class="trilha-nav"><a href={link('simulacoes')}>← Simulações</a></nav>
  <header class="cabecalho editor-cab">
    <h1>Editor de diagramas</h1>
    <p>Monte seu P&amp;ID, ligue as linhas e simule. Fica salvo neste aparelho.</p>
  </header>
  <div class="exemplos-barra" role="group" aria-label="Abrir exemplo">
    <span>Abrir exemplo:</span>
    {#each EXEMPLOS as ex (ex.id)}
      <button class="chip" onclick={() => editor?.carregar(ex.criar())}>{ex.titulo}</button>
    {/each}
  </div>
  <EditorDiagrama bind:this={editor} inicial={inicialLivre} aoMudar={(d) => salvarDiagrama('livre', d)} />
{:else if tela === 'desafio' && desafio}
  <nav class="trilha-nav"><a href={link('simulacoes')}>← Simulações</a></nav>
  <header class="cabecalho desafio-cab">
    <ol class="fases" aria-label="Desafios">
      {#each DESAFIOS as dsf, i (dsf.id)}
        <li>
          <a
            href={link(`simulacoes/desafio/${dsf.id}`)}
            class:feito={concluidos.includes(dsf.id)}
            class:atual={dsf.id === desafio.id}
            aria-current={dsf.id === desafio.id ? 'step' : undefined}
            aria-label="Desafio {i + 1}: {dsf.titulo}">{concluidos.includes(dsf.id) ? '✓' : i + 1}</a
          >
        </li>
      {/each}
    </ol>
    <p class="fase">Desafio {indice + 1} de {DESAFIOS.length}</p>
    <h1>{desafio.titulo}</h1>
    <p>{desafio.contexto}</p>
  </header>

  <div class="desafio-info">
    <details class="cartao tarefas" bind:open={tarefasAbertas}>
      <summary>O que fazer</summary>
      <ol>
        {#each desafio.tarefas as t, i (i)}<li>{t}</li>{/each}
      </ol>
      <button class="link" onclick={() => (mostrarDica = !mostrarDica)}>{mostrarDica ? 'Esconder dica' : 'Ver dica'}</button>
      {#if mostrarDica}<p class="dica-desafio">{desafio.dica}</p>{/if}
    </details>
    <div class="cartao objetivo" class:venceu>
      <p class="rotulo">Objetivo</p>
      <p class="texto-objetivo">{desafio.objetivo}</p>
      <div class="barra-progresso" role="progressbar" aria-valuemin="0" aria-valuemax={desafio.segundos} aria-valuenow={Math.min(segundos, desafio.segundos)}>
        <span style:width="{Math.min(100, (segundos / desafio.segundos) * 100)}%"></span>
      </div>
      {#if venceu}
        <p class="sucesso">Desafio concluído! A malha segurou a variável no alvo.</p>
        <div class="acoes-desafio">
          {#if proximo}<a class="botao" href={link(`simulacoes/desafio/${proximo.id}`)}>Próximo desafio</a>{/if}
          <a class="botao botao-secundario" href={link('simulacoes/livre')}>Ir para o editor livre</a>
        </div>
      {:else if falta}
        <p class="falta">{falta}</p>
      {:else if segundos > 0}
        <p class="falta">Segurando no alvo: {Math.floor(segundos)} de {desafio.segundos} s…</p>
      {:else}
        <p class="falta">Quando a malha estiver pronta, vá para ▶ Simular.</p>
      {/if}
      <button class="link" onclick={recomecar}>Recomeçar desafio</button>
    </div>
  </div>

  {#key `${desafio.id}-${versao}`}
    <EditorDiagrama
      inicial={inicialDesafio(desafio)}
      marcadores={desafio.marcadores}
      aoMudar={(d) => salvarDiagrama(desafio.id, d)}
      aoPassoSimulacao={passoDesafio}
      aoReiniciarSimulacao={() => {
        segundos = 0
      }}
    />
  {/key}
{:else}
  <header class="cabecalho">
    <p class="sobretitulo">Simulações</p>
    <h1>Monte a malha e veja funcionar</h1>
    <p>
      Tire equipamentos e instrumentos do almoxarifado, ligue a tubulação e a fiação seguindo a ISA 5.1 e coloque a
      malha para rodar: mude o set point, passe para manual, simule falha de ar e crie perturbações.
    </p>
  </header>

  <section class="bloco">
    <h2>Desafios</h2>
    <p class="sub">Cada desafio traz parte da planta pronta. Complete a malha e segure a variável no alvo.</p>
    <div class="grade">
      {#each DESAFIOS as dsf, i (dsf.id)}
        <a class="cartao card-desafio" href={link(`simulacoes/desafio/${dsf.id}`)}>
          <span class="num" class:feito={concluidos.includes(dsf.id)}>{concluidos.includes(dsf.id) ? '✓' : i + 1}</span>
          <span>
            <strong>{dsf.titulo}</strong>
            <small>{dsf.objetivo}</small>
          </span>
        </a>
      {/each}
    </div>
  </section>

  <section class="bloco">
    <h2>Editor livre</h2>
    <div class="cartao livre">
      <p>Comece do zero ou de um exemplo. O diagrama fica salvo neste aparelho.</p>
      <a class="botao" href={link('simulacoes/livre')}>Abrir o editor</a>
    </div>
    <h3>Exemplos prontos</h3>
    <div class="grade">
      {#each EXEMPLOS as ex (ex.id)}
        <a class="cartao card-exemplo" href={link(`simulacoes/exemplo/${ex.id}`)}>
          <strong>{ex.titulo}</strong>
          <small>{ex.resumo}</small>
        </a>
      {/each}
    </div>
  </section>
{/if}

<style>
  .trilha-nav {
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
  }
  .trilha-nav a {
    color: var(--texto-2);
    text-decoration: none;
  }
  .cabecalho {
    margin-bottom: 1rem;
  }
  .cabecalho h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
    margin: 0.2rem 0 0.4rem;
  }
  .cabecalho p {
    margin: 0;
    color: var(--texto-2);
    max-width: 70ch;
  }
  .sobretitulo {
    color: var(--destaque) !important;
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .bloco {
    margin: 1.5rem 0;
  }
  .bloco h2 {
    font-size: 1.2rem;
    margin-bottom: 0.3rem;
  }
  .bloco h3 {
    font-size: 1rem;
    margin: 1rem 0 0.5rem;
  }
  .sub {
    margin: 0 0 0.75rem;
    color: var(--texto-2);
  }
  .card-desafio,
  .card-exemplo {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    color: var(--texto);
    text-decoration: none;
  }
  .card-exemplo {
    display: grid;
    gap: 0.25rem;
  }
  .card-desafio:hover,
  .card-exemplo:hover {
    border-color: var(--destaque);
  }
  .card-desafio span:last-child {
    display: grid;
  }
  small {
    color: var(--texto-2);
  }
  .num {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 50%;
    border: 2px solid var(--destaque);
    color: var(--destaque);
    font-weight: 700;
  }
  .num.feito {
    background: var(--ok);
    border-color: var(--ok);
    color: #052e1f;
  }
  .livre {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    align-items: center;
    justify-content: space-between;
  }
  .livre p {
    margin: 0;
  }
  .exemplos-barra {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    margin-bottom: 0.75rem;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .chip {
    padding: 0.35rem 0.75rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .chip:hover {
    border-color: var(--destaque);
  }
  .desafio-cab {
    text-align: center;
  }
  .desafio-cab p {
    margin: 0 auto;
  }
  .fases {
    display: flex;
    justify-content: center;
    gap: 2.2rem;
    margin: 0 0 0.6rem;
    padding: 0;
    list-style: none;
    position: relative;
  }
  .fases li {
    position: relative;
  }
  .fases li + li::before {
    content: '';
    position: absolute;
    right: 100%;
    top: 50%;
    width: 2.2rem;
    height: 3px;
    background: var(--borda);
  }
  .fases a {
    display: grid;
    place-items: center;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 50%;
    border: 2px solid var(--borda);
    background: var(--superficie);
    color: var(--texto-2);
    font-weight: 700;
    text-decoration: none;
  }
  .fases a.feito {
    background: var(--ok);
    border-color: var(--ok);
    color: #052e1f;
  }
  .fases a.atual {
    border-color: var(--destaque);
    color: var(--destaque);
    box-shadow: 0 0 0 4px var(--destaque-fundo);
  }
  .fases a.atual.feito {
    color: #052e1f;
  }
  .fase {
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--destaque) !important;
  }
  .desafio-info {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 0.9rem;
  }
  .tarefas summary {
    font-weight: 700;
    cursor: pointer;
  }
  .tarefas ol {
    margin: 0.5rem 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.3rem;
    font-size: 0.92rem;
  }
  .link {
    padding: 0;
    border: 0;
    background: none;
    color: var(--destaque);
    font: inherit;
    font-size: 0.88rem;
    cursor: pointer;
    text-decoration: underline;
  }
  .dica-desafio {
    margin: 0.4rem 0 0;
    padding: 0.5rem 0.7rem;
    border-left: 3px solid var(--fluido);
    background: var(--superficie-2);
    border-radius: 6px;
    font-size: 0.9rem;
  }
  .objetivo {
    display: grid;
    gap: 0.45rem;
    align-content: start;
  }
  .objetivo.venceu {
    border-color: var(--ok);
  }
  .rotulo {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--texto-2);
  }
  .texto-objetivo {
    margin: 0;
    font-weight: 650;
  }
  .barra-progresso {
    height: 10px;
    border-radius: 99px;
    background: var(--superficie-2);
    overflow: hidden;
  }
  .barra-progresso span {
    display: block;
    height: 100%;
    background: var(--ok);
    transition: width 0.2s linear;
  }
  .falta {
    margin: 0;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .sucesso {
    margin: 0;
    color: var(--ok);
    font-weight: 700;
  }
  .acoes-desafio {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .objetivo .link {
    justify-self: start;
  }
  @media (min-width: 760px) {
    .desafio-info {
      grid-template-columns: 3fr 2fr;
    }
  }
  /* Celular: cabeçalho e exemplos ocupam pouco, para a planta aparecer na primeira tela. */
  @media (max-width: 759px) {
    .editor-cab {
      margin-bottom: 0.5rem;
    }
    .editor-cab h1 {
      font-size: 1.25rem;
      margin: 0;
    }
    .editor-cab p {
      display: none;
    }
    .exemplos-barra {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      margin-bottom: 0.5rem;
      padding-bottom: 0.15rem;
    }
    .exemplos-barra::-webkit-scrollbar {
      display: none;
    }
    .exemplos-barra > * {
      flex: none;
    }
  }
</style>
