<script lang="ts">
  import { untrack } from 'svelte'
  import Icone from '../components/Icone.svelte'
  import { TRILHAS, buscarModulo } from '../lib/modulos'
  import { registrarVisita } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  let { id }: { id: string } = $props()
  const modulo = $derived(buscarModulo(id))

  $effect(() => {
    const atual = modulo
    // untrack: registrar a visita altera o progresso e não deve reexecutar este efeito.
    if (atual) untrack(() => registrarVisita(atual.id))
  })
</script>

{#if modulo}
  <a class="voltar" href={link('modulos')}>← Módulos</a>
  <header class="cabecalho">
    <span class="icone"><Icone nome={modulo.icone} tamanho={36} /></span>
    <div>
      <p class="trilha">{TRILHAS[modulo.trilha].titulo}</p>
      <h1>{modulo.titulo}</h1>
      <p class="resumo">{modulo.resumo}</p>
    </div>
  </header>

  <div class="aviso cartao">
    {#if modulo.status === 'em-producao'}
      <strong>Este é o próximo módulo a ser publicado.</strong>
      As lições, o fluxograma animado e o quiz estão em produção.
    {:else}
      <strong>Conteúdo em breve.</strong>
      Este módulo já está no plano do app; abaixo está o que ele vai cobrir.
    {/if}
  </div>

  <section>
    <h2>O que você vai aprender</h2>
    <ol class="topicos">
      {#each modulo.topicos as topico, i (topico)}
        <li>
          <span class="num tag-mono">{String(i + 1).padStart(2, '0')}</span>
          <span>{topico}</span>
          <span class="cadeado" title="Disponível em breve" aria-label="Disponível em breve">🔒</span>
        </li>
      {/each}
    </ol>
  </section>
{:else}
  <h1>Módulo não encontrado</h1>
  <p><a href={link('modulos')}>Ver a lista de módulos</a></p>
{/if}

<style>
  .voltar {
    display: inline-block;
    margin-bottom: 1rem;
    color: var(--texto-2);
    text-decoration: none;
    font-size: 0.9rem;
  }
  .cabecalho {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
  }
  .icone {
    flex: none;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .trilha {
    margin: 0 0 0.25rem;
    color: var(--destaque);
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
  }
  .resumo {
    margin: 0.4rem 0 0;
    color: var(--texto-2);
  }
  .aviso {
    margin: 1.5rem 0;
    border-left: 4px solid var(--destaque);
    color: var(--texto-2);
  }
  .aviso strong {
    color: var(--texto);
  }
  h2 {
    font-size: 1.15rem;
    margin-bottom: 0.75rem;
  }
  .topicos {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  .topicos li {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    padding: 0.85rem 1rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
  }
  .num {
    color: var(--destaque);
    font-weight: 700;
  }
  .cadeado {
    margin-left: auto;
    opacity: 0.6;
    font-size: 0.9rem;
  }
</style>
