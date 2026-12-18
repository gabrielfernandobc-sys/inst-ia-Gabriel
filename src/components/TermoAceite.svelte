<script lang="ts">
  // Termo de aceite da primeira visita (e de quando os termos mudam de versão). Nas páginas legais vira uma barra no
  // pé da página, para a pessoa ler os termos com calma antes de aceitar.
  import { aceitarTermos } from '../lib/aceite.svelte'
  import { link } from '../lib/rota.svelte'
  import { contaConfigurada } from '../lib/site'

  const comConta = contaConfigurada()
  let { barra = false }: { barra?: boolean } = $props()

  let concordo = $state(false)
  let dialogo = $state<HTMLDialogElement>()
  /** O navegador fechou a janela sem aceite (Esc repetido): o pedido segue como barra, sem travar a tela. */
  let fechadoSemAceite = $state(false)

  $effect(() => {
    if (dialogo && !dialogo.open) dialogo.showModal()
  })
</script>

{#snippet concordancia(id: string)}
  <label class="concordo" for={id}>
    <input {id} type="checkbox" bind:checked={concordo} />
    <span>Li e concordo com os <a href={link('termos')}>Termos de uso</a> e com a <a href={link('privacidade')}>Política de privacidade</a>.</span>
  </label>
{/snippet}

{#if barra || fechadoSemAceite}
  <section class="barra-aceite cartao" aria-labelledby="titulo-barra-aceite">
    <h2 id="titulo-barra-aceite">Para usar o app, aceite os termos</h2>
    <div class="linha">
      {@render concordancia('concordo-barra')}
      <button class="botao" disabled={!concordo} onclick={aceitarTermos}>Aceitar</button>
    </div>
  </section>
{:else}
  <dialog
    bind:this={dialogo}
    class="termo"
    aria-labelledby="titulo-aceite"
    aria-describedby="resumo-aceite"
    oncancel={(e) => e.preventDefault()}
    onclose={() => (fechadoSemAceite = true)}
  >
    <h2 id="titulo-aceite">Antes de começar</h2>
    <ul id="resumo-aceite">
      <li>
        <strong>É material de estudo.</strong> O app explica normas e práticas de instrumentação, mas não substitui a
        edição oficial das normas, os procedimentos da sua empresa, o manual do fabricante, a permissão de trabalho nem
        os treinamentos obrigatórios (como NR-10, NR-13 e NR-20). Confira cálculos e simulações antes de usar no campo.
      </li>
      <li>
        <strong>Seus dados ficam com você.</strong> Não há cadastro, cookies, anúncios nem rastreamento. O progresso fica
        salvo só neste aparelho, e você pode baixar ou apagar tudo quando quiser.{#if comConta}
          Entrar com a conta Google, para levar o progresso a outros aparelhos, é opcional.{/if}
      </li>
      <li>
        <strong>O conteúdo tem dono.</strong> Estude à vontade e indique o app a quem quiser. Copiar, republicar ou vender
        o conteúdo ou o código não é permitido.
      </li>
    </ul>
    {@render concordancia('concordo-janela')}
    <button class="botao" disabled={!concordo} onclick={aceitarTermos}>Começar</button>
  </dialog>
{/if}

<style>
  .termo {
    width: min(560px, calc(100vw - 2rem));
    max-height: calc(100dvh - 2rem);
    overflow: auto;
    padding: 1.4rem;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
    color: var(--texto);
  }
  .termo::backdrop {
    background: rgb(5 10 16 / 0.72);
    backdrop-filter: blur(3px);
  }
  h2 {
    font-size: 1.3rem;
    margin-bottom: 0.75rem;
  }
  ul {
    margin: 0 0 1rem;
    padding-left: 1.1rem;
    display: grid;
    gap: 0.55rem;
    color: var(--texto-2);
  }
  ul strong {
    color: var(--texto);
  }
  .concordo {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
    margin-bottom: 1rem;
    cursor: pointer;
  }
  .concordo input {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
    margin: 0.12rem 0 0;
    accent-color: var(--destaque);
  }
  .termo .botao {
    width: 100%;
    justify-content: center;
  }
  .botao:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .barra-aceite {
    position: sticky;
    bottom: calc(var(--altura-abas) + env(safe-area-inset-bottom) + 0.75rem);
    z-index: 5;
    margin-top: 1.5rem;
    border-color: var(--destaque);
    box-shadow: 0 8px 30px rgb(0 0 0 / 0.35);
  }
  .barra-aceite h2 {
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }
  .barra-aceite .linha {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
  }
  .barra-aceite .concordo {
    flex: 1 1 260px;
    margin: 0;
  }
  @media (min-width: 760px) {
    .barra-aceite {
      bottom: 1rem;
    }
  }
</style>
