<script lang="ts">
  // Cartão da conta opcional, na página Progresso: entrar com o Google para guardar o progresso na nuvem, ver quando
  // foi a última sincronização, sair ou excluir a conta. Sem SITE.conta preenchido, não aparece.
  import { conta, entrarComGoogle, excluirConta, sairDaConta, sincronizarAgora } from '../../lib/conta/conta.svelte'
  import { link } from '../../lib/rota.svelte'
  import BotaoGoogle from './BotaoGoogle.svelte'

  let ocupado = $state(false)
  let confirmandoExclusao = $state(false)

  async function rodar(f: () => Promise<void>) {
    ocupado = true
    try {
      await f()
    } finally {
      ocupado = false
    }
  }

  async function excluir() {
    await rodar(excluirConta)
    confirmandoExclusao = false
  }

  const quando = $derived(
    conta.ultimaSincronia
      ? new Date(conta.ultimaSincronia).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      : null,
  )
  const estado = $derived(
    conta.sincronizando
      ? 'Sincronizando…'
      : quando
        ? `Progresso guardado na conta em ${quando}.`
        : 'O progresso vai para a conta em instantes.',
  )
</script>

{#if conta.disponivel}
  <section class="conta cartao" aria-labelledby="conta-titulo">
    {#if !conta.pronta}
      <h2 id="conta-titulo">Conta</h2>
      <p class="estado" role="status">Verificando a conta…</p>
    {:else if conta.usuario}
      <h2 id="conta-titulo">Conta conectada</h2>
      <p class="quem">
        <strong>{conta.usuario.nome}</strong>
        {#if conta.usuario.email}<span class="email">{conta.usuario.email}</span>{/if}
      </p>
      <p class="estado" role="status">{estado}</p>
      <div class="acoes">
        <button class="botao botao-secundario" onclick={() => rodar(sincronizarAgora)} disabled={ocupado || conta.sincronizando}>
          Sincronizar agora
        </button>
        <button class="botao botao-secundario" onclick={() => rodar(sairDaConta)} disabled={ocupado}>Sair da conta</button>
        {#if !confirmandoExclusao}
          <button class="botao botao-secundario" onclick={() => (confirmandoExclusao = true)} disabled={ocupado}>
            Excluir minha conta
          </button>
        {/if}
      </div>
      {#if confirmandoExclusao}
        <div class="confirmar" role="group" aria-label="Confirmar exclusão da conta">
          <p class="alerta">
            Excluir a conta apaga na hora o seu nome, o seu e-mail e o progresso guardados nela. O progresso deste aparelho
            continua aqui. Não dá para desfazer.
          </p>
          <div class="acoes">
            <button class="botao botao-perigo" onclick={excluir} disabled={ocupado}>Sim, excluir a conta</button>
            <button class="botao botao-secundario" onclick={() => (confirmandoExclusao = false)} disabled={ocupado}>Cancelar</button>
          </div>
        </div>
      {/if}
    {:else}
      <h2 id="conta-titulo">Guarde seu progresso na nuvem (opcional)</h2>
      <p>
        Entre com a sua conta Google para continuar de onde parou em outro celular ou computador. Sem entrar, o app
        funciona do mesmo jeito e o progresso fica salvo só neste aparelho.
      </p>
      <BotaoGoogle onclick={() => rodar(entrarComGoogle)} disabled={ocupado} />
      <p class="miudo">
        Ao entrar, o app guarda o seu nome, o seu e-mail e o seu progresso. Você pode excluir a conta aqui quando quiser.
        Veja a <a href={link('privacidade')}>política de privacidade</a>.
      </p>
    {/if}
    {#if conta.erro}<p class="erro" role="alert">{conta.erro}</p>{/if}
    {#if conta.aviso}<p class="aviso" role="status">{conta.aviso}</p>{/if}
  </section>
{/if}

<style>
  .conta {
    margin-bottom: 1.25rem;
  }
  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.1rem;
  }
  p {
    margin: 0 0 0.75rem;
  }
  .quem {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.6rem;
    align-items: baseline;
  }
  .email,
  .estado,
  .miudo {
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .miudo {
    margin: 0.75rem 0 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .confirmar {
    margin-top: 0.75rem;
  }
  .alerta,
  .erro {
    color: var(--perigo);
    font-size: 0.9rem;
  }
  .erro,
  .aviso {
    margin: 0.75rem 0 0;
  }
  .aviso {
    font-size: 0.9rem;
  }
  .botao:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
</style>
