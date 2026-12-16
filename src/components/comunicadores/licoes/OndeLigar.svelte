<script lang="ts">
  // Lição: onde prender as garras do comunicador numa malha 4–20 mA (A, B, C, D) e o que acontece em cada ponto.
  import { onDestroy } from 'svelte'
  import Destaque from '../../aula/Destaque.svelte'
  import Bancada from '../Bancada.svelte'
  import { PONTOS, pontosDoCenario, type Ponto } from '../../../lib/comunicadores/ligacao'
  import { Simulacao } from '../../../lib/comunicadores/simulacao.svelte'

  const sim = new Simulacao('475')
  sim.ligado = true
  const id = setInterval(() => !document.hidden && sim.tick(0.1), 100)
  onDestroy(() => clearInterval(id))

  // Na lição, a comunicação "acontece" sempre que a ligação permite
  $effect(() => {
    const r = sim.resultado
    sim.conexao = r.ok ? 'hart' : null
  })

  const r = $derived(sim.resultado)
  const pontos = $derived(pontosDoCenario(sim.cenario, sim.resistorKit))
  function escolher(p: Ponto) {
    sim.ponto = p
  }
  const tentados = $state<Record<string, boolean>>({})
  $effect(() => {
    tentados[`${sim.cenario}-${sim.ponto}-${sim.resistorKit}`] = true
  })
  const nTentados = $derived(Object.keys(tentados).length)
</script>

<p>
  O comunicador entra <strong>em paralelo</strong> com a malha, sem abrir nada. A regra de ouro: entre as garras e a fonte tem de existir
  uma resistência de pelo menos 230 Ω (normalmente o resistor de 250 Ω do cartão do SDCD). Toque nas letras do desenho e veja o que
  acontece em cada ponto.
</p>

<div class="cartao bancada">
  <Bancada {sim} />
  <div class="opcoes" role="group" aria-label="Situação">
    <button aria-pressed={sim.cenario === 'campo'} onclick={() => sim.trocarCenario('campo')}>Malha com o SDCD (tem 250 Ω)</button>
    <button aria-pressed={sim.cenario === 'bancada' && !sim.resistorKit} onclick={() => ((sim.resistorKit = false), sim.trocarCenario('bancada'))}>Fonte direto, sem resistor</button>
    <button aria-pressed={sim.cenario === 'bancada' && sim.resistorKit} onclick={() => ((sim.resistorKit = true), sim.trocarCenario('bancada'))}>Fonte + resistor de 250 Ω</button>
  </div>
  <div class="opcoes" role="group" aria-label="Ponto de ligação">
    {#each pontos as p, i (p)}
      <button aria-pressed={sim.ponto === p} onclick={() => escolher(p)}>{String.fromCharCode(65 + i)} · {PONTOS[p]}</button>
    {/each}
  </div>
  <div class="resultado" class:ok={r.ok} class:perigo={r.perigo}>
    <strong>{r.ok ? '✓' : r.perigo ? '⚠' : '✗'} {r.titulo}</strong>
    <p>{r.explicacao}</p>
    {#if r.sinalMv !== undefined}<p class="mv">Sinal HART visto pelo comunicador: cerca de <strong>{r.sinalMv} mV</strong> pico a pico.</p>{/if}
  </div>
  {#if nTentados < 4}<p class="dica">Experimente pelo menos 4 combinações ({nTentados} até agora).</p>{/if}
</div>

<h2>Resumo dos pontos</h2>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Onde</th><th>Funciona?</th><th>Por quê</th></tr></thead>
    <tbody>
      <tr><td>A · bornes do transmissor</td><td class="sim">Sim</td><td>O resistor fica entre o comunicador e a fonte. É o ponto mais usado no campo.</td></tr>
      <tr><td>B · sobre o resistor</td><td class="sim">Sim</td><td>O comunicador lê a tensão do sinal HART em cima do próprio resistor. Comum no painel, nos bornes do cartão.</td></tr>
      <tr><td>C · bornes da fonte</td><td class="nao">Não</td><td>A fonte tem impedância quase zero e "engole" o sinal: não sobra tensão para ler.</td></tr>
      <tr><td>D · em série (abrindo a malha)</td><td class="nao">Não</td><td>O comunicador bloqueia corrente contínua: a malha abre, a corrente vai a 0 mA e o SDCD perde a medição.</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="dica" titulo="Polaridade">
  <p>A ligação HART do comunicador não tem polaridade: tanto faz qual garra vai no + ou no −. Já no Fieldbus o 475 tem polaridade.</p>
</Destaque>
<Destaque tipo="atencao" titulo="Antes de prender as garras no campo">
  <p>
    Confirme a permissão de trabalho e a classificação da área. Em área classificada, só use comunicador com certificação compatível
    (por exemplo, versão intrinsecamente segura) e não abra tampa à prova de explosão energizada sem liberação. Avise a operação antes de
    mexer em qualquer coisa que altere a saída.
  </p>
</Destaque>

<style>
  .bancada {
    display: grid;
    gap: 0.75rem;
    margin: 1rem 0;
  }
  .resultado {
    padding: 0.6rem 0.8rem;
    border-left: 4px solid var(--destaque);
    border-radius: 6px;
    background: var(--superficie-2);
  }
  .resultado.ok {
    border-left-color: var(--ok);
  }
  .resultado.perigo {
    border-left-color: var(--perigo);
  }
  .resultado p {
    margin: 0.3rem 0 0;
    color: var(--texto-2);
  }
  .mv {
    font-size: 0.9rem;
  }
  .dica {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .sim {
    color: var(--ok);
    font-weight: 700;
  }
  .nao {
    color: var(--perigo);
    font-weight: 700;
  }
  h2 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.15rem;
  }
</style>
