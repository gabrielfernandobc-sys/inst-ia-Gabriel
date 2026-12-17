<script lang="ts">
  import { untrack } from 'svelte'
  import { buscar, promptIa } from '../conteudo/duvidas/busca'
  import { FAQ } from '../conteudo/duvidas/perguntas'
  import { registrarVisita } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  let { pergunta: inicial }: { pergunta?: string } = $props()
  let texto = $state(untrack(() => inicial ?? ''))
  let enviada = $state(untrack(() => inicial ?? ''))
  let aberta = $state<string | null>(null)
  let copiado = $state(false)

  $effect(() => untrack(() => registrarVisita('duvidas')))

  const r = $derived(buscar(enviada))
  const nada = $derived(enviada.trim() !== '' && !r.faqs.length && !r.termos.length && !r.paginas.length)
  const SUGESTOES = [
    'Por que ligar Pt100 a 4 fios?',
    'O que é SIL?',
    'Radar guiado ou livre?',
    'Barreira de campo 13 V',
    'Onde ligar o comunicador HART?',
    'Fluido de selagem com glicerina',
  ]

  function enviar(e?: Event) {
    e?.preventDefault()
    enviada = texto
    history.replaceState(null, '', link(texto.trim() ? `duvidas/${encodeURIComponent(texto.trim())}` : 'duvidas'))
  }
  function usar(s: string) {
    texto = s
    enviar()
  }
  $effect(() => {
    // abre automaticamente a melhor resposta
    const primeira = r.faqs[0]?.id
    untrack(() => { aberta = primeira ?? null })
  })

  async function copiar() {
    try {
      await navigator.clipboard.writeText(promptIa(enviada))
      copiado = true
      setTimeout(() => (copiado = false), 2500)
    } catch {
      copiado = false
    }
  }
  const linkClaude = $derived(`https://claude.ai/new?q=${encodeURIComponent(promptIa(enviada))}`)
</script>

<a class="voltar" href={link('modulos')}>← Módulos</a>
<h1>Tira-dúvidas</h1>
<p class="intro">
  Escreva sua dúvida ou um assunto com suas palavras. A busca procura nas respostas, no glossário e em todo o app (lições,
  cálculos, Fieldbus, comunicadores e simulações), funciona offline e leva à página certa.
</p>

<form class="pergunta" onsubmit={enviar}>
  <label class="sr-only" for="campo-duvida">Sua dúvida</label>
  <input id="campo-duvida" type="search" placeholder="Ex.: por que o nível DP erra quando a densidade muda?" bind:value={texto} />
  <button class="botao" type="submit">Perguntar</button>
</form>

