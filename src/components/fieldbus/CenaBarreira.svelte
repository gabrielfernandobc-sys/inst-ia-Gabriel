<script lang="ts">
  // Barreira de campo (High Power Trunk): tronco com energia normal, quatro saídas Ex ia isoladas.
  // Mexa no consumo e no spur de cada saída, ligue dois instrumentos na mesma saída, provoque um curto,
  // ou mude o tronco e veja a barreira (um conversor) puxar mais corrente quando a tensão cai.
  import { fmt } from '../../lib/fieldbus/anim'
  import {
    analisarSaida,
    BARREIRA,
    classificarTensaoEx,
    classificarTronco,
    resolverTronco,
    tensaoSaida,
    type ResultadoSaida,
  } from '../../lib/fieldbus/barreira'
  import { usarTempo } from '../../lib/tempo.svelte'

  const TAGS = ['PT-101', 'TT-102', 'FT-103', 'FV-104'] as const
  const SEGUNDO_mA = 30

  let saidas = $state([
    { consumo: 16, spur: 40, segundo: false, curto: false },
    { consumo: 14, spur: 60, segundo: false, curto: false },
    { consumo: 20, spur: 80, segundo: false, curto: false },
    { consumo: 26, spur: 100, segundo: false, curto: false },
  ])
  let sel = $state(3)
  let painel = $state<'saidas' | 'tronco'>('saidas')
  let vFonte = $state(28)
  let tronco = $state(400)
  let barreiras = $state(1)

  const relogio = usarTempo(0.4)

  // 1ª passada sem olhar o tronco, para saber quanto a barreira pede
  const cargas = $derived(saidas.map((s) => (s.consumo > 0 ? [s.consumo, ...(s.segundo ? [SEGUNDO_mA] : [])] : [])))
  const previas = $derived(saidas.map((s, i) => analisarSaida({ consumos_mA: cargas[i], spur_m: s.spur, curto: s.curto })))
  const rTronco = $derived((2 * 22 * tronco) / 1000)
  const t = $derived(
    resolverTronco(
      vFonte,
      rTronco,
      Array.from({ length: barreiras }, () => previas.map((p) => p.corrente_mA)).flat(),
    ),
  )
  const troncoOk = $derived(t.estado !== 'colapso')
  const res = $derived<ResultadoSaida[]>(
    saidas.map((s, i) => analisarSaida({ consumos_mA: cargas[i], spur_m: s.spur, curto: s.curto }, troncoOk)),
  )
  const atual = $derived(saidas[sel])
  const rSel = $derived(res[sel])
  const iPorBarreira = $derived(t.corrente_mA / barreiras)
  const somaSaidas = $derived(res.reduce((a, r) => a + r.corrente_mA, 0))
  const clsTronco = $derived(classificarTronco(t.vEntrada))

  const XS = [176, 230, 284, 338]
  const Y_SAI = 82
  const Y_EQ = 156
  const cor = (r: ResultadoSaida) =>
    r.estado === 'ok'
      ? classificarTensaoEx(r.tensaoEquip).faixa === 'bom'
        ? 'var(--ok)'
        : 'var(--destaque)'
      : r.estado === 'vazia'
        ? 'var(--texto-2)'
        : 'var(--perigo)'
  const ledCls = (r: ResultadoSaida) => (r.estado === 'curto' || r.estado === 'sobrecarga' ? 'falha' : r.estado === 'sem-tronco' ? 'apagado' : '')

  // pontinhos de corrente descendo pelo spur (velocidade ∝ corrente)
  const fase = (i: number, k: number) => {
    const r = res[i]
    if (r.corrente_mA <= 0 || r.estado === 'sem-tronco') return null
    const v = (r.corrente_mA / 20) * 0.6
    return (relogio.t * v + k / 3) % 1
  }

  // gráfico V × I da saída selecionada
  const GX = (mA: number) => 34 + (mA / 55) * 340
  const GY = (v: number) => 112 - (v / 14) * 96
  const curva = `M${GX(0)} ${GY(BARREIRA.tensaoVazio)} L${GX(BARREIRA.correnteMax_mA)} ${GY(tensaoSaida(BARREIRA.correnteMax_mA))} L${GX(BARREIRA.correnteCurto_mA)} ${GY(0)}`

  const explicacao = $derived.by(() => {
    if (!troncoOk)
      return `Com ${fmt(t.vEntrada, 1)} V na entrada a barreira não se sustenta: como é um conversor, quanto menos tensão, mais corrente ela puxa do tronco, e a queda no cabo aumenta ainda mais. Todas as saídas caem juntas.`
    if (t.estado === 'brownout')
      return `Entrada da barreira em ${fmt(t.vEntrada, 1)} V: abaixo de 16 V ela sai da faixa garantida (brown-out). Ainda funciona, mas qualquer partida de válvula derruba as saídas. ${rSel.texto}`
    return rSel.texto
  })
