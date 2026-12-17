<script lang="ts">
  // Cartão de um problema típico: sintoma, como confirmar, como resolver e atalhos para a bancada e a teoria.
  import { GRUPOS, type Problema } from '../../lib/fieldbus/problemas'
  import { link } from '../../lib/rota.svelte'

  /** ancora: o cartão da lista recebe id="problema-<id>" para o link da busca rolar até ele. */
  let { p, destaque = false, ancora = false }: { p: Problema; destaque?: boolean; ancora?: boolean } = $props()
  const grupo = $derived(GRUPOS.find((g) => g.id === p.grupo)?.nome ?? '')
</script>

<article class="cartao {p.grupo}" class:destaque id={ancora ? `problema-${p.id}` : undefined}>
  <p class="grupo">{grupo}</p>
  <h3>{p.titulo}</h3>
  <p class="sintoma">{p.sintoma}</p>
  <div class="colunas">
    <div>
      <h4>Como confirmar</h4>
      <ul>
        {#each p.confirmar as c (c)}<li>{c}</li>{/each}
      </ul>
    </div>
    <div>
      <h4>Como resolver</h4>
      <ul>
        {#each p.resolver as r (r)}<li>{r}</li>{/each}
      </ul>
    </div>
  </div>
  {#if p.caso || p.secao}
    <div class="atalhos">
      {#if p.caso}<a class="botao" href={link(`fieldbus/diagnostico/${p.caso}`)}>Ver na bancada →</a>{/if}
      {#if p.secao}<a class="botao botao-secundario" href={link(p.secao.caminho)}>{p.secao.nome} →</a>{/if}
    </div>
  {/if}
</article>

<style>
  .cartao {
    --cor: var(--destaque);
    padding: 0.85rem 1rem;
    border: 1px solid var(--borda);
    border-top: 4px solid var(--cor);
    border-radius: 12px;
    background: var(--superficie);
  }
  .cartao.alimentacao {
    --cor: var(--perigo);
  }
  .cartao.sinal {
    --cor: var(--fluido);
  }
  .cartao.ruido {
    --cor: #a78bfa;
  }
  .cartao.barreira {
    --cor: #4fc3f7;
  }
  .cartao.config {
    --cor: var(--ok);
  }
  .cartao[id] {
    scroll-margin-top: 5rem;
  }
  .cartao.destaque {
    box-shadow: 0 0 0 2px var(--cor);
  }
  .grupo {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--texto-2);
  }
  h3 {
    margin: 0.2rem 0 0.25rem;
    font-size: 1.05rem;
  }
  .sintoma {
    margin: 0 0 0.6rem;
    color: var(--texto-2);
    font-size: 0.92rem;
  }
  .colunas {
    display: grid;
    gap: 0.4rem 1.2rem;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  }
  h4 {
    margin: 0 0 0.25rem;
    font-size: 0.85rem;
    color: var(--cor);
  }
  ul {
    margin: 0 0 0.4rem;
    padding-left: 1.1rem;
    font-size: 0.9rem;
  }
  li {
    line-height: 1.5;
    margin-bottom: 0.2rem;
  }
  .atalhos {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.4rem;
  }
  .atalhos .botao {
    padding: 0.4rem 0.8rem;
    font-size: 0.86rem;
  }
</style>
