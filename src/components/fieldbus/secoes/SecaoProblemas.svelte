<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { GRUPOS, PROBLEMAS, type GrupoProblema } from '../../../lib/fieldbus/problemas'
  import AssistenteProblemas from '../AssistenteProblemas.svelte'
  import CartaoProblema from '../CartaoProblema.svelte'

  /** Problema aberto por link (#/fieldbus/problemas/<id>, vindo da busca): rola até o cartão e o destaca. */
  let { foco }: { foco?: string } = $props()

  let filtro = $state<GrupoProblema | 'todos'>('todos')
  const lista = $derived(filtro === 'todos' ? PROBLEMAS : PROBLEMAS.filter((p) => p.grupo === filtro))

  $effect(() => {
    if (!foco || !PROBLEMAS.some((p) => p.id === foco)) return
    const id = requestAnimationFrame(() => document.getElementById(`problema-${foco}`)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(id)
  })
</script>

<div class="prosa">
  <p>
    Os mesmos defeitos aparecem em quase toda planta. Responda o que você vê no campo e o assistente leva à causa mais
    provável, com <strong>o que medir para confirmar</strong> e <strong>como resolver</strong>. Cada cartão tem um
    atalho para ver o defeito acontecendo na bancada de diagnóstico.
  </p>
</div>

<Figura legenda="Assistente de diagnóstico: escolha o sintoma e responda as perguntas. Toque numa resposta anterior para voltar.">
  <AssistenteProblemas />
</Figura>

<Destaque tipo="dica" titulo="Ordem de ataque">
  <p>
    1) Caiu um equipamento ou o segmento todo? 2) Tensão em carga. 3) Sinal comparado com o comissionamento.
    4) Ruído e desbalanço. 5) Modos e status dos blocos. Mude uma coisa por vez e anote o que mediu.
  </p>
</Destaque>

<div class="prosa"><h2>Todos os problemas típicos</h2></div>
<div class="opcoes filtro" role="group" aria-label="Filtrar problemas">
  <button aria-pressed={filtro === 'todos'} onclick={() => (filtro = 'todos')}>Todos ({PROBLEMAS.length})</button>
  {#each GRUPOS as g (g.id)}
    <button aria-pressed={filtro === g.id} onclick={() => (filtro = g.id)}>{g.nome}</button>
  {/each}
</div>
<div class="lista">
  {#each lista as p (p.id)}
    <CartaoProblema {p} destaque={p.id === foco} ancora />
  {/each}
</div>

<Destaque tipo="campo" titulo="Antes de trocar peça">
  <p>
    A maioria dos defeitos de rede é de montagem: terminador, blindagem, borne frouxo, água. Trocar barreira, coupler
    ou instrumento sem medir costuma só mudar o problema de lugar. Meça, compare com a linha de base e só então troque.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.problemas} geradores={GERADORES.problemas} grupo="fieldbus" id="problemas" />

<style>
  .filtro {
    margin-bottom: 0.8rem;
  }
  .lista {
    display: grid;
    gap: 0.7rem;
  }
</style>
