<script lang="ts">
  // Moldura das páginas legais (termos, privacidade, direitos, contato): título, versão e vigência, índice e texto.
  import type { Snippet } from 'svelte'
  import { dataPorExtenso } from '../../lib/site'

  let {
    titulo,
    resumo,
    vigencia,
    versao,
    secoes = [],
    children,
  }: {
    titulo: string
    resumo: string
    /** Data ISO de quando o texto passou a valer. */
    vigencia?: string
    versao?: string
    /** Índice: id e título de cada seção (h2 com o mesmo id). */
    secoes?: { id: string; titulo: string }[]
    children: Snippet
  } = $props()

  function irPara(e: MouseEvent, id: string) {
    // Os links do índice não podem mexer no hash, que é a rota do app.
    e.preventDefault()
    const alvo = document.getElementById(id)
    alvo?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    alvo?.focus({ preventScroll: true })
  }
</script>

<article class="documento">
  <header>
    <h1>{titulo}</h1>
    <p class="resumo">{resumo}</p>
    {#if vigencia}
      <p class="vigencia">
        {#if versao}Versão {versao} · {/if}Em vigor desde {dataPorExtenso(vigencia)}
      </p>
    {/if}
  </header>

  {#if secoes.length > 2}
    <nav class="indice cartao" aria-label="Nesta página">
      <strong>Nesta página</strong>
      <ol>
        {#each secoes as s (s.id)}
          <li><a href="#{s.id}" onclick={(e) => irPara(e, s.id)}>{s.titulo}</a></li>
        {/each}
      </ol>
    </nav>
  {/if}

  <div class="texto">
    {@render children()}
  </div>
</article>

<style>
  .documento {
    max-width: 760px;
  }
  h1 {
    font-size: 1.7rem;
    margin-bottom: 0.5rem;
  }
  .resumo {
    margin: 0 0 0.4rem;
    color: var(--texto-2);
    font-size: 1.05rem;
  }
  .vigencia {
    margin: 0 0 1.25rem;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .indice {
    margin-bottom: 1.5rem;
  }
  .indice ol {
    margin: 0.4rem 0 0;
    padding-left: 1.3rem;
    columns: 2 220px;
    column-gap: 1.5rem;
  }
  .indice li {
    margin-bottom: 0.2rem;
    break-inside: avoid;
  }
  .texto :global(h2) {
    font-size: 1.15rem;
    margin: 1.75rem 0 0.5rem;
    scroll-margin-top: 5rem;
  }
  .texto :global(h2:focus) {
    outline: none;
  }
  .texto :global(h3) {
    font-size: 1rem;
    margin: 1.1rem 0 0.35rem;
  }
  .texto :global(p),
  .texto :global(li) {
    color: var(--texto-2);
  }
  .texto :global(p) {
    margin: 0 0 0.7rem;
  }
  .texto :global(ul),
  .texto :global(ol) {
    margin: 0 0 0.8rem;
    padding-left: 1.3rem;
  }
  .texto :global(li) {
    margin-bottom: 0.3rem;
  }
  .texto :global(strong) {
    color: var(--texto);
  }
  .texto :global(.destaque) {
    padding: 0.9rem 1rem;
    margin: 0 0 1rem;
    border-left: 3px solid var(--destaque);
    border-radius: 0 var(--raio) var(--raio) 0;
    background: var(--destaque-fundo);
  }
  .texto :global(.destaque p:last-child) {
    margin-bottom: 0;
  }
  .texto :global(.tabela-rolagem) {
    overflow-x: auto;
    margin-bottom: 1rem;
  }
</style>
