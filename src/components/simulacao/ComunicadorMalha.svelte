<script lang="ts">
  // Comunicador de campo (tipo 475 ou tipo Trex) preso a um transmissor da planta que está rodando.
  // O comunicador conversa com o mesmo transmissor que o motor da simulação usa: o que se configura
  // nele (range, amortecimento, unidade, teste de malha, modo dos blocos FF) vale na malha na hora.
  import { onDestroy, untrack } from 'svelte'
  import { inicioTrex, principal475 } from '../../lib/comunicadores/aparelhos'
  import { bloco, equipamento, statusSaidaAi } from '../../lib/comunicadores/ff'
  import { BORNES, NOME_BORNE, PONTOS, pontosDoCenario, type Aparelho, type Borne } from '../../lib/comunicadores/ligacao'
  import { Navegador } from '../../lib/comunicadores/navegador.svelte'
  import { Simulacao } from '../../lib/comunicadores/simulacao.svelte'
  import { bloco as defBloco, MODOS } from '../../lib/fieldbus/blocos'
  import type { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { FAIXA, ROTULO_VARIAVEL } from '../../lib/simulacao/catalogo'
  import { buscar, ligadoEm, textoTag } from '../../lib/simulacao/diagrama'
  import { lcdHart, protocoloDe, R_SHUNT_CARTAO } from '../../lib/simulacao/instrumentos'
  import type { Motor } from '../../lib/simulacao/motor'
  import type { Diagrama } from '../../lib/simulacao/tipos'
  import Comunicador475 from '../comunicadores/Comunicador475.svelte'
  import ComunicadorTrex from '../comunicadores/ComunicadorTrex.svelte'
  import DefeitosMalha from './DefeitosMalha.svelte'
  import MalhaCampo, { type DadosMalha } from './MalhaCampo.svelte'
  import PainelSdcd from './PainelSdcd.svelte'
  import TesteMalha from './TesteMalha.svelte'

  let {
    d,
    motor,
    tick,
    campo,
    tx,
    aparelho,
    aoTrocarTx,
    aoTrocarAparelho,
    aoFechar,
  }: {
    d: Diagrama
    motor: Motor | null
    tick: number
    campo: CampoMalha
    tx: string | undefined
    aparelho: Aparelho
    aoTrocarTx: (id: string) => void
    aoTrocarAparelho: (a: Aparelho) => void
    aoFechar: () => void
  } = $props()

  // svelte-ignore state_referenced_locally (o aparelho não muda: o editor recria este painel ao trocar)
  const sim = new Simulacao(aparelho, { fonteExterna: true })
  sim.cenario = 'malha'
  const nav = new Navegador(sim)

  // Relógio do comunicador (tendência e consulta contínua): 10 vezes por segundo
  const relogio = setInterval(() => {
    if (!document.hidden) sim.tick(0.1)
  }, 100)
  onDestroy(() => clearInterval(relogio))

  // Comunicação caiu (ligação mudou, transmissor trocado, cabo aberto): o aparelho avisa e volta ao início
  let quedasVistas = 0
  $effect(() => {
    const q = sim.quedas
    if (q === quedasVistas) return
    quedasVistas = q
    if (!sim.ligado) return
    untrack(() => {
      nav.descartarPendentes()
      nav.reiniciar(sim.aparelho === '475' ? principal475 : inicioTrex)
      nav.popup = { texto: { en: 'Communication lost. Check the connection.', pt: 'Comunicação perdida. Confira a ligação.' }, erro: true }
    })
  })

  const transmissores = $derived(d.pecas.filter((p) => p.tipo === 'transmissor' && p.variavel))
  const peca = $derived(tx ? buscar(d, tx) : undefined)
  const ff = $derived(peca ? protocoloDe(peca) === 'ff' : false)

  // Prende o comunicador no transmissor escolhido (o objeto é o mesmo que o motor usa)
  $effect(() => {
    const p = peca
    if (!p) return
    const protocolo = protocoloDe(p)
    const dev = campo.hart[p.id]
    const tagFF = campo.tagFF[p.id]
    untrack(() => {
      let trocou = false
      if (protocolo === 'ff') {
        if (tagFF && (sim.seg !== campo.seg || sim.equipamentoFF !== tagFF)) {
          sim.seg = campo.seg
          sim.equipamentoFF = tagFF
          trocou = true
        }
      } else if (dev && sim.hart !== dev) {
        sim.hart = dev
        trocou = true
      }
      const cenario = protocolo === 'ff' ? 'malha-ff' : 'malha'
      if (sim.cenario !== cenario) {
        sim.trocarCenario(cenario)
        trocou = true
      }
      if (trocou) {
        sim.historico = []
        if (sim.conexao) {
          sim.conexao = null
          sim.quedas++
        }
      }
    })
  })

  // Defeitos físicos da malha (cabo aberto, jumper no resistor) chegam à ligação do comunicador
  $effect(() => {
    if (!peca) return
    const fis = campo.fisicoDe(peca.id)
    const r = fis.resistor ? R_SHUNT_CARTAO : 250
    const cabo = fis.cabo
    untrack(() => {
      if (sim.rCartao === r && sim.semCorrente === cabo) return
      sim.rCartao = r
      sim.semCorrente = cabo
      sim.verificarConexao()
    })
  })

  const f = (n: number, c = 1) => (Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—')

  const dados = $derived.by((): DadosMalha | undefined => {
    void tick
    if (!peca?.variavel || !motor) return undefined
    const tag = textoTag(d, peca)
    const leitor = d.pecas.find((c) => (c.tipo === 'controlador' || c.tipo === 'indicador') && ligadoEm(d, c.id, 'pv')?.id === peca.id)
    const fx = FAIXA[peca.variavel]
    const med = motor.medida.get(peca.id) ?? NaN
    const ruim = motor.qualidade.get(peca.id) === 'Bad'
    const fis = campo.fisicoDe(peca.id)
    const def = campo.defeito
    const achou = !!def && def.tx === peca.id && def.diagnosticado
    let lcd: DadosMalha['lcd'] = { valor: '', unidade: '', estado: 'apagado' }
    if (ff) {
      const pd = campo.tagFF[peca.id]
      if (pd) {
        const ai = bloco(equipamento(campo.seg, pd), 'ai')
        const st = statusSaidaAi(campo.seg, pd)
        lcd = { valor: f(Number(ai.p.OUT), fx.casas), unidade: `${ai.p.OUT_UNIT} · ${st.qualidade}`, estado: st.qualidade === 'Bad' ? 'alarme' : 'ok' }
      }
    } else {
      const dev = campo.hart[peca.id]
      if (dev) lcd = lcdHart(dev, fis.cabo)
    }
    const ma = motor.ma.get(peca.id) ?? NaN
    return {
      tag,
      ff,
      lcd,
      ma: Number.isFinite(ma) ? ma : 0,
      sdcd: { tag: leitor ? textoTag(d, leitor) : tag, texto: ruim ? 'BAD' : `${f(med, fx.casas)} ${fx.unidade}`, ruim },
      jumperVisivel: fis.resistor && achou,
      emendaVisivel: fis.cabo && achou,
      rCartao: R_SHUNT_CARTAO,
    }
  })

  const pontos = $derived(pontosDoCenario(sim.cenario, sim.resistorKit))
  const r = $derived(sim.resultado)

  function setBorne(b: Borne) {
    sim.borne = b
    sim.verificarConexao()
  }

  function trocarProtocolo(proto: 'hart' | 'ff') {
    if (!peca || protocoloDe(peca) === proto) return
    if (campo.defeito?.tx === peca.id) campo.encerrar(d)
    peca.protocolo = proto
  }

  // Ajuda do item em foco no comunicador
  const foco = $derived(nav.emFoco)
  const blocoFoco = $derived(foco?.bloco ? defBloco(foco.bloco) : undefined)
</script>

<section class="com-malha" aria-label="Comunicador na malha">
  <header class="topo">
    <div>
      <p class="sobretitulo">Comunicador na malha</p>
      <h2>{peca ? `Preso no ${textoTag(d, peca)}` : 'Escolha um transmissor'}</h2>
    </div>
    <button class="fechar" onclick={aoFechar} aria-label="Fechar o comunicador">×</button>
  </header>
  <p class="aviso-sim">
    <strong>Simulação educativa.</strong> Desenhos genéricos inspirados no 475 e no Trex, com menus simplificados de um transmissor genérico. No campo, siga o
    manual, a permissão de trabalho e a classificação da área.
  </p>

  {#if !transmissores.length}
    <p class="vazio">Esta planta não tem transmissor. Volte ao modo Montar, coloque um transmissor e ligue a tomada dele numa peça.</p>
  {:else}
    <div class="escolha">
      <span class="rotulo">Transmissor</span>
      <div class="opcoes" role="group" aria-label="Transmissor onde o comunicador está preso">
        {#each transmissores as t (t.id)}
          <button aria-pressed={t.id === tx} onclick={() => aoTrocarTx(t.id)}>
            {textoTag(d, t)} · {protocoloDe(t) === 'ff' ? 'FF' : 'HART'}
          </button>
        {/each}
      </div>
    </div>

    {#if peca?.variavel}
      <div class="sim">
        <div class="col-aparelho">
          <div class="opcoes aparelhos" role="group" aria-label="Comunicador">
            <button aria-pressed={aparelho === '475'} onclick={() => aoTrocarAparelho('475')}>Tipo 475</button>
            <button aria-pressed={aparelho === 'trex'} onclick={() => aoTrocarAparelho('trex')}>Tipo Trex</button>
          </div>
          {#if aparelho === '475'}
            <Comunicador475 {sim} {nav} />
          {:else}
            <ComunicadorTrex {sim} {nav} />
          {/if}
          <p class="dica">
            {#if !sim.ligado}
              Ligue o aparelho {aparelho === '475' ? '(⏻, em cima do teclado)' : '(botão na lateral esquerda)'} e abra
              {aparelho === '475' ? (ff ? 'FOUNDATION Fieldbus Application' : 'HART Application') : 'Field Communicator'}.
            {:else}
              Os valores mudam com o processo. Tudo que você enviar vale na malha na hora.
            {/if}
          </p>
        </div>

        <div class="col-info">
          <section class="cartao bloco-malha">
            {#if dados}<MalhaCampo {sim} {dados} />{/if}
            <div class="controles">
              <fieldset>
                <legend>Protocolo do {textoTag(d, peca)} ({ROTULO_VARIAVEL[peca.variavel].toLowerCase()})</legend>
                <div class="opcoes">
                  <button aria-pressed={!ff} onclick={() => trocarProtocolo('hart')}>HART (4–20 mA)</button>
                  <button aria-pressed={ff} onclick={() => trocarProtocolo('ff')}>FOUNDATION Fieldbus</button>
                </div>
              </fieldset>
              <fieldset>
                <legend>Onde estão as garras (ou toque nas letras do desenho)</legend>
                <div class="opcoes">
                  {#each pontos as p, i (p)}
                    <button aria-pressed={sim.ponto === p} onclick={() => ((sim.ponto = p), sim.verificarConexao())}>
                      {String.fromCharCode(65 + i)} · {p === 'resistor' ? 'Sobre o resistor de 250 Ω do cartão' : PONTOS[p]}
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
                {#if aparelho === '475' && !ff}
                  <label class="chave"><input type="checkbox" bind:checked={sim.resistorKit} onchange={() => sim.verificarConexao()} /> Resistor de 250 Ω do kit em série</label>
                {/if}
                {#if aparelho === 'trex' && sim.resistorInterno}
                  <span class="selo-info">Resistor interno de 250 Ω ligado (assistente)</span>
                {/if}
                <label class="chave"><input type="checkbox" bind:checked={sim.invertido} onchange={() => sim.verificarConexao()} /> Garras trocadas (+ no −)</label>
              </div>
            </div>
          </section>

          <section class="cartao explicacao" class:ok={r.ok} class:perigo={r.perigo}>
            <h3>{r.ok ? '✓' : r.perigo ? '⚠' : '✗'} {r.titulo}</h3>
            <p>{r.explicacao}</p>
            {#if r.ok && !sim.conexao && sim.ligado}
              <p class="proximo">Ligação certa. Agora, no aparelho, abra {aparelho === '475' ? (ff ? 'FOUNDATION Fieldbus Application' : 'HART Application') : 'Field Communicator'}.</p>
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
                    {#each ['OOS', 'Man', 'Auto'] as const as m (m)}<li><strong>{m}</strong>: {MODOS[m].descricao}</li>{/each}
                  </ul>
                {/if}
              {/if}
            </section>
          {/if}

          <PainelSdcd {d} {motor} {tick} {campo} {peca} />
          <DefeitosMalha {d} {motor} {tick} {campo} {peca} {aoTrocarTx} />
          <TesteMalha {d} {motor} {tick} {campo} {peca} />
        </div>
      </div>
    {/if}
  {/if}
</section>

<style>
  .com-malha {
    display: grid;
    gap: 0.75rem;
    margin-top: 0.5rem;
    padding: 0.9rem;
    border: 1px solid color-mix(in srgb, var(--destaque) 45%, var(--borda));
    border-radius: var(--raio);
    background: color-mix(in srgb, var(--superficie) 60%, transparent);
  }
  .topo {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 0.5rem;
  }
  .topo h2 {
    margin: 0;
    font-size: 1.15rem;
  }
  .fechar {
    border: 0;
    background: transparent;
    color: var(--texto-2);
    font-size: 1.4rem;
    line-height: 1;
    cursor: pointer;
  }
  .sobretitulo {
    margin: 0 0 0.2rem;
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .aviso-sim {
    margin: 0;
    font-size: 0.8rem;
    color: var(--texto-2);
  }
  .vazio {
    margin: 0;
    color: var(--texto-2);
  }
  .escolha {
    display: grid;
    gap: 0.3rem;
  }
  .rotulo,
  legend {
    color: var(--texto-2);
    font-size: 0.8rem;
    font-weight: 650;
  }
  .sim {
    display: grid;
    gap: 1rem;
    align-items: start;
  }
  @media (min-width: 900px) {
    .sim {
      grid-template-columns: 350px minmax(0, 1fr);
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
  .aparelhos {
    justify-content: center;
  }
  .dica {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.85rem;
    text-align: center;
  }
  .col-info {
    display: grid;
    gap: 0.75rem;
    min-width: 0;
  }
  .bloco-malha {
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
  .bloco-nome {
    color: var(--texto) !important;
  }
  .modos {
    margin: 0.4rem 0 0;
    padding-left: 1.1rem;
    color: var(--texto-2);
    font-size: 0.88rem;
  }
</style>
