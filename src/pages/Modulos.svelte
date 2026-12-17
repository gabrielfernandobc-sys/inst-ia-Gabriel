<script lang="ts">
  import CardModulo from '../components/CardModulo.svelte'
  import { MODULOS, TRILHAS, type TrilhaId } from '../lib/modulos'
  import { link } from '../lib/rota.svelte'
  import { normalizar, palavras } from '../lib/texto'

  let filtro = $state<TrilhaId | 'todas'>('todas')
  let busca = $state('')


  const lista = $derived(
    MODULOS.filter((m) => filtro === 'todas' || m.trilha === filtro).filter((m) => {
      const ps = palavras(busca)
      if (!ps.length) return true
      const alvo = normalizar([m.titulo, m.resumo, ...m.topicos].join(' '))
      return ps.every((p) => alvo.includes(p))
    }),
  )
  const trilhas = Object.entries(TRILHAS) as [TrilhaId, { titulo: string }][]
</script>

<h1>Módulos</h1>

<div class="controles">
  <label class="busca">
    <span class="sr-only">Buscar módulo</span>
    <input type="search" placeholder="Buscar: vazão, SIL, cromatógrafo…" bind:value={busca} />
  </label>
  <div class="filtros" role="group" aria-label="Filtrar por trilha">
    <button aria-pressed={filtro === 'todas'} onclick={() => (filtro = 'todas')}>Todas</button>
    {#each trilhas as [id, t] (id)}
      <button aria-pressed={filtro === id} onclick={() => (filtro = id)}>{t.titulo}</button>
    {/each}
  </div>
</div>

{#if lista.length}
  <div class="grade">
    {#each lista as modulo (modulo.id)}
      <CardModulo {modulo} />
    {/each}
  </div>
{:else}
  <p class="vazio">Nenhum módulo encontrado para “{busca}”.</p>
{/if}

{#if busca.trim()}
  <p class="em-todo-app">
    <a href={link(`duvidas/${encodeURIComponent(busca.trim())}`)}>Buscar “{busca.trim()}” em todo o app</a>: lições, cálculos,
    Fieldbus, comunicadores e simulações.
  </p>
{/if}

<style>
  h1 {
    font-size: 1.6rem;
    margin-bottom: 1rem;
  }
  .controles {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  input {
    width: 100%;
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .filtros {
    display: flex;
    gap: 0.4rem;
    overflow-x: auto;
    padding-bottom: 0.25rem;
    scrollbar-width: none;
  }
  .filtros button {
    flex: none;
    padding: 0.4rem 0.85rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    background: var(--superficie);
    color: var(--texto-2);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .filtros button[aria-pressed='true'] {
    border-color: var(--destaque);
    background: var(--destaque-fundo);
    color: var(--destaque);
    font-weight: 600;
  }
  .vazio {
    color: var(--texto-2);
  }
  .em-todo-app {
    margin-top: 1rem;
    color: var(--texto-2);
    font-size: 0.92rem;
  }
</style>
