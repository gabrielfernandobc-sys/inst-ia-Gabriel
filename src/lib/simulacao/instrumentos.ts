// Instrumentação de campo da aba Simulações: cada transmissor do editor é um transmissor HART (ou FF)
// de verdade, com range, amortecimento, unidade e saída 4–20 mA. O SDCD lê a corrente com o range
// dele (FAIXA) e é por isso que um re-range no transmissor, sem mexer no SDCD, muda a malha inteira.
// O comunicador (aba Comunicadores) conversa com estes mesmos objetos.
import { criarTransmissorFF, type EquipamentoFF, type SegmentoFF } from '../comunicadores/ff'
import {
  criarHart,
  deUnidade,
  MODELO,
  paraUnidade,
  pvKpa,
  saidaRealMa,
  simboloUnidade,
  UNIDADES_DE,
  type DispositivoHart,
  type Grandeza,
  type Unidade,
} from '../comunicadores/hart'
import { FAIXA, ROTULO_VARIAVEL } from './catalogo'
import type { Peca, Variavel } from './tipos'

export type ProtocoloTx = 'hart' | 'ff'

export const GRANDEZA: Record<Variavel, Grandeza> = { F: 'vazao', L: 'nivel', P: 'pressao', T: 'temperatura' }
/** Unidade (do modelo do transmissor) em que o editor trabalha cada variável: a mesma da FAIXA */
export const UNIDADE_EDITOR: Record<Variavel, Unidade> = { F: 'm3/h', L: '%', P: 'bar', T: 'degC' }

/** Limites do sensor e span mínimo, na unidade do editor */
const SENSOR: Record<Variavel, { lsl: number; usl: number; span: number }> = {
  F: { lsl: 0, usl: 200, span: 5 },
  L: { lsl: -50, usl: 150, span: 5 },
  P: { lsl: -1, usl: 40, span: 0.2 },
  T: { lsl: -50, usl: 400, span: 10 },
}

/** Ruído do processo (fração do span) antes do amortecimento: vazão é a mais "nervosa" */
export const RUIDO: Record<Variavel, number> = { F: 0.012, P: 0.006, L: 0.002, T: 0.002 }

export const protocoloDe = (p: Peca): ProtocoloTx => (p.protocolo === 'ff' ? 'ff' : 'hart')

/** Do valor do editor (unidade da FAIXA) para a unidade base do transmissor (bar → kPa na pressão) */
export const paraBase = (v: Variavel, valor: number) => deUnidade(valor, UNIDADE_EDITOR[v])
export const deBase = (v: Variavel, base: number) => paraUnidade(base, UNIDADE_EDITOR[v])

/** Transmissor HART novo, já calibrado para o range do SDCD */
export function criarTransmissorHart(variavel: Variavel, tag: string): DispositivoHart {
  const f = FAIXA[variavel]
  const s = SENSOR[variavel]
  const d = criarHart()
  d.grandeza = GRANDEZA[variavel]
  d.tag = tag.slice(0, 8)
  d.tagLongo = `${tag} ${ROTULO_VARIAVEL[variavel].toUpperCase()}`.slice(0, 32)
  d.descritor = `MALHA ${tag}`.slice(0, 16)
  d.mensagem = 'SIMULACAO DE MALHA'
  d.unidade = UNIDADE_EDITOR[variavel]
  d.lrvKpa = paraBase(variavel, f.min)
  d.urvKpa = paraBase(variavel, f.max)
  d.lslKpa = paraBase(variavel, s.lsl)
  d.uslKpa = paraBase(variavel, s.usl)
  d.spanMinKpa = paraBase(variavel, s.span) - paraBase(variavel, 0)
  d.pressaoKpa = d.lrvKpa
  d.sensorZeroKpa = 0
  d.sensorGanho = 1
  d.daOffsetMa = 0
  d.daGanho = 0
  d.amortecimento = 0.4
  d.temperaturaSensor = 33.5
  d.trimInferior = { bruto: d.lrvKpa, aplicado: d.lrvKpa }
  return d
}

/** Unidades aceitas no TB de um transmissor FF da malha (a do editor primeiro, para bater com o SDCD) */
export function unidadesFF(v: Variavel): string[] {
  const ed = UNIDADE_EDITOR[v]
  return [ed, ...UNIDADES_DE[GRANDEZA[v]].filter((u) => u !== ed)].map(simboloUnidade)
}

const porSimbolo = (v: Variavel, simbolo: string) => UNIDADES_DE[GRANDEZA[v]].find((u) => simboloUnidade(u) === simbolo)

export function criarEquipamentoFF(variavel: Variavel, tag: string, endereco: number): EquipamentoFF {
  const f = FAIXA[variavel]
  return criarTransmissorFF(tag, endereco, {
    descricao: `Transmissor de ${ROTULO_VARIAVEL[variavel].toLowerCase()} FF`,
    canal1: MODELO[GRANDEZA[variavel]].en,
    unidades: unidadesFF(variavel),
    min: f.min,
    max: f.max,
    converter: (valor, de, para) => {
      const a = porSimbolo(variavel, de)
      const b = porSimbolo(variavel, para)
      return a && b ? paraUnidade(deUnidade(valor, a), b) : valor
    },
  })
}

