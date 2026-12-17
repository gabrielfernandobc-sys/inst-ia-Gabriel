<script lang="ts">
  // E-mail de contato do responsável (SITE.contato), com assunto já preenchido.
  import { SITE } from '../../lib/site'

  let { assunto = `Contato: ${SITE.nome}` }: { assunto?: string } = $props()
</script>

{#if SITE.contato}<a href="mailto:{SITE.contato}?subject={encodeURIComponent(assunto)}">{SITE.contato}</a>{:else}<span class="pendente">o e-mail de contato, que será divulgado nesta página</span>{/if}

<style>
  .pendente {
    font-style: italic;
  }
</style>
