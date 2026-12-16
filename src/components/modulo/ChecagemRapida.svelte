<script lang="ts">
  // "Verifique o que entendeu": perguntas curtas no fim da lição, com retorno imediato (não contam nota).
  // A primeira rodada traz as perguntas fixas da lição e algumas geradas na hora; "Novas perguntas"
  // monta outra rodada só com perguntas geradas, com valores e casos diferentes.
  import type { GeradorPergunta, Pergunta, PerguntaRapida } from '../../conteudo/tipos'
  import { marcarVista, perguntasVistas } from '../../lib/quiz/historico'
  import { gerarVarias, modeloDe, montarRodada } from '../../lib/quiz/montar'
  import { criarSorteio } from '../../lib/quiz/sorteio'

  let {
    perguntas,
    geradores = [],
    grupo,
    id = 'licao',
  }: {
    perguntas: PerguntaRapida[]
    /** Modelos de pergunta ligados a esta lição. */
    geradores?: GeradorPergunta[]
    /** Grupo do histórico de vistas (o id do módulo, "fieldbus"...). Sem grupo, não guarda histórico. */
    grupo?: string
    /** Identificador da lição, para nomear as perguntas fixas no histórico. */
    id?: string
  } = $props()

  function montar(primeira: boolean) {
    const fixas: Pergunta[] = perguntas.map((p, i) => ({ ...p, id: `${id}:${i}` }))
    const s = criarSorteio()
    const vistas = grupo ? perguntasVistas(grupo) : []
    const lista = primeira
      ? montarRodada({ fixas, geradores, total: fixas.length + Math.min(2, geradores.length), geradas: 2, vistas, sorteio: s })
      : gerarVarias(geradores, 3, vistas, s)
    return lista.map((p) => ({ pergunta: p, ordem: s.embaralhar(p.alternativas.map((_, i) => i)) }))
  }

  let rodada = $state(montar(true))
  let atual = $state(0)
  let escolhas = $state<(number | null)[]>([])
  const item = $derived(rodada[atual])
  const p = $derived(item.pergunta)
  const escolha = $derived(escolhas[atual] ?? null)
  const acertos = $derived(escolhas.filter((e, i) => e !== null && e === rodada[i]?.pergunta.correta).length)
  const respondidas = $derived(escolhas.filter((e) => e !== null && e !== undefined).length)

  function responder(i: number) {
    if (escolha !== null) return
    const novo = [...escolhas]
    novo[atual] = i
    escolhas = novo
    if (grupo) marcarVista(grupo, modeloDe(p))
  }

  function refazer() {
    escolhas = []
    atual = 0
  }

  function novas() {
    rodada = montar(false)
    refazer()
  }
</script>

<section class="checagem cartao" aria-labelledby="checagem-titulo-{id}">
  <header>
    <h3 id="checagem-titulo-{id}">✋ Verifique o que entendeu</h3>
    <span class="contador">{atual + 1} de {rodada.length}</span>
  </header>

  {#if p.gerada}<p class="selo-gerada">🎲 Gerada agora</p>{/if}
  <p class="enunciado">{p.enunciado}</p>
  {#if p.figura}
    {@const F = p.figura}
    <div class="figura" role="img" aria-label={F.descricao}>
      <F.componente {...F.props ?? {}} />
    </div>
  {/if}
  <div class="alternativas" role="group" aria-label="Alternativas">
    {#each item.ordem as i (i)}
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
    {#if atual < rodada.length - 1}
      <button class="botao botao-secundario" onclick={() => atual++}>Próxima pergunta →</button>
    {:else}
      <p class="fim">Você acertou {acertos} de {respondidas}. {acertos === rodada.length ? 'Pronto para seguir!' : 'Releia os pontos abaixo antes de seguir.'}</p>
      <div class="acoes">
        {#if geradores.length}
          <button class="botao" onclick={novas}>Novas perguntas ↻</button>
        {/if}
        <button class="botao botao-secundario" onclick={refazer}>Refazer estas</button>
      </div>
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
  .selo-gerada {
    margin: 0;
    justify-self: start;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--destaque) 16%, var(--superficie));
    color: var(--texto-2);
    font-size: 0.75rem;
    font-weight: 600;
  }
  .figura {
    display: flex;
    justify-content: center;
    padding: 0.6rem;
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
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
