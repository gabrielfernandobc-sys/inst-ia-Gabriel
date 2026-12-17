<script lang="ts">
  // Abre uma página carregada sob demanda (um arquivo JS separado), para o app abrir rápido no celular.
  // Depois da primeira visita o arquivo fica no cache do service worker e a página abre também offline.
  import type { Component } from 'svelte'

  let { carregar, props = {} }: { carregar: () => Promise<{ default: Component<any> }>; props?: Record<string, unknown> } = $props()
</script>

{#await carregar()}
  <p class="carregando" role="status">Carregando…</p>
{:then pagina}
  <pagina.default {...props} />
{:catch}
  <div class="cartao erro" role="alert">
    <p>Não foi possível abrir esta página. Confira a conexão e tente de novo.</p>
    <button class="botao" onclick={() => location.reload()}>Recarregar</button>
  </div>
{/await}

<style>
  .carregando {
    color: var(--texto-2);
    /* Só aparece se o carregamento demorar: na maioria das vezes a página abre antes. */
    animation: aparecer 0.2s 0.3s both;
  }
  @keyframes aparecer {
    from {
      opacity: 0;
    }
  }
  .erro p {
    margin: 0 0 0.75rem;
  }
</style>
