<script lang="ts">
  // Projeto de segmento: mexa em equipamentos, tronco, spur, consumo e tensão do condicionador
  // e veja a tensão cair ao longo do cabo até o último equipamento, com os limites da norma.
  import { fmt } from '../../lib/fieldbus/anim'
  import { analisarSegmento, CABOS, TABELA_SPUR, type TipoCabo } from '../../lib/fieldbus/segmento'

  let nEquip = $state(10)
  let tronco = $state(800)
  let spur = $state(60)
  let consumo = $state(20)
  let tensaoFonte = $state(24)
  let cabo = $state<TipoCabo>('A')

  const r = $derived(
    analisarSegmento({ tensaoFonte, correnteFonte_mA: 500, correnteEquip_mA: consumo, nEquip, tronco_m: tronco, spur_m: spur, cabo }),
  )
  const vJb = $derived(tensaoFonte - r.quedaTronco_V)
  const corTensao = (v: number) => (v < 9 ? 'var(--perigo)' : v < 11 ? 'var(--destaque)' : 'var(--ok)')
  const spurOk = $derived(spur <= r.spurMax_m)

  // desenho: condicionador em x=40, caixa de junção em x=JBX, equipamentos em grade embaixo
  const colunas = 11
  const posEquip = $derived(
    Array.from({ length: nEquip }, (_, i) => {
      const linha = Math.floor(i / colunas)
      const col = i % colunas
      const n = Math.min(colunas, nEquip - linha * colunas)
      const passo = 30
      return { x: 190 - ((n - 1) * passo) / 2 + col * passo, y: 132 + linha * 28 }
    }),
  )
  const alturaSvg = $derived(132 + (Math.ceil(nEquip / colunas) - 1) * 28 + 34)
  const largTronco = $derived(40 + Math.min(1, tronco / 2000) * 200)
</script>

