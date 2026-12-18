<script lang="ts">
  import ContaNuvem from '../components/conta/ContaNuvem.svelte'
  import { CALCULADORAS } from '../lib/calculos'
  import { APARELHOS, LICOES_COMUNICADORES } from '../lib/comunicadores/secoes'
  import { SECOES_FIELDBUS } from '../lib/fieldbus/secoes'
  import { conta } from '../lib/conta/conta.svelte'
  import { MODULOS, TRILHAS, modulosDaTrilha, type TrilhaId } from '../lib/modulos'
  import { progresso, sequenciaAtual, vistosDaAba, zerarProgresso } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'
  import { desafiosConcluidos } from '../lib/simulacao/armazenamento'
  import { DESAFIOS, EXEMPLOS } from '../lib/simulacao/modelos'

  let confirmando = $state(false)

  const visitados = $derived(MODULOS.filter((m) => progresso.modulos[m.id]?.visitadoEm).length)
  const licoes = $derived(
    Object.values(progresso.modulos).reduce((t, m) => t + m.licoesConcluidas.length, 0),
  )
  const sequencia = $derived(sequenciaAtual(progresso.diasEstudados))
  const percentual = $derived(Math.round((visitados / MODULOS.length) * 100))
  const trilhas = Object.keys(TRILHAS) as TrilhaId[]

  // Abas fora dos módulos: o que já foi visto (ou vencido) em cada uma, sobre o total que existe hoje.
  interface Contagem { rotulo: string; feitos: number; total: number }
  let desafiosVencidos = $state(desafiosConcluidos())
  // Depois de sincronizar com a conta, podem ter chegado desafios vencidos em outro aparelho.
  $effect(() => {
    if (conta.ultimaSincronia) desafiosVencidos = desafiosConcluidos()
  })
  const abas = $derived.by(() => {
    const ids = (l: { id: string }[]) => l.map((x) => x.id)
    const vencidos = new Set(desafiosVencidos)
    return [
      { nome: 'Fieldbus', caminho: 'fieldbus', itens: [{ rotulo: 'seções lidas', feitos: vistosDaAba('fieldbus', ids(SECOES_FIELDBUS)), total: SECOES_FIELDBUS.length }] },
      {
        nome: 'Comunicadores',
        caminho: 'comunicadores',
        itens: [
          { rotulo: 'lições lidas', feitos: vistosDaAba('comunicadores', ids(LICOES_COMUNICADORES)), total: LICOES_COMUNICADORES.length },
          { rotulo: 'simuladores usados', feitos: vistosDaAba('comunicadores', ids(APARELHOS)), total: APARELHOS.length },
        ],
      },
      {
        nome: 'Simulações',
        caminho: 'simulacoes',
        itens: [
          { rotulo: 'desafios vencidos', feitos: DESAFIOS.filter((d) => vencidos.has(d.id)).length, total: DESAFIOS.length },
          { rotulo: 'exemplos abertos', feitos: vistosDaAba('simulacoes', EXEMPLOS.map((e) => `exemplo:${e.id}`)), total: EXEMPLOS.length },
        ],
      },
      { nome: 'Cálculos', caminho: 'calculos', itens: [{ rotulo: 'calculadoras usadas', feitos: vistosDaAba('calculos', ids(CALCULADORAS)), total: CALCULADORAS.length }] },
    ] satisfies { nome: string; caminho: string; itens: Contagem[] }[]
  })
  const pct = (c: Contagem) => Math.round((c.feitos / Math.max(1, c.total)) * 100)
</script>

<h1>Seu progresso</h1>
<p class="nota">
  {conta.usuario ? 'Salvo neste aparelho e na sua conta.' : 'Salvo só neste aparelho. Nada é enviado para a internet.'}
</p>

<ContaNuvem />

<div class="numeros">
  <div class="cartao"><span class="valor">{percentual}%</span><span>dos módulos explorados</span></div>
  <div class="cartao"><span class="valor">{licoes}</span><span>{licoes === 1 ? 'lição concluída' : 'lições concluídas'}</span></div>
  <div class="cartao"><span class="valor">{progresso.diasEstudados.length}</span><span>{progresso.diasEstudados.length === 1 ? 'dia de estudo' : 'dias de estudo'}</span></div>
  <div class="cartao"><span class="valor">{sequencia}</span><span>{sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>
</div>

<div class="barra" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label="Módulos explorados">
  <span style="width: {percentual}%"></span>
</div>

<section>
  <h2>Abas práticas</h2>
  <div class="abas">
    {#each abas as a (a.nome)}
      <a class="cartao aba" href={link(a.caminho)}>
        <strong>{a.nome}</strong>
        {#each a.itens as c (c.rotulo)}
          <span class="contagem">{c.feitos} de {c.total} {c.rotulo}</span>
          <span class="barra mini" role="progressbar" aria-valuenow={pct(c)} aria-valuemin={0} aria-valuemax={100} aria-label="{a.nome}: {c.rotulo}">
            <span style="width: {pct(c)}%"></span>
          </span>
        {/each}
      </a>
    {/each}
  </div>
</section>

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
    <p>
      {conta.usuario
        ? 'Apagar todo o progresso deste aparelho e da sua conta? Isso não pode ser desfeito.'
        : 'Apagar todo o progresso deste aparelho? Isso não pode ser desfeito.'}
    </p>
    <div class="acoes">
      <button class="botao botao-perigo" onclick={() => { zerarProgresso(); desafiosVencidos = desafiosConcluidos(); confirmando = false }}>Apagar</button>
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
  .abas {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }
  .aba {
    display: grid;
    gap: 0.3rem;
    align-content: start;
    color: inherit;
    text-decoration: none;
  }
  .aba:hover {
    border-color: var(--destaque);
  }
  .contagem {
    margin-top: 0.25rem;
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .barra.mini {
    display: block;
    height: 6px;
    margin: 0;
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
