<script lang="ts">
  // Laço de terra: escolha como a blindagem está aterrada, parta um motor grande (ΔV entre os terras sobe)
  // e veja a corrente circulando pela blindagem e o ruído no osciloscópio.
  import { fmt, pontoNaPoligonal, poligonal, type Ponto } from '../../lib/fieldbus/anim'
  import { avaliarAterramento, LIGACOES, type LigacaoBlindagem } from '../../lib/fieldbus/aterramento'
  import { classificarRuido } from '../../lib/fieldbus/diagnostico'
  import { usarTempo } from '../../lib/tempo.svelte'
  import Osciloscopio from './Osciloscopio.svelte'

  let ligacao = $state<LigacaoBlindagem>('dois-pontos')
  let motor = $state(false)
  let fuga = $state(false)

  const relogio = usarTempo(0.3)
  // ΔV oscila um pouco (60 Hz visto como variação lenta) e sobe muito com o motor partindo
  const dV = $derived((motor ? 5 : 0.3) * (1 + 0.08 * Math.sin(relogio.t * 3)))
  const r = $derived(avaliarAterramento({ ligacao, dV, fuga }))
  const onda = $derived({ amplitude: r.amplitude, reflexao: 0, ruido: r.ruido, jitter: Math.min(3.5, r.ruido / 45) })
  const clsRuido = $derived(classificarRuido(r.ruido))

  const LACO: Ponto[] = [
    [100, 74],
    [300, 74],
    [300, 166],
    [100, 166],
    [100, 74],
  ]
  const nPontos = 10
  const pontos = $derived.by(() => {
    if (r.correnteBlindagem < 0.05) return []
    const v = Math.min(0.5, 0.04 + r.correnteBlindagem * 0.12)
    return Array.from({ length: nPontos }, (_, k) => pontoNaPoligonal(LACO, (relogio.t * v + k / nPontos) % 1))
  })
  const campoLigado = $derived(ligacao === 'dois-pontos')
  const painelLigado = $derived(ligacao !== 'solta')
  const corrTxt = $derived(
    r.correnteBlindagem >= 0.05
      ? `${fmt(r.correnteBlindagem, r.correnteBlindagem < 1 ? 2 : 1)} A`
      : r.correnteBlindagem > 0
        ? `${fmt(r.correnteBlindagem * 1e6, 0)} µA`
        : '0 A',
  )
</script>

