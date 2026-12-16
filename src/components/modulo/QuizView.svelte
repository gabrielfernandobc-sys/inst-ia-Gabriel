<script lang="ts">
  // Quiz genérico: cada rodada mistura perguntas do banco fixo (as que a pessoa viu há mais tempo
  // primeiro) com perguntas geradas na hora (valores, tags e casos sorteados). Embaralha as
  // alternativas, corrige na hora com explicação e salva a melhor nota no progresso.
  import type { Quiz } from '../../conteudo/tipos'
  import { marcarVista, perguntasVistas } from '../../lib/quiz/historico'
  import { modeloDe, montarRodada } from '../../lib/quiz/montar'
  import { criarSorteio } from '../../lib/quiz/sorteio'
  import { progresso, registrarQuiz } from '../../lib/progresso.svelte'
  import { link } from '../../lib/rota.svelte'

  let { moduloId, quiz }: { moduloId: string; quiz: Quiz } = $props()

  function montar() {
    const s = criarSorteio()
    const total = quiz.porTentativa ?? quiz.perguntas.length
    const perguntas = montarRodada({
      fixas: quiz.perguntas,
      geradores: quiz.geradores,
      total,
      // metade da rodada sai dos modelos com variáveis, quando o módulo tem modelos
      geradas: Math.ceil(total / 2),
      vistas: perguntasVistas(moduloId),
      sorteio: s,
    })
    return perguntas.map((p) => ({ pergunta: p, ordem: s.embaralhar(p.alternativas.map((_, i) => i)) }))
  }

  let rodada = $state(montar())
  let indice = $state(0)
  let escolha = $state<number | null>(null)
  let respostas = $state<{ id: string; certa: boolean }[]>([])
  let terminou = $state(false)

  const atual = $derived(rodada[indice])
  const acertos = $derived(respostas.filter((r) => r.certa).length)
  const nota = $derived(Math.round((acertos / rodada.length) * 100))
  const melhor = $derived(progresso.modulos[moduloId]?.quizzes[quiz.id])
  const temGeradas = $derived((quiz.geradores?.length ?? 0) > 0)

  function responder(original: number) {
    if (escolha !== null) return
    escolha = original
    respostas.push({ id: atual.pergunta.id, certa: original === atual.pergunta.correta })
    marcarVista(moduloId, modeloDe(atual.pergunta))
  }

  function seguir() {
    if (indice < rodada.length - 1) {
      indice++
      escolha = null
    } else {
      terminou = true
      registrarQuiz(moduloId, quiz.id, nota)
    }
  }

  function recomecar() {
    rodada = montar()
    indice = 0
    escolha = null
    respostas = []
    terminou = false
  }

  const erradas = $derived(
    terminou ? rodada.filter((r) => !respostas.find((x) => x.id === r.pergunta.id)?.certa).map((r) => r.pergunta) : [],
  )
</script>

