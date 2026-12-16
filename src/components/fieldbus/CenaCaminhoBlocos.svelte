<script lang="ts">
  // Do sensor à válvula: o valor passa pelo TB, pela AI, pelo barramento, pelo PID e pela AO até o posicionador.
  import { pontoNaPoligonal, type Ponto } from '../../lib/fieldbus/anim'
  import { caminhoLigacao, geometria } from '../../lib/fieldbus/desenho'
  import { usarTempo } from '../../lib/tempo.svelte'
  import BlocoFF from './BlocoFF.svelte'

  const ai = geometria('ai', 82, 104, 76)
  const pid = geometria('pid', 214, 44, 92, ['IN', 'BKCAL_IN'], ['OUT'])
  const ao = geometria('ao', 310, 100, 92, ['CAS_IN'], ['OUT', 'BKCAL_OUT'])
  const YBUS = 222

  const tbT = { x: 12, y: 112, w: 58, h: 36 }
  const tbV = { x: 322, y: 176, w: 70, h: 22 }

  const PASSOS: { texto: string; rota: Ponto[]; ativo: string }[] = [
    {
      texto: '1. O sensor mede; o Transducer Block (TB) converte em valor de engenharia (PRIMARY_VALUE).',
      rota: [[41, 176], [41, tbT.y + tbT.h]],
      ativo: 'tbT',
    },
    {
      texto: '2. A AI lê o TB pelo CHANNEL, aplica escala, filtro e alarmes e gera OUT com status.',
      rota: [[tbT.x + tbT.w, tbT.y + 18], [ai.x, tbT.y + 18]],
      ativo: 'ai',
    },
    {
      texto: '3. No CD, o FT-103 publica AI.OUT no barramento. O posicionador assina e recebe no PID.IN.',
      rota: [ai.saida('OUT'), [ai.saida('OUT')[0] + 14, ai.saida('OUT')[1]], [ai.saida('OUT')[0] + 14, YBUS], [pid.x - 14, YBUS], [pid.x - 14, pid.entrada('IN')[1]], pid.entrada('IN')],
      ativo: 'bus',
    },
    {
      texto: '4. O PID compara com o SP e calcula OUT. A ligação PID.OUT → AO.CAS_IN é interna: não usa o cabo.',
      rota: [pid.saida('OUT'), [ao.x - 10, pid.saida('OUT')[1]], [ao.x - 10, ao.entrada('CAS_IN')[1]], ao.entrada('CAS_IN')],
      ativo: 'pid',
    },
    {
      texto: '5. A AO converte para % de curso e escreve no TB do posicionador (CHANNEL), que move a válvula.',
      rota: [[ao.x + ao.largura / 2, ao.y + ao.altura], [tbV.x + tbV.w / 2, tbV.y], [tbV.x + tbV.w / 2, 236]],
      ativo: 'ao',
    },
    {
      texto: '6. A AO devolve BKCAL_OUT ao PID: assim o PID sabe se a cascata está fechada e não dá solavanco.',
      rota: [ao.saida('BKCAL_OUT'), [ao.saida('BKCAL_OUT')[0] + 6, ao.saida('BKCAL_OUT')[1]], [ao.saida('BKCAL_OUT')[0] + 6, 167], [pid.x - 8, 167], [pid.x - 8, pid.entrada('BKCAL_IN')[1]], pid.entrada('BKCAL_IN')],
      ativo: 'bkcal',
    },
  ]
  const DUR = 3
  const relogio = usarTempo(0.5)
  const passo = $derived(Math.floor(relogio.t / DUR) % PASSOS.length)
  const f = $derived(Math.min(1, ((relogio.t % DUR) / DUR) * 1.4))
  const ponto = $derived(pontoNaPoligonal(PASSOS[passo].rota, f))
  const at = $derived(PASSOS[passo].ativo)
</script>

