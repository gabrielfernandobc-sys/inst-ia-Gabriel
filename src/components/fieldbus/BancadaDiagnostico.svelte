<script lang="ts">
  // Bancada de diagnóstico: um segmento com defeito, as leituras do testador, o osciloscópio,
  // a live list com o sinal de cada equipamento e o teste a frio. No desafio, descubra o defeito.
  // Duas redes: com device couplers comuns ou com barreira de campo Ex (High Power Trunk).
  import { untrack } from 'svelte'
  import { fmt } from '../../lib/fieldbus/anim'
  import { classificarTensaoEx, classificarTronco } from '../../lib/fieldbus/barreira'
  import {
    BASE_SINAL,
    caso as casoPorId,
    casosDa,
    classificarJitter,
    classificarRetransmissoes,
    classificarRuido,
    classificarSinal,
    classificarTensao,
    EQUIPAMENTOS,
    topologiaDo,
    type CasoDiagnostico,
    type Classificacao,
    type Topologia,
  } from '../../lib/fieldbus/diagnostico'
  import Osciloscopio from './Osciloscopio.svelte'

  /** Caso aberto direto por link (#/fieldbus/diagnostico/<caso>): já entra no modo simular. */
  let { inicial }: { inicial?: string } = $props()
  const casoInicial = untrack(() => (inicial ? casoPorId(inicial) : undefined))

  let modo = $state<'desafio' | 'simular'>(casoInicial ? 'simular' : 'desafio')
  let topologia = $state<Topologia>(casoInicial ? topologiaDo(casoInicial.id) : 'coupler')
  const casos = $derived(casosDa(topologia))
  const sortear = (excluir?: string) => {
    const opcoes = casosDa(topologia).filter((c) => c.id !== excluir && !(c.id === 'normal' && excluir === undefined))
    return opcoes[Math.floor(Math.random() * opcoes.length)]
  }
  let caso = $state<CasoDiagnostico>(casoInicial ?? sortear('normal'))
  let resposta = $state<string | null>(null)
  let frio = $state(false)
  let acertos = $state(0)
  let tentados = $state(0)

  function embaralhar<T>(a: T[]): T[] {
    const r = [...a]
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[r[i], r[j]] = [r[j], r[i]]
    }
    return r
  }
  const alternativas = $derived(embaralhar([caso, ...embaralhar(casos.filter((c) => c.id !== caso.id)).slice(0, 3)]))

  function responder(id: string) {
    if (resposta) return
    resposta = id
    tentados++
    if (id === caso.id) acertos++
  }
  function proximo() {
    caso = sortear(caso.id)
    resposta = null
    frio = false
  }
  function escolher(c: CasoDiagnostico) {
    caso = c
    frio = false
  }
  function trocarTopologia(t: Topologia) {
    if (t === topologia) return
    topologia = t
    caso = modo === 'simular' ? casosDa(t)[0] : sortear()
    resposta = null
    frio = false
  }
  const barreira = $derived(topologia === 'barreira')
  const revelado = $derived(modo === 'simular' || resposta !== null)
  const l = $derived(caso.leitura)

  const leituras = $derived<{ nome: string; valor: string; cls: Classificacao }[]>([
    { nome: 'Tensão no FV-104', valor: `${fmt(l.vdc, 1)} V`, cls: barreira ? classificarTensaoEx(l.vdc) : classificarTensao(l.vdc) },
    ...(l.vTronco !== undefined
      ? [{ nome: 'Entrada da barreira', valor: `${fmt(l.vTronco, 1)} V`, cls: classificarTronco(l.vTronco) }]
      : []),
    { nome: 'Ruído', valor: `${l.ruido} mV`, cls: classificarRuido(l.ruido) },
    { nome: 'Jitter', valor: `${fmt(l.jitter, 1)} µs`, cls: classificarJitter(l.jitter) },
    { nome: 'Retransmissões', valor: `${l.retransmissoesMin}/min`, cls: classificarRetransmissoes(l.retransmissoesMin) },
    {
      nome: 'Desbalanço',
      valor: `${l.desbalanco} %`,
      cls: l.desbalanco > 10 ? { faixa: 'ruim', texto: 'Fuga de um condutor para a blindagem ou terra.' } : { faixa: 'bom', texto: 'Par balanceado.' },
    },
  ])

  const hex = (a: number) => '0x' + a.toString(16).toUpperCase()
  const situacao = (tag: (typeof EQUIPAMENTOS)[number]['tag']) => {
    if (!l.vivos.includes(tag)) return { texto: 'fora da live list', faixa: 'ruim' }
    if (l.intermitentes?.includes(tag)) return { texto: 'entra e sai', faixa: 'atencao' }
    return { texto: 'ok', faixa: 'bom' }
  }
  const XS = [140, 200, 260, 320]
