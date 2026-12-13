<script lang="ts">
  import { caminhoEtapa, etapaConcluida, listarEtapas } from '../../conteudo/etapas'
  import type { ConteudoModulo } from '../../conteudo/tipos'
  import type { Modulo } from '../../lib/modulos'
  import { progresso } from '../../lib/progresso.svelte'
  import { link } from '../../lib/rota.svelte'

  let { modulo, conteudo }: { modulo: Modulo; conteudo: ConteudoModulo } = $props()

  const etapas = $derived(listarEtapas(conteudo))
  const pm = $derived(progresso.modulos[modulo.id])
  const feitas = $derived(etapas.filter((e) => etapaConcluida(e, pm, conteudo)))
  const proxima = $derived(etapas.find((e) => !etapaConcluida(e, pm, conteudo)) ?? etapas[0])
  const percentual = $derived(Math.round((feitas.length / etapas.length) * 100))
  const ROTULO = { licao: 'Lição', pratica: 'Prática', quiz: 'Quiz' } as const
  const duracao = $derived(conteudo.licoes.reduce((t, l) => t + l.duracaoMin, 0))
</script>

<p class="intro">{conteudo.introducao}</p>

<div class="cartao andamento">
  <div class="barra" role="progressbar" aria-valuenow={percentual} aria-valuemin="0" aria-valuemax="100" aria-label="Avanço no módulo">
    <span style:width="{percentual}%"></span>
  </div>
  <p>
    <strong>{feitas.length} de {etapas.length}</strong> etapas concluídas · cerca de {duracao} min de aula
  </p>
  {#if proxima}
    <a class="botao" href={link(caminhoEtapa(modulo.id, proxima))}>
      {feitas.length === 0 ? 'Começar' : feitas.length === etapas.length ? 'Revisar' : 'Continuar'}: {proxima.titulo}
    </a>
  {/if}
</div>

<ol class="etapas">
  {#each etapas as e, i (e.chave)}
    {@const ok = etapaConcluida(e, pm, conteudo)}
    <li>
      <a href={link(caminhoEtapa(modulo.id, e))} class:ok>
        <span class="num tag-mono" aria-hidden="true">{ok ? '✓' : String(i + 1).padStart(2, '0')}</span>
        <span class="texto">
          <small>{ROTULO[e.secao]}{#if e.secao === 'quiz' && pm?.quizzes[e.id] !== undefined} · melhor nota {pm.quizzes[e.id]}%{/if}</small>
          <strong>{e.titulo}</strong>
          <span class="resumo">{e.resumo}</span>
        </span>
        {#if ok}<span class="sr-only">(concluída)</span>{/if}
      </a>
    </li>
  {/each}
</ol>

<style>
  .intro {
    color: var(--texto-2);
    margin: 1.25rem 0;
    max-width: 70ch;
  }
  .andamento {
    display: grid;
    gap: 0.75rem;
    justify-items: start;
    margin-bottom: 1.5rem;
  }
  .andamento p {
    margin: 0;
    color: var(--texto-2);
  }
  .andamento strong {
    color: var(--texto);
  }
  .barra {
    width: 100%;
    height: 8px;
    border-radius: 99px;
    background: var(--superficie-2);
    overflow: hidden;
  }
  .barra span {
    display: block;
    height: 100%;
    background: var(--ok);
    transition: width 0.4s;
  }
  .etapas {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  .etapas a {
    display: flex;
    gap: 0.9rem;
    align-items: flex-start;
    padding: 0.9rem 1rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
    color: inherit;
    text-decoration: none;
  }
  .etapas a:hover {
    border-color: var(--destaque);
  }
  .num {
    flex: none;
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 50%;
    background: var(--superficie-2);
    color: var(--destaque);
    font-weight: 700;
  }
  .ok .num {
    background: color-mix(in srgb, var(--ok) 18%, transparent);
    color: var(--ok);
  }
  .texto {
    display: grid;
    gap: 0.1rem;
  }
  .texto small {
    color: var(--destaque);
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .resumo {
    color: var(--texto-2);
    font-size: 0.9rem;
  }
</style>
