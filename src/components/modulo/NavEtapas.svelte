<script lang="ts">
  import { caminhoEtapa, type Etapa } from '../../conteudo/etapas'
  import { link } from '../../lib/rota.svelte'

  let {
    moduloId,
    etapas,
    atual,
  }: { moduloId: string; etapas: Etapa[]; atual: number } = $props()

  const anterior = $derived(atual > 0 ? etapas[atual - 1] : undefined)
  const proxima = $derived(atual < etapas.length - 1 ? etapas[atual + 1] : undefined)
</script>

<nav class="nav-etapas" aria-label="Etapas do módulo">
  {#if anterior}
    <a class="botao botao-secundario" href={link(caminhoEtapa(moduloId, anterior))}>
      <span aria-hidden="true">←</span>
      <span class="texto"><small>Anterior</small>{anterior.titulo}</span>
    </a>
  {:else}
    <a class="botao botao-secundario" href={link(`modulo/${moduloId}`)}>
      <span aria-hidden="true">←</span>
      <span class="texto"><small>Voltar</small>Visão geral</span>
    </a>
  {/if}
  {#if proxima}
    <a class="botao botao-secundario direita" href={link(caminhoEtapa(moduloId, proxima))}>
      <span class="texto"><small>Próxima</small>{proxima.titulo}</span>
      <span aria-hidden="true">→</span>
    </a>
  {/if}
</nav>

<style>
  .nav-etapas {
    display: flex;
    gap: 0.75rem;
    justify-content: space-between;
    margin-top: 2rem;
  }
  .nav-etapas a {
    max-width: 48%;
  }
  .direita {
    margin-left: auto;
    text-align: right;
  }
  .texto {
    display: grid;
    min-width: 0;
  }
  .texto small {
    color: var(--texto-2);
    font-weight: 500;
    font-size: 0.75rem;
  }
</style>
