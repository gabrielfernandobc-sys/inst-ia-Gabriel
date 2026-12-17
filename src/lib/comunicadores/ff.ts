// Segmento FOUNDATION Fieldbus H1 didático: um transmissor de pressão (PT-201) e um posicionador (FV-201)
// com os blocos que o comunicador mostra. O PID roda no posicionador (controle no campo):
// PT-201 AI.OUT → FV-201 PID.IN → PID.OUT → AO.CAS_IN → TB do posicionador → válvula.

import type { BlocoId, Modo } from '../fieldbus/blocos'

/** Modos usados nesta simulação (a lista completa e a explicação de cada um estão em src/lib/fieldbus/blocos.ts) */
export type ModoFF = Extract<Modo, 'OOS' | 'Man' | 'Auto' | 'Cas'>
export type TipoBloco = 'RB' | 'TB' | 'AI' | 'AO' | 'PID'

export interface BlocoSim {
  /** Mesmo id da aba Fieldbus (rb, tb, ai, ao, pid) */
  id: BlocoId
  tipo: TipoBloco
  tag: string
  alvo: ModoFF
  normal: ModoFF
  permitidos: ModoFF[]
  p: Record<string, number | string>
}

export interface EquipamentoFF {
  tag: string
  endereco: number
  descricao: string
  blocos: BlocoSim[]
  /** Transmissor (RB, TB, AI) ou posicionador (RB, TB, AO, PID). Sem o campo: deduzido dos blocos. */
  tipo?: 'transmissor' | 'posicionador'
  /** Transmissor da aba Simulações: unidades aceitas no TB (a primeira é a do SDCD) e o nome do canal 1 */
  unidades?: string[]
  canal1?: string
  /** Converte o valor que chega da planta (na primeira unidade) para outra unidade da lista */
  converter?: (v: number, de: string, para: string) => number
}

export interface SegmentoFF {
  equipamentos: EquipamentoFF[]
  /** Pressão de processo (kPa) e perturbação lenta da bomba */
  pressaoKpa: number
  tempo: number
  /** Tomada do PT-201 isolada e ventilada: o sensor vê zero, o processo continua */
  ventilado: boolean
  /** Aba Simulações: valor que cada transmissor mede agora (por tag, na primeira unidade dele) */
  entradas?: Record<string, number>
}

const rb = (tag: string): BlocoSim => ({
  id: 'rb',
  tipo: 'RB',
  tag: `${tag} RESOURCE`,
  alvo: 'Auto',
  normal: 'Auto',
  permitidos: ['OOS', 'Auto'],
  p: { WRITE_LOCK: 'Unlocked', RS_STATE: 'Online', DEV_REV: 3, RESTART: 'Run' },
})

export function criarSegmento(): SegmentoFF {
  return {
    pressaoKpa: 101,
    tempo: 0,
    ventilado: false,
    equipamentos: [
      {
        tag: 'PT-201',
        endereco: 0x14,
        descricao: 'Transmissor de pressão FF',
        blocos: [
          rb('PT-201'),
          {
            id: 'tb',
            tipo: 'TB',
            tag: 'PT-201 PRESSURE TB',
            alvo: 'Auto',
            normal: 'Auto',
            permitidos: ['OOS', 'Auto'],
            p: { UNIDADE: 'kPa', ZERO_ERRO: 1.2, SENSOR_TEMP: 29.8, SENSOR_RANGE: '-250 a 2068 kPa' },
          },
          {
            id: 'ai',
            tipo: 'AI',
            tag: 'PT-201 AI',
            alvo: 'Auto',
            normal: 'Auto',
            permitidos: ['OOS', 'Man', 'Auto'],
            p: {
              CHANNEL: 1,
              L_TYPE: 'Indirect',
              XD_MIN: 0,
              XD_MAX: 250,
              XD_UNIT: 'kPa',
              OUT_MIN: 0,
              OUT_MAX: 100,
              OUT_UNIT: '%',
              PV_FTIME: 0.5,
              OUT_MAN: 0,
              OUT: 0,
            },
          },
        ],
      },
      {
        tag: 'FV-201',
        endereco: 0x15,
        descricao: 'Posicionador de válvula FF',
        blocos: [
          rb('FV-201'),
          {
            id: 'tb',
            tipo: 'TB',
            tag: 'FV-201 POSITION TB',
            alvo: 'Auto',
            normal: 'Auto',
            permitidos: ['OOS', 'Auto'],
            p: { FINAL_VALUE: 45, POSICAO: 45, CURSO_CALIBRADO: 'Sim' },
          },
          {
            id: 'ao',
            tipo: 'AO',
            tag: 'FV-201 AO',
            alvo: 'Cas',
            normal: 'Cas',
            permitidos: ['OOS', 'Man', 'Auto', 'Cas'],
            p: { SP: 45, OUT: 45, PV_MIN: 0, PV_MAX: 100, FSTATE_TIME: 5, FSTATE_VAL: 0, IO_OPTS: 'Fault State to value' },
          },
          {
            id: 'pid',
            tipo: 'PID',
            tag: 'FV-201 PID',
            alvo: 'Auto',
            normal: 'Auto',
            permitidos: ['OOS', 'Man', 'Auto'],
            p: { SP: 40, PV: 40, OUT: 45, GAIN: 0.6, RESET: 8, RATE: 0, ERRO_ANT: 0 },
          },
        ],
      },
    ],
  }
}

