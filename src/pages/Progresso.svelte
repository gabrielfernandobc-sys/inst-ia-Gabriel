<script lang="ts">
  import { MODULOS, TRILHAS, modulosDaTrilha, type TrilhaId } from '../lib/modulos'
  import { progresso, sequenciaAtual, zerarProgresso } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  let confirmando = $state(false)

  const visitados = $derived(MODULOS.filter((m) => progresso.modulos[m.id]?.visitadoEm).length)
  const licoes = $derived(
    Object.values(progresso.modulos).reduce((t, m) => t + m.licoesConcluidas.length, 0),
  )
  const sequencia = $derived(sequenciaAtual(progresso.diasEstudados))
  const percentual = $derived(Math.round((visitados / MODULOS.length) * 100))
  const trilhas = Object.keys(TRILHAS) as TrilhaId[]
</script>

<h1>Seu progresso</h1>
<p class="nota">Salvo só neste aparelho. Nada é enviado para a internet.</p>

<div class="numeros">
  <div class="cartao"><span class="valor">{percentual}%</span><span>dos módulos explorados</span></div>
  <div class="cartao"><span class="valor">{licoes}</span><span>{licoes === 1 ? 'lição concluída' : 'lições concluídas'}</span></div>
  <div class="cartao"><span class="valor">{progresso.diasEstudados.length}</span><span>{progresso.diasEstudados.length === 1 ? 'dia de estudo' : 'dias de estudo'}</span></div>
  <div class="cartao"><span class="valor">{sequencia}</span><span>{sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>
</div>

<div class="barra" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label="Módulos explorados">
  <span style="width: {percentual}%"></span>
</div>

{#each trilhas as trilha (trilha)}
  <section>
    <h2>{TRILHAS[trilha].titulo}</h2>
    <ul>
      {#each modulosDaTrilha(trilha) as m (m.id)}
        {@const visto = Boolean(progresso.modulos[m.id]?.visitadoEm)}
        <li class:visto>
          <span class="marca" aria-hidden="true">{visto ? '✓' : '○'}</span>
          <a href={link(m.rota ?? `modulo/${m.id}`)}>{m.titulo}</a>
          <span class="sr-only">{visto ? 'explorado' : 'não explorado'}</span>
        </li>
      {/each}
    </ul>
  </section>
{/each}

<section class="zona-perigo cartao">
  {#if confirmando}
    <p>Apagar todo o progresso deste aparelho? Isso não pode ser desfeito.</p>
    <div class="acoes">
      <button class="botao botao-perigo" onclick={() => { zerarProgresso(); confirmando = false }}>Apagar</button>
      <button class="botao botao-secundario" onclick={() => (confirmando = false)}>Cancelar</button>
    </div>
  {:else}
    <button class="botao botao-secundario" onclick={() => (confirmando = true)}>Zerar progresso</button>
  {/if}
</section>

<style>
  h1 {
    font-size: 1.6rem;
  }
  .nota {
    margin: 0.3rem 0 1.25rem;
    color: var(--texto-2);
  }
  .numeros {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 0.75rem;
  }
  .numeros .cartao {
    display: grid;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .valor {
    color: var(--texto);
    font-size: 1.8rem;
    font-weight: 700;
    line-height: 1.15;
  }
  .barra {
    height: 10px;
    margin: 1.25rem 0 0.5rem;
    border-radius: 99px;
    background: var(--superficie-2);
    overflow: hidden;
  }
  .barra span {
    display: block;
    height: 100%;
    background: var(--destaque);
    transition: width 0.4s;
  }
  section {
    margin-top: 1.5rem;
  }
  h2 {
    font-size: 1.05rem;
    margin-bottom: 0.5rem;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35rem;
  }
  li {
    display: flex;
    gap: 0.6rem;
    align-items: center;
  }
  li a {
    color: var(--texto-2);
    text-decoration: none;
  }
  li.visto a {
    color: var(--texto);
  }
  .marca {
    width: 1.2rem;
    color: var(--texto-2);
  }
  li.visto .marca {
    color: var(--ok);
  }
  .zona-perigo {
    margin-top: 2.5rem;
  }
  .zona-perigo p {
    margin: 0 0 0.75rem;
  }
  .acoes {
    display: flex;
    gap: 0.5rem;
  }
</style>