<div class="terra-cena">
  <svg viewBox="0 0 400 214" role="img" aria-label="Blindagem: {LIGACOES.find((l) => l.id === ligacao)?.nome}; corrente na blindagem {corrTxt}; ruído {r.ruido} milivolts">
    <!-- painel e campo -->
    <rect class="lado" x="4" y="12" width="96" height="100" rx="6" />
    <text class="rot forte" x="52" y="27">painel</text>
    <rect class="caixa" x="10" y="38" width="76" height="44" rx="4" />
    <text class="rot mini" x="48" y="57">condicionador</text>
    <text class="rot mini" x="48" y="70">+ terminador</text>
    <rect class="lado" x="300" y="12" width="96" height="100" rx="6" />
    <text class="rot forte" x="348" y="27">campo</text>
    <rect class="caixa" x="312" y="38" width="80" height="44" rx="22" />
    <text class="rot" x="352" y="57">PT-101</text>
    <text class="rot mini" x="352" y="70">carcaça aterrada</text>

    <!-- cabo: blindagem por fora, par por dentro -->
    <rect class="blindagem" x="96" y="42" width="208" height="32" rx="8" />
    <line class="mais" x1="86" y1="52" x2="312" y2="52" />
    <line class="menos" x1="86" y1="64" x2="312" y2="64" />
    <text class="rot mini" x="112" y="49">(+)</text>
    <text class="rot mini" x="112" y="61">(−)</text>
    <text class="rot mini" x="200" y="38">blindagem (malha)</text>

    {#if fuga}
      <g class="fuga">
        <line x1="276" y1="64" x2="276" y2="74" />
        <path d="M268 86 q4 -8 8 -12 q4 4 8 12 a8 8 0 0 1 -16 0Z" />
        <text class="rot mini perigo" x="246" y="96">água: (−) com fuga</text>
      </g>
    {/if}

    <!-- ligação da blindagem ao terra -->
    {#if painelLigado}
      <line class="terra-fio" x1="100" y1="74" x2="100" y2="150" />
    {:else}
      <line class="terra-fio" x1="100" y1="96" x2="100" y2="150" />
      <text class="rot mini" x="104" y="90" text-anchor="start">isolada</text>
    {/if}
    {#if campoLigado}
      <line class="terra-fio" x1="300" y1="74" x2="300" y2="150" />
    {:else if ligacao === 'capacitivo'}
      <line class="terra-fio" x1="300" y1="74" x2="300" y2="104" />
      <line class="cap" x1="290" y1="104" x2="310" y2="104" />
      <line class="cap" x1="290" y1="110" x2="310" y2="110" />
      <line class="terra-fio" x1="300" y1="110" x2="300" y2="150" />
      <text class="rot mini" x="288" y="110" text-anchor="end">5,7 nF</text>
    {:else}
      <line class="terra-fio" x1="300" y1="96" x2="300" y2="150" />
      <text class="rot mini" x="296" y="90" text-anchor="end">isolada (fita)</text>
    {/if}

    <!-- símbolos de terra e malha -->
    {#each [100, 300] as x (x)}
      <line class="terra" x1={x - 10} y1="150" x2={x + 10} y2="150" />
      <line class="terra" x1={x - 6} y1="154" x2={x + 6} y2="154" />
      <line class="terra" x1={x - 2} y1="158" x2={x + 2} y2="158" />
    {/each}
    <path class="malha" d="M100 166 H300" />
    <line class="terra-fio fino" x1="100" y1="158" x2="100" y2="166" />
    <line class="terra-fio fino" x1="300" y1="158" x2="300" y2="166" />
    <text class="rot mini" x="62" y="154">terra do painel</text>
    <text class="rot mini" x="344" y="154">terra do campo</text>
    <text class="rot" x="200" y="181" class:alerta={motor}>malha de terra · ΔV = {fmt(dV, 1)} V</text>

    <!-- motor grande ligado à malha do campo -->
    <line class="terra-fio fino" x1="300" y1="166" x2="340" y2="192" />
    <circle class="motor" class:partindo={motor} cx="352" cy="196" r="13" />
    <text class="rot forte" x="352" y="200">M</text>
    <text class="rot mini" x="322" y="211" text-anchor="end">{motor ? 'motor partindo' : 'motor parado'}</text>

    {#each pontos as [x, y], k (k)}
      <circle class="eletron" cx={x} cy={y} r="2.6" />
    {/each}
    {#if pontos.length}
      <path class="laco" d={poligonal(LACO)} />
    {/if}
  </svg>

  <Osciloscopio {onda} mvDiv={250} rotulo="sinal no host" />

  <div class="leituras">
    <div class="leitura {r.correnteBlindagem > 0.5 ? 'ruim' : r.correnteBlindagem >= 0.05 ? 'atencao' : 'bom'}">
      <span>Corrente na blindagem</span>
      <strong>{corrTxt}</strong>
    </div>
    <div class="leitura {clsRuido.faixa}">
      <span>Ruído</span>
      <strong>{r.ruido} mV</strong>
    </div>
    <div class="leitura {r.desbalanco > 10 ? 'ruim' : 'bom'}">
      <span>Desbalanço</span>
      <strong>{r.desbalanco} %</strong>
    </div>
  </div>
  <p class="passo" aria-live="polite">{r.texto}</p>

  <div>
    <span class="rotulo">Como a blindagem está ligada</span>
    <div class="opcoes" role="group" aria-label="Aterramento da blindagem">
      {#each LIGACOES as l (l.id)}
        <button aria-pressed={ligacao === l.id} title={l.resumo} onclick={() => (ligacao = l.id)}>{l.nome}</button>
      {/each}
    </div>
  </div>
  <div class="opcoes" role="group" aria-label="Situações">
    <button aria-pressed={motor} onclick={() => (motor = !motor)}>Partir o motor grande</button>
    <button aria-pressed={fuga} onclick={() => (fuga = !fuga)}>Água na caixa: (−) encosta na malha</button>
  </div>
</div>

<style>
  .terra-cena {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    display: grid;
    gap: 0.7rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .lado {
    fill: none;
    stroke: var(--borda);
    stroke-dasharray: 4 3;
  }
  .caixa {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .blindagem {
    fill: color-mix(in srgb, var(--texto-2) 10%, transparent);
    stroke: var(--texto-2);
    stroke-width: 2;
    stroke-dasharray: 2 2;
  }
  .mais {
    stroke: #ea580c;
    stroke-width: 2.4;
  }
  .menos {
    stroke: #3b82f6;
    stroke-width: 2.4;
  }
  .terra-fio {
    stroke: #22a35a;
    stroke-width: 2.4;
  }
  .terra-fio.fino {
    stroke-width: 1.6;
  }
  .cap {
    stroke: var(--texto);
    stroke-width: 2.4;
  }
  .terra {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .malha {
    stroke: #a16207;
    stroke-width: 4;
    stroke-linecap: round;
  }
  .motor {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
    stroke-width: 1.6;
  }
  .motor.partindo {
    stroke: var(--destaque);
    animation: vibra 0.18s infinite alternate;
  }
  @keyframes vibra {
    to {
      transform: translateX(1px);
    }
  }
  .eletron {
    fill: var(--destaque);
  }
  .laco {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1;
    opacity: 0.35;
  }
  .fuga line {
    stroke: var(--perigo);
    stroke-width: 2;
    stroke-dasharray: 2 2;
  }
  .fuga path {
    fill: #38bdf8;
    stroke: #0284c7;
  }
  .rot {
    font: 9.5px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .rot.mini {
    font-size: 8.5px;
  }
  .rot.forte {
    fill: var(--texto);
    font-weight: 700;
  }
  .rot.alerta {
    fill: var(--destaque);
    font-weight: 700;
  }
  .rot.perigo {
    fill: var(--perigo);
  }
  .leituras {
    display: grid;
    gap: 0.45rem;
    grid-template-columns: repeat(3, 1fr);
  }
  .leitura {
    display: grid;
    gap: 0.1rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--borda);
    border-left-width: 4px;
    border-radius: 10px;
    background: var(--superficie-2);
    min-width: 0;
  }
  .leitura span {
    font-size: 0.74rem;
    color: var(--texto-2);
  }
  .leitura strong {
    font: 700 1.02rem var(--fonte-mono);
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
    min-height: 3.9em;
    font-size: 0.92rem;
  }
  .rotulo {
    display: block;
    margin-bottom: 0.3rem;
    font-size: 0.82rem;
    color: var(--texto-2);
    font-weight: 600;
  }
  /* o atributo text-anchor perde para o CSS da classe: reforça início/fim */
  .rot[text-anchor='start'] {
    text-anchor: start;
  }
  .rot[text-anchor='end'] {
    text-anchor: end;
  }
</style>
