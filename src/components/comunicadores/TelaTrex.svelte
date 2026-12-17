<script lang="ts">
  // Tela de toque do comunicador "tipo Trex" (desenho genérico): barra de status, título com voltar,
  // listas grandes para o dedo, painel com mostrador, teclado na tela e abas embaixo depois de conectado.
  import { abasTrex, inicioTrex } from '../../lib/comunicadores/aparelhos'
  import { ehTransmissor, equipamento, erroConfig, modoReal, statusSaidaAi } from '../../lib/comunicadores/ff'
  import { MODELO, paraUnidade, percentual, pvKpa, saidaComandadaMa, saidaRealMa, simboloUnidade, statusHart } from '../../lib/comunicadores/hart'
  import { num, tx, type No, type Txt } from '../../lib/comunicadores/menus'
  import { resumoFF } from '../../lib/comunicadores/menus-ff'
  import type { Navegador } from '../../lib/comunicadores/navegador.svelte'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'

  let { sim, nav }: { sim: Simulacao; nav: Navegador } = $props()

  const L = (x: Txt | string) => tx(x, sim.idioma)
  const n = (v: number, c = 2) => num(v, c, sim.idioma)
  const q = $derived(nav.topo)
  const abas = $derived(abasTrex(sim))
  const abaAtiva = $derived(nav.pilha[0]?.no.id)

  function textoItem(no: No): string {
    if (no.tipo === 'valor') return nav.textoDe(no).texto
    if (no.tipo === 'menu' && no.resumo) return no.resumo(sim)
    return ''
  }

  export function voltar() {
    if (nav.popup || (q && (q.tipo === 'metodo' || nav.pilha.length > 1))) {
      nav.voltar()
      return
    }
    if (sim.conexao) {
      nav.popup = {
        texto: { en: 'Disconnect from device?', pt: 'Desconectar do equipamento?' },
        cancelavel: true,
        aoConfirmar: () => {
          sim.conexao = null
          nav.descartarPendentes()
          nav.reiniciar(inicioTrex)
        },
      }
    }
  }

  // HART: mostrador da visão geral
  const pct = $derived(percentual(sim.hart))
  const pctOk = $derived(Number.isFinite(pct))
  const angulo = $derived(-120 + (Math.max(-5, Math.min(105, pctOk ? pct : -5)) / 100) * 240)
  const pvTxt = $derived(sim.hart.falhaSensor ? '----' : n(paraUnidade(pvKpa(sim.hart), sim.hart.unidade)))
  const un = $derived(simboloUnidade(sim.hart.unidade))
  const ponto = (ang: number, r: number) => {
    const a = ((ang - 90) * Math.PI) / 180
    return `${60 + r * Math.cos(a)} ${62 + r * Math.sin(a)}`
  }

  const alertas = $derived.by((): Txt[] => {
    const a: Txt[] = []
    if (sim.conexao === 'hart') a.push(...statusHart(sim.hart))
    if (sim.conexao === 'ff') {
      const eq = equipamento(sim.seg, sim.equipamentoFF)
      for (const b of eq.blocos) {
        const m = modoReal(eq, b, sim.seg)
        if (erroConfig(eq, b)) a.push({ en: `${b.tag}: Block configuration error`, pt: `${b.tag}: erro de configuração` })
        else if (m !== b.normal) a.push({ en: `${b.tag}: mode ${m} (normal ${b.normal})`, pt: `${b.tag}: modo ${m} (normal ${b.normal})` })
      }
      if (ehTransmissor(eq) && statusSaidaAi(sim.seg, sim.equipamentoFF).qualidade !== 'Good') {
        const st = statusSaidaAi(sim.seg, sim.equipamentoFF)
        a.push({ en: `AI OUT status ${st.qualidade}`, pt: `Status do AI OUT: ${st.qualidade}` })
      }
    }
    return a
  })

  const tendencia = $derived.by(() => {
    const h = sim.historico
    if (h.length < 2) return ''
    const min = Math.min(...h) - 1
    const max = Math.max(...h) + 1
    return h.map((v, i) => `${(i / (h.length - 1)) * 200},${90 - ((v - min) / (max - min)) * 80}`).join(' ')
  })

  const TECLAS_NUM = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.']
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/ '.split('')
  const ICONES: Record<string, string> = {
    'field-communicator': 'M5 4h14v16H5Zm3 3h8v5H8Zm0 8h2m3 0h3',
    'loop-diag': 'M3 12h4l2-6 4 12 2-6h6',
    'trex-settings': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1',
    'trex-help': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.5-11.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7m0 3v.5',
  }
