<script lang="ts">
  // "Verifique o que entendeu": perguntas curtas no fim da lição, com retorno imediato.
  // Embaralha as alternativas uma vez por visita e não conta nota.
  import type { PerguntaRapida } from '../../conteudo/tipos'

  let { perguntas }: { perguntas: PerguntaRapida[] } = $props()

  function embaralhar(n: number): number[] {
    const a = Array.from({ length: n }, (_, i) => i)
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const ordens = $derived(perguntas.map((p) => embaralhar(p.alternativas.length)))
  let atual = $state(0)
  let escolhas = $state<(number | null)[]>([])
  const escolha = $derived(escolhas[atual] ?? null)
  const p = $derived(perguntas[atual])
  const acertos = $derived(escolhas.filter((e, i) => e !== null && e === perguntas[i]?.correta).length)
  const respondidas = $derived(escolhas.filter((e) => e !== null && e !== undefined).length)

  function responder(i: number) {
    if (escolha !== null) return
    const novo = [...escolhas]
    novo[atual] = i
    escolhas = novo
  }
</script>

<section class="checagem cartao" aria-labelledby="checagem-titulo">
  <header>
    <h3 id="checagem-titulo">✋ Verifique o que entendeu</h3>
    <span class="contador">{atual + 1} de {perguntas.length}</span>
  </header>

  <p class="enunciado">{p.enunciado}</p>
  <div class="alternativas" role="group" aria-label="Alternativas">
    {#each ordens[atual] as i (i)}
      {@const marcada = escolha === i}
      {@const certa = i === p.correta}
      <button
        class:certa={escolha !== null && certa}
        class:errada={marcada && !certa}
        disabled={escolha !== null}
        onclick={() => responder(i)}
      >
        {p.alternativas[i]}
      </button>
    {/each}
  </div>

  {#if escolha !== null}
    <p class="retorno" class:ok={escolha === p.correta} aria-live="polite">
      <strong>{escolha === p.correta ? '✓ Isso mesmo.' : '✗ Não é essa.'}</strong>
      {p.explicacao}
    </p>
    {#if atual < perguntas.length - 1}
      <button class="botao botao-secundario" onclick={() => atual++}>Próxima pergunta →</button>
    {:else}
      <p class="fim">Você acertou {acertos} de {respondidas}. {acertos === perguntas.length ? 'Pronto para seguir!' : 'Releia os pontos abaixo antes de seguir.'}</p>
      <button class="botao botao-secundario" onclick={() => { escolhas = []; atual = 0 }}>Refazer</button>
    {/if}
  {/if}
</section>

<style>
  .checagem {
    margin: 1.5rem 0 1rem;
    border-color: var(--destaque);
    display: grid;
    gap: 0.6rem;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  h3 {
    font-size: 1.05rem;
  }
  .contador {
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .enunciado {
    margin: 0;
    font-weight: 600;
  }
  .alternativas {
    display: grid;
    gap: 0.4rem;
  }
  .alternativas button {
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .alternativas button:not(:disabled):hover {
    border-color: var(--destaque);
  }
  .alternativas button:disabled {
    cursor: default;
  }
  .alternativas button.certa {
    border-color: var(--ok);
    background: color-mix(in srgb, var(--ok) 14%, var(--superficie));
  }
  .alternativas button.errada {
    border-color: var(--perigo);
    background: color-mix(in srgb, var(--perigo) 14%, var(--superficie));
  }
  .retorno {
    margin: 0;
    padding: 0.65rem 0.8rem;
    border-radius: 10px;
    background: color-mix(in srgb, var(--perigo) 10%, transparent);
  }
  .retorno.ok {
    background: color-mix(in srgb, var(--ok) 12%, transparent);
  }
  .fim {
    margin: 0;
    font-weight: 600;
  }
  .botao {
    justify-self: start;
  }
</style>
