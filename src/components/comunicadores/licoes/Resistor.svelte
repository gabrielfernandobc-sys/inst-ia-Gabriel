<script lang="ts">
  // Lição: quando o resistor de 250 Ω é necessário. Faixa de carga da malha (mínimo HART × tensão disponível),
  // amplitude do sinal no "osciloscópio" e casos típicos de campo e bancada.
  import Destaque from '../../aula/Destaque.svelte'
  import { usarRelogio } from '../../../lib/calculos/relogio.svelte'
  import { analisarMalha, I_MAX_MA, R_MIN_HART } from '../../../lib/comunicadores/ligacao'

  const relogio = usarRelogio()
  let r = $state(250)
  let v = $state(24)
  let caso = $state<number | null>(0)
  let vMin = $state(10.5)
  const a = $derived(analisarMalha(r, v, vMin))
  const f = (x: number, c = 0) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })

  const CASOS = [
    { nome: 'Cartão do SDCD com 250 Ω', r: 250, v: 24, nota: 'Já tem o resistor: é só ligar o comunicador.' },
    { nome: 'Fonte de bancada direto', r: 0, v: 24, nota: 'Sem resistor: o sinal é zero. Ponha 250 Ω em série.' },
    { nome: 'Entrada com resistência baixa', r: 50, v: 24, nota: 'Algumas entradas de CLP têm resistência baixa demais para HART: acrescente resistência em série.' },
    { nome: 'Bancada com 250 Ω em série', r: 250, v: 24, nota: 'Montagem certa para configurar na oficina.' },
    { nome: 'Barreira + cabo longo + 250 Ω', r: 560, v: 24, nota: 'Ainda cabe, mas com pouca folga de tensão.' },
    { nome: 'Indicador + barreira + 250 Ω', r: 820, v: 24, nota: 'A tensão não chega: em 20 mA o transmissor satura. Fonte maior ou menos carga.' },
  ]

  // Gráfico de carga (x = tensão da fonte, y = resistência da malha)
  const GX0 = 48
  const GX1 = 380
  const GY0 = 200
  const GY1 = 16
  const VMAX = 42
  const RMAX = 1400
  const gx = (volts: number) => GX0 + ((volts - 10) / (VMAX - 10)) * (GX1 - GX0)
  const gy = (ohm: number) => GY0 - (ohm / RMAX) * (GY0 - GY1)
  const regiao = $derived.by(() => {
    const pts: string[] = []
    for (let x = vMin; x <= VMAX; x += 0.5) {
      const rm = Math.min(1100, ((x - vMin) / I_MAX_MA) * 1000)
      if (rm >= R_MIN_HART) pts.push(`${gx(x)},${gy(rm)}`)
    }
    const xIni = vMin + (R_MIN_HART * I_MAX_MA) / 1000
    return `${gx(xIni)},${gy(R_MIN_HART)} ${pts.join(' ')} ${gx(VMAX)},${gy(R_MIN_HART)}`
  })

  // Osciloscópio: tensão HART em cima da resistência
  const onda = $derived.by(() => {
    const amp = Math.min(60, (a.sinalMv / 2 / 600) * 60) // px; 600 mV pp ocupa a tela
    const pts: string[] = []
    for (let x = 0; x <= 200; x += 2) {
      const bit = Math.floor((x + relogio.s * 30) / 40) % 2
      const ciclos = bit ? 1 : 1.83
      pts.push(`${x},${70 - amp * Math.sin(((x + relogio.s * 30) / 40) * 2 * Math.PI * ciclos)}`)
    }
    return pts.join(' ')
  })
  const limiarPx = (120 / 2 / 600) * 60
</script>

<p>
  O comunicador precisa enxergar tensão: os ±0,5 mA do HART passando por uma resistência <strong>R</strong> geram cerca de
  <strong>R mV</strong> de pico a pico. Com 250 Ω, são 250 mV; com 0 Ω, nada. Por isso a especificação HART pede pelo menos
  <strong>230 Ω</strong> na malha. Mas resistência demais rouba tensão do transmissor, que precisa de um mínimo nos bornes para chegar a
  20 mA.
</p>

