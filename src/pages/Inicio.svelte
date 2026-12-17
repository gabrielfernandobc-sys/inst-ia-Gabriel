<script lang="ts">
  import AnimacaoMalha from '../components/AnimacaoMalha.svelte'
  import CardModulo from '../components/CardModulo.svelte'
  import { ABAS } from '../lib/abas'
  import { MODULOS, TRILHAS, buscarModulo, modulosDaTrilha, type TrilhaId } from '../lib/modulos'
  import { progresso, sequenciaAtual } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  // "Continuar de onde parou": a última página aberta em qualquer parte do app (módulo, lição, aba prática);
  // quem tem progresso antigo, de antes de guardar a página, cai no último módulo visitado.
  const moduloAntigo = $derived(progresso.ultimoModulo ? buscarModulo(progresso.ultimoModulo) : undefined)
  const continuar = $derived(
    progresso.ultimaPagina ??
      (moduloAntigo ? { caminho: moduloAntigo.rota ?? `modulo/${moduloAntigo.id}`, titulo: moduloAntigo.titulo, onde: 'Módulo' } : undefined),
  )
  const praticas = ABAS.filter((a) => a.descricao)

  let busca = $state('')
  function buscar(e: Event) {
    e.preventDefault()
    const q = busca.trim()
    location.hash = q ? `#/duvidas/${encodeURIComponent(q)}` : '#/duvidas'
  }
  const visitados = $derived(MODULOS.filter((m) => progresso.modulos[m.id]?.visitadoEm).length)
  const sequencia = $derived(sequenciaAtual(progresso.diasEstudados))
  const trilhas = Object.keys(TRILHAS) as TrilhaId[]
</script>

<section class="hero cartao">
  <div class="hero-texto">
    <p class="sobretitulo">Instrumentação industrial e analítica</p>
    <h1>Aprenda como no campo, teste o que sabe e tire dúvidas.</h1>
    <p class="descricao">
      Simbologia ISA, P&amp;ID, malhas de controle e as normas usadas em refinaria, explicadas com animações e
      exercícios.
    </p>
    <div class="acoes">
      <a class="botao" href={link('modulo/pid-isa-5-1')}>Começar pelo P&amp;ID</a>
      <a class="botao botao-secundario" href={link('modulos')}>Ver todos os módulos</a>
      <a class="botao botao-secundario" href={link('calculos')}>Calcular range de campo</a>
    </div>
  </div>
  <div class="hero-animacao">
    <AnimacaoMalha />
    <p class="legenda">Malha de vazão: FT-101 mede, FIC-101 controla e FV-101 atua.</p>
  </div>
</section>

<form class="busca-inicio" role="search" onsubmit={buscar}>
  <label class="sr-only" for="busca-inicio">Buscar no app</label>
  <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path d="M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm7.2-2.8L28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
  <input id="busca-inicio" type="search" placeholder="O que você quer aprender? Ex.: selo remoto, barreira 13 V, HART" bind:value={busca} />
  <button class="botao" type="submit">Buscar</button>
</form>

<section class="resumo">
  {#if continuar}
    <a class="cartao continuar" href={link(continuar.caminho)}>
      <span class="rotulo">Continuar de onde parou · {continuar.onde}</span>
      <strong>{continuar.titulo}</strong>
    </a>
  {/if}
  <div class="cartao numero">
    <span class="valor">{visitados}<small>/{MODULOS.length}</small></span>
    <span class="rotulo">módulos explorados</span>
  </div>
  <div class="cartao numero">
    <span class="valor">{sequencia}</span>
    <span class="rotulo">{sequencia === 1 ? 'dia seguido' : 'dias seguidos'} de estudo</span>
  </div>
</section>

<section class="trilha">
  <header>
    <h2>Pratique no app</h2>
    <p>Simule, calcule e treine o diagnóstico como no campo.</p>
  </header>
  <div class="praticas">
    {#each praticas as a (a.nome)}
      <a class="cartao pratica" href={link(a.caminho)}>
        <span class="icone-pratica" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28"><path d={a.d} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        <span class="texto-pratica">
          <strong>{a.rotulo}</strong>
          <span>{a.descricao}</span>
        </span>
      </a>
    {/each}
  </div>
</section>

{#each trilhas as trilha (trilha)}
  <section class="trilha">
    <header>
      <h2>{TRILHAS[trilha].titulo}</h2>
      <p>{TRILHAS[trilha].descricao}</p>
    </header>
    <div class="grade">
      {#each modulosDaTrilha(trilha) as modulo (modulo.id)}
        <CardModulo {modulo} />
      {/each}
    </div>
  </section>
{/each}

<style>
  .hero {
    display: grid;
    gap: 1.5rem;
    align-items: center;
    padding: 1.5rem;
    background:
      radial-gradient(120% 120% at 100% 0%, var(--destaque-fundo), transparent 60%),
      var(--superficie);
  }
  .sobretitulo {
    margin: 0 0 0.5rem;
    color: var(--destaque);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  h1 {
    font-size: clamp(1.5rem, 4.5vw, 2.2rem);
    letter-spacing: -0.01em;
  }
  .descricao {
    color: var(--texto-2);
    margin: 0.75rem 0 1.25rem;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .hero-animacao {
    padding: 0.75rem;
    border-radius: 12px;
    background: var(--fundo);
    border: 1px solid var(--borda);
  }
  .legenda {
    margin: 0.4rem 0 0;
    color: var(--texto-2);
    font-size: 0.8rem;
    text-align: center;
  }
  .resumo {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 0.75rem;
    margin: 1rem 0 0.5rem;
  }
  .continuar {
    display: grid;
    gap: 0.2rem;
    color: var(--texto);
    text-decoration: none;
    border-color: var(--destaque);
  }
  .numero {
    display: grid;
  }
  .valor {
    font-size: 1.8rem;
    font-weight: 700;
    line-height: 1.1;
  }
  .valor small {
    font-size: 1rem;
    color: var(--texto-2);
    font-weight: 500;
  }
  .rotulo {
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .busca-inicio {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1rem;
    padding: 0.35rem 0.35rem 0.35rem 0.85rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
    color: var(--texto-2);
  }
  .busca-inicio:focus-within {
    border-color: var(--destaque);
  }
  .busca-inicio input {
    flex: 1;
    min-width: 0;
    padding: 0.5rem 0;
    border: 0;
    background: none;
    color: var(--texto);
    font: inherit;
    outline: none;
  }
  .busca-inicio .botao {
    padding: 0.5rem 1rem;
  }
  .praticas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 0.75rem;
  }
  .pratica {
    display: flex;
    gap: 0.85rem;
    align-items: flex-start;
    color: inherit;
    text-decoration: none;
  }
  .pratica:hover {
    border-color: var(--destaque);
  }
  .icone-pratica {
    display: grid;
    flex: none;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .texto-pratica {
    display: grid;
    gap: 0.2rem;
  }
  .texto-pratica span {
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .trilha {
    margin-top: 2rem;
  }
  .trilha header {
    margin-bottom: 0.75rem;
  }
  .trilha h2 {
    font-size: 1.2rem;
  }
  .trilha p {
    margin: 0.25rem 0 0;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  @media (min-width: 860px) {
    .hero {
      grid-template-columns: 1.1fr 1fr;
      padding: 2rem;
    }
  }
</style>
