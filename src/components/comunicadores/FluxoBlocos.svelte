<script lang="ts">
  // Cadeia de blocos FF da simulação, com valores e modos ao vivo:
  // PT-201 (TB → AI) publica no barramento; FV-201 (PID → AO → TB) controla a válvula.
  // O bloco em foco no comunicador fica destacado.
  import BlocoFF from '../fieldbus/BlocoFF.svelte'
  import { bloco, equipamento, modoReal, statusSaidaAi } from '../../lib/comunicadores/ff'
  import { caminhoLigacao, geometria } from '../../lib/fieldbus/desenho'
  import type { BlocoId } from '../../lib/fieldbus/blocos'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'

  let { sim, foco }: { sim: Simulacao; foco?: { tag: string; id: BlocoId } } = $props()

  const pt = $derived(equipamento(sim.seg, 'PT-201'))
  const fv = $derived(equipamento(sim.seg, 'FV-201'))
  const f = (v: number, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
  const modo = (tag: string, id: BlocoId) => {
    const eq = tag === 'PT-201' ? pt : fv
    return modoReal(eq, bloco(eq, id), sim.seg)
  }
  const sel = (tag: string, id: BlocoId) => foco?.tag === tag && foco?.id === id
  const st = $derived(statusSaidaAi(sim.seg))

  const Y1 = 30
  const Y2 = 122
  const gTb1 = geometria('tb', 10, Y1, 92, [], [])
  const gAi = geometria('ai', 150, Y1, 100, [], ['OUT'])
  const gPid = geometria('pid', 18, Y2, 104, ['IN', 'BKCAL_IN'], ['OUT'])
  const gAo = geometria('ao', 160, Y2, 100, ['CAS_IN'], ['BKCAL_OUT'])
  const gTb2 = geometria('tb', 296, Y2, 80, [], [])

  const [aiX, aiY] = gAi.saida('OUT')
  const [pinX, pinY] = gPid.entrada('IN')
  const linkAiPid = `M${aiX} ${aiY} H${aiX + 18} V${Y1 + 62} H6 V${pinY} H${pinX}`
  const linkPidAo = caminhoLigacao(gPid.saida('OUT'), gAo.entrada('CAS_IN'))
  const linkBk = caminhoLigacao(gAo.saida('BKCAL_OUT'), gPid.entrada('BKCAL_IN'), 4)
  const rb = (eq: typeof pt) => bloco(eq, 'rb').alvo
</script>

<svg viewBox="0 0 384 222" class="fluxo" role="img" aria-label="Blocos FF da simulação com valores ao vivo">
  <text x="10" y="16" class="dev">PT-201 · transmissor</text>
  <g class="rb" class:oos={rb(pt) === 'OOS'} class:sel={sel('PT-201', 'rb')}>
    <rect x="270" y="6" width="104" height="16" rx="8" />
    <text x="322" y="17.5" text-anchor="middle">RB {rb(pt)}</text>
  </g>
  <BlocoFF id="tb" x={gTb1.x} y={gTb1.y} largura={92} entradas={[]} saidas={[]} tag="pressão" modo={modo('PT-201', 'tb')} selecionado={sel('PT-201', 'tb')} falha={modo('PT-201', 'tb') === 'OOS'} />
  <text x={gTb1.x + 6} y={gTb1.y + 32} class="val">{f(sim.seg.ventilado ? 0 : sim.seg.pressaoKpa)} kPa</text>
  <path d="M{gTb1.x + 92} {Y1 + 18} H{gAi.x}" class="canal" />
  <text x={(gTb1.x + 92 + gAi.x) / 2} y={Y1 + 12} class="mini" text-anchor="middle">CHANNEL</text>
  <BlocoFF id="ai" x={gAi.x} y={gAi.y} largura={100} entradas={[]} saidas={['OUT']} modo={modo('PT-201', 'ai')} selecionado={sel('PT-201', 'ai')} falha={st.qualidade === 'Bad'} />
  <text x={aiX + 22} y={aiY - 4} class="val">{f(Number(bloco(pt, 'ai').p.OUT))} {bloco(pt, 'ai').p.OUT_UNIT}</text>
  <text x={aiX + 22} y={aiY + 8} class="status" class:bad={st.qualidade === 'Bad'} class:unc={st.qualidade === 'Uncertain'}>{st.qualidade}</text>

  <path d={linkAiPid} class="link" class:bad={st.qualidade === 'Bad'} />
  <text x="190" y={Y1 + 58} class="mini" text-anchor="middle">publicado no barramento (link)</text>

  <text x="10" y={Y2 - 14} class="dev">FV-201 · posicionador</text>
  <g class="rb" class:oos={rb(fv) === 'OOS'} class:sel={sel('FV-201', 'rb')}>
    <rect x="270" y={Y2 - 24} width="104" height="16" rx="8" />
    <text x="322" y={Y2 - 12.5} text-anchor="middle">RB {rb(fv)}</text>
  </g>
  <BlocoFF id="pid" x={gPid.x} y={gPid.y} largura={104} entradas={['IN', 'BKCAL_IN']} saidas={['OUT']} modo={modo('FV-201', 'pid')} selecionado={sel('FV-201', 'pid')} falha={modo('FV-201', 'pid') === 'OOS'} />
  <path d={linkPidAo} class="link" />
  <path d={linkBk} class="link volta" />
  <BlocoFF id="ao" x={gAo.x} y={gAo.y} largura={100} entradas={['CAS_IN']} saidas={['BKCAL_OUT']} modo={modo('FV-201', 'ao')} selecionado={sel('FV-201', 'ao')} falha={modo('FV-201', 'ao') === 'OOS'} />
  <path d="M{gAo.x + 100} {Y2 + 18} H{gTb2.x}" class="canal" />
  <BlocoFF id="tb" x={gTb2.x} y={gTb2.y} largura={80} entradas={[]} saidas={[]} tag="curso" modo={modo('FV-201', 'tb')} selecionado={sel('FV-201', 'tb')} falha={modo('FV-201', 'tb') === 'OOS'} />
  <text x={gPid.x + 6} y={gPid.y + gPid.altura + 36} class="val">SP {f(Number(bloco(fv, 'pid').p.SP))} % · OUT {f(Number(bloco(fv, 'pid').p.OUT))} %</text>
  <text x={gTb2.x + 6} y={gTb2.y + 32} class="val">{f(Number(bloco(fv, 'tb').p.POSICAO))} %</text>
</svg>

<style>
  .fluxo {
    display: block;
    width: 100%;
    height: auto;
  }
  .dev {
    fill: var(--texto);
    font: 700 10px var(--fonte);
  }
  .mini {
    fill: var(--texto-2);
    font: 8px var(--fonte);
  }
  .val {
    fill: var(--texto);
    font: 700 9px var(--fonte-mono);
  }
  .status {
    fill: var(--ok);
    font: 700 8.5px var(--fonte);
  }
  .status.bad {
    fill: var(--perigo);
  }
  .status.unc {
    fill: var(--destaque);
  }
  .link {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 1.8;
  }
  .link.bad {
    stroke: var(--perigo);
    stroke-dasharray: 5 3;
  }
  .link.volta {
    stroke: var(--texto-2);
    stroke-dasharray: 3 3;
  }
  .canal {
    stroke: var(--texto-2);
    stroke-width: 1.4;
    stroke-dasharray: 2 3;
  }
  .rb rect {
    fill: var(--superficie-2);
    stroke: #94a3b8;
  }
  .rb text {
    fill: var(--texto);
    font: 700 9px var(--fonte);
  }
  .rb.oos rect {
    stroke: var(--perigo);
    fill: color-mix(in srgb, var(--perigo) 18%, var(--superficie));
  }
  .rb.sel rect {
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
</style>
