<script lang="ts">
  // Lição: o comunicador num segmento Foundation Fieldbus e a função de cada bloco que ele mostra.
  // Dá para pôr blocos em OOS e ver o efeito na cadeia (status, PID, válvula).
  import { onDestroy } from 'svelte'
  import Destaque from '../../aula/Destaque.svelte'
  import Bancada from '../Bancada.svelte'
  import FluxoBlocos from '../FluxoBlocos.svelte'
  import { bloco, equipamento, modoReal, mudarModo, type ModoFF } from '../../../lib/comunicadores/ff'
  import { bloco as defBloco, type BlocoId } from '../../../lib/fieldbus/blocos'
  import { NOME_BORNE, type Borne } from '../../../lib/comunicadores/ligacao'
  import { Simulacao } from '../../../lib/comunicadores/simulacao.svelte'
  import { link } from '../../../lib/rota.svelte'

  const sim = new Simulacao('475')
  sim.ligado = true
  sim.trocarCenario('ff')
  sim.borne = 'ff'
  sim.ponto = 'caixa'
  const id = setInterval(() => !document.hidden && sim.tick(0.1), 100)
  onDestroy(() => clearInterval(id))
  $effect(() => {
    sim.conexao = sim.resultado.ok ? 'ff' : null
  })
  const r = $derived(sim.resultado)

  type Alvo = { tag: string; id: BlocoId; rot: string }
  const ALVOS: Alvo[] = [
    { tag: 'PT-201', id: 'rb', rot: 'PT-201 RB' },
    { tag: 'PT-201', id: 'tb', rot: 'PT-201 TB' },
    { tag: 'PT-201', id: 'ai', rot: 'PT-201 AI' },
    { tag: 'FV-201', id: 'pid', rot: 'FV-201 PID' },
    { tag: 'FV-201', id: 'ao', rot: 'FV-201 AO' },
  ]
  let foco = $state<Alvo>(ALVOS[2])
  const eqFoco = $derived(equipamento(sim.seg, foco.tag))
  const blFoco = $derived(bloco(eqFoco, foco.id))
  const def = $derived(defBloco(foco.id))
  function modo(m: ModoFF) {
    mudarModo(eqFoco, blFoco, m)
  }
  function restaurar() {
    for (const eq of sim.seg.equipamentos) for (const b of eq.blocos) b.alvo = b.normal
  }
  const bornes: Borne[] = ['hart', 'ff']
</script>

<p>
  No Fieldbus não existe 4–20 mA nem resistor de 250 Ω: o segmento H1 já é digital, alimentado por uma fonte com condicionador e
  fechado por <strong>dois terminadores</strong>, um em cada ponta do tronco. O comunicador entra <strong>em paralelo</strong>, como
  mais um equipamento, nos bornes FF.
</p>

<div class="cartao bancada">
  <Bancada {sim} />
  <div class="linha">
    <div class="opcoes" role="group" aria-label="Borne do 475">
      {#each bornes as b (b)}
        <button aria-pressed={sim.borne === b} onclick={() => (sim.borne = b)}>Borne {NOME_BORNE[b]}</button>
      {/each}
    </div>
    <label class="chave"><input type="checkbox" bind:checked={sim.invertido} /> Garras trocadas</label>
  </div>
  <p class="resultado" class:ok={r.ok}><strong>{r.ok ? '✓' : '✗'} {r.titulo}.</strong> {r.explicacao}</p>
</div>

<ul class="fatos">
  <li><strong>Em paralelo, sem terminador:</strong> o segmento já tem os dois. Um terceiro terminador derruba o nível do sinal.</li>
  <li><strong>Consumo:</strong> o 475 puxa cerca de 12 mA do segmento. Confira se a fonte e a barreira têm folga.</li>
  <li><strong>Polaridade:</strong> no 475, a ligação FF tem polaridade (vermelho no +). Com as garras trocadas ele avisa.</li>
  <li><strong>Visitante:</strong> quem manda no segmento é o LAS (normalmente o SDCD). O comunicador pede licença, lê e escreve parâmetros.</li>
  <li><strong>Equipamento solto:</strong> o Trex alimenta um único equipamento FF pelos bornes FF pwr, para configurar na bancada.</li>
</ul>

<h2>Os blocos que o comunicador mostra</h2>
<p>
  Num equipamento FF o comunicador não mostra "Device setup": mostra a <strong>lista de blocos</strong>. Cada bloco tem uma função, um
  modo (MODE_BLK) e parâmetros. Escolha um bloco, mude o modo e veja o efeito na cadeia abaixo.
</p>

<div class="cartao blocos">
  <div class="opcoes" role="group" aria-label="Bloco">
    {#each ALVOS as a (a.rot)}
      <button aria-pressed={foco === a} onclick={() => (foco = a)}>{a.rot} · {modoReal(equipamento(sim.seg, a.tag), bloco(equipamento(sim.seg, a.tag), a.id), sim.seg)}</button>
    {/each}
  </div>
  <FluxoBlocos {sim} foco={{ tag: foco.tag, id: foco.id }} />
  {#if def}
    <div class="def">
      <h3>{def.nomeIngles} ({def.sigla}) · {foco.tag}</h3>
      <p>{def.funcao}</p>
      <div class="opcoes" role="group" aria-label="Modo alvo (TARGET)">
        <span class="rot">TARGET:</span>
        {#each blFoco.permitidos as m (m)}
          <button aria-pressed={blFoco.alvo === m} onclick={() => modo(m)}>{m}</button>
        {/each}
        <span class="rot">ACTUAL: <strong>{modoReal(eqFoco, blFoco, sim.seg)}</strong></span>
      </div>
      <p class="mais"><a href={link(`fieldbus/blocos/${foco.id}`)}>Parâmetros e cuidados do {def.sigla} na aba Fieldbus</a></p>
    </div>
  {/if}
  <button class="botao botao-secundario" onclick={restaurar}>Voltar todos ao modo normal</button>
</div>

<Destaque tipo="campo" titulo="Sequência típica para calibrar ou reconfigurar">
  <p>1. Combine com a operação e ponha a malha em manual. 2. Ponha o bloco em OOS (TB para calibrar, AI para mudar escala).</p>
  <p>3. Faça a alteração ou o método. 4. Volte o bloco ao modo normal e confira ACTUAL = TARGET e status Good no SDCD.</p>
</Destaque>

<style>
  .bancada,
  .blocos {
    display: grid;
    gap: 0.75rem;
    margin: 1rem 0;
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
  }
  .chave {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
  }
  .chave input {
    width: 18px;
    height: 18px;
    accent-color: var(--destaque);
  }
  .resultado {
    margin: 0;
    padding: 0.5rem 0.75rem;
    border-left: 4px solid var(--destaque);
    border-radius: 6px;
    background: var(--superficie-2);
    color: var(--texto-2);
  }
  .resultado.ok {
    border-left-color: var(--ok);
  }
  .resultado strong,
  .fatos strong {
    color: var(--texto);
  }
  .fatos {
    padding-left: 1.2rem;
    color: var(--texto-2);
  }
  .fatos li {
    margin-bottom: 0.4rem;
  }
  .def h3 {
    margin: 0 0 0.3rem;
    font-size: 1rem;
  }
  .def p {
    margin: 0 0 0.5rem;
    color: var(--texto-2);
  }
  .rot {
    align-self: center;
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .mais {
    margin-top: 0.5rem !important;
    font-size: 0.9rem;
  }
  h2 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.15rem;
  }
</style>
