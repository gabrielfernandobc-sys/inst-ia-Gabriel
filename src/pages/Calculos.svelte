<script lang="ts">
  // Aba Cálculos: fórmulas de campo por grandeza e tecnologia, com animação do cálculo.
  import CalculadoraView from '../components/calculos/CalculadoraView.svelte'
  import { untrack } from 'svelte'
  import { CALCULADORAS, calculadora, porTecnologia } from '../lib/calculos'
  import { GRANDEZAS, type Grandeza } from '../lib/calculos/tipos'
  import { registrarPagina } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'
  import { normalizar, palavras } from '../lib/texto'

  let { item }: { item?: string } = $props()

  const calc = $derived(item ? calculadora(item) : undefined)
  const filtro = $derived(GRANDEZAS.find((g) => g.id === item)?.id as Grandeza | undefined)
  const grandezaDe = (g: Grandeza) => GRANDEZAS.find((x) => x.id === g)!

  $effect(() => {
    const c = calc
    untrack(() => registrarPagina(c ? { caminho: `calculos/${c.id}`, titulo: c.tipo, onde: `Cálculos · ${c.tecnologia}` } : { caminho: 'calculos', titulo: 'Fórmulas de campo', onde: 'Cálculos' }))
  })

  let busca = $state('')
  // Cada palavra da busca precisa aparecer, em qualquer ordem ("placa orifício" acha "Placa de orifício").
  const termos = $derived(palavras(busca))
  const achados = $derived(
    termos.length
      ? CALCULADORAS.filter((c) => {
          const alvo = normalizar(`${c.tecnologia} ${c.tipo} ${c.resumo} ${grandezaDe(c.grandeza).nome} ${c.norma ?? ''}`)
          return termos.every((p) => alvo.includes(p))
        })
      : [],
  )
  const grandezasVisiveis = $derived(filtro ? GRANDEZAS.filter((g) => g.id === filtro) : GRANDEZAS)
</script>

{#if calc}
  <nav class="trilha-nav">
    <a href={link('calculos')}>Cálculos</a> ›
    <a href={link(`calculos/${calc.grandeza}`)}>{grandezaDe(calc.grandeza).nome}</a>
  </nav>
  <header class="cabecalho">
    <p class="sobretitulo">{calc.tecnologia}</p>
    <h1>{calc.tipo}</h1>
    <p>{calc.resumo}</p>
  </header>
  {#key calc.id}
    <CalculadoraView {calc} />
  {/key}
{:else}
  <header class="cabecalho">
    <p class="sobretitulo">Cálculos</p>
    <h1>Fórmulas de campo, com a conta animada</h1>
    <p>
      Digite as medidas de campo (altura, densidade, diâmetro, temperatura…) e veja a montagem funcionando, o cálculo passo a
      passo e o resultado com as unidades que você usa.
    </p>
  </header>

  <div class="filtros">
    <label class="busca">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 1 5.3-2.2L21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      <span class="sr-only">Buscar cálculo</span>
      <input type="search" placeholder="Buscar: placa de orifício, selo remoto, Pt100…" bind:value={busca} />
    </label>
    <nav class="chips" aria-label="Grandezas">
      <a href={link('calculos')} aria-current={!filtro ? 'page' : undefined}>Todas</a>
      {#each GRANDEZAS as g (g.id)}
        <a href={link(`calculos/${g.id}`)} aria-current={filtro === g.id ? 'page' : undefined}>{g.nome}</a>
      {/each}
    </nav>
  </div>

  {#if termos.length}
    <section class="grupo">
      <h2>{achados.length} {achados.length === 1 ? 'resultado' : 'resultados'}</h2>
      <div class="lista">
        {#each achados as c (c.id)}
          <a class="item cartao" href={link(`calculos/${c.id}`)}>
            <small>{grandezaDe(c.grandeza).nome} · {c.tecnologia}</small>
            <strong>{c.tipo}</strong>
            <span>{c.resumo}</span>
          </a>
        {:else}
          <p class="vazio">
            Nenhuma calculadora com “{busca.trim()}”.
            <a href={link(`duvidas/${encodeURIComponent(busca.trim())}`)}>Buscar em todo o app →</a>
          </p>
        {/each}
      </div>
    </section>
  {:else}
    {#each grandezasVisiveis as g (g.id)}
      <section class="grupo">
        <header class="grupo-cab">
          <h2>{g.nome}</h2>
          <p>{g.resumo}</p>
        </header>
        {#each porTecnologia(g.id) as grupo (grupo.tecnologia)}
          <h3>{grupo.tecnologia}</h3>
          <div class="lista">
            {#each grupo.itens as c (c.id)}
              <a class="item cartao" href={link(`calculos/${c.id}`)}>
                <strong>{c.tipo}</strong>
                <span>{c.resumo}</span>
              </a>
            {/each}
          </div>
        {/each}
      </section>
    {/each}
  {/if}
{/if}

<style>
  .trilha-nav {
    margin-bottom: 0.75rem;
    font-size: 0.9rem;
    color: var(--texto-2);
  }
  .trilha-nav a {
    text-decoration: none;
  }
  .cabecalho {
    margin-bottom: 1.25rem;
  }
  .cabecalho h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
  }
  .cabecalho p {
    margin: 0.5rem 0 0;
    color: var(--texto-2);
    max-width: 70ch;
  }
  .sobretitulo {
    margin: 0 0 0.35rem !important;
    color: var(--destaque) !important;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .filtros {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
  }
  .busca {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0 0.8rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
    color: var(--texto-2);
  }
  .busca:focus-within {
    border-color: var(--destaque);
  }
  .busca input {
    flex: 1;
    min-width: 0;
    padding: 0.7rem 0;
    border: 0;
    background: transparent;
    color: var(--texto);
    font: inherit;
    outline: none;
  }
  .chips {
    display: flex;
    gap: 0.4rem;
    overflow-x: auto;
    padding-bottom: 0.2rem;
    scrollbar-width: none;
  }
  .chips a {
    flex: none;
    padding: 0.4rem 0.85rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    color: var(--texto-2);
    text-decoration: none;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .chips a[aria-current='page'] {
    border-color: var(--destaque);
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .grupo {
    margin-bottom: 2rem;
  }
  .grupo-cab {
    margin-bottom: 0.5rem;
  }
  .grupo-cab h2 {
    font-size: 1.3rem;
  }
  .grupo-cab p {
    margin: 0.25rem 0 0;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  h3 {
    margin: 1.1rem 0 0.5rem;
    font-size: 0.85rem;
    color: var(--texto-2);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .lista {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
  .item {
    display: grid;
    gap: 0.25rem;
    align-content: start;
    padding: 0.9rem 1rem;
    color: var(--texto);
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .item:hover {
    border-color: var(--destaque);
  }
  .item small {
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 650;
  }
  .item span {
    color: var(--texto-2);
    font-size: 0.86rem;
    line-height: 1.4;
  }
  .vazio {
    color: var(--texto-2);
  }
</style>