export const bloco = (eq: EquipamentoFF, id: BlocoId) => eq.blocos.find((b) => b.id === id)!
export const equipamento = (s: SegmentoFF, tag: string) => s.equipamentos.find((e) => e.tag === tag)!
export const ehTransmissor = (eq: EquipamentoFF) => (eq.tipo ? eq.tipo === 'transmissor' : eq.blocos.some((b) => b.tipo === 'AI'))

/** Transmissor FF genérico para a malha da aba Simulações: RB, TB e AI já configurados para o SDCD */
export function criarTransmissorFF(
  tag: string,
  endereco: number,
  o: { descricao: string; canal1: string; unidades: string[]; min: number; max: number; converter: EquipamentoFF['converter'] },
): EquipamentoFF {
  const un = o.unidades[0]
  return {
    tag,
    endereco,
    descricao: o.descricao,
    tipo: 'transmissor',
    unidades: o.unidades,
    canal1: o.canal1,
    converter: o.converter,
    blocos: [
      rb(tag),
      {
        id: 'tb',
        tipo: 'TB',
        tag: `${tag} TB`,
        alvo: 'Auto',
        normal: 'Auto',
        permitidos: ['OOS', 'Auto'],
        p: { UNIDADE: un, ZERO_ERRO: 0, SENSOR_TEMP: 31.2 },
      },
      {
        id: 'ai',
        tipo: 'AI',
        tag: `${tag} AI`,
        alvo: 'Auto',
        normal: 'Auto',
        permitidos: ['OOS', 'Man', 'Auto'],
        p: {
          CHANNEL: 1,
          L_TYPE: 'Indirect',
          XD_MIN: o.min,
          XD_MAX: o.max,
          XD_UNIT: un,
          OUT_MIN: o.min,
          OUT_MAX: o.max,
          OUT_UNIT: un,
          PV_FTIME: 0.4,
          OUT_MAN: o.min,
          OUT: o.min,
        },
      },
    ],
  }
}

/** Erro de configuração do bloco (impede sair de OOS), se houver */
export function erroConfig(eq: EquipamentoFF, b: BlocoSim): string | undefined {
  if (b.tipo === 'AI') {
    const unTb = String(bloco(eq, 'tb').p.UNIDADE)
    if (Number(b.p.CHANNEL) === 1 && b.p.XD_UNIT !== unTb) return `Block configuration error: XD_SCALE em ${b.p.XD_UNIT}, mas o canal 1 (TB) mede em ${unTb}`
    if (Number(b.p.CHANNEL) === 2 && b.p.XD_UNIT !== '°C') return 'Block configuration error: o canal 2 (temperatura do sensor) pede XD_SCALE em °C'
    if (Number(b.p.XD_MAX) <= Number(b.p.XD_MIN)) return 'Block configuration error: XD_SCALE com EU 100% ≤ EU 0%'
    if (b.p.L_TYPE === 'Direct' && (b.p.OUT_UNIT !== b.p.XD_UNIT || b.p.OUT_MIN !== b.p.XD_MIN || b.p.OUT_MAX !== b.p.XD_MAX))
      return 'Block configuration error: com L_TYPE Direct, OUT_SCALE tem de ser igual a XD_SCALE'
  }
  return undefined
}

/** Modo real (ACTUAL): o que o bloco está fazendo de fato, que pode ser diferente do alvo (TARGET) */
export function modoReal(eq: EquipamentoFF, b: BlocoSim, seg?: SegmentoFF): ModoFF {
  if (b.alvo === 'OOS') return 'OOS'
  if (b.tipo !== 'RB' && bloco(eq, 'rb').alvo === 'OOS') return 'OOS'
  if (erroConfig(eq, b)) return 'OOS'
  if (b.tipo === 'PID' && seg && b.alvo === 'Auto' && statusSaidaAi(seg).qualidade !== 'Good') return 'Man'
  if (b.tipo === 'AO' && b.alvo === 'Cas') {
    const pid = bloco(eq, 'pid')
    if (modoReal(eq, pid, seg) === 'OOS') return 'Auto'
  }
  return b.alvo
}