<div class="segmento">
  <svg viewBox="0 0 380 {alturaSvg}" role="img" aria-label="Segmento com {nEquip} equipamentos; {fmt(r.tensaoUltimo_V, 1)} volts no último">
    <defs>
      <linearGradient id="queda-tronco" gradientUnits="userSpaceOnUse" x1="62" x2={62 + largTronco} y1="0" y2="0">
        <stop offset="0" stop-color={corTensao(tensaoFonte)} />
        <stop offset="1" stop-color={corTensao(vJb)} />
      </linearGradient>
    </defs>
    <rect class="cond" x="4" y="34" width="58" height="40" rx="5" />
    <text class="rot" x="33" y="51">condic.</text>
    <text class="rot forte" x="33" y="66">{fmt(tensaoFonte, 0)} V</text>
    <line class="cabo" x1="62" y1="54" x2={62 + largTronco} y2="54" stroke="url(#queda-tronco)" />
    <text class="rot" x={62 + largTronco / 2} y="22">tronco {tronco} m</text>
    <text class="rot" x={62 + largTronco / 2} y="40">−{fmt(r.quedaTronco_V, 1)} V</text>
    <rect class="jb" x={62 + largTronco} y="40" width="40" height="28" rx="4" />
    <text class="rot forte" x={82 + largTronco} y="88" fill={corTensao(vJb)}>{fmt(vJb, 1)} V</text>
    {#each posEquip as p, i (i)}
      <path class="spur" class:longo={!spurOk} d="M{82 + largTronco} 92 L{p.x} {p.y - 8}" />
      <rect class="equip" x={p.x - 7} y={p.y - 8} width="14" height="14" rx="3" fill={corTensao(r.tensaoUltimo_V)} />
    {/each}
    <text class="rot" x="190" y={alturaSvg - 6}>{nEquip} × {consumo} mA = {r.correnteTotal_mA} mA · spur {spur} m</text>
  </svg>

  <div class="resultado">
    <div class="valor" style:border-color={corTensao(r.tensaoUltimo_V)}>
      <span>Tensão no último equipamento</span>
      <strong style:color={corTensao(r.tensaoUltimo_V)}>{fmt(r.tensaoUltimo_V, 1)} V</strong>
      <small>mínimo 9 V</small>
    </div>
    <div class="valor" class:ruim={r.comprimentoTotal_m > r.comprimentoMax_m}>
      <span>Cabo total</span>
      <strong>{Math.round(r.comprimentoTotal_m)} m</strong>
      <small>máx. {r.comprimentoMax_m} m ({CABOS[cabo].nome})</small>
    </div>
    <div class="valor" class:ruim={!spurOk}>
      <span>Spur</span>
      <strong>{spur} m</strong>
      <small>máx. {r.spurMax_m} m com {nEquip} equip.</small>
    </div>
  </div>

  <ul class="achados">
    {#each r.achados as a, i (i)}
      <li class={a.gravidade}>{a.texto}</li>
    {/each}
  </ul>

  <div class="sliders">
    <label class="controle-faixa">
      <span>Equipamentos: <strong>{nEquip}</strong></span>
      <input type="range" min="1" max="32" bind:value={nEquip} />
    </label>
    <label class="controle-faixa">
      <span>Tronco: <strong>{tronco} m</strong></span>
      <input type="range" min="50" max="2000" step="50" bind:value={tronco} />
    </label>
    <label class="controle-faixa">
      <span>Spur mais longo: <strong>{spur} m</strong></span>
      <input type="range" min="1" max="150" bind:value={spur} />
    </label>
    <label class="controle-faixa">
      <span>Consumo por equipamento: <strong>{consumo} mA</strong></span>
      <input type="range" min="10" max="30" bind:value={consumo} />
    </label>
    <label class="controle-faixa">
      <span>Tensão do condicionador: <strong>{tensaoFonte} V</strong></span>
      <input type="range" min="18" max="32" bind:value={tensaoFonte} />
    </label>
    <div>
      <span class="rot-cabo">Cabo</span>
      <div class="opcoes" role="group" aria-label="Tipo de cabo">
        {#each Object.keys(CABOS) as c (c)}
          <button aria-pressed={cabo === c} onclick={() => (cabo = c as TipoCabo)}>{CABOS[c as TipoCabo].nome}</button>
        {/each}
      </div>
    </div>
  </div>
  <p class="nota">
    Modelo “pé de galinha”: todos os equipamentos na caixa no fim do tronco, condicionador de 500 mA. Spurs pela tabela
    ({TABELA_SPUR.map((l) => `até ${l.ate}: ${l.maxM} m`).join(' · ')}). Cabo {CABOS[cabo].nome}: {CABOS[cabo].ohmKm} Ω/km
    por condutor.
  </p>
</div>

<style>
  .segmento {
    width: 100%;
    max-width: 620px;
    margin: 0 auto;
    display: grid;
    gap: 0.8rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .cond {
    fill: var(--superficie-2);
    stroke: var(--ok);
  }
  .cabo {
    stroke-width: 6;
    stroke-linecap: round;
  }
  .jb {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .spur {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 1;
    opacity: 0.7;
  }
  .spur.longo {
    stroke: var(--perigo);
    stroke-dasharray: 3 2;
  }
  .equip {
    stroke: #0f1720;
    transition: fill 0.3s;
  }
  .rot {
    font: 12px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .rot.forte {
    font-weight: 700;
    font-size: 13px;
  }
  text.rot.forte:not([fill]) {
    fill: var(--texto);
  }
  .resultado {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
  }
  .valor {
    display: grid;
    align-content: start;
    padding: 0.5rem 0.6rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .valor.ruim {
    border-color: var(--perigo);
  }
  .valor span,
  .valor small {
    font-size: 0.74rem;
    color: var(--texto-2);
    line-height: 1.3;
  }
  .valor strong {
    font: 700 1.15rem var(--fonte-mono);
  }
  .achados {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.35rem;
  }
  .achados li {
    padding: 0.45rem 0.7rem;
    border-radius: 8px;
    font-size: 0.88rem;
    line-height: 1.4;
    border-left: 4px solid;
    background: var(--superficie-2);
  }
  .achados .erro {
    border-color: var(--perigo);
  }
  .achados .alerta {
    border-color: var(--destaque);
  }
  .achados .ok {
    border-color: var(--ok);
  }
  .sliders {
    display: grid;
    gap: 0.6rem 1.2rem;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    font-size: 0.9rem;
  }
  .rot-cabo {
    display: block;
    margin-bottom: 0.3rem;
    font-size: 0.9rem;
  }
  .nota {
    margin: 0;
    font-size: 0.8rem;
    color: var(--texto-2);
    line-height: 1.45;
  }
  @media (max-width: 420px) {
    .resultado {
      grid-template-columns: 1fr 1fr;
    }
    .resultado .valor:first-child {
      grid-column: 1 / -1;
    }
  }
</style>