<section class="quiz">
  {#if !terminou}
    <header class="topo">
      <p class="contador">Pergunta {indice + 1} de {rodada.length}</p>
      <div class="pontos" aria-hidden="true">
        {#each rodada as r, i (r.pergunta.id)}
          {@const resp = respostas[i]}
          <span class:atual={i === indice} class:certa={resp?.certa} class:errada={resp && !resp.certa}></span>
        {/each}
      </div>
    </header>

    {#key indice}
      <div class="cartao pergunta">
        {#if atual.pergunta.gerada}
          <p class="selo-gerada" title="Pergunta montada agora, com valores e casos sorteados">🎲 Gerada nesta rodada</p>
        {/if}
        <h2>{atual.pergunta.enunciado}</h2>
        {#if atual.pergunta.figura}
          {@const F = atual.pergunta.figura}
          <div class="figura" role="img" aria-label={F.descricao}>
            <F.componente {...F.props ?? {}} />
          </div>
        {/if}

        <div class="alternativas" role="group" aria-label="Alternativas">
          {#each atual.ordem as original, i (original)}
            {@const certa = original === atual.pergunta.correta}
            <button
              class="alt"
              class:certa={escolha !== null && certa}
              class:errada={escolha === original && !certa}
              disabled={escolha !== null}
              onclick={() => responder(original)}
            >
              <span class="letra tag-mono">{String.fromCharCode(65 + i)}</span>
              <span>{atual.pergunta.alternativas[original]}</span>
            </button>
          {/each}
        </div>

        {#if escolha !== null}
          {@const acertou = escolha === atual.pergunta.correta}
          <div class="correcao" class:acertou aria-live="polite">
            <p class="veredito">{acertou ? '✓ Correto!' : '✗ Não foi dessa vez.'}</p>
            <p>{atual.pergunta.explicacao}</p>
            {#if atual.pergunta.licao && !acertou}
              <a href={link(`modulo/${moduloId}/licao/${atual.pergunta.licao}`)}>Rever a lição sobre isso</a>
            {/if}
          </div>
          <button class="botao seguir" onclick={seguir}>
            {indice < rodada.length - 1 ? 'Próxima pergunta →' : 'Ver resultado'}
          </button>
        {/if}
      </div>
    {/key}
  {:else}
    <div class="cartao resultado">
      <p class="nota" class:aprovado={nota >= quiz.aprovacao}>{nota}%</p>
      <h2>{nota >= quiz.aprovacao ? 'Aprovado!' : 'Quase lá'}</h2>
      <p>
        Você acertou {acertos} de {rodada.length}. {nota >= quiz.aprovacao
          ? 'Módulo concluído com sucesso.'
          : `Para concluir o módulo, faça ${quiz.aprovacao}% ou mais.`}
        {#if melhor !== undefined}Sua melhor nota: {melhor}%.{/if}
      </p>
      {#if temGeradas}
        <p class="nova-rodada">
          A próxima rodada traz perguntas que você ainda não viu e contas com valores novos.
        </p>
      {/if}
      <div class="acoes">
        <button class="botao" onclick={recomecar}>{temGeradas ? 'Nova rodada' : 'Tentar de novo'}</button>
        <a class="botao botao-secundario" href={link(`modulo/${moduloId}`)}>Voltar ao módulo</a>
      </div>
    </div>

    {#if erradas.length}
      <h3 class="titulo-revisao">Revise o que errou</h3>
      <ul class="revisao">
        {#each erradas as p (p.id)}
          <li class="cartao">
            <strong>{p.enunciado}</strong>
            {#if p.figura}
              {@const F = p.figura}
              <div class="figura figura-revisao" role="img" aria-label={F.descricao}>
                <F.componente {...F.props ?? {}} />
              </div>
            {/if}
            <p>Resposta: <em>{p.alternativas[p.correta]}</em></p>
            <p class="exp">{p.explicacao}</p>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>

<style>
  .quiz {
    max-width: 720px;
  }
  .topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
  }
  .contador {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .pontos {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }
  .pontos span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--superficie-2);
    border: 1px solid var(--borda);
  }
  .pontos .atual {
    border-color: var(--destaque);
  }
  .pontos .certa {
    background: var(--ok);
    border-color: var(--ok);
  }
  .pontos .errada {
    background: var(--perigo);
    border-color: var(--perigo);
  }
  .selo-gerada {
    margin: 0 0 0.5rem;
    display: inline-block;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--destaque) 16%, var(--superficie));
    color: var(--texto-2);
    font-size: 0.78rem;
    font-weight: 600;
  }
  .pergunta h2 {
    font-size: 1.12rem;
    line-height: 1.4;
    margin-bottom: 1rem;
  }
  .figura {
    display: flex;
    justify-content: center;
    margin: 0 0 1rem;
    padding: 0.75rem;
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .figura-revisao {
    margin: 0.5rem 0;
    padding: 0.4rem;
    max-width: 320px;
  }
  .alternativas {
    display: grid;
    gap: 0.5rem;
  }
  .alt {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    width: 100%;
    padding: 0.8rem 0.9rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .alt:hover:not(:disabled) {
    border-color: var(--destaque);
  }
  .alt:disabled {
    cursor: default;
    opacity: 0.75;
  }
  .alt.certa {
    opacity: 1;
    border-color: var(--ok);
    background: color-mix(in srgb, var(--ok) 14%, var(--superficie));
  }
  .alt.errada {
    opacity: 1;
    border-color: var(--perigo);
    background: color-mix(in srgb, var(--perigo) 14%, var(--superficie));
  }
  .letra {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.8rem;
    height: 1.8rem;
    border-radius: 50%;
    background: var(--superficie-2);
    font-weight: 700;
    font-size: 0.85rem;
  }
  .correcao {
    margin-top: 1rem;
    padding: 0.85rem 1rem;
    border-radius: 10px;
    border-left: 4px solid var(--perigo);
    background: var(--superficie-2);
  }
  .correcao.acertou {
    border-left-color: var(--ok);
  }
  .correcao p {
    margin: 0.25rem 0;
  }
  .veredito {
    font-weight: 700;
  }
  .seguir {
    margin-top: 1rem;
  }
  .resultado {
    text-align: center;
    display: grid;
    gap: 0.5rem;
    justify-items: center;
    padding: 2rem 1rem;
  }
  .nota {
    margin: 0;
    font-size: 3rem;
    font-weight: 800;
    color: var(--destaque);
  }
  .nota.aprovado {
    color: var(--ok);
  }
  .resultado p {
    margin: 0;
    color: var(--texto-2);
  }
  .resultado .nova-rodada {
    font-size: 0.9rem;
  }
  .acoes {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 0.75rem;
  }
  .titulo-revisao {
    margin: 1.75rem 0 0.75rem;
    font-size: 1.05rem;
  }
  .revisao {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.5rem;
  }
  .revisao p {
    margin: 0.35rem 0 0;
  }
  .exp {
    color: var(--texto-2);
    font-size: 0.92rem;
  }
</style>