export interface StatusFF {
  qualidade: 'Good' | 'Bad' | 'Uncertain'
  motivo: string
}

/** Status do OUT do AI de um transmissor (PT-201 na bancada), que viaja junto com o valor pelo barramento */
export function statusSaidaAi(seg: SegmentoFF, tag = 'PT-201'): StatusFF {
  const pt = equipamento(seg, tag)
  const ai = bloco(pt, 'ai')
  const tb = bloco(pt, 'tb')
  const cfg = erroConfig(pt, ai)
  if (cfg) return { qualidade: 'Bad', motivo: 'Configuration error' }
  const m = modoReal(pt, ai)
  if (m === 'OOS') return { qualidade: 'Bad', motivo: 'Out of Service' }
  if (Number(ai.p.CHANNEL) === 1 && tb.alvo === 'OOS') return { qualidade: 'Bad', motivo: 'TB Out of Service' }
  if (m === 'Man') return { qualidade: 'Uncertain', motivo: 'Manual (OUT escrito à mão)' }
  return { qualidade: 'Good', motivo: 'Non-cascade OK' }
}

/** Valor do sensor no TB (PT-201: kPa, com o erro de zero que o trim corrige; malha da simulação: na unidade do TB) */
export function leituraTb(seg: SegmentoFF, tag = 'PT-201'): number {
  const eq = equipamento(seg, tag)
  const tb = bloco(eq, 'tb')
  const entrada = seg.entradas?.[tag]
  if (entrada !== undefined && eq.unidades) {
    const un = String(tb.p.UNIDADE)
    const v = eq.converter && un !== eq.unidades[0] ? eq.converter(entrada, eq.unidades[0], un) : entrada
    return v + Number(tb.p.ZERO_ERRO)
  }
  return (seg.ventilado ? 0 : seg.pressaoKpa) + Number(tb.p.ZERO_ERRO)
}

/** OUT do AI calculado a partir do canal, L_TYPE e escalas */
export function calcularAi(seg: SegmentoFF, tag = 'PT-201'): number {
  const pt = equipamento(seg, tag)
  const ai = bloco(pt, 'ai')
  const tb = bloco(pt, 'tb')
  const bruto = Number(ai.p.CHANNEL) === 2 ? Number(tb.p.SENSOR_TEMP) : leituraTb(seg, tag)
  const xd0 = Number(ai.p.XD_MIN)
  const xd1 = Number(ai.p.XD_MAX)
  const o0 = Number(ai.p.OUT_MIN)
  const o1 = Number(ai.p.OUT_MAX)
  const frac = (bruto - xd0) / (xd1 - xd0)
  if (ai.p.L_TYPE === 'Direct') return bruto
  if (ai.p.L_TYPE === 'Ind Sqr Root') return o0 + Math.sqrt(Math.max(0, frac)) * (o1 - o0)
  return o0 + frac * (o1 - o0)
}

/** AI de um transmissor: filtra (PV_FTIME) e publica, a não ser que esteja em MAN/OOS */
export function passoAi(seg: SegmentoFF, tag: string, dt: number) {
  const pt = equipamento(seg, tag)
  const ai = bloco(pt, 'ai')
  const mAi = modoReal(pt, ai)
  if (mAi === 'Auto') {
    const alvo = calcularAi(seg, tag)
    const tau = Math.max(0.05, Number(ai.p.PV_FTIME))
    ai.p.OUT = Number(ai.p.OUT) + (alvo - Number(ai.p.OUT)) * Math.min(1, dt / tau)
  } else if (mAi === 'Man') {
    ai.p.OUT = Number(ai.p.OUT_MAN)
  }
}