</script>

<div class="tela">
  <div class="status">
    <span>{sim.idioma === 'en' ? 'Field Communicator' : 'Comunicador'}</span>
    <span class="dir">
      {#if sim.conexao}<span class="ponto-on" title="Conectado"></span>{sim.conexao === 'hart' ? 'HART' : 'FF'}{/if}
      <svg viewBox="0 0 22 12" width="20" height="11" aria-hidden="true"><rect x="1" y="1" width="17" height="10" rx="2" fill="none" stroke="currentColor" /><rect x="3" y="3" width="11" height="6" fill="currentColor" /><rect x="19" y="4" width="2" height="4" fill="currentColor" /></svg>
    </span>
  </div>

  {#if q}
    <div class="cabeca">
      {#if nav.pilha.length > 1 || q.tipo === 'metodo' || sim.conexao}
        <button class="voltar" onclick={voltar} aria-label="Voltar">‹</button>
      {/if}
      <div class="titulos">
        {#if sim.conexao}<small>{sim.conexao === 'hart' ? `${sim.hart.tag} · ${MODELO[sim.hart.grandeza ?? 'pressao'].en}` : sim.equipamentoFF}</small>{/if}
        <strong>{L(q.no.titulo)}</strong>
      </div>
    </div>

    <div class="corpo">
      {#if q.tipo === 'painel' && q.no.painel === 'inicio-trex'}
        <div class="apps">
          {#each q.no.atalhos?.(sim) ?? [] as app, i (app.id)}
            <button class="app" class:sel={i === q.sel} onclick={() => nav.escolherItem(i)}>
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d={ICONES[app.id] ?? ''} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <span>{L(app.titulo)}</span>
            </button>
          {/each}
        </div>
      {:else if q.tipo === 'painel' && q.no.painel === 'visao-geral'}
        <div class="painel">
          <svg viewBox="0 0 120 86" class="mostrador" aria-label="PV {pvTxt} {un}">
            <path d="M{ponto(-120, 48)} A48 48 0 1 1 {ponto(120, 48)}" fill="none" stroke="#d7dee8" stroke-width="9" stroke-linecap="round" />
            <path d="M{ponto(-120, 48)} A48 48 0 {angulo > 60 ? 1 : 0} 1 {ponto(Math.max(-119.9, angulo), 48)}" fill="none" stroke="#1d7fd1" stroke-width="9" stroke-linecap="round" />
            <text x="60" y="60" text-anchor="middle" class="g-valor">{pvTxt}</text>
            <text x="60" y="73" text-anchor="middle" class="g-un">{un}</text>
          </svg>
          <div class="cartoes">
            <div><small>PV AO</small><strong>{n(saidaComandadaMa(sim.hart), 3)} mA</strong></div>
            <div><small>% range</small><strong>{pctOk ? n(pct, 1) : '----'} %</strong></div>
          </div>
          <p class="estado" class:ruim={alertas.length > 0}>{alertas.length ? L(alertas[0]) : sim.idioma === 'en' ? 'Device status: Good' : 'Estado: bom'}</p>
        </div>
        <p class="secao">{sim.idioma === 'en' ? 'Shortcuts' : 'Atalhos'}</p>
        <ul class="lista">
          {#each q.no.atalhos?.(sim) ?? [] as item, i (item.id)}
            {@render linha(item, i, i === q.sel)}
          {/each}
        </ul>
      {:else if q.tipo === 'painel' && q.no.painel === 'ff-visao'}
        {@const r = resumoFF(sim, sim.equipamentoFF)}
        <div class="painel">
          <div class="cartoes">
            <div><small>{r.rotulo}</small><strong>{r.valor}</strong></div>
            <div><small>Status</small><strong class:ruim-txt={r.status !== 'Good'}>{r.status}</strong></div>
          </div>
          <p class="estado" class:ruim={alertas.length > 0}>{alertas.length ? L(alertas[0]) : sim.idioma === 'en' ? 'All blocks in normal mode' : 'Todos os blocos no modo normal'}</p>
        </div>
        <p class="secao">{sim.idioma === 'en' ? 'Blocks' : 'Blocos'}</p>
        <ul class="lista">
          {#each q.no.atalhos?.(sim) ?? [] as item, i (item.id)}
            {@render linha(item, i, i === q.sel)}
          {/each}
        </ul>
      {:else if q.tipo === 'painel' && q.no.painel === 'tendencia'}
        <svg viewBox="0 0 200 95" class="tendencia" aria-label="Tendência da PV">
          {#each [10, 30, 50, 70, 90] as y (y)}<line x1="0" x2="200" y1={y} y2={y} stroke="#e1e7ef" />{/each}
          <polyline points={tendencia} fill="none" stroke="#1d7fd1" stroke-width="2" />
        </svg>
        <p class="nota">PV: {pvTxt} {un}</p>
      {:else if q.tipo === 'painel' && q.no.painel === 'alertas'}
        <ul class="lista">
          {#each alertas as a, i (i)}<li class="alerta-item">⚠ {L(a)}</li>{:else}<li class="nota">{sim.idioma === 'en' ? 'No active alerts' : 'Nenhum alerta ativo'}</li>{/each}
        </ul>
      {:else if q.tipo === 'painel' && q.no.painel === 'medidor'}
        <div class="painel">
          {#if sim.borne === 'ma' && sim.ponto === 'serie' && sim.protocoloCenario === 'hart' && sim.cenario !== 'solto'}
            <div class="cartoes um"><div><small>{sim.idioma === 'en' ? 'Loop current' : 'Corrente da malha'}</small><strong class="grande">{n(sim.semCorrente ? 0 : saidaRealMa(sim.hart), 3)} mA</strong></div></div>
          {:else}
            <p class="nota">{sim.idioma === 'en' ? 'Connect the mA terminals in series with the loop.' : 'Ligue os bornes de mA em série com a malha (abrindo a malha).'}</p>
          {/if}
        </div>
      {:else if q.tipo === 'menu'}
        <ul class="lista">
          {#each nav.itens(q.no) as item, i (item.id)}
            {@render linha(item, i, i === q.sel)}
          {/each}
        </ul>
      {:else if q.tipo === 'valor'}
        <div class="cartao-valor">
          <strong>{nav.textoDe(q.no).texto}</strong>
          <small>{sim.idioma === 'en' ? 'Read only' : 'Só leitura'}</small>
        </div>
      {:else if q.tipo === 'edicao' && q.no.editar}
        {@const e = q.no.editar}
        <p class="nota">{sim.idioma === 'en' ? 'Device value:' : 'No equipamento:'} <strong>{q.no.ler(sim)}</strong></p>
        {#if e.tipo === 'lista'}
          <ul class="lista">
            {#each e.opcoes(sim) as op, i (i)}
              <li>
                <button class="linha" class:sel={i === q.sel} onclick={() => nav.escolherItem(i)}>
                  <span class="radio" class:on={i === q.sel}></span><span class="rot">{L(op)}</span>
                </button>
              </li>
            {/each}
          </ul>
          <div class="botoes"><button onclick={() => nav.voltar()}>{sim.idioma === 'en' ? 'Cancel' : 'Cancelar'}</button><button class="prim" onclick={() => nav.selecionar()}>OK</button></div>
        {:else}
          <div class="campo">{q.texto}<span class="cursor"></span>{#if e.tipo === 'numero' && e.unidade}<span class="un">{e.unidade(sim)}</span>{/if}</div>
          {#if e.tipo === 'numero'}
            {@render tecladoNum()}
          {:else}
            <div class="teclado-letras">
              {#each LETRAS as c (c)}<button onclick={() => nav.digitar(c)}>{c === ' ' ? '␣' : c}</button>{/each}
              <button class="larga" onclick={() => nav.apagar()}>⌫</button>
            </div>
            <div class="botoes"><button onclick={() => nav.voltar()}>{sim.idioma === 'en' ? 'Cancel' : 'Cancelar'}</button><button class="prim" onclick={() => nav.selecionar()}>OK</button></div>
          {/if}
        {/if}
      {:else if q.tipo === 'metodo'}
        {@const tela = q.tela}
        <div class="metodo" class:alerta={tela.tipo === 'info' && tela.alerta}>
          <p class="msg">{L(tela.texto)}</p>
          {#if tela.tipo === 'espera'}
            <button class="espera" onclick={() => nav.pularEspera()} aria-label="Pular espera"><span class="giro"></span></button>
          {:else if tela.tipo === 'escolha'}
            <ul class="lista">
              {#each tela.opcoes as op, i (i)}
                <li><button class="linha opcao" class:sel={i === q.sel} onclick={() => nav.escolherItem(i)}><span class="rot">{L(op)}</span><span class="chev">›</span></button></li>
              {/each}
            </ul>
          {:else if tela.tipo === 'numero'}
            <div class="campo">{q.texto}<span class="cursor"></span>{#if tela.unidade}<span class="un">{tela.unidade}</span>{/if}</div>
            {@render tecladoNum()}
          {:else}
            <div class="botoes">
              {#if tela.abortavel}<button onclick={() => nav.responder('abort')}>{sim.idioma === 'en' ? 'Abort' : 'Abortar'}</button>{/if}
              <button class="prim" onclick={() => nav.selecionar()}>{sim.idioma === 'en' ? 'Next' : 'Próximo'}</button>
            </div>
          {/if}
        </div>
      {/if}

      {#if nav.popup}
        <div class="modal" role="alertdialog">
          <div class="caixa" class:erro={nav.popup.erro}>
            <p>{L(nav.popup.texto)}</p>
            <div class="botoes">
              {#if nav.popup.cancelavel}<button onclick={() => nav.fecharPopup(false)}>{sim.idioma === 'en' ? 'Cancel' : 'Cancelar'}</button>{/if}
              <button class="prim" onclick={() => nav.fecharPopup(true)}>OK</button>
            </div>
          </div>
        </div>
      {/if}
    </div>

    <div class="appbar">
      {#if abas.length}
        {#each abas as a (a.id)}
          <button class:ativa={abaAtiva === a.no.id} onclick={() => nav.reiniciar(a.no)}>{L(a.titulo)}</button>
        {/each}
        {#if nav.pendentes.length}
          <button class="enviar" onclick={() => nav.enviar()}>{sim.idioma === 'en' ? 'Send' : 'Enviar'} ({nav.pendentes.length})</button>
        {/if}
      {:else}
        <button class:ativa={nav.pilha[0]?.no.id === 'home'} onclick={() => nav.reiniciar(inicioTrex)}>{sim.idioma === 'en' ? 'Home' : 'Início'}</button>
      {/if}
    </div>
  {/if}
</div>

{#snippet linha(item: No, i: number, sel: boolean)}
  {@const v = textoItem(item)}
  {@const pend = item.tipo === 'valor' && nav.textoDe(item).pendente}
  <li>
    <button class="linha" class:sel onclick={() => nav.escolherItem(i)}>
      <span class="rot">{L(item.titulo)}</span>
      {#if v}<span class="val" class:pendente={pend}>{v}{pend ? ' *' : ''}</span>{/if}
      {#if item.tipo !== 'valor' || item.editar}<span class="chev">›</span>{/if}
    </button>
  </li>
{/snippet}

{#snippet tecladoNum()}
  <div class="teclado-num">
    {#each TECLAS_NUM as c (c)}<button onclick={() => nav.digitar(c)}>{c}</button>{/each}
    <button onclick={() => nav.apagar()} aria-label="Apagar">⌫</button>
    <button onclick={() => nav.voltar()}>{sim.idioma === 'en' ? 'Cancel' : 'Cancelar'}</button>
    <button class="prim" onclick={() => nav.selecionar()}>OK</button>
  </div>
{/snippet}

<style>
  .tela {
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    height: 100%;
    background: #f4f6f9;
    color: #14202e;
    font: 13.5px/1.3 var(--fonte);
    overflow: hidden;
  }
  .status {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.2rem 0.6rem;
    background: #1b2430;
    color: #cfd8e3;
    font-size: 11px;
  }
  .dir {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }
  .ponto-on {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #4ade80;
  }
  .cabeca {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 44px;
    padding: 0.25rem 0.5rem;
    background: #26364a;
    color: #fff;
  }
  .voltar {
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.12);
    color: #fff;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
  }
  .titulos {
    display: grid;
    min-width: 0;
  }
  .titulos small {
    color: #a9c2dd;
    font-size: 11px;
  }
  .titulos strong {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 15px;
  }
  .corpo {
    position: relative;
    overflow-y: auto;
    padding: 0.4rem 0.5rem;
  }
  .apps {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
    padding: 0.4rem 0.2rem;
  }
  .app {
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    padding: 0.9rem 0.3rem;
    border: 1px solid #d5dde8;
    border-radius: 12px;
    background: #fff;
    color: #1d4f8f;
    font: 600 12px var(--fonte);
    cursor: pointer;
  }
  .app span {
    color: #14202e;
  }
  .app.sel,
  .linha.sel {
    outline: 2px solid #1d7fd1;
    outline-offset: -2px;
  }
  .painel {
    padding: 0.4rem;
    border-radius: 12px;
    background: #fff;
    border: 1px solid #dfe5ed;
  }
  .mostrador {
    display: block;
    width: 150px;
    margin: 0 auto;
  }
  .g-valor {
    font: 700 15px var(--fonte-mono);
    fill: #14202e;
  }
  .g-un {
    font: 10px var(--fonte);
    fill: #5b6b7e;
  }
  .cartoes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem;
    margin-top: 0.3rem;
  }
  .cartoes.um {
    grid-template-columns: 1fr;
  }
  .cartoes div {
    display: grid;
    padding: 0.35rem 0.5rem;
    border-radius: 8px;
    background: #eef2f7;
  }
  .cartoes small {
    color: #5b6b7e;
    font-size: 11px;
  }
  .cartoes strong {
    font: 700 14px var(--fonte-mono);
  }
  .grande {
    font-size: 22px !important;
  }
  .ruim-txt {
    color: #b42318;
  }
  .estado {
    margin: 0.4rem 0 0;
    padding: 0.3rem 0.5rem;
    border-radius: 8px;
    background: #e3f6ea;
    color: #136c3a;
    font-weight: 600;
    font-size: 12px;
  }
  .estado.ruim {
    background: #fdecea;
    color: #9b1c1c;
  }
  .secao {
    margin: 0.6rem 0.2rem 0.2rem;
    color: #5b6b7e;
    font: 700 11px var(--fonte);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .linha {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    width: 100%;
    min-height: 42px;
    padding: 0.4rem 0.6rem;
    border: 1px solid #dfe5ed;
    border-radius: 10px;
    background: #fff;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .rot {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .val {
    flex: none;
    max-width: 50%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: #1d4f8f;
    font: 600 12px var(--fonte-mono);
  }
  .val.pendente {
    padding: 0 0.25rem;
    border-radius: 4px;
    background: #ffe46b;
    color: #3a2c00;
  }
  .chev {
    color: #8a99ab;
    font-size: 18px;
  }
  .alerta-item {
    padding: 0.5rem;
    border-radius: 8px;
    background: #fdecea;
    color: #9b1c1c;
  }
  .nota {
    margin: 0.3rem 0.2rem;
    color: #5b6b7e;
    font-size: 12.5px;
  }
  .cartao-valor {
    display: grid;
    gap: 0.3rem;
    padding: 1rem 0.8rem;
    border-radius: 12px;
    background: #fff;
    border: 1px solid #dfe5ed;
  }
  .cartao-valor strong {
    font: 700 20px var(--fonte-mono);
    word-break: break-word;
  }
  .cartao-valor small {
    color: #5b6b7e;
  }
  .campo {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0.3rem 0;
    padding: 0.45rem 0.6rem;
    border: 2px solid #1d7fd1;
    border-radius: 10px;
    background: #fff;
    font: 700 18px var(--fonte-mono);
  }
  .cursor {
    display: inline-block;
    width: 2px;
    height: 1em;
    background: #14202e;
    animation: pisca 1s steps(1) infinite;
  }
  @keyframes pisca {
    50% {
      opacity: 0;
    }
  }
  .un {
    margin-left: auto;
    color: #5b6b7e;
    font-size: 13px;
  }
  .radio {
    width: 14px;
    height: 14px;
    flex: none;
    border: 2px solid #1d7fd1;
    border-radius: 50%;
  }
  .radio.on {
    background: radial-gradient(#1d7fd1 45%, transparent 50%);
  }
  .teclado-num {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
  }
  .teclado-num button,
  .teclado-letras button,
  .botoes button {
    min-height: 34px;
    border: 1px solid #ccd5e1;
    border-radius: 8px;
    background: #fff;
    color: #14202e;
    font: 600 14px var(--fonte);
    cursor: pointer;
  }
  .teclado-letras {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 3px;
  }
  .teclado-letras button {
    min-height: 28px;
    font-size: 12px;
  }
  .teclado-letras .larga {
    grid-column: span 2;
  }
  .botoes {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
    margin-top: 0.5rem;
  }
  .botoes button {
    padding: 0 0.9rem;
  }
  button.prim {
    border-color: #1d7fd1;
    background: #1d7fd1;
    color: #fff;
  }
  .metodo {
    padding: 0.6rem;
    border-radius: 12px;
    background: #fff;
    border: 1px solid #dfe5ed;
  }
  .metodo.alerta {
    border-color: #f3b4ae;
    background: #fff6f5;
  }
  .metodo.alerta .msg {
    color: #9b1c1c;
    font-weight: 700;
  }
  .msg {
    margin: 0 0 0.5rem;
    white-space: pre-line;
  }
  .opcao {
    min-height: 40px;
  }
  .espera {
    display: grid;
    place-items: center;
    width: 100%;
    padding: 1rem;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .giro {
    width: 28px;
    height: 28px;
    border: 3px solid #ccd5e1;
    border-top-color: #1d7fd1;
    border-radius: 50%;
    animation: gira 0.8s linear infinite;
  }
  @keyframes gira {
    to {
      transform: rotate(360deg);
    }
  }
  .tendencia {
    width: 100%;
    background: #fff;
    border-radius: 10px;
    border: 1px solid #dfe5ed;
  }
  .modal {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 0.8rem;
    background: rgb(20 32 46 / 0.45);
  }
  .caixa {
    width: 100%;
    padding: 0.8rem;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 10px 24px rgb(0 0 0 / 0.3);
  }
  .caixa.erro {
    border-top: 4px solid #b42318;
  }
  .caixa p {
    margin: 0;
    white-space: pre-line;
    font-weight: 600;
  }
  .appbar {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 2px;
    padding: 4px;
    background: #1b2430;
  }
  .appbar button {
    min-height: 36px;
    padding: 0 0.2rem;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #cfd8e3;
    font: 600 11.5px var(--fonte);
    cursor: pointer;
  }
  .appbar button.ativa {
    background: #26364a;
    color: #fff;
  }
  .appbar .enviar {
    background: #f2c94c;
    color: #2a1a00;
  }
</style>
