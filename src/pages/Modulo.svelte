<script lang="ts">
  import { untrack } from 'svelte'
  import Icone from '../components/Icone.svelte'
  import LicaoView from '../components/modulo/LicaoView.svelte'
  import NavEtapas from '../components/modulo/NavEtapas.svelte'
  import QuizView from '../components/modulo/QuizView.svelte'
  import VisaoGeral from '../components/modulo/VisaoGeral.svelte'
  import { caminhoEtapa, listarEtapas } from '../conteudo/etapas'
  import { carregarConteudo } from '../conteudo'
  import type { ConteudoModulo } from '../conteudo/tipos'
  import { TRILHAS, buscarModulo } from '../lib/modulos'
  import { concluirLicao, registrarPagina, registrarVisita } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  let { id, secao, item }: { id: string; secao?: string; item?: string } = $props()
  const modulo = $derived(buscarModulo(id))
  // Carregado uma vez por módulo (o App recria esta página ao trocar de módulo).
  const conteudo = untrack(() => carregarConteudo(id))

  $effect(() => {
    const atual = modulo
    // untrack: registrar a visita altera o progresso e não deve reexecutar este efeito.
    if (atual) untrack(() => registrarVisita(atual.id))
  })

  // "Continuar de onde parou" do Início: guarda a etapa aberta (lição, prática ou quiz) ou a página do módulo.
  let carregado = $state<ConteudoModulo>()
  conteudo.then((c) => (carregado = c))
  $effect(() => {
    const [m, c, s, i] = [modulo, carregado, secao, item]
    if (!m) return
    untrack(() => {
      const e = c && s ? listarEtapas(c).find((x) => x.secao === s && x.id === i) : undefined
      const tipo = e?.secao === 'licao' ? 'Lição' : e?.secao === 'pratica' ? 'Prática' : 'Quiz'
      registrarPagina(
        e ? { caminho: caminhoEtapa(m.id, e), titulo: e.titulo, onde: `${m.titulo} · ${tipo}` } : { caminho: `modulo/${m.id}`, titulo: m.titulo, onde: 'Módulo' },
      )
    })
  })
</script>

{#if modulo}
  <a class="voltar" href={link(secao ? `modulo/${modulo.id}` : 'modulos')}>← {secao ? modulo.titulo : 'Módulos'}</a>
  <header class="cabecalho" class:compacto={secao}>
    <span class="icone"><Icone nome={modulo.icone} tamanho={36} /></span>
    <div>
      <p class="trilha">{TRILHAS[modulo.trilha].titulo}</p>
      <h1>{modulo.titulo}</h1>
      <p class="resumo">{modulo.resumo}</p>
    </div>
  </header>

  {#await conteudo then c}
    {#if c}
      {@const etapas = listarEtapas(c)}
      {#if !secao}
        <VisaoGeral {modulo} conteudo={c} />
      {:else}
        {@const idx = etapas.findIndex((e) => e.secao === secao && e.id === item)}
        {#if idx < 0}
          <p class="cartao aviso">Etapa não encontrada. <a href={link(`modulo/${modulo.id}`)}>Ver o módulo</a></p>
        {:else}
          {@const etapa = etapas[idx]}
          {#key etapa.chave}
          <div class="etapa">
            {#if etapa.secao === 'licao'}
              {@const n = c.licoes.findIndex((l) => l.id === etapa.id)}
              <LicaoView
                moduloId={modulo.id}
                licao={c.licoes[n]}
                numero={n + 1}
                total={c.licoes.length}
                proxima={etapas[idx + 1]}
                geradores={c.quiz?.geradores?.filter((g) => g.licao === etapa.id)}
              />
            {:else if etapa.secao === 'pratica'}
              {@const pratica = c.praticas.find((p) => p.id === etapa.id)!}
              <p class="sobre">Prática</p>
              <h2>{pratica.titulo}</h2>
              <p class="resumo-pratica">{pratica.resumo}</p>
              <pratica.componente />
              <button class="botao concluir-pratica" onclick={() => concluirLicao(modulo.id, etapa.chave)}>
                Marcar prática como feita
              </button>
            {:else if c.quiz}
              <h2>{c.quiz.titulo}</h2>
              <QuizView moduloId={modulo.id} quiz={c.quiz} />
            {/if}
          </div>
          {/key}
          <NavEtapas moduloId={modulo.id} {etapas} atual={idx} />
        {/if}
      {/if}
    {:else}
      <div class="aviso cartao">
        {#if modulo.status === 'em-producao'}
          <strong>Este é o próximo módulo a ser publicado.</strong>
          As lições, as animações e o quiz estão em produção.
        {:else}
          <strong>Conteúdo em breve.</strong>
          Este módulo já está no plano do app; abaixo está o que ele vai cobrir.
        {/if}
      </div>

      <section>
        <h2>O que você vai aprender</h2>
        <ol class="topicos">
          {#each modulo.topicos as topico, i (topico)}
            <li>
              <span class="num tag-mono">{String(i + 1).padStart(2, '0')}</span>
              <span>{topico}</span>
              <span class="cadeado" title="Disponível em breve" aria-label="Disponível em breve">🔒</span>
            </li>
          {/each}
        </ol>
      </section>
    {/if}
  {:catch}
    <p class="cartao aviso">Não foi possível carregar o conteúdo. Verifique a conexão e tente de novo.</p>
  {/await}
{:else}
  <h1>Módulo não encontrado</h1>
  <p><a href={link('modulos')}>Ver a lista de módulos</a></p>
{/if}

<style>
  .cabecalho.compacto {
    display: none;
  }
  .etapa {
    margin-top: 0.25rem;
  }
  .sobre {
    margin: 0 0 0.3rem;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .resumo-pratica {
    color: var(--texto-2);
    margin: 0.4rem 0 1rem;
    max-width: 72ch;
  }
  .concluir-pratica {
    margin-top: 1.25rem;
  }
  .voltar {
    display: inline-block;
    margin-bottom: 1rem;
    color: var(--texto-2);
    text-decoration: none;
    font-size: 0.9rem;
  }
  .cabecalho {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
  }
  .icone {
    flex: none;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .trilha {
    margin: 0 0 0.25rem;
    color: var(--destaque);
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
  }
  .resumo {
    margin: 0.4rem 0 0;
    color: var(--texto-2);
  }
  .aviso {
    margin: 1.5rem 0;
    border-left: 4px solid var(--destaque);
    color: var(--texto-2);
  }
  .aviso strong {
    color: var(--texto);
  }
  h2 {
    font-size: 1.15rem;
    margin-bottom: 0.75rem;
  }
  .topicos {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  .topicos li {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    padding: 0.85rem 1rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
  }
  .num {
    color: var(--destaque);
    font-weight: 700;
  }
  .cadeado {
    margin-left: auto;
    opacity: 0.6;
    font-size: 0.9rem;
  }
</style>