export type Qualidade = 'Good' | 'Uncertain' | 'Bad'

/** Leitura do cartão de entrada do SDCD: fora de 3,6–21 mA (NAMUR NE 43) a medição fica ruim (BAD) */
export function leituraSdcd(ma: number, v: Variavel): { valor: number; qualidade: Qualidade } {
  const f = FAIXA[v]
  if (!Number.isFinite(ma) || ma <= 3.6 || ma >= 21) return { valor: NaN, qualidade: 'Bad' }
  return { valor: f.min + ((ma - 4) / 16) * (f.max - f.min), qualidade: 'Good' }
}

/** Estado físico da malha que não está no transmissor (defeitos "de campo") */
export interface Fisico {
  /** Cabo interrompido entre o SDCD e o transmissor */
  cabo: boolean
  /** Jumper sobre o resistor de 250 Ω: sobra só o shunt de 50 Ω do cartão */
  resistor: boolean
}
export const R_SHUNT_CARTAO = 50

/** Quem guarda os transmissores da planta (a aba guarda num objeto reativo; os testes, num simples) */
export interface Instrumentacao {
  /** Transmissor HART da peça (cria na primeira vez, ou se a variável mudou) */
  transmissor(p: Peca, tag: string): DispositivoHart
  /** Segmento FF da planta e a tag do equipamento da peça (cria na primeira vez) */
  equipamentoFF(p: Peca, tag: string): { seg: SegmentoFF; tag: string }
  fisico(id: string): Fisico
}

/** Implementação sem reatividade (testes e uso fora da tela) */
export class InstrumentacaoSimples implements Instrumentacao {
  hart: Record<string, DispositivoHart> = {}
  seg: SegmentoFF = { equipamentos: [], pressaoKpa: 0, tempo: 0, ventilado: false, entradas: {} }
  tagFF: Record<string, string> = {}
  fis: Record<string, Fisico> = {}

  transmissor(p: Peca, tag: string) {
    const v = p.variavel ?? 'F'
    const atual = this.hart[p.id]
    if (!atual || atual.grandeza !== GRANDEZA[v]) this.hart[p.id] = criarTransmissorHart(v, tag)
    return this.hart[p.id]
  }

  equipamentoFF(p: Peca, tag: string) {
    return garantirFF(this.seg, this.tagFF, p, tag)
  }

  fisico(id: string) {
    if (!this.fis[id]) this.fis[id] = { cabo: false, resistor: false }
    return this.fis[id]
  }
}

/** Coloca o transmissor FF da peça no segmento (endereços a partir de 20, como no campo) */
export function garantirFF(seg: SegmentoFF, tagFF: Record<string, string>, p: Peca, tag: string) {
  const v = p.variavel ?? 'F'
  let pd = tagFF[p.id]
  const eq = pd ? seg.equipamentos.find((e) => e.tag === pd) : undefined
  const unidadeCerta = eq?.unidades?.[0] === simboloUnidade(UNIDADE_EDITOR[v])
  if (!pd || !eq || !unidadeCerta) {
    if (eq) seg.equipamentos.splice(seg.equipamentos.indexOf(eq), 1)
    pd = tag
    // Duas peças com a mesma tag: a segunda ganha um sufixo, como um PD_TAG repetido seria recusado
    while (seg.equipamentos.some((e) => e.tag === pd)) pd = `${pd}'`
    const usados = seg.equipamentos.map((e) => e.endereco)
    let endereco = 20
    while (usados.includes(endereco)) endereco++
    seg.equipamentos.push(criarEquipamentoFF(v, pd, endereco))
    tagFF[p.id] = pd
  }
  if (!seg.entradas) seg.entradas = {}
  return { seg, tag: pd }
}

/** Valor que o transmissor mostra no próprio display (na unidade dele) */
export function lcdHart(d: DispositivoHart, cabo: boolean): { valor: string; unidade: string; estado: 'ok' | 'loop' | 'alarme' | 'apagado' } {
  if (cabo) return { valor: '', unidade: '', estado: 'apagado' }
  if (d.correnteFixa !== null) return { valor: d.correnteFixa.toFixed(2).replace('.', ','), unidade: 'mA', estado: 'loop' }
  if (d.falhaSensor) return { valor: 'ALARM', unidade: 'SNSR', estado: 'alarme' }
  const v = paraUnidade(pvKpa(d), d.unidade)
  const casas = Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 100 ? 1 : 2
  return { valor: v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: false }), unidade: simboloUnidade(d.unidade), estado: 'ok' }
}

/** Corrente real da malha (o que o multímetro em série lê) */
export const correnteMalha = (d: DispositivoHart, fis: Fisico) => (fis.cabo ? 0 : saidaRealMa(d))
