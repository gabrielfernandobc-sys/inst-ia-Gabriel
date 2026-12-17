<script lang="ts">
  // Treino de diagnóstico: o app esconde um defeito na malha do transmissor, o técnico observa o SDCD,
  // usa o comunicador e escolhe a causa. Acertando, vê como o comunicador mostra o defeito e como corrigir.
  import { untrack } from 'svelte'
  import type { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { buscar, textoTag } from '../../lib/simulacao/diagrama'
  import { defeito, defeitosPara, type DefeitoId } from '../../lib/simulacao/defeitos'
  import { protocoloDe } from '../../lib/simulacao/instrumentos'
  import type { Motor } from '../../lib/simulacao/motor'
  import type { Diagrama, Peca } from '../../lib/simulacao/tipos'

  let {
    d,
    motor,
    tick,
    campo,
    peca,
    aoTrocarTx,
  }: { d: Diagrama; motor: Motor | null; tick: number; campo: CampoMalha; peca: Peca; aoTrocarTx: (id: string) => void } = $props()

  const tag = $derived(textoTag(d, peca))
  const lista = $derived(defeitosPara(protocoloDe(peca), peca.variavel ?? 'F'))
  const ativo = $derived(campo.defeito)
  const def = $derived(ativo ? defeito(ativo.id) : undefined)
  const outroTx = $derived(ativo && ativo.tx !== peca.id ? buscar(d, ativo.tx) : undefined)
  let resposta = $state<DefeitoId | null>(null)

  // A cada quadro: a malha já voltou ao normal?
  $effect(() => {
    void tick
    untrack(() => campo.verificar(d))
  })

  // Ordem das alternativas embaralhada a cada defeito novo (sem mudar a cada quadro)
  let ordem = $state<DefeitoId[]>([])
  $effect(() => {
    const x = campo.defeito
    const ids = lista.map((y) => y.id)
    untrack(() => {
      if (!x) return
      const atual = ordem.length === ids.length && ids.every((i) => ordem.includes(i))
      if (!atual) ordem = [...ids].sort(() => Math.random() - 0.5)
    })
  })

  function sortear() {
    resposta = null
    ordem = []
    campo.injetar(d, peca.id)
  }

  function treinar(id: DefeitoId) {
    resposta = null
    campo.injetar(d, peca.id, id)
  }

  function responder(id: DefeitoId) {
    resposta = id
    campo.diagnosticar(id)
  }

</script>

<section class="cartao defeitos">
  <p class="sobretitulo">Achar o defeito</p>
  {#if !motor}
    <p class="nota">Ponha a planta para simular primeiro.</p>
  {:else if !ativo}
    <p>O app esconde um defeito na malha do <strong>{tag}</strong>. Olhe o SDCD, use o comunicador e descubra a causa.</p>
    <button class="botao" onclick={sortear}>Sortear um defeito</button>
    <details>
      <summary>Treinar um defeito específico</summary>
      <div class="opcoes lista-treino">
        {#each lista as x (x.id)}<button onclick={() => treinar(x.id)}>{x.titulo}</button>{/each}
      </div>
    </details>
  {:else if outroTx}
    <p>O defeito em treino está na malha do <strong>{textoTag(d, outroTx)}</strong>.</p>
    <div class="acoes">
      <button class="botao" onclick={() => aoTrocarTx(outroTx.id)}>Ir para o {textoTag(d, outroTx)}</button>
      <button class="botao botao-secundario" onclick={() => campo.encerrar(d)}>Encerrar o treino</button>
    </div>
  {:else if def}
    {#if !ativo.diagnosticado}
      <p class="alerta">Há um defeito na malha do <strong>{tag}</strong>.</p>
      <ol class="passos">
        <li>Compare o que o transmissor mostra, a corrente e o que o SDCD lê (quadro acima).</li>
        <li>Ligue o comunicador no lugar certo e conecte. Se não conectar, desconfie da malha.</li>
        <li>Veja o estado do equipamento{protocoloDe(peca) === 'ff' ? ', o modo de cada bloco e o status do OUT' : ', o PV AO, o range e o PV Damp'}.</li>
      </ol>
      <p class="pergunta">Qual é o defeito?</p>
      <div class="alternativas">
        {#each (ordem.length ? ordem : lista.map((x) => x.id)) as id (id)}
          {@const errada = ativo.erros.includes(id)}
          <button class:errada disabled={errada} onclick={() => responder(id)}>{errada ? '✗ ' : ''}{defeito(id).titulo}</button>
        {/each}
      </div>
      {#if resposta && ativo.erros.includes(resposta)}
        <p class="nao">Não é isso. Volte ao comunicador e confira de novo: o que ele mostra de diferente do normal?</p>
      {/if}
      <button class="link" onclick={() => campo.desistir()}>Desistir e ver a resposta</button>
    {:else}
      {#if ativo.desistiu}
        <p>A resposta era: <strong>{def.titulo}</strong></p>
      {:else}
        <p class:certo={ativo.sorteado}>{ativo.sorteado ? (ativo.erros.length ? '✓ Achou! ' : '✓ Isso mesmo, de primeira! ') : 'Treinando: '}<strong>{def.titulo}</strong></p>
      {/if}
      <p><strong>Como o comunicador mostra:</strong> {def.comoAchar}</p>
      <p><strong>Correção:</strong> {def.correcao}</p>
      {#if ativo.resolvido}
        <p class="certo">Malha normalizada. O {tag} voltou a medir certo.</p>
        <div class="acoes">
          <button class="botao" onclick={sortear}>Sortear outro defeito</button>
          <button class="botao botao-secundario" onclick={() => campo.encerrar(d)}>Fechar o treino</button>
        </div>
      {:else}
        {#if def.noCampo}
          <button class="botao" onclick={() => campo.corrigirNoCampo(d)}>{def.noCampo}</button>
        {:else}
          <p class="nota">Faça a correção pelo comunicador. Quando a malha voltar ao normal, este quadro avisa.</p>
        {/if}
        <button class="link" onclick={() => campo.encerrar(d)}>Encerrar o treino (o app desfaz o defeito)</button>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .defeitos {
    display: grid;
    gap: 0.55rem;
  }
  .defeitos p {
    margin: 0;
  }
  .sobretitulo {
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .nota {
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .defeitos > .botao {
    justify-self: start;
  }
  details summary {
    cursor: pointer;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .lista-treino {
    margin-top: 0.5rem;
  }
  .alerta {
    color: var(--perigo);
    font-weight: 650;
  }
  .passos {
    margin: 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.25rem;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .pergunta {
    font-weight: 700;
  }
  .alternativas {
    display: grid;
    gap: 0.35rem;
  }
  .alternativas button {
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--borda);
    border-radius: 9px;
    background: var(--superficie-2);
    color: var(--texto);
    font: inherit;
    font-size: 0.9rem;
    text-align: left;
    cursor: pointer;
  }
  .alternativas button:hover:not(:disabled) {
    border-color: var(--destaque);
  }
  .alternativas button.errada {
    opacity: 0.6;
    border-color: var(--perigo);
    cursor: default;
  }
  .nao {
    color: var(--perigo);
    font-size: 0.9rem;
  }
  .certo {
    color: var(--ok);
    font-weight: 650;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .link {
    justify-self: start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--destaque);
    font: inherit;
    font-size: 0.88rem;
    cursor: pointer;
    text-decoration: underline;
  }
</style>