</script>

<div class="bancada">
  <div class="opcoes modo" role="group" aria-label="Rede em teste">
    <button aria-pressed={!barreira} onclick={() => trocarTopologia('coupler')}>Rede com device couplers</button>
    <button aria-pressed={barreira} onclick={() => trocarTopologia('barreira')}>Rede com barreira Ex (13 V)</button>
  </div>
  <div class="opcoes modo" role="group" aria-label="Modo da bancada">
    <button aria-pressed={modo === 'desafio'} onclick={() => (modo = 'desafio')}>Desafio: ache o defeito</button>
    <button aria-pressed={modo === 'simular'} onclick={() => (modo = 'simular')}>Simular um defeito</button>
  </div>

  {#if modo === 'simular'}
    <div class="opcoes casos" role="group" aria-label="Defeito simulado">
      {#each casos as c (c.id)}
        <button aria-pressed={caso.id === c.id} onclick={() => escolher(c)}>{c.nome}</button>
      {/each}
    </div>
  {/if}

  <div class="relato">
    <span>Relato</span>
    <p>{caso.relato}</p>
  </div>

  <svg viewBox="0 0 380 118" role="img" aria-label="Segmento em teste">
    <rect class="host" x="4" y="10" width="54" height="40" rx="5" />
    <text class="rot" x="31" y="34">host</text>
    <rect class="cond" x="66" y="16" width="32" height="28" rx="4" />
    <text class="rot mini" x="82" y="33">cond.</text>
    <line class="tronco" class:morto={!barreira && l.vdc < 1} x1="98" y1="30" x2="230" y2="30" />
    {#if barreira}
      <rect class="jb barr" x="110" y="6" width="240" height="34" rx="4" />
      <text class="rot mini" x="116" y="16" text-anchor="start">barreira Ex · entrada {fmt(l.vTronco ?? 0, 1)} V</text>
      <line class="isol" x1="114" y1="22" x2="346" y2="22" />
      <circle class="led" class:pisca-led={l.pwrPisca} cx="340" cy="13" r="3" />
      <text class="rot mini" x="333" y="16" text-anchor="end">PWR</text>
    {:else}
      <rect class="jb" x="110" y="22" width="240" height="18" rx="4" />
      <text class="rot mini" x="116" y="34" text-anchor="start">couplers</text>
    {/if}
    {#each EQUIPAMENTOS as eq, i (eq.tag)}
      {@const s = situacao(eq.tag)}
      <line class="spur" class:ex={barreira} class:morto={l.vdc < 1 && !barreira || l.couplerCurto === eq.tag} x1={XS[i]} y1="40" x2={XS[i]} y2="70" />
      <circle class="led" class:curto={l.couplerCurto === eq.tag} class:pisca-led={barreira && l.couplerCurto === eq.tag} class:apagado={!barreira && l.vdc < 1} cx={XS[i] + 12} cy="31" r="3.5" />
      <g class="equip {s.faixa}" class:pisca={s.faixa === 'atencao'}>
        <rect x={XS[i] - 24} y="70" width="48" height="30" rx="5" />
        <text class="tag" x={XS[i]} y="84">{eq.tag}</text>
        <text class="rot mini" x={XS[i]} y="95">{hex(eq.endereco)}</text>
      </g>
    {/each}
    <text class="rot mini" x="190" y="114">
      {barreira ? 'LED na saída: verde = ok · vermelho piscando = curto ou sobrecarga' : 'LED no coupler: verde = spur ok · vermelho = curto no spur'}
    </text>
  </svg>

  <div class="instrumentos">
    <div class="leituras">
      {#each leituras as x (x.nome)}
        <div class="leitura {x.cls.faixa}" title={x.cls.texto}>
          <span>{x.nome}</span>
          <strong>{x.valor}</strong>
          <small>{x.cls.texto}</small>
        </div>
      {/each}
    </div>

    <div class="tabela-rolagem">
      <table class="tabela lista">
        <thead><tr><th>Equip.</th>{#if l.vEquip}<th>Tensão</th>{/if}<th>Sinal (mV)</th><th>Base (mV)</th><th>Live list</th></tr></thead>
        <tbody>
          {#each EQUIPAMENTOS as eq (eq.tag)}
            {@const sinal = l.sinal[eq.tag]}
            {@const s = situacao(eq.tag)}
            <tr>
              <td><strong>{eq.tag}</strong><br /><small>{hex(eq.endereco)}</small></td>
              {#if l.vEquip}
                {@const v = l.vEquip[eq.tag] ?? 0}
                <td class="v {classificarTensaoEx(v).faixa}">{fmt(v, 1)} V</td>
              {/if}
              <td class={sinal === null ? 'ruim' : classificarSinal(sinal).faixa}>{sinal === null ? '—' : sinal}</td>
              <td>{BASE_SINAL[eq.tag]}</td>
              <td class={s.faixa}>{s.texto}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <Osciloscopio
      onda={l.onda}
      mvDiv={l.onda.amplitude > 1000 ? 500 : l.onda.amplitude < 200 ? 50 : 250}
      rotulo={barreira ? 'no tronco, antes da barreira' : 'entre (+) e (−) no coupler'}
    />

    <button class="botao botao-secundario frio-btn" onclick={() => (frio = !frio)} aria-expanded={frio}>
      {frio ? 'Esconder' : 'Fazer'} teste a frio (segmento desligado)
    </button>
    {#if frio}
      <ul class="frio">
        <li><span>(+) a (−)</span><strong>{l.frio.maisMenos}</strong></li>
        <li><span>(+) ou (−) à blindagem</span><strong>{l.frio.sinalBlindagem}</strong></li>
        <li><span>Blindagem ao terra</span><strong>{l.frio.blindagemTerra}</strong></li>
      </ul>
    {/if}
  </div>

  {#if modo === 'desafio'}
    <div class="pergunta">
      <h4>Qual é o defeito?</h4>
      <div class="alternativas">
        {#each alternativas as a (a.id)}
          <button
            class:certa={resposta !== null && a.id === caso.id}
            class:errada={resposta === a.id && a.id !== caso.id}
            disabled={resposta !== null}
            onclick={() => responder(a.id)}>{a.nome}</button
          >
        {/each}
      </div>
      <p class="placar">Acertos: {acertos} de {tentados}</p>
    </div>
  {/if}

  {#if revelado}
    <div class="revelacao" class:ok={modo === 'simular' || resposta === caso.id} aria-live="polite">
      {#if modo === 'desafio'}
        <p class="veredito">{resposta === caso.id ? '✓ Isso mesmo:' : '✗ Não é esse. O defeito é:'} <strong>{caso.nome}</strong></p>
      {/if}
      <p><strong>Por quê:</strong> {caso.explicacao}</p>
      <p><strong>Como corrigir:</strong> {caso.correcao}</p>
      {#if modo === 'desafio'}
        <button class="botao" onclick={proximo}>Próximo caso →</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .bancada {
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    display: grid;
    gap: 0.75rem;
  }
  .modo {
    justify-content: center;
  }
  .casos button {
    font-size: 0.82rem;
  }
  .relato {
    padding: 0.6rem 0.85rem;
    border-radius: 10px;
    border-left: 4px solid var(--destaque);
    background: var(--superficie-2);
  }
  .relato span {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--destaque);
  }
  .relato p {
    margin: 0.15rem 0 0;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .host,
  .jb {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .cond {
    fill: var(--superficie-2);
    stroke: var(--ok);
  }
  .tronco {
    stroke: var(--fluido);
    stroke-width: 4;
  }
  .spur {
    stroke: var(--fluido);
    stroke-width: 2;
  }
  .morto {
    stroke: var(--borda);
  }
  .led {
    fill: var(--ok);
  }
  .led.curto {
    fill: var(--perigo);
    filter: drop-shadow(0 0 3px var(--perigo));
  }
  .led.apagado {
    fill: var(--borda);
  }
  .pisca-led {
    animation: pisca-led 0.5s steps(2) infinite;
  }
  @keyframes pisca-led {
    50% {
      opacity: 0.15;
    }
  }
  .barr {
    stroke: var(--fluido);
  }
  .isol {
    stroke: var(--texto-2);
    stroke-dasharray: 4 3;
  }
  .spur.ex {
    stroke: #4fc3f7;
  }
  @media (prefers-color-scheme: light) {
    .spur.ex {
      stroke: #0ea5e9;
    }
  }
  .equip rect {
    fill: var(--superficie);
    stroke: var(--ok);
    stroke-width: 1.5;
  }
  .equip.ruim rect {
    stroke: var(--perigo);
    stroke-dasharray: 4 2;
  }
  .equip.ruim {
    opacity: 0.6;
  }
  .equip.atencao rect {
    stroke: var(--destaque);
  }
  .pisca {
    animation: pisca 1.6s infinite;
  }
  @keyframes pisca {
    50% {
      opacity: 0.35;
    }
  }
  .tag {
    font: 600 9.5px var(--fonte-mono);
    fill: var(--texto);
    text-anchor: middle;
  }
  .rot {
    font: 10px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .rot.mini {
    font-size: 8.5px;
  }
  .instrumentos {
    display: grid;
    gap: 0.7rem;
  }
  .leituras {
    display: grid;
    gap: 0.45rem;
    grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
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
    font-size: 0.74rem;
    color: var(--texto-2);
  }
  .leitura strong {
    font: 700 1.05rem var(--fonte-mono);
  }
  .leitura small {
    font-size: 0.72rem;
    color: var(--texto-2);
    line-height: 1.3;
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
  .lista {
    margin: 0;
    font-size: 0.86rem;
  }
  .lista td:first-child {
    white-space: nowrap;
  }
  .lista td:nth-child(2),
  .lista td:nth-child(3),
  .lista td:nth-child(4) {
    font-family: var(--fonte-mono);
  }
  .lista td:last-child {
    font-family: inherit;
  }
  .lista td.v {
    white-space: nowrap;
  }
  .lista td.bom {
    color: var(--ok);
  }
  .lista td.atencao {
    color: var(--destaque);
  }
  .lista td.ruim {
    color: var(--perigo);
  }
  .lista small {
    color: var(--texto-2);
    font-family: var(--fonte-mono);
  }
  .frio-btn {
    justify-self: start;
    padding: 0.45rem 0.85rem;
    font-size: 0.88rem;
  }
  .frio {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.3rem;
  }
  .frio li {
    display: grid;
    grid-template-columns: minmax(8rem, 0.6fr) 1fr;
    gap: 0.6rem;
    padding: 0.4rem 0.7rem;
    border-radius: 8px;
    background: var(--superficie-2);
    font-size: 0.86rem;
  }
  .frio span {
    color: var(--texto-2);
  }
  .pergunta h4 {
    margin: 0 0 0.5rem;
  }
  .alternativas {
    display: grid;
    gap: 0.4rem;
  }
  .alternativas button {
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .alternativas button:hover:not(:disabled) {
    border-color: var(--destaque);
  }
  .alternativas button:disabled {
    cursor: default;
  }
  .alternativas .certa {
    border-color: var(--ok);
    background: color-mix(in srgb, var(--ok) 14%, var(--superficie));
  }
  .alternativas .errada {
    border-color: var(--perigo);
    background: color-mix(in srgb, var(--perigo) 14%, var(--superficie));
  }
  .placar {
    margin: 0.4rem 0 0;
    font-size: 0.82rem;
    color: var(--texto-2);
  }
  .revelacao {
    padding: 0.75rem 0.9rem;
    border-radius: 12px;
    border-left: 4px solid var(--perigo);
    background: var(--superficie-2);
  }
  .revelacao.ok {
    border-left-color: var(--ok);
  }
  .revelacao p {
    margin: 0 0 0.5rem;
    line-height: 1.5;
  }
  .veredito {
    font-size: 1.02rem;
  }
  /* o atributo text-anchor perde para o CSS da classe: reforça início/fim */
  .rot[text-anchor='start'] {
    text-anchor: start;
  }
  .rot[text-anchor='end'] {
    text-anchor: end;
  }
</style>
