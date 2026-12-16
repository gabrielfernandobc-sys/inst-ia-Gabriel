<script lang="ts">
  // Assistente de diagnóstico: responda o que vê no campo e chegue à causa provável, com o que medir e como resolver.
  import { no, problema, type NoArvore } from '../../lib/fieldbus/problemas'
  import CartaoProblema from './CartaoProblema.svelte'

  let caminho = $state<{ no: NoArvore; escolha: string }[]>([])
  let atual = $state<string>('inicio')

  const pergunta = $derived(atual.startsWith('p:') ? undefined : no(atual))
  const resultado = $derived(atual.startsWith('p:') ? problema(atual.slice(2)) : undefined)

  function escolher(n: NoArvore, rotulo: string, vai: string) {
    caminho = [...caminho, { no: n, escolha: rotulo }]
    atual = vai
  }
  function voltarPara(i: number) {
    atual = caminho[i].no.id
    caminho = caminho.slice(0, i)
  }
  function recomecar() {
    caminho = []
    atual = 'inicio'
  }
</script>

<div class="assistente">
  {#if caminho.length}
    <ol class="trilha">
      {#each caminho as passo, i (i)}
        <li>
          <button onclick={() => voltarPara(i)} title="Voltar a esta pergunta">
            <span>{passo.no.pergunta}</span>
            <strong>{passo.escolha}</strong>
          </button>
        </li>
      {/each}
    </ol>
  {/if}

  {#key atual}
    <div class="passo">
      {#if pergunta}
        <p class="numero">Pergunta {caminho.length + 1}</p>
        <h4>{pergunta.pergunta}</h4>
        {#if pergunta.dica}<p class="dica">{pergunta.dica}</p>{/if}
        <div class="opcoes-lista">
          {#each pergunta.opcoes as o (o.vai + o.rotulo)}
            <button onclick={() => escolher(pergunta, o.rotulo, o.vai)}>{o.rotulo}</button>
          {/each}
        </div>
      {:else if resultado}
        <p class="numero">Causa mais provável</p>
        <CartaoProblema p={resultado} destaque />
      {/if}
    </div>
  {/key}

  {#if caminho.length}
    <button class="botao botao-secundario recomecar" onclick={recomecar}>Recomeçar</button>
  {/if}
</div>

<style>
  .assistente {
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    display: grid;
    gap: 0.75rem;
  }
  .trilha {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.3rem;
  }
  .trilha button {
    width: 100%;
    display: grid;
    gap: 0.05rem;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--borda);
    border-left: 3px solid var(--ok);
    border-radius: 8px;
    background: var(--superficie-2);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .trilha span {
    font-size: 0.76rem;
    color: var(--texto-2);
  }
  .trilha strong {
    font-size: 0.9rem;
  }
  .passo {
    animation: entra 0.25s ease-out;
  }
  @keyframes entra {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .numero {
    margin: 0 0 0.2rem;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--destaque);
  }
  h4 {
    margin: 0 0 0.4rem;
    font-size: 1.1rem;
  }
  .dica {
    margin: 0 0 0.5rem;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .opcoes-lista {
    display: grid;
    gap: 0.4rem;
  }
  .opcoes-lista button {
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .opcoes-lista button:hover {
    border-color: var(--destaque);
  }
  .recomecar {
    justify-self: start;
    padding: 0.45rem 0.9rem;
    font-size: 0.88rem;
  }
</style>