<div class="cartao painel">
  <div class="casos opcoes" role="group" aria-label="Casos típicos">
    {#each CASOS as c, i (c.nome)}
      <button aria-pressed={caso === i} onclick={() => ((r = c.r), (v = c.v), (caso = i))}>{c.nome}</button>
    {/each}
  </div>
  <div class="sliders">
    <label class="controle-faixa">
      <span>Resistência total da malha: <strong>{f(r)} Ω</strong></span>
      <input type="range" min="0" max="1200" step="10" bind:value={r} oninput={() => (caso = null)} />
    </label>
    <label class="controle-faixa">
      <span>Tensão da fonte: <strong>{f(v, 1)} V</strong></span>
      <input type="range" min="12" max="42" step="0.5" bind:value={v} oninput={() => (caso = null)} />
    </label>
    <label class="controle-faixa">
      <span>Tensão mínima do transmissor (manual): <strong>{f(vMin, 1)} V</strong></span>
      <input type="range" min="9" max="16" step="0.5" bind:value={vMin} />
    </label>
  </div>

  <div class="graficos">
    <figure>
      <svg viewBox="0 0 400 236" role="img" aria-label="Faixa de carga permitida">
        <polygon points={regiao} class="permitido" />
        {#each [0, 250, 500, 750, 1000, 1250] as o (o)}
          <line x1={GX0} x2={GX1} y1={gy(o)} y2={gy(o)} class="grade" />
          <text x={GX0 - 5} y={gy(o) + 3} class="eixo" text-anchor="end">{o}</text>
        {/each}
        {#each [12, 18, 24, 30, 36, 42] as x (x)}
          <text x={gx(x)} y={GY0 + 14} class="eixo" text-anchor="middle">{x}</text>
        {/each}
        <line x1={GX0} x2={GX1} y1={gy(R_MIN_HART)} y2={gy(R_MIN_HART)} class="limite" />
        <text x={GX1} y={gy(R_MIN_HART) + 12} class="eixo lim" text-anchor="end">mínimo HART 230 Ω</text>
        <text x={gx(30)} y={gy(1100) - 4} class="eixo" text-anchor="middle">máx. HART 1100 Ω</text>
        <text x={GX0} y="10" class="eixo">Ω</text>
        <text x={GX1} y={GY0 + 32} class="eixo" text-anchor="end">tensão da fonte (V)</text>
        <circle cx={gx(Math.min(VMAX, Math.max(10, v)))} cy={gy(Math.min(RMAX, r))} r="6" class="ponto" class:ruim={!a.hartOk || !a.tensaoOk || a.acimaEspecificacao} />
      </svg>
      <figcaption>Área verde: HART funciona e o transmissor chega a {I_MAX_MA} mA.</figcaption>
    </figure>
    <figure>
      <svg viewBox="0 0 200 140" role="img" aria-label="Sinal HART em cima da resistência: {f(a.sinalMv)} mV pico a pico">
        <rect x="0" y="0" width="200" height="140" rx="8" class="tela-osc" />
        {#each [10, 40, 70, 100, 130] as y (y)}<line x1="0" x2="200" y1={y} y2={y} class="grade-osc" />{/each}
        <rect x="0" y={70 - limiarPx} width="200" height={limiarPx * 2} class="faixa-limiar" />
        <polyline points={onda} class="onda" />
        <text x="6" y="16" class="osc-t">{f(a.sinalMv)} mV pp</text>
      </svg>
      <figcaption>Faixa escura: abaixo de ~120 mV o comunicador não garante a leitura.</figcaption>
    </figure>
  </div>

  <div class="leituras">
    <div class="cartao" class:ruim={!a.hartOk}>
      <small>Sinal HART</small><strong>{f(a.sinalMv)} mV</strong><span>{a.hartOk ? 'Dá para comunicar' : 'Abaixo de 230 Ω: falta resistência'}</span>
    </div>
    <div class="cartao" class:ruim={!a.tensaoOk}>
      <small>Tensão no transmissor a {I_MAX_MA} mA</small><strong>{f(a.tensaoTxV, 1)} V</strong><span>{a.tensaoOk ? `Folga até ${f(a.rMax)} Ω` : 'Não chega a 20 mA: satura antes'}</span>
    </div>
    <div class="cartao">
      <small>Potência no resistor</small><strong>{f(a.potenciaW * 1000)} mW</strong><span>Use resistor de 0,25 W ou mais</span>
    </div>
  </div>
  {#if a.acimaEspecificacao}<p class="alerta">Acima de 1100 Ω a especificação HART não garante a comunicação.</p>{/if}
  {#if caso !== null}<p class="nota-caso">{CASOS[caso].nota}</p>{/if}
</div>

<h2>Quando precisa colocar o resistor</h2>
<ul class="fatos">
  <li><strong>Fonte de bancada ou de oficina ligada direto no transmissor:</strong> não há resistência nenhuma. Coloque 250 Ω em série.</li>
  <li><strong>Entrada de CLP ou indicador com resistência baixa</strong> (abaixo de 230 Ω): complete a resistência em série, conferindo a tensão.</li>
  <li><strong>Malha do SDCD com cartão HART:</strong> normalmente o cartão já tem 250 Ω. Não precisa de nada, só ligar o comunicador.</li>
  <li><strong>Trex:</strong> tem resistor interno. Alimentando o transmissor pelos bornes HART + pwr, ele já cuida disso; numa malha sem resistor, ligue o Trex em série com o resistor interno ligado no assistente.</li>
</ul>

<h2>Como inserir</h2>
<ol class="fatos">
  <li>Avise a operação: abrir a malha leva a corrente a zero.</li>
  <li>Abra a malha em um dos fios e coloque o resistor <strong>em série</strong> (nunca em paralelo com o transmissor nem com a fonte).</li>
  <li>Ligue o comunicador nos bornes do transmissor ou sobre o resistor.</li>
  <li>Confira a tensão nos bornes do transmissor com 20 mA (teste de malha): tem de ficar acima do mínimo do manual.</li>
</ol>

<Destaque tipo="atencao" titulo="Resistor em paralelo é erro clássico">
  <p>
    Em paralelo com o transmissor, o resistor desvia corrente: o SDCD lê valor alto (pode ir a fundo de escala) e o resistor esquenta.
    Em paralelo com a fonte, ele só gasta corrente e não ajuda em nada o sinal HART.
  </p>
</Destaque>

<style>
  .painel {
    display: grid;
    gap: 0.9rem;
    margin: 1rem 0;
  }
  .sliders {
    display: grid;
    gap: 0.6rem;
  }
  .graficos {
    display: grid;
    gap: 0.75rem;
  }
  @media (min-width: 760px) {
    .graficos {
      grid-template-columns: 1.6fr 1fr;
      align-items: start;
    }
  }
  figure {
    margin: 0;
  }
  figure svg {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    margin-top: 0.3rem;
    color: var(--texto-2);
    font-size: 0.8rem;
    text-align: center;
  }
  .permitido {
    fill: color-mix(in srgb, var(--ok) 22%, transparent);
    stroke: var(--ok);
  }
  .grade {
    stroke: var(--borda);
  }
  .limite {
    stroke: var(--destaque);
    stroke-dasharray: 5 4;
  }
  .eixo {
    fill: var(--texto-2);
    font: 10px var(--fonte);
  }
  .eixo.lim {
    fill: var(--destaque);
  }
  @media (max-width: 520px) {
    .eixo {
      font-size: 13px;
    }
  }
  .ponto {
    fill: var(--ok);
    stroke: var(--fundo);
    stroke-width: 2;
  }
  .ponto.ruim {
    fill: var(--perigo);
  }
  .tela-osc {
    fill: #0b1418;
  }
  .grade-osc {
    stroke: #1d2b33;
  }
  .faixa-limiar {
    fill: rgb(248 113 113 / 0.15);
  }
  .onda {
    fill: none;
    stroke: #7ee0a7;
    stroke-width: 2;
  }
  .osc-t {
    fill: #7ee0a7;
    font: 700 11px var(--fonte-mono);
  }
  .leituras {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  }
  .leituras .cartao {
    display: grid;
    gap: 0.1rem;
    padding: 0.6rem 0.75rem;
    border-left: 4px solid var(--ok);
  }
  .leituras .cartao.ruim {
    border-left-color: var(--perigo);
  }
  .leituras small,
  .leituras span {
    color: var(--texto-2);
    font-size: 0.82rem;
  }
  .leituras strong {
    font: 700 1.15rem var(--fonte-mono);
  }
  .alerta {
    margin: 0;
    color: var(--perigo);
    font-weight: 600;
  }
  .nota-caso {
    margin: 0;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
    background: var(--destaque-fundo);
  }
  .fatos {
    padding-left: 1.2rem;
    color: var(--texto-2);
  }
  .fatos li {
    margin-bottom: 0.4rem;
  }
  .fatos strong {
    color: var(--texto);
  }
  h2 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.15rem;
  }
</style>
