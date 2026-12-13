<script lang="ts">
  import LinhaSinal from './LinhaSinal.svelte'
  import type { TipoSinal } from './tipos'

  let { tipo, largura = 220, legenda = '' }: { tipo: TipoSinal; largura?: number; legenda?: string } = $props()
</script>

<figure class="sinal">
  <svg viewBox="0 0 {largura} 24" width={largura} height="24" role="img" aria-label={legenda || tipo}>
    <LinhaSinal pontos={[[4, 12], [largura - 4, 12]]} {tipo} passo={18} />
  </svg>
  {#if legenda}<figcaption>{legenda}</figcaption>{/if}
</figure>

<style>
  .sinal {
    margin: 0;
    display: grid;
    gap: 0.25rem;
    color: var(--texto);
  }
  svg {
    max-width: 100%;
    height: auto;
  }
  figcaption {
    font-size: 0.85rem;
    color: var(--texto-2);
  }
</style>