{#if !enviada.trim()}
  <div class="sugestoes">
    <span>Experimente:</span>
    {#each SUGESTOES as s (s)}<button onclick={() => usar(s)}>{s}</button>{/each}
  </div>
{:else}
  <section class="resultados" aria-live="polite">
    {#if r.faqs.length}
      <h2>Respostas</h2>
      {#each r.faqs as f (f.id)}
        <details class="cartao faq" open={aberta === f.id}>
          <summary>{f.pergunta}</summary>
          <p>{f.resposta}</p>
          {#if f.link}<a href={link(f.link.caminho)}>{f.link.rotulo} →</a>{/if}
        </details>
      {/each}
    {/if}

    {#if r.paginas.length}
      <h2>Onde estudar no app</h2>
      <ul class="paginas">
        {#each r.paginas as p (p.caminho + p.titulo)}
          <li>
            <a class="cartao pagina" href={link(p.caminho)}>
              <small>{p.onde}</small>
              <strong>{p.titulo}</strong>
              {#if p.resumo}<span>{p.resumo}</span>{/if}
            </a>
          </li>
        {/each}
      </ul>
    {/if}

    {#if r.termos.length}
      <h2>No glossário</h2>
      <div class="termos">
        {#each r.termos as t (t.termo)}
          <a class="cartao termo" href={link(`glossario/${encodeURIComponent(t.termo)}`)}>
            <strong>{t.termo}</strong>{#if t.extenso}<small> · {t.extenso}</small>{/if}
            <span>{t.definicao}</span>
          </a>
        {/each}
      </div>
    {/if}

    {#if nada}
      <p class="cartao">Não achei nada na base do app para “{enviada}”. Tente outras palavras ou leve a pergunta para uma IA abaixo.</p>
    {/if}

    <aside class="cartao ia">
      <h2>Quer uma explicação mais longa?</h2>
      <p>Leve sua pergunta, já com o contexto de instrumentação de refinaria, para um assistente de IA da sua escolha.</p>
      <div class="acoes">
        <a class="botao" href={linkClaude} target="_blank" rel="noopener noreferrer">Perguntar no Claude ↗</a>
        <button class="botao botao-secundario" onclick={copiar}>{copiado ? '✓ Copiado' : 'Copiar pergunta pronta'}</button>
      </div>
      <p class="aviso">A resposta de uma IA pode conter erros. Para normas e procedimentos, confira sempre a edição oficial e o procedimento da sua empresa.</p>
      <p class="aviso">
        “Perguntar no Claude” envia o texto da pergunta ao claude.ai, da Anthropic. Não inclua dados pessoais nem informações
        confidenciais da empresa. Veja a <a href={link('privacidade')}>Política de privacidade</a>.
      </p>
    </aside>
  </section>
{/if}

<details class="cartao porque">
  <summary>Por que não há uma IA dentro do app?</summary>
  <p>
    O app é um site estático (GitHub Pages) e roda no seu aparelho, inclusive offline. Para conversar com uma IA
    ele precisaria de uma chave de API, e qualquer chave colocada num site estático fica visível para qualquer
    pessoa, que poderia usá-la e gerar custos. Por isso o tira-dúvidas responde com uma base própria, e a IA é
    usada pela sua própria conta, com a pergunta já preparada.
  </p>
  <p>
    Um assistente embutido é possível no futuro com um pequeno servidor intermediário (por exemplo, uma função na
    nuvem) que guarda a chave, limita o uso e repassa as perguntas.
  </p>
</details>

<section class="todas">
  <h2>Perguntas frequentes</h2>
  <ul>
    {#each FAQ as f (f.id)}<li><button class="link" onclick={() => usar(f.pergunta)}>{f.pergunta}</button></li>{/each}
  </ul>
</section>

<style>
  .voltar { display: inline-block; margin-bottom: 0.75rem; color: var(--texto-2); text-decoration: none; font-size: 0.9rem; }
  h1 { font-size: 1.6rem; margin-bottom: 0.4rem; }
  h2 { font-size: 1.05rem; margin: 1.25rem 0 0.5rem; }
  .intro { color: var(--texto-2); margin: 0 0 1rem; }
  .pergunta { display: flex; gap: 0.5rem; }
  .pergunta input { flex: 1; min-width: 0; padding: 0.75rem 0.9rem; border: 1px solid var(--borda); border-radius: 10px; background: var(--superficie); color: var(--texto); font: inherit; }
  .sugestoes { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; margin-top: 0.75rem; color: var(--texto-2); font-size: 0.88rem; }
  .sugestoes button { padding: 0.35rem 0.75rem; border: 1px solid var(--borda); border-radius: 99px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.85rem; cursor: pointer; }
  .faq { margin-bottom: 0.5rem; }
  .faq summary { font-weight: 650; cursor: pointer; }
  .faq p { margin: 0.6rem 0; }
  .termos { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
  .termo { display: grid; gap: 0.25rem; color: inherit; text-decoration: none; }
  .termo:hover { border-color: var(--destaque); }
  .termo small { color: var(--destaque); }
  .termo span { font-size: 0.88rem; color: var(--texto-2); }
  .paginas { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); margin: 0; padding: 0; list-style: none; }
  .pagina { display: grid; gap: 0.2rem; height: 100%; color: inherit; text-decoration: none; }
  .pagina:hover { border-color: var(--destaque); }
  .pagina small { color: var(--destaque); font-size: 0.78rem; font-weight: 600; }
  .pagina span { font-size: 0.88rem; color: var(--texto-2); }
  .ia { margin-top: 1.25rem; border-color: var(--destaque); background: var(--destaque-fundo); }
  .ia h2 { margin-top: 0; }
  .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .aviso { font-size: 0.82rem; color: var(--texto-2); margin-bottom: 0; }
  .porque { margin-top: 1.5rem; }
  .porque summary { font-weight: 650; cursor: pointer; }
  .todas ul { padding-left: 1.1rem; display: grid; gap: 0.3rem; }
  .link { padding: 0; border: 0; background: none; color: var(--destaque); font: inherit; text-align: left; cursor: pointer; }
</style>
