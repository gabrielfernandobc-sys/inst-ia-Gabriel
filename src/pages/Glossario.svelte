<script lang="ts">
  import { untrack } from 'svelte'
  import { paginaPorCaminho } from '../conteudo/duvidas/paginas'
  import { CATEGORIAS, TERMOS, type CategoriaTermo, type Termo } from '../conteudo/glossario/termos'
  import { buscarModulo } from '../lib/modulos'
  import { registrarVisita } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'
  import { normalizar } from '../lib/texto'

  let { termo: inicial }: { termo?: string } = $props()
  let busca = $state(untrack(() => inicial ?? ''))
  let categoria = $state<CategoriaTermo | 'todas'>('todas')

  $effect(() => untrack(() => registrarVisita('glossario')))

  function pontuar(t: Termo, q: string): number {
    if (!q) return 1
    const nome = normalizar(t.termo)
    const ext = normalizar(t.extenso ?? '')
    const def = normalizar(t.definicao)
    const partes = q.split(/\s+/)
    if (!partes.every((p) => nome.includes(p) || ext.includes(p) || def.includes(p))) return 0
    let s = 1
    if (nome === q) s += 100
    else if (nome.startsWith(q)) s += 50
    else if (nome.includes(q)) s += 30
    if (ext.includes(q)) s += 20
    return s
  }

  const lista = $derived.by(() => {
    const q = normalizar(busca.trim())
    return TERMOS.filter((t) => categoria === 'todas' || t.categoria === categoria)
      .map((t) => ({ t, s: pontuar(t, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.t.termo.localeCompare(b.t.termo, 'pt-BR'))
      .map((x) => x.t)
  })
  const agrupado = $derived(busca.trim() === '')
  const grupos = $derived.by(() => {
    const g = new Map<string, Termo[]>()
    for (const t of lista) {
      const l = normalizar(t.termo)[0].toUpperCase()
      const k = /[A-Z]/.test(l) ? l : '#'
      g.set(k, [...(g.get(k) ?? []), t])
    }
    return [...g.entries()].sort(([a], [b]) => a.localeCompare(b))
  })
  const cats = Object.entries(CATEGORIAS) as [CategoriaTermo, string][]

  function verTermo(nome: string) {
    busca = nome
    categoria = 'todas'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
</script>

<a class="voltar" href={link('modulos')}>← Módulos</a>
<h1>Glossário</h1>
<p class="intro">{TERMOS.length} termos e siglas de instrumentação de refinaria, explicados em poucas linhas. Tem uma dúvida em forma de pergunta? Use o <a href={link('duvidas')}>tira-dúvidas</a>.</p>

<div class="controles">
  <label>
    <span class="sr-only">Buscar termo</span>
    <input type="search" placeholder="Buscar: SIL, Pt100, perna molhada, Ex i…" bind:value={busca} />
  </label>
  <div class="filtros" role="group" aria-label="Filtrar por assunto">
    <button aria-pressed={categoria === 'todas'} onclick={() => (categoria = 'todas')}>Todos</button>
    {#each cats as [id, nome] (id)}
      <button aria-pressed={categoria === id} onclick={() => (categoria = id)}>{nome}</button>
    {/each}
  </div>
</div>

{#snippet cartao(t: Termo)}
  {@const m = t.modulo ? buscarModulo(t.modulo) : undefined}
  {@const aba = t.aba ? paginaPorCaminho(t.aba) : undefined}
  <article class="termo cartao" id="termo-{normalizar(t.termo).replace(/[^a-z0-9]+/g, '-')}">
    <header>
      <h3>{t.termo}</h3>
      <span class="cat">{CATEGORIAS[t.categoria]}</span>
    </header>
    {#if t.extenso}<p class="extenso">{t.extenso}</p>{/if}
    <p>{t.definicao}</p>
    {#if (m && m.status === 'disponivel') || aba || t.ver?.length}
      <footer>
        {#if m && m.status === 'disponivel'}
          <a href={link(m.rota ?? `modulo/${m.id}`)}>Aprender em: {m.titulo} →</a>
        {/if}
        {#if aba}
          <a href={link(aba.caminho)}>Aprender em: {aba.curto ?? aba.titulo} →</a>
        {/if}
        {#if t.ver?.length}
          <span class="ver">Veja também:
            {#each t.ver as v (v)}<button class="link" onclick={() => verTermo(v)}>{v}</button>{/each}
          </span>
        {/if}
      </footer>
    {/if}
  </article>
{/snippet}

{#if lista.length === 0}
  <div class="cartao vazio">
    <p>Nenhum termo encontrado para “{busca}”.</p>
    <a class="botao" href={link(`duvidas/${encodeURIComponent(busca)}`)}>Perguntar no tira-dúvidas</a>
  </div>
{:else if agrupado}
  <nav class="letras" aria-label="Ir para a letra">
    {#each grupos as [l] (l)}<a href="#letra-{l}" onclick={(e) => { e.preventDefault(); document.getElementById(`letra-${l}`)?.scrollIntoView({ behavior: 'smooth' }) }}>{l}</a>{/each}
  </nav>
  {#each grupos as [l, termos] (l)}
    <section>
      <h2 id="letra-{l}">{l}</h2>
      <div class="lista">{#each termos as t (t.termo)}{@render cartao(t)}{/each}</div>
    </section>
  {/each}
{:else}
  <p class="contagem">{lista.length} {lista.length === 1 ? 'resultado' : 'resultados'}</p>
  <div class="lista">{#each lista as t (t.termo)}{@render cartao(t)}{/each}</div>
{/if}

<style>
  .voltar { display: inline-block; margin-bottom: 0.75rem; color: var(--texto-2); text-decoration: none; font-size: 0.9rem; }
  h1 { font-size: 1.6rem; margin-bottom: 0.4rem; }
  .intro { color: var(--texto-2); margin: 0 0 1rem; }
  .controles { display: grid; gap: 0.75rem; margin-bottom: 1rem; position: sticky; top: 58px; z-index: 5; padding: 0.5rem 0; background: var(--fundo); }
  input { width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--borda); border-radius: 10px; background: var(--superficie); color: var(--texto); font: inherit; }
  .filtros { display: flex; gap: 0.4rem; overflow-x: auto; scrollbar-width: none; }
  .filtros button { flex: none; padding: 0.4rem 0.85rem; border: 1px solid var(--borda); border-radius: 99px; background: var(--superficie); color: var(--texto-2); font: inherit; font-size: 0.85rem; cursor: pointer; }
  .filtros button[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-fundo); color: var(--destaque); font-weight: 600; }
  .letras { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-bottom: 0.5rem; }
  .letras a { min-width: 2rem; padding: 0.25rem 0.4rem; border-radius: 6px; background: var(--superficie-2); color: var(--texto); text-align: center; text-decoration: none; font-weight: 650; font-size: 0.85rem; }
  h2 { margin: 1.25rem 0 0.5rem; color: var(--destaque); font-size: 1.2rem; scroll-margin-top: 170px; }
  .lista { display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
  .termo header { display: flex; justify-content: space-between; gap: 0.5rem; align-items: baseline; }
  .termo h3 { font-size: 1.05rem; }
  .cat { flex: none; font-size: 0.72rem; color: var(--texto-2); }
  .extenso { margin: 0.15rem 0 0; color: var(--destaque); font-size: 0.85rem; font-style: italic; }
  .termo p { margin: 0.4rem 0 0; }
  footer { display: grid; gap: 0.3rem; margin-top: 0.6rem; font-size: 0.85rem; }
  .ver { color: var(--texto-2); }
  .link { margin-left: 0.3rem; padding: 0; border: 0; background: none; color: var(--destaque); font: inherit; text-decoration: underline; cursor: pointer; }
  .contagem { color: var(--texto-2); font-size: 0.85rem; }
  .vazio { display: grid; gap: 0.6rem; justify-items: start; }
</style>
