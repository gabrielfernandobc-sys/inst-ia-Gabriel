<script lang="ts">
  // Simulador completo: o comunicador (475 ou Trex) ao lado da bancada animada, com os controles da
  // ligação, a explicação do que está acontecendo, a ajuda do item em foco e as missões.
  import { onDestroy } from 'svelte'
  import { inicioTrex, principal475 } from '../../lib/comunicadores/aparelhos'
  import { bloco, equipamento, modoReal } from '../../lib/comunicadores/ff'
  import { bloco as defBloco, MODOS } from '../../lib/fieldbus/blocos'
  import { BORNES, CENARIOS, NOME_BORNE, PONTOS, pontosDoCenario, type Aparelho, type Borne, type Cenario } from '../../lib/comunicadores/ligacao'
  import { Navegador } from '../../lib/comunicadores/navegador.svelte'
  import { Simulacao, type ModoPressao } from '../../lib/comunicadores/simulacao.svelte'
  import { link } from '../../lib/rota.svelte'
  import Bancada from './Bancada.svelte'
  import Comunicador475 from './Comunicador475.svelte'
  import ComunicadorTrex from './ComunicadorTrex.svelte'
  import FluxoBlocos from './FluxoBlocos.svelte'

  let { aparelho }: { aparelho: Aparelho } = $props()

  // svelte-ignore state_referenced_locally (o aparelho não muda: a página recria o simulador)
  const sim = new Simulacao(aparelho)
  const nav = new Navegador(sim)

  // Relógio da bancada: 10 passos por segundo
  const id = setInterval(() => {
    if (!document.hidden) sim.tick(0.1)
  }, 100)
  onDestroy(() => clearInterval(id))

  // Se a ligação mudar e a comunicação cair, o aparelho avisa e volta ao início
  let quedasVistas = 0
  $effect(() => {
    const q = sim.quedas
    if (q === quedasVistas) return
    quedasVistas = q
    if (!sim.ligado) return
    nav.descartarPendentes()
    nav.reiniciar(aparelho === '475' ? principal475 : inicioTrex)
    nav.popup = { texto: { en: 'Communication lost. Check the connection.', pt: 'Comunicação perdida. Confira a ligação.' }, erro: true }
  })

  const cenarios = (Object.keys(CENARIOS) as Cenario[]).filter((c) => CENARIOS[c].aparelhos.includes(aparelho))
  const pontos = $derived(pontosDoCenario(sim.cenario, sim.resistorKit))
  const r = $derived(sim.resultado)
  const ff = $derived(CENARIOS[sim.cenario].protocolo === 'ff')

  function setBorne(b: Borne) {
    sim.borne = b
    sim.verificarConexao()
  }
  function setPressao(m: ModoPressao) {
    sim.pressaoModo = m
  }

  // Ajuda do item em foco no comunicador
  const foco = $derived(nav.emFoco)
  const blocoFoco = $derived(foco?.bloco ? defBloco(foco.bloco) : undefined)
  const fluxoFoco = $derived(foco?.bloco && sim.conexao === 'ff' ? { tag: sim.equipamentoFF, id: foco.bloco } : undefined)

  // Missões
  const pt = $derived(equipamento(sim.seg, 'PT-201'))
  const missoes = $derived.by(() => {
    const e = sim.eventos
    const tb = bloco(pt, 'tb')
    const ai = bloco(pt, 'ai')
    const lista = [
      { id: 'online', texto: 'Ligue as garras no lugar certo e entre Online no PT-101 (HART).', feito: e.includes('online') },
      aparelho === '475'
        ? { id: 'bancada', texto: 'Bancada sem resistor: ponha o resistor de 250 Ω do kit e conecte.', feito: e.includes('online-bancada') }
        : { id: 'solto', texto: 'Transmissor solto: alimente pelo HART + pwr e conecte.', feito: e.includes('online-solto') },
      { id: 'range', texto: 'Mude o range para 0 a 200 kPa e envie para o transmissor.', feito: e.includes('range') },
      { id: 'zero', texto: 'Faça o zero trim com a tomada isolada e ventilada.', feito: e.includes('zero') },
      { id: 'loop', texto: 'Teste de malha: fixe 12 mA e confira no multímetro e no SDCD.', feito: e.includes('loop-12') },
      { id: 'da', texto: 'Trim do D/A digitando o que o multímetro mostra.', feito: e.includes('da-trim') },
      { id: 'ff-online', texto: 'Mude para o segmento FF e conecte nos bornes FF.', feito: e.includes('ff-online') },
      {
        id: 'ff-zero',
        texto: 'PT-201: TB em OOS, zero com a tomada ventilada e TB de volta em Auto.',
        feito: e.includes('ff-zero') && tb.alvo === 'Auto',
      },
      {
        id: 'ff-escala',
        texto: 'PT-201: AI em OOS, XD_SCALE EU at 100% = 200 kPa e AI de volta em Auto.',
        feito: Number(ai.p.XD_MAX) === 200 && modoReal(pt, ai, sim.seg) === 'Auto',
      },
    ]
    return lista
  })
  const feitas = $derived(missoes.filter((m) => m.feito).length)
  const dicaZero = $derived(sim.eventos.includes('zero-errado'))
