<script lang="ts">
  // Moldura para figuras e animações dentro de uma aula.
  import type { Snippet } from 'svelte'

  let { legenda = '', children }: { legenda?: string; children: Snippet } = $props()
</script>

<figure class="figura">
  <div class="conteudo">{@render children()}</div>
  {#if legenda}<figcaption>{legenda}</figcaption>{/if}
</figure>

<style>
  .figura {
    margin: 1.25rem 0;
    padding: 1rem;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
  }
  .conteudo {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 1.5rem;
    justify-content: center;
    align-items: flex-start;
    overflow-x: auto;
  }
  figcaption {
    margin-top: 0.75rem;
    text-align: center;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
</style>
