<script lang="ts">
  // Mostra "Instalar app" quando o navegador permite (Android/Chrome/Edge).
  // No iPhone a instalação é pelo menu Compartilhar > Adicionar à Tela de Início.
  interface EventoInstalacao extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
  }

  let evento = $state<EventoInstalacao | null>(null)

  $effect(() => {
    const aoOferecer = (e: Event) => {
      e.preventDefault()
      evento = e as EventoInstalacao
    }
    const aoInstalar = () => (evento = null)
    window.addEventListener('beforeinstallprompt', aoOferecer)
    window.addEventListener('appinstalled', aoInstalar)
    return () => {
      window.removeEventListener('beforeinstallprompt', aoOferecer)
      window.removeEventListener('appinstalled', aoInstalar)
    }
  })

  async function instalar() {
    if (!evento) return
    await evento.prompt()
    await evento.userChoice
    evento = null
  }
</script>

{#if evento}
  <button class="instalar" onclick={instalar}>Instalar app</button>
{/if}

<style>
  .instalar {
    padding: 0.45rem 0.9rem;
    border: 1px solid var(--destaque);
    border-radius: 99px;
    background: transparent;
    color: var(--destaque);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
  }
  .instalar:hover {
    background: var(--destaque-fundo);
  }
</style>