</script>

<div class="sim">
  <div class="col-aparelho">
    {#if aparelho === '475'}
      <Comunicador475 {sim} {nav} />
    {:else}
      <ComunicadorTrex {sim} {nav} />
    {/if}
    <p class="dica">
      {#if !sim.ligado}
        Toque no botão liga {aparelho === '475' ? '(⏻, em cima do teclado)' : '(na lateral esquerda)'} para começar.
      {:else}
        Toque nos itens da tela ou use as teclas. No computador, as setas, Enter, Esc e os números também funcionam.
      {/if}
    </p>
  </div>

  <div class="col-bancada">
    <section class="cartao bloco-bancada">
      <Bancada {sim} />
      <div class="controles">
        <fieldset>
          <legend>Situação</legend>
          <div class="opcoes">
            {#each cenarios as c (c)}
              <button aria-pressed={sim.cenario === c} onclick={() => sim.trocarCenario(c)}>{CENARIOS[c].titulo}</button>
            {/each}
          </div>
          <small>{CENARIOS[sim.cenario].resumo}</small>
        </fieldset>
        <fieldset>
          <legend>Onde estão as garras (ou toque nas letras do desenho)</legend>
          <div class="opcoes">
            {#each pontos as p, i (p)}
              <button aria-pressed={sim.ponto === p} onclick={() => ((sim.ponto = p), sim.verificarConexao())}>
                {String.fromCharCode(65 + (ff && p === 'caixa' ? 1 : i))} · {PONTOS[p]}
              </button>
            {/each}
          </div>
        </fieldset>
        <fieldset>
          <legend>Bornes do comunicador (ou toque nos bornes do aparelho)</legend>
          <div class="opcoes">
            {#each BORNES[aparelho] as b (b)}
              <button aria-pressed={sim.borne === b} onclick={() => setBorne(b)}>{NOME_BORNE[b]}</button>
            {/each}
          </div>
        </fieldset>
        <div class="linha-opcoes">
          {#if aparelho === '475' && sim.cenario === 'bancada'}
            <label class="chave"><input type="checkbox" bind:checked={sim.resistorKit} onchange={() => sim.verificarConexao()} /> Resistor de 250 Ω do kit em série</label>
          {/if}
          {#if aparelho === 'trex' && sim.resistorInterno}
            <span class="selo-info">Resistor interno de 250 Ω ligado (assistente)</span>
          {/if}
          <label class="chave"><input type="checkbox" bind:checked={sim.invertido} onchange={() => sim.verificarConexao()} /> Garras trocadas (+ no −)</label>
        </div>
        <fieldset>
          <legend>Pressão no sensor</legend>
          <div class="opcoes">
            <button aria-pressed={sim.pressaoModo === 'processo'} onclick={() => setPressao('processo')}>Processo (tomada aberta)</button>
            <button aria-pressed={sim.pressaoModo === 'ventilado'} onclick={() => setPressao('ventilado')}>Isolado e ventilado (zero)</button>
            {#if !ff}<button aria-pressed={sim.pressaoModo === 'bomba'} onclick={() => setPressao('bomba')}>Bomba de calibração</button>{/if}
          </div>
          {#if sim.pressaoModo === 'bomba' && !ff}
            <label class="controle-faixa">
              <span>Padrão: <strong>{sim.pressaoBomba.toLocaleString('pt-BR')} kPa</strong></span>
              <input type="range" min="0" max="250" step="5" bind:value={sim.pressaoBomba} />
            </label>
          {/if}
        </fieldset>
      </div>
    </section>

    <section class="cartao explicacao" class:ok={r.ok} class:perigo={r.perigo}>
      <h3>{r.ok ? '✓' : r.perigo ? '⚠' : '✗'} {r.titulo}</h3>
      <p>{r.explicacao}</p>
      {#if r.ok && !sim.conexao && sim.ligado}
        <p class="proximo">
          Ligação certa. Agora, no aparelho, abra {aparelho === '475' ? (ff ? 'FOUNDATION Fieldbus Application' : 'HART Application') : 'Field Communicator'}.
        </p>
      {/if}
      {#if dicaZero}
        <p class="proximo aviso">Você fez um zero trim com pressão no sensor: o transmissor passou a medir errado. Faça de novo com a tomada ventilada.</p>
      {/if}
    </section>

    {#if foco?.ajuda && sim.ligado}
      <section class="cartao ajuda">
        <p class="sobretitulo">O que é isto?</p>
        <h3>{foco.titulo.en}{foco.titulo.pt !== foco.titulo.en ? ` (${foco.titulo.pt})` : ''}</h3>
        <p>{foco.ajuda}</p>
        {#if blocoFoco && sim.conexao === 'ff'}
          <p class="bloco-nome"><strong>{blocoFoco.nomeIngles} ({blocoFoco.sigla})</strong>: {blocoFoco.resumo}</p>
          {#if foco.id.endsWith('-target') || foco.id.endsWith('-mode')}
            <ul class="modos">
              {#each ['OOS', 'Man', 'Auto', 'Cas'] as const as m (m)}<li><strong>{m}</strong>: {MODOS[m].descricao}</li>{/each}
            </ul>
          {/if}
        {/if}
      </section>
    {/if}

    {#if sim.conexao === 'ff' || ff}
      <section class="cartao">
        <p class="sobretitulo">Blocos ao vivo</p>
        <FluxoBlocos {sim} foco={fluxoFoco} />
        <p class="nota">
          O PID roda no posicionador (controle no campo). Ponha o TB ou o AI do PT-201 em OOS e veja o status virar Bad e o PID ir para
          Man. <a href={link('fieldbus/blocos')}>Todos os blocos na aba Fieldbus</a>.
        </p>
      </section>
    {/if}

    <section class="cartao missoes">
      <p class="sobretitulo">Missões · {feitas}/{missoes.length}</p>
      <ol>
        {#each missoes as m (m.id)}
          <li class:feito={m.feito}><span class="marca" aria-hidden="true">{m.feito ? '✓' : ''}</span>{m.texto}</li>
        {/each}
      </ol>
    </section>
  </div>
</div>

<style>
  .sim {
    display: grid;
    gap: 1rem;
    align-items: start;
  }
  @media (min-width: 900px) {
    .sim {
      grid-template-columns: 350px 1fr;
    }
    .col-aparelho {
      position: sticky;
      top: 72px;
    }
  }
  .col-aparelho {
    display: grid;
    gap: 0.5rem;
  }
  .dica {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.85rem;
    text-align: center;
  }
  .col-bancada {
    display: grid;
    gap: 0.75rem;
    min-width: 0;
  }
  .bloco-bancada {
    display: grid;
    gap: 0.75rem;
    padding: 0.75rem;
  }
  .controles {
    display: grid;
    gap: 0.6rem;
  }
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    display: grid;
    gap: 0.35rem;
  }
  legend {
    margin-bottom: 0.3rem;
    color: var(--texto-2);
    font-size: 0.8rem;
    font-weight: 650;
  }
  fieldset small {
    color: var(--texto-2);
  }
  .linha-opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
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
  .selo-info {
    padding: 0.2rem 0.6rem;
    border-radius: 99px;
    background: var(--destaque-fundo);
    color: var(--destaque);
    font-size: 0.82rem;
    font-weight: 600;
  }
  .explicacao {
    border-left: 4px solid var(--destaque);
  }
  .explicacao.ok {
    border-left-color: var(--ok);
  }
  .explicacao.perigo {
    border-left-color: var(--perigo);
  }
  h3 {
    margin: 0 0 0.3rem;
    font-size: 1.02rem;
  }
  .explicacao p,
  .ajuda p {
    margin: 0.3rem 0 0;
    color: var(--texto-2);
  }
  .proximo {
    color: var(--texto) !important;
    font-weight: 600;
  }
  .proximo.aviso {
    color: var(--perigo) !important;
  }
  .sobretitulo {
    margin: 0 0 0.35rem;
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .bloco-nome {
    color: var(--texto) !important;
  }
  .modos {
    margin: 0.4rem 0 0;
    padding-left: 1.1rem;
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .nota {
    margin: 0.5rem 0 0;
    color: var(--texto-2);
    font-size: 0.86rem;
  }
  .missoes ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.35rem;
  }
  .missoes li {
    display: flex;
    gap: 0.5rem;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .missoes li.feito {
    color: var(--texto);
  }
  .marca {
    flex: none;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border: 1.5px solid var(--borda);
    border-radius: 50%;
    color: #0b2a18;
    font-size: 0.75rem;
    font-weight: 800;
  }
  .feito .marca {
    border-color: var(--ok);
    background: var(--ok);
  }
</style>
