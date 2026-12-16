<script lang="ts">
  import { caminhoEtapa, type Etapa } from '../../conteudo/etapas'
  import type { GeradorPergunta, Licao } from '../../conteudo/tipos'
  import { concluirLicao, progresso } from '../../lib/progresso.svelte'
  import { link } from '../../lib/rota.svelte'
  import ChecagemRapida from './ChecagemRapida.svelte'

  let {
    moduloId,
    licao,
    numero,
    total,
    proxima,
    geradores = [],
  }: {
    moduloId: string
    licao: Licao
    numero: number
    total: number
    proxima?: Etapa
    /** Modelos de pergunta do módulo ligados a esta lição (perguntas novas no "Verifique o que entendeu"). */
    geradores?: GeradorPergunta[]
  } = $props()

  const concluida = $derived(progresso.modulos[moduloId]?.licoesConcluidas.includes(licao.id) ?? false)

  function concluir() {
    concluirLicao(moduloId, licao.id)
    location.hash = link(proxima ? caminhoEtapa(moduloId, proxima) : `modulo/${moduloId}`)
  }
</script>

<article class="licao">
  <p class="sobre">Lição {numero} de {total} · {licao.duracaoMin} min{#if concluida} · <span class="ok">✓ concluída</span>{/if}</p>
  <h2>{licao.titulo}</h2>
  <div class="corpo">
    <licao.componente />
  </div>

  {#if licao.verificacao?.length || geradores.length}
    <ChecagemRapida perguntas={licao.verificacao ?? []} {geradores} grupo={moduloId} id={licao.id} />
  {/if}

  <section class="pontos cartao">
    <h3>Para guardar</h3>
    <ul>
      {#each licao.pontosChave as p (p)}<li>{p}</li>{/each}
    </ul>
  </section>

  <button class="botao concluir" onclick={concluir}>
    {concluida ? 'Seguir' : 'Concluir lição'}{proxima ? ` e ir para: ${proxima.titulo}` : ''} →
  </button>
</article>

<style>
  .sobre {
    margin: 0 0 0.3rem;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .ok {
    color: var(--ok);
  }
  h2 {
    font-size: clamp(1.3rem, 3.5vw, 1.6rem);
  }
  .corpo {
    max-width: 72ch;
    font-size: 1.02rem;
  }
  .corpo :global(h3) {
    margin: 1.75rem 0 0.5rem;
    font-size: 1.12rem;
  }
  .corpo :global(p),
  .corpo :global(li) {
    line-height: 1.65;
  }
  .corpo :global(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0;
    font-size: 0.92rem;
  }
  .corpo :global(th),
  .corpo :global(td) {
    padding: 0.5rem 0.6rem;
    border-bottom: 1px solid var(--borda);
    text-align: left;
    vertical-align: top;
  }
  .corpo :global(th) {
    color: var(--texto-2);
    font-weight: 600;
  }
  .pontos {
    margin: 2rem 0 1.25rem;
    border-left: 4px solid var(--ok);
    max-width: 72ch;
  }
  .pontos h3 {
    font-size: 1rem;
    margin-bottom: 0.4rem;
  }
  .pontos ul {
    margin: 0;
    padding-left: 1.2rem;
  }
  .pontos li {
    margin: 0.25rem 0;
  }
  .concluir {
    white-space: normal;
    text-align: left;
  }
</style>
