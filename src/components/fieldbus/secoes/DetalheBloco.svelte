<script lang="ts">
  // Página de um bloco FF: desenho, função, parâmetros, modos, exemplo de refinaria e erros comuns.
  import { BLOCOS, CATEGORIAS, MODOS, type BlocoFF as Bloco } from '../../../lib/fieldbus/blocos'
  import { geometria } from '../../../lib/fieldbus/desenho'
  import { link } from '../../../lib/rota.svelte'
  import Destaque from '../../aula/Destaque.svelte'
  import BlocoFF from '../BlocoFF.svelte'

  let { b }: { b: Bloco } = $props()

  const g = $derived(geometria(b, 60, 8, 150))
  const semPortas = $derived(!b.entradas.length && !b.saidas.length)
  const i = $derived(BLOCOS.indexOf(b))
  const anterior = $derived(BLOCOS[i - 1])
  const seguinte = $derived(BLOCOS[i + 1])
</script>

<nav class="trilha-nav"><a href={link('fieldbus/blocos')}>Blocos</a> › {b.sigla}</nav>

<div class="topo-bloco">
  <svg viewBox="0 0 270 {g.altura + 22}" role="img" aria-label="Desenho do bloco {b.sigla}">
    <BlocoFF id={b.id} x={60} y={8} largura={150} modo={b.modoNormal} />
  </svg>
  <div class="ficha">
    <p class="cat" style:--cor={CATEGORIAS[b.categoria].cor}>{CATEGORIAS[b.categoria].nome}</p>
    <p class="nome-en">{b.nomeIngles} · {b.norma}</p>
    <p class="resumo">{b.resumo}</p>
    {#if semPortas}
      <p class="obs">Não tem entradas e saídas de ligação: conversa com os blocos de função pelo parâmetro CHANNEL ou pelo estado do equipamento.</p>
    {/if}
  </div>
</div>

<div class="prosa">
  <h2>Função</h2>
  <p>{b.funcao}</p>
</div>

<h2 class="titulo-sec">Parâmetros principais</h2>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Parâmetro</th><th>Para que serve</th></tr></thead>
    <tbody>
      {#each b.parametros as p (p.nome)}
        <tr><td><code>{p.nome}</code></td><td>{p.descricao}</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<h2 class="titulo-sec">Modos aceitos</h2>
<ul class="modos">
  {#each b.modos as m (m)}
    <li class:normal={m === b.modoNormal}>
      <strong>{m}</strong>{#if m === b.modoNormal}<small> (normal)</small>{/if}
      <span>{MODOS[m].descricao}</span>
    </li>
  {/each}
</ul>

<Destaque tipo="campo" titulo="Na refinaria">
  <p>{b.exemplo}</p>
</Destaque>

<Destaque tipo="atencao" titulo="Erros comuns">
  <ul>
    {#each b.cuidados as c (c)}<li>{c}</li>{/each}
  </ul>
</Destaque>

<nav class="vizinhos" aria-label="Outros blocos">
  {#if anterior}<a class="botao botao-secundario" href={link(`fieldbus/blocos/${anterior.id}`)}>← {anterior.sigla}</a>{:else}<span></span>{/if}
  <a class="botao botao-secundario" href={link('fieldbus/blocos')}>Todos os blocos</a>
  {#if seguinte}<a class="botao botao-secundario" href={link(`fieldbus/blocos/${seguinte.id}`)}>{seguinte.sigla} →</a>{:else}<span></span>{/if}
</nav>

<style>
  .trilha-nav {
    margin: -0.5rem 0 0.75rem;
    font-size: 0.9rem;
    color: var(--texto-2);
  }
  .trilha-nav a {
    text-decoration: none;
  }
  .topo-bloco {
    display: grid;
    gap: 1rem;
    align-items: center;
    padding: 1rem;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
  }
  .topo-bloco svg {
    width: 100%;
    max-width: 340px;
    height: auto;
    justify-self: center;
  }
  .ficha p {
    margin: 0 0 0.35rem;
  }
  .cat {
    padding-left: 0.5rem;
    border-left: 4px solid var(--cor);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--texto-2);
  }
  .nome-en {
    font-family: var(--fonte-mono);
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  .resumo {
    font-size: 1.05rem;
    font-weight: 600;
  }
  .obs {
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .titulo-sec {
    margin: 1.75rem 0 0.4rem !important;
  }
  .modos {
    margin: 0.5rem 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.4rem;
  }
  .modos li {
    display: grid;
    gap: 0.15rem;
    padding: 0.5rem 0.75rem;
    border-radius: 10px;
    background: var(--superficie);
    border: 1px solid var(--borda);
    font-size: 0.9rem;
    line-height: 1.4;
  }
  .modos li.normal {
    border-color: var(--ok);
  }
  .modos small {
    color: var(--ok);
  }
  .modos span {
    color: var(--texto-2);
  }
  .vizinhos {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
  .vizinhos .botao {
    padding: 0.5rem 0.8rem;
    font-size: 0.9rem;
  }
  @media (min-width: 700px) {
    .topo-bloco {
      grid-template-columns: 340px 1fr;
    }
  }
</style>