/** Um passo da simulação do processo e dos blocos (dt em segundos) */
export function passoSegmento(seg: SegmentoFF, dt: number) {
  seg.tempo += dt
  const pt = equipamento(seg, 'PT-201')
  const fv = equipamento(seg, 'FV-201')
  const ai = bloco(pt, 'ai')
  const pid = bloco(fv, 'pid')
  const ao = bloco(fv, 'ao')
  const tbv = bloco(fv, 'tb')

  passoAi(seg, 'PT-201', dt)

  // PID no posicionador (ação direta: pressão acima do SP abre a válvula)
  const st = statusSaidaAi(seg)
  const mPid = modoReal(fv, pid, seg)
  if (st.qualidade !== 'Bad') pid.p.PV = Number(ai.p.OUT)
  if (mPid === 'Auto') {
    const e = Number(pid.p.PV) - Number(pid.p.SP)
    const de = e - Number(pid.p.ERRO_ANT)
    const ti = Math.max(0.1, Number(pid.p.RESET))
    let out = Number(pid.p.OUT) + Number(pid.p.GAIN) * (de + (e * dt) / ti)
    out = Math.min(100, Math.max(0, out))
    pid.p.OUT = out
    pid.p.ERRO_ANT = e
  } else {
    pid.p.ERRO_ANT = Number(pid.p.PV) - Number(pid.p.SP)
  }

  // AO: em CAS segue o PID; em AUTO/MAN mantém o SP/OUT; em OOS não atualiza
  const mAo = modoReal(fv, ao, seg)
  if (mAo === 'Cas') ao.p.SP = Number(pid.p.OUT)
  if (mAo === 'Cas' || mAo === 'Auto') ao.p.OUT = Number(ao.p.SP)
  // TB do posicionador leva a válvula até o OUT do AO (em OOS ela fica parada)
  if (modoReal(fv, tbv) !== 'OOS' && mAo !== 'OOS') tbv.p.FINAL_VALUE = Number(ao.p.OUT)
  const pos = Number(tbv.p.POSICAO)
  tbv.p.POSICAO = pos + (Number(tbv.p.FINAL_VALUE) - pos) * Math.min(1, dt / 1.2)

  // Processo: mais abertura, menos pressão na descarga; a bomba oscila devagar
  const perturb = 12 * Math.sin(seg.tempo / 9) + 5 * Math.sin(seg.tempo / 3.7)
  const alvoP = 180 - 1.7 * Number(tbv.p.POSICAO) + perturb
  seg.pressaoKpa += (alvoP - seg.pressaoKpa) * Math.min(1, dt / 2.5)
}

/** Parâmetros que só podem ser escritos com o bloco em OOS */
const SO_OOS: Record<TipoBloco, string[]> = {
  RB: [],
  TB: ['UNIDADE'],
  AI: ['CHANNEL', 'L_TYPE', 'XD_MIN', 'XD_MAX', 'XD_UNIT', 'OUT_MIN', 'OUT_MAX', 'OUT_UNIT'],
  AO: ['PV_MIN', 'PV_MAX', 'IO_OPTS', 'FSTATE_VAL'],
  PID: [],
}

export interface ErroEscrita {
  en: string
  pt: string
}

/** Escreve um parâmetro respeitando as regras de modo do FF. Devolve o erro, se o equipamento recusar. */
export function escreverParam(seg: SegmentoFF, eq: EquipamentoFF, b: BlocoSim, nome: string, valor: number | string): ErroEscrita | undefined {
  const m = modoReal(eq, b, seg)
  if (bloco(eq, 'rb').p.WRITE_LOCK === 'Locked' && nome !== 'WRITE_LOCK')
    return { en: 'Write failed: device is write locked', pt: 'Escrita recusada: equipamento com WRITE_LOCK travado' }
  if (SO_OOS[b.tipo].includes(nome) && m !== 'OOS')
    return {
      en: `Write failed: Wrong mode for request. Put ${b.tipo} in OOS.`,
      pt: `Escrita recusada: modo errado para o pedido. Coloque o ${b.tipo} em OOS (modo real: ${m}).`,
    }
  if (nome === 'OUT' && (b.tipo === 'PID' || b.tipo === 'AO') && m !== 'Man' && m !== 'OOS')
    return { en: 'Write failed: OUT is written only in Man', pt: `Escrita recusada: o OUT só aceita escrita em Man (modo real: ${m}).` }
  if (nome === 'OUT_MAN' && m !== 'Man' && m !== 'OOS')
    return { en: 'Write failed: OUT is written only in Man', pt: `Escrita recusada: o OUT do AI só aceita escrita em Man (modo real: ${m}).` }
  if (nome === 'SP' && m === 'Cas')
    return { en: 'Write failed: SP comes from CAS_IN in Cas mode', pt: 'Escrita recusada: em Cas o SP vem do CAS_IN (do bloco anterior).' }
  b.p[nome] = valor
  return undefined
}

export function mudarModo(eq: EquipamentoFF, b: BlocoSim, alvo: ModoFF): ErroEscrita | undefined {
  if (!b.permitidos.includes(alvo))
    return { en: `Mode ${alvo} not permitted for this block`, pt: `O modo ${alvo} não é permitido neste bloco` }
  b.alvo = alvo
  return undefined
}

/** Zero trim do TB do PT-201: exige o TB em OOS e o sensor sem pressão */
export function zeroTrimTb(seg: SegmentoFF, tag = 'PT-201'): ErroEscrita | undefined {
  const pt = equipamento(seg, tag)
  const tb = bloco(pt, 'tb')
  if (modoReal(pt, tb) !== 'OOS')
    return { en: 'Calibration requires TB in OOS', pt: 'A calibração exige o TB em OOS. Use MODE antes.' }
  if (!seg.ventilado)
    return { en: 'Zero trim failed: input not near zero', pt: 'Zero recusado: o sensor está com pressão. Isole e ventile antes.' }
  tb.p.ZERO_ERRO = 0
  return undefined
}
