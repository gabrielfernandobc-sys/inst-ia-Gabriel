<script lang="ts">
  import type { Modulo } from '../lib/modulos'
  import { progresso } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'
  import Icone from './Icone.svelte'

  let { modulo }: { modulo: Modulo } = $props()
  const visitado = $derived(Boolean(progresso.modulos[modulo.id]?.visitadoEm))
</script>

<a class="card" href={link(modulo.rota ?? `modulo/${modulo.id}`)}>
  <span class="icone"><Icone nome={modulo.icone} /></span>
  <span class="texto">
    <span class="titulo">{modulo.titulo}</span>
    <span class="resumo">{modulo.resumo}</span>
    <span class="meta">
      {#if modulo.status === 'disponivel'}
        <span class="selo selo-disponivel">Disponível</span>
      {:else if modulo.status === 'em-producao'}
        <span class="selo selo-producao">Em produção</span>
      {:else}
        <span class="selo">Em breve</span>
      {/if}
      {#if visitado}<span class="visto" title="Você já abriu este módulo">✓ visto</span>{/if}
    </span>
  </span>
</a>

<style>
  .card {
    display: flex;
    gap: 0.9rem;
    align-items: flex-start;
    padding: 1rem;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
    color: inherit;
    text-decoration: none;
    transition: border-color 0.15s, transform 0.15s;
  }
  .card:hover,
  .card:focus-visible {
    border-color: var(--destaque);
    transform: translateY(-1px);
  }
  .icone {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .texto {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
  }
  .titulo {
    font-weight: 650;
    line-height: 1.3;
  }
  .resumo {
    color: var(--texto-2);
    font-size: 0.9rem;
    line-height: 1.4;
  }
  .meta {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin-top: 0.25rem;
    font-size: 0.75rem;
  }
  .selo {
    padding: 0.1rem 0.5rem;
    border-radius: 99px;
    border: 1px solid var(--borda);
    color: var(--texto-2);
  }
  .selo-producao {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .selo-disponivel {
    border-color: var(--ok);
    color: var(--ok);
  }
  .visto {
    color: var(--ok);
  }
</style>
