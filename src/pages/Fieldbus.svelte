<script lang="ts">
  // Aba Fieldbus: como funciona e como diagnosticar uma rede Foundation Fieldbus H1.
  // Seções: #/fieldbus (visão geral), /fisica, /barreiras, /aterramento, /las, /blocos[/<id>],
  // /diagnostico[/<caso da bancada>], /problemas.
  import DetalheBloco from '../components/fieldbus/secoes/DetalheBloco.svelte'
  import SecaoAterramento from '../components/fieldbus/secoes/SecaoAterramento.svelte'
  import SecaoBarreiras from '../components/fieldbus/secoes/SecaoBarreiras.svelte'
  import SecaoBlocos from '../components/fieldbus/secoes/SecaoBlocos.svelte'
  import SecaoDiagnostico from '../components/fieldbus/secoes/SecaoDiagnostico.svelte'
  import SecaoFisica from '../components/fieldbus/secoes/SecaoFisica.svelte'
  import SecaoLas from '../components/fieldbus/secoes/SecaoLas.svelte'
  import SecaoProblemas from '../components/fieldbus/secoes/SecaoProblemas.svelte'
  import SecaoVisao from '../components/fieldbus/secoes/SecaoVisao.svelte'
  import { bloco } from '../lib/fieldbus/blocos'
  import { link } from '../lib/rota.svelte'

  let { secao, item }: { secao?: string; item?: string } = $props()

  const SECOES = [
    { id: '', nome: 'Visão geral', titulo: 'Um par de fios, vários instrumentos, tudo digital', sub: 'Foundation Fieldbus H1' },
    { id: 'fisica', nome: 'Camada física', titulo: 'Cabo, alimentação, terminadores e sinal', sub: 'Camada física e segmento' },
    { id: 'barreiras', nome: 'Barreiras Ex', titulo: 'Área classificada: barreira de campo e a saída de 13 V', sub: 'Barreiras Ex' },
    { id: 'aterramento', nome: 'Aterramento', titulo: 'Aterramento e blindagem: por que um ponto só', sub: 'Aterramento' },
    { id: 'las', nome: 'Comunicação', titulo: 'Quem fala quando: LAS, live list e macrociclo', sub: 'Comunicação e LAS' },
    { id: 'blocos', nome: 'Blocos', titulo: 'Blocos de função, modos e status', sub: 'Blocos FF' },
    { id: 'diagnostico', nome: 'Diagnóstico', titulo: 'Como achar o defeito no segmento e nos blocos', sub: 'Diagnóstico' },
    { id: 'problemas', nome: 'Problemas típicos', titulo: 'Problemas típicos e como resolver', sub: 'Problemas típicos' },
  ]
  const atual = $derived(SECOES.find((s) => s.id === (secao ?? '')) ?? SECOES[0])
  const blocoAberto = $derived(atual.id === 'blocos' && item ? bloco(item) : undefined)
  const indice = $derived(SECOES.indexOf(atual))
  const proxima = $derived(SECOES[indice + 1])
</script>

<header class="cabecalho">
  <p class="sobretitulo">Fieldbus · {atual.sub}</p>
  <h1>{blocoAberto ? `${blocoAberto.sigla}: ${blocoAberto.nome}` : atual.titulo}</h1>
</header>

<nav class="chips" aria-label="Seções do Fieldbus">
  {#each SECOES as s (s.id)}
    <a href={link(s.id ? `fieldbus/${s.id}` : 'fieldbus')} aria-current={atual.id === s.id ? 'page' : undefined}>{s.nome}</a>
  {/each}
</nav>

<div class="texto-fb">
  {#if blocoAberto}
    {#key blocoAberto.id}
      <DetalheBloco b={blocoAberto} />
    {/key}
  {:else if atual.id === 'fisica'}
    <SecaoFisica />
  {:else if atual.id === 'barreiras'}
    <SecaoBarreiras />
  {:else if atual.id === 'aterramento'}
    <SecaoAterramento />
  {:else if atual.id === 'las'}
    <SecaoLas />
  {:else if atual.id === 'blocos'}
    <SecaoBlocos />
  {:else if atual.id === 'diagnostico'}
    {#key item}
      <SecaoDiagnostico caso={item} />
    {/key}
  {:else if atual.id === 'problemas'}
    <SecaoProblemas />
  {:else}
    <SecaoVisao />
  {/if}
</div>

{#if proxima && !blocoAberto}
  <a class="botao proxima" href={link(`fieldbus/${proxima.id}`)}>Próximo: {proxima.nome} →</a>
{/if}

<style>
  .cabecalho {
    margin-bottom: 0.9rem;
  }
  .cabecalho h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
  }
  .sobretitulo {
    margin: 0 0 0.35rem;
    color: var(--destaque);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .chips {
    display: flex;
    gap: 0.4rem;
    overflow-x: auto;
    margin: 0 -1rem 1.25rem;
    padding: 0 1rem 0.2rem;
    scrollbar-width: none;
  }
  .chips a {
    flex: none;
    padding: 0.4rem 0.85rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    color: var(--texto-2);
    text-decoration: none;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .chips a[aria-current='page'] {
    border-color: var(--destaque);
    background: var(--destaque-fundo);
    color: var(--destaque);
  }
  .proxima {
    margin-top: 2rem;
  }

  /* Texto corrido das seções (mesmo padrão das lições). */
  .texto-fb {
    font-size: 1.02rem;
  }
  .texto-fb :global(.prosa) {
    max-width: 72ch;
  }
  .texto-fb :global(h2) {
    margin: 2.25rem 0 0.6rem;
    font-size: clamp(1.2rem, 3vw, 1.4rem);
  }
  .texto-fb :global(h3) {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.08rem;
  }
  .texto-fb :global(p),
  .texto-fb :global(li) {
    line-height: 1.65;
  }
  .texto-fb :global(code) {
    font-family: var(--fonte-mono);
    font-size: 0.9em;
    padding: 0.05em 0.3em;
    border-radius: 4px;
    background: var(--superficie-2);
  }
</style>