</script>

<div class="barreira-cena">
  <svg viewBox="0 0 400 214" role="group" aria-label="Barreira de campo com quatro saídas; {TAGS[sel]} com {fmt(rSel.tensaoEquip, 1)} volts">
    <!-- fonte do tronco -->
    <rect class="caixa" x="4" y="18" width="62" height="40" rx="5" />
    <text class="rot" x="35" y="34">fonte +</text>
    <text class="rot" x="35" y="45">cond.</text>
    <text class="rot forte" x="35" y="72">{vFonte} V</text>
    <line class="tronco" class:morto={!troncoOk} x1="66" y1="38" x2="150" y2="38" />
    <text class="rot" x="108" y="24">tronco {tronco} m</text>
    <text class="rot mono" x="108" y="54">{fmt(t.corrente_mA, 0)} mA</text>
    {#if barreiras > 1}
      <text class="rot" x="108" y="66">({barreiras} barreiras)</text>
    {/if}

    <!-- barreira -->
    <rect class="barr" x="150" y="12" width="214" height="70" rx="6" />
    <text class="rot titulo" x="158" y="26">Barreira de campo</text>
    <text class="rot mini" x="158" y="37" text-anchor="start">Ex e · tronco {fmt(t.vEntrada, 1)} V</text>
    <circle class="led pwr" class:apagado={!troncoOk} class:pisca={t.estado === 'brownout'} cx="350" cy="24" r="4" />
    <text class="rot mini" x="336" y="27" text-anchor="end">PWR</text>
    <line class="isol" x1="156" y1="46" x2="358" y2="46" />
    <text class="rot mini isol-txt" x="357" y="43" text-anchor="end">isolação galvânica</text>
    {#each XS as x, i (i)}
      {@const r = res[i]}
      <g class="saida" class:sel={sel === i} role="button" tabindex="0" aria-label="Saída {i + 1}, {TAGS[i]}: {fmt(r.tensaoSaida, 1)} V"
        onclick={() => { sel = i; painel = 'saidas' }}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && ((sel = i), (painel = 'saidas'))}>
        <rect x={x - 22} y="52" width="44" height="26" rx="4" />
        <text class="rot mini" x={x - 6} y="63">[Ex ia]</text>
        <text class="rot mono mini" x={x - 6} y="73.5">{fmt(r.tensaoSaida, 1)} V</text>
        <circle class="led {ledCls(r)}" class:pisca={ledCls(r) === 'falha'} cx={x + 14} cy="65" r="3.6" />
      </g>
    {/each}

    <!-- spurs e instrumentos -->
    {#each XS as x, i (i)}
      {@const r = res[i]}
      {@const s = saidas[i]}
      <line class="spur" class:morto={r.estado === 'sem-tronco' || r.estado === 'curto'} x1={x} y1={Y_SAI} x2={x} y2={Y_EQ} />
      {#each [0, 1, 2] as k (k)}
        {@const f = fase(i, k)}
        {#if f !== null && r.estado !== 'curto'}
          <circle class="eletron" cx={x} cy={Y_SAI + 4 + f * (Y_EQ - Y_SAI - 8)} r="2" />
        {/if}
      {/each}
      <text class="rot mini lado" x={x + 4} y={Y_SAI + 18} text-anchor="start">{s.spur} m</text>
      {#if s.curto}
        <g class="curto">
          <path d="M{x - 7} {Y_SAI + 34} l14 10 m0 -10 l-14 10" />
          <text class="rot mini" x={x + 4} y={Y_SAI + 56} text-anchor="start">curto</text>
        </g>
      {/if}
      <g class="equip" class:sel={sel === i} role="button" tabindex="0" aria-label="{TAGS[i]}: {fmt(r.tensaoEquip, 1)} volts"
        onclick={() => { sel = i; painel = 'saidas' }}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && ((sel = i), (painel = 'saidas'))}>
        <rect x={x - 24} y={Y_EQ} width="48" height="22" rx="4" style:stroke={cor(r)} />
        <text class="tag" x={x} y={Y_EQ + 14}>{TAGS[i]}</text>
      </g>
      {#if s.segundo}
        <line class="spur" x1={x} y1={Y_EQ - 12} x2={x + 20} y2={Y_EQ - 12} />
        <rect class="extra" x={x + 14} y={Y_EQ - 24} width="18" height="12" rx="2" />
        <text class="rot mini" x={x + 23} y={Y_EQ - 15}>+1</text>
      {/if}
      <text class="valor" x={x} y={Y_EQ + 36} fill={cor(r)}>{r.estado === 'vazia' ? '—' : `${fmt(r.tensaoEquip, 1)} V`}</text>
      <text class="rot mono mini" x={x} y={Y_EQ + 48}>{r.corrente_mA ? `${fmt(r.corrente_mA, 0)} mA` : ''}</text>
    {/each}
    <text class="rot mini lado" x="4" y="120" text-anchor="start">Zona 0/1</text>
    <text class="rot mini lado" x="4" y="131" text-anchor="start">circuitos Ex ia</text>
    <text class="rot mini lado" x="4" y="142" text-anchor="start">(cabo azul-claro)</text>
  </svg>

  <svg class="grafico" viewBox="0 0 400 134" role="img" aria-label="Curva de tensão da saída em função da corrente">
    <line class="eixo" x1="34" y1="112" x2="378" y2="112" />
    <line class="eixo" x1="34" y1="12" x2="34" y2="112" />
    {#each [0, 10, 20, 30, 40, 50] as mA (mA)}
      <text class="rot mini" x={GX(mA)} y="124">{mA}</text>
    {/each}
    {#each [0, 5, 9, 13] as v (v)}
      <text class="rot mini" x="28" y={GY(v) + 3} text-anchor="end">{v}</text>
    {/each}
    <text class="rot mini" x="378" y="133" text-anchor="end">corrente da saída (mA)</text>
    <text class="rot mini" x="38" y="10" text-anchor="start">tensão (V)</text>
    <line class="limite" x1="34" y1={GY(9)} x2="378" y2={GY(9)} />
    <text class="rot mini perigo" x="40" y={GY(9) + 10} text-anchor="start">9 V: mínimo do instrumento</text>
    <line class="limite" x1={GX(BARREIRA.correnteMax_mA)} y1="14" x2={GX(BARREIRA.correnteMax_mA)} y2="112" />
    <text class="rot mini perigo" x={GX(BARREIRA.correnteMax_mA) + 3} y="22" text-anchor="start">43 mA</text>
    <path class="curva" d={curva} />
    {#each res as r, i (i)}
      {#if r.estado !== 'vazia' && r.estado !== 'sem-tronco'}
        <circle class="ponto" class:sel={sel === i} cx={GX(r.corrente_mA)} cy={GY(r.tensaoSaida)} r={sel === i ? 5.5 : 3.5} style:fill={cor(r)} />
      {/if}
    {/each}
    {#if rSel.estado !== 'vazia' && rSel.estado !== 'sem-tronco'}
      <text class="rot mini forte" x={Math.min(GX(rSel.corrente_mA) + 8, 330)} y={GY(rSel.tensaoSaida) - 8} text-anchor="start">{TAGS[sel]}</text>
    {/if}
  </svg>

  <div class="leituras">
    <div class="leitura {classificarTensaoEx(rSel.tensaoEquip).faixa}">
      <span>No {TAGS[sel]}</span>
      <strong>{fmt(rSel.tensaoEquip, 1)} V</strong>
      <small>saída {fmt(rSel.tensaoSaida, 1)} V − cabo {fmt(rSel.quedaCabo, 2)} V</small>
    </div>
    <div class="leitura {rSel.estado === 'sobrecarga' || rSel.estado === 'curto' || rSel.estado === 'sem-tronco' ? 'ruim' : 'bom'}">
      <span>Corrente da saída {sel + 1}</span>
      <strong>{fmt(rSel.corrente_mA, 0)} mA</strong>
      <small>máx. {BARREIRA.correnteMax_mA} mA por saída</small>
    </div>
    <div class="leitura {clsTronco.faixa}">
      <span>Entrada da barreira</span>
      <strong>{fmt(t.vEntrada, 1)} V</strong>
      <small>{fmt(iPorBarreira, 0)} mA do tronco para {fmt(somaSaidas, 0)} mA nas saídas</small>
    </div>
  </div>
  <p class="passo" aria-live="polite">{explicacao}</p>

  <div class="opcoes painel" role="group" aria-label="O que ajustar">
    <button aria-pressed={painel === 'saidas'} onclick={() => (painel = 'saidas')}>Saídas (spurs)</button>
    <button aria-pressed={painel === 'tronco'} onclick={() => (painel = 'tronco')}>Tronco</button>
  </div>

  {#if painel === 'saidas'}
    <div class="opcoes" role="group" aria-label="Saída">
      {#each TAGS as tag, i (tag)}
        <button aria-pressed={sel === i} onclick={() => (sel = i)}>{i + 1} · {tag}</button>
      {/each}
    </div>
    <div class="sliders">
      <label class="controle-faixa">
        <span>Consumo do {TAGS[sel]}: <strong>{atual.consumo} mA</strong></span>
        <input type="range" min="10" max="40" bind:value={saidas[sel].consumo} />
      </label>
      <label class="controle-faixa">
        <span>Spur: <strong>{atual.spur} m</strong> <small>(máx. {BARREIRA.spurMax_m} m; FISCO {BARREIRA.spurMaxFisco_m} m)</small></span>
        <input type="range" min="5" max="120" step="5" bind:value={saidas[sel].spur} />
      </label>
    </div>
    <div class="opcoes" role="group" aria-label="Defeitos na saída">
      <button aria-pressed={atual.segundo} onclick={() => (saidas[sel].segundo = !atual.segundo)}>2º instrumento na saída (+{SEGUNDO_mA} mA)</button>
      <button aria-pressed={atual.curto} onclick={() => (saidas[sel].curto = !atual.curto)}>Curto no spur</button>
    </div>
  {:else}
    <div class="sliders">
      <label class="controle-faixa">
        <span>Fonte do tronco: <strong>{vFonte} V</strong></span>
        <input type="range" min="18" max="32" bind:value={vFonte} />
      </label>
      <label class="controle-faixa">
        <span>Tronco (cabo tipo A): <strong>{tronco} m</strong></span>
        <input type="range" min="50" max="1000" step="50" bind:value={tronco} />
      </label>
      <label class="controle-faixa">
        <span>Barreiras iguais no tronco: <strong>{barreiras}</strong></span>
        <input type="range" min="1" max="4" bind:value={barreiras} />
      </label>
    </div>
  {/if}
  <p class="nota">
    Modelo didático calibrado com a folha de dados da FieldBarrier Pepperl+Fuchs: 13 V em vazio caindo até ~10 V em
    43 mA, curto limitado em ~50 mA, e consumo no tronco de ~115 mA a 16 V com 4 × 20 mA. Confira os valores do seu
    modelo na etiqueta e na folha de dados.
  </p>
</div>

<style>
  .barreira-cena {
    width: 100%;
    max-width: 620px;
    margin: 0 auto;
    display: grid;
    gap: 0.7rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .caixa,
  .barr {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .barr {
    stroke: var(--fluido);
  }
  .tronco {
    stroke: var(--fluido);
    stroke-width: 5;
  }
  .spur {
    stroke: #4fc3f7;
    stroke-width: 2.6;
  }
  @media (prefers-color-scheme: light) {
    .spur {
      stroke: #0ea5e9;
    }
  }
  .morto {
    stroke: var(--borda);
  }
  .isol {
    stroke: var(--texto-2);
    stroke-dasharray: 5 3;
  }
  .isol-txt {
    font-size: 7.5px;
  }
  .saida rect {
    fill: var(--superficie);
    stroke: var(--borda);
  }
  .saida.sel rect,
  .equip.sel rect {
    stroke-width: 2.4;
  }
  .saida.sel rect {
    stroke: var(--destaque);
  }
  .saida,
  .equip {
    cursor: pointer;
  }
  .saida:focus-visible rect,
  .equip:focus-visible rect {
    outline: none;
    stroke: var(--destaque);
  }
  .led {
    fill: var(--ok);
  }
  .led.falha {
    fill: var(--perigo);
    filter: drop-shadow(0 0 3px var(--perigo));
  }
  .led.apagado {
    fill: var(--borda);
  }
  .pisca {
    animation: pisca 0.5s steps(2) infinite;
  }
  @keyframes pisca {
    50% {
      opacity: 0.15;
    }
  }
  .eletron {
    fill: var(--destaque);
  }
  .curto path {
    stroke: var(--perigo);
    stroke-width: 3;
    fill: none;
  }
  .equip rect {
    fill: var(--superficie);
    stroke-width: 1.6;
  }
  .extra {
    fill: var(--superficie);
    stroke: var(--perigo);
  }
  .tag {
    font: 600 9.5px var(--fonte-mono);
    fill: var(--texto);
    text-anchor: middle;
  }
  .valor {
    font: 700 12px var(--fonte-mono);
    text-anchor: middle;
  }
  .rot {
    font: 9.5px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .rot.mini {
    font-size: 8.5px;
  }
  .rot.mono {
    font-family: var(--fonte-mono);
  }
  .rot.forte {
    fill: var(--texto);
    font-weight: 700;
  }
  .rot.titulo {
    fill: var(--texto);
    font-weight: 700;
    text-anchor: start;
  }
  .rot.perigo {
    fill: var(--perigo);
  }
  .eixo {
    stroke: var(--texto-2);
  }
  .limite {
    stroke: var(--perigo);
    stroke-dasharray: 4 3;
    opacity: 0.8;
  }
  .curva {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 2.5;
  }
  .ponto {
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .ponto.sel {
    stroke: var(--texto);
  }
  .leituras {
    display: grid;
    gap: 0.45rem;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  .leitura {
    display: grid;
    gap: 0.1rem;
    padding: 0.5rem 0.65rem;
    border: 1px solid var(--borda);
    border-left-width: 4px;
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .leitura span {
    font-size: 0.76rem;
    color: var(--texto-2);
  }
  .leitura strong {
    font: 700 1.1rem var(--fonte-mono);
  }
  .leitura small {
    font-size: 0.72rem;
    color: var(--texto-2);
  }
  .leitura.bom {
    border-left-color: var(--ok);
  }
  .leitura.atencao {
    border-left-color: var(--destaque);
  }
  .leitura.ruim {
    border-left-color: var(--perigo);
  }
  .passo {
    margin: 0;
    min-height: 3.2em;
    font-size: 0.92rem;
  }
  .painel {
    justify-content: center;
  }
  .sliders {
    display: grid;
    gap: 0.6rem;
  }
  .sliders small {
    color: var(--texto-2);
  }
  .nota {
    margin: 0;
    font-size: 0.8rem;
    color: var(--texto-2);
  }
  /* o atributo text-anchor perde para o CSS da classe: reforça início/fim */
  .rot[text-anchor='start'] {
    text-anchor: start;
  }
  .rot[text-anchor='end'] {
    text-anchor: end;
  }
</style>