<div class="fig-anim caminho">
  <svg viewBox="0 0 420 252" role="img" aria-label="Caminho do valor: sensor, TB, AI, barramento, PID, AO, TB do posicionador e válvula">
    <!-- equipamentos -->
    <rect class="equip" x="4" y="14" width="166" height="186" rx="8" />
    <text class="titulo" x="12" y="30">FT-103 (transmissor)</text>
    <rect class="equip" x="200" y="14" width="216" height="186" rx="8" />
    <text class="titulo" x="208" y="30">FV-104 (posicionador)</text>

    <g class="mini-bloco rb"><rect x="12" y="40" width="44" height="20" rx="4" /><text x="34" y="54">RB</text></g>
    <g class="mini-bloco rb"><rect x="362" y="20" width="44" height="20" rx="4" /><text x="384" y="34">RB</text></g>

    <g class="mini-bloco tb" class:ativo={at === 'tbT'}>
      <rect x={tbT.x} y={tbT.y} width={tbT.w} height={tbT.h} rx="4" />
      <text x={tbT.x + tbT.w / 2} y={tbT.y + 15}>TB</text>
      <text class="sub" x={tbT.x + tbT.w / 2} y={tbT.y + 28}>sensor</text>
    </g>
    <circle class="sensor" cx="41" cy="182" r="9" />
    <text class="sub" x="41" y="196">elemento</text>
    <line class="ch" x1={tbT.x + tbT.w} y1={tbT.y + 18} x2={ai.x} y2={tbT.y + 18} />

    <g class="mini-bloco tb" class:ativo={at === 'ao'}>
      <rect x={tbV.x} y={tbV.y} width={tbV.w} height={tbV.h} rx="4" />
      <text x={tbV.x + tbV.w / 2} y={tbV.y + 15}>TB posic.</text>
    </g>
    <line class="ch" x1={ao.x + ao.largura / 2} y1={ao.y + ao.altura} x2={tbV.x + tbV.w / 2} y2={tbV.y} />
    <g class="valvula" class:ativo={at === 'ao'}>
      <path d="M{tbV.x + tbV.w / 2 - 14} 232 L{tbV.x + tbV.w / 2 + 14} 248 V232 L{tbV.x + tbV.w / 2 - 14} 248 Z" />
      <line x1={tbV.x + tbV.w / 2} y1={tbV.y + tbV.h} x2={tbV.x + tbV.w / 2} y2="232" />
    </g>

    <!-- barramento -->
    <line class="bus" class:ativo={at === 'bus'} x1="4" y1={YBUS} x2="300" y2={YBUS} />
    <text class="sub esq" x="8" y={YBUS - 5}>barramento H1</text>

    <!-- ligações -->
    <path class="lig pub" class:ativo={at === 'bus'} d="M{ai.saida('OUT')[0]} {ai.saida('OUT')[1]} h14 V{YBUS} H{pid.x - 14} V{pid.entrada('IN')[1]} H{pid.x}" />
    <path class="lig" class:ativo={at === 'pid'} d={caminhoLigacao(pid.saida('OUT'), ao.entrada('CAS_IN'), -2)} />
    <path class="lig volta" class:ativo={at === 'bkcal'} d="M{ao.saida('BKCAL_OUT')[0]} {ao.saida('BKCAL_OUT')[1]} h6 V167 H{pid.x - 8} V{pid.entrada('BKCAL_IN')[1]} H{pid.x}" />

    <BlocoFF id="ai" x={ai.x} y={ai.y} largura={ai.largura} modo="Auto" executando={at === 'ai'} />
    <BlocoFF id="pid" x={pid.x} y={pid.y} largura={pid.largura} entradas={pid.entradas} saidas={pid.saidas} modo="Auto" executando={at === 'pid'} />
    <BlocoFF id="ao" x={ao.x} y={ao.y} largura={ao.largura} entradas={ao.entradas} saidas={ao.saidas} modo="Cas" executando={at === 'ao' || at === 'bkcal'} />

    <circle class="valor" cx={ponto[0]} cy={ponto[1]} r="5" />
  </svg>
  <p class="passo" aria-live="polite">{PASSOS[passo].texto}</p>
</div>

<style>
  .caminho {
    max-width: 560px;
  }
  .equip {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1.4;
    stroke-dasharray: 6 4;
  }
  .titulo {
    font: 700 10.5px var(--fonte);
    fill: var(--texto);
  }
  .mini-bloco rect {
    fill: var(--superficie-2);
    stroke: #94a3b8;
  }
  .mini-bloco.tb rect {
    stroke: #a78bfa;
  }
  .mini-bloco.ativo rect {
    stroke-width: 3;
    filter: drop-shadow(0 0 5px #a78bfa);
  }
  .mini-bloco text {
    font: 700 10px var(--fonte);
    fill: var(--texto);
    text-anchor: middle;
  }
  .sub {
    font: 9px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .sub.esq {
    text-anchor: start;
  }
  .sensor {
    fill: var(--superficie);
    stroke: var(--texto-2);
  }
  .ch {
    stroke: #a78bfa;
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
  }
  .valvula path {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.5;
  }
  .valvula line {
    stroke: var(--texto-2);
    stroke-width: 2;
  }
  .valvula.ativo path {
    stroke: var(--p-diesel);
  }
  .bus {
    stroke: var(--fluido);
    stroke-width: 5;
    stroke-linecap: round;
    opacity: 0.7;
  }
  .bus.ativo {
    opacity: 1;
  }
  .lig {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 1.6;
  }
  .lig.pub {
    stroke: var(--fluido);
    stroke-dasharray: 5 3;
  }
  .lig.volta {
    stroke-dasharray: 2 3;
  }
  .lig.ativo {
    stroke: var(--destaque);
    stroke-width: 2.6;
  }
  .valor {
    fill: var(--destaque);
    stroke: #0f1720;
    stroke-width: 1.5;
  }
  .passo {
    margin: 0.4rem 0 0;
    min-height: 3.9em;
    font-size: 0.92rem;
    text-align: center;
  }
</style>
