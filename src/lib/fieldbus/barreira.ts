// Barreira de campo FF (High Power Trunk): tronco com energia normal e saídas intrinsecamente seguras.
// Números de referência das folhas de dados Pepperl+Fuchs FieldBarrier (RD0/F2D0-FB-Ex4 e R4D0-FB-IA).
// O modelo de queda da saída e o consumo no tronco são didáticos, calibrados com os pontos da folha de dados.

export const BARREIRA = {
  /** Tensão na saída sem carga (V). A folha de dados dá 10 a 13 V (10 a 14 V no R4D0) conforme a carga. */
  tensaoVazio: 13,
  /** Tensão na saída com a corrente máxima (V). */
  tensaoPlenaCarga: 10,
  /** Corrente máxima garantida por saída (mA). */
  correnteMax_mA: 43,
  /** Corrente de curto-circuito limitada por saída (mA). */
  correnteCurto_mA: 50,
  /** Faixa de alimentação do tronco (V). Abaixo de 16 V a barreira perde a garantia; com ~15 V entra em brown-out. */
  troncoMin: 16,
  troncoBrownout: 15,
  troncoMax: 32,
  /** Consumo da própria barreira, sem carga (W): ~28 mA a 16 V. */
  consumoProprio_W: 0.45,
  /** Rendimento do conversor entre o tronco e as saídas. */
  rendimento: 0.75,
  equipamentosPorSaida: 1,
  spurMax_m: 120,
  /** Spur máximo quando o projeto segue FISCO. */
  spurMaxFisco_m: 60,
} as const

/** Resistência interna equivalente da saída (Ω): 13 V em vazio caindo a 10 V em 43 mA ≈ 70 Ω. */
export const R_INTERNA = ((BARREIRA.tensaoVazio - BARREIRA.tensaoPlenaCarga) / BARREIRA.correnteMax_mA) * 1000

export const TENSAO_MIN_EQUIP = 9

/** Ω por condutor por km, para a conta do spur (cabo tipo A e tipo B). */
export const OHM_KM = { A: 22, B: 56 } as const

export type EstadoSaida = 'ok' | 'baixa' | 'sobrecarga' | 'curto' | 'vazia' | 'sem-tronco'

export interface Saida {
  /** Consumo de cada equipamento ligado à saída (mA). Vazio = saída sem instrumento. */
  consumos_mA: number[]
  spur_m: number
  cabo?: keyof typeof OHM_KM
  curto?: boolean
}

export interface ResultadoSaida {
  estado: EstadoSaida
  /** Corrente que a saída entrega (mA). */
  corrente_mA: number
  /** Tensão nos bornes da saída da barreira (V). */
  tensaoSaida: number
  /** Tensão nos bornes do instrumento, no fim do spur (V). */
  tensaoEquip: number
  /** Queda no cabo do spur, ida e volta (V). */
  quedaCabo: number
  texto: string
}

const fmt1 = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Tensão na saída da barreira para uma corrente (V): cai linearmente com a carga. */
export function tensaoSaida(corrente_mA: number, vazio: number = BARREIRA.tensaoVazio): number {
  return Math.max(0, vazio - (R_INTERNA * corrente_mA) / 1000)
}

/**
 * Ponto de operação de uma saída. O instrumento FF consome corrente quase constante enquanto tiver 9 V ou mais;
 * passou de 43 mA, a saída entra em limitação e a tensão desaba.
 */
export function analisarSaida(s: Saida, troncoOk = true): ResultadoSaida {
  const rLaco = (2 * OHM_KM[s.cabo ?? 'A'] * s.spur_m) / 1000
  if (!troncoOk)
    return { estado: 'sem-tronco', corrente_mA: 0, tensaoSaida: 0, tensaoEquip: 0, quedaCabo: 0, texto: 'Barreira sem alimentação suficiente no tronco: saídas desligadas.' }
  if (s.curto)
    return {
      estado: 'curto',
      corrente_mA: BARREIRA.correnteCurto_mA,
      tensaoSaida: 0,
      tensaoEquip: 0,
      quedaCabo: 0,
      texto: `Curto no spur: a saída limita a corrente em ${BARREIRA.correnteCurto_mA} mA e o LED vermelho pisca. As outras saídas não percebem.`,
    }
  const demanda = s.consumos_mA.reduce((a, b) => a + b, 0)
  if (demanda === 0)
    return { estado: 'vazia', corrente_mA: 0, tensaoSaida: BARREIRA.tensaoVazio, tensaoEquip: BARREIRA.tensaoVazio, quedaCabo: 0, texto: 'Saída livre: 13 V em vazio.' }
  if (demanda > BARREIRA.correnteMax_mA) {
    const v = Math.max(0, tensaoSaida(BARREIRA.correnteMax_mA) - 3.5)
    return {
      estado: 'sobrecarga',
      corrente_mA: BARREIRA.correnteMax_mA,
      tensaoSaida: v,
      tensaoEquip: Math.max(0, v - (BARREIRA.correnteMax_mA / 1000) * rLaco),
      quedaCabo: (BARREIRA.correnteMax_mA / 1000) * rLaco,
      texto: `Pedem ${demanda} mA, mas a saída só garante ${BARREIRA.correnteMax_mA} mA: entra em limitação, a tensão desaba e os instrumentos reiniciam em ciclo.`,
    }
  }
  const vs = tensaoSaida(demanda)
  const queda = (demanda / 1000) * rLaco
  const ve = vs - queda
  if (ve < TENSAO_MIN_EQUIP)
    return { estado: 'baixa', corrente_mA: demanda, tensaoSaida: vs, tensaoEquip: ve, quedaCabo: queda, texto: `Só ${fmt1(ve)} V no instrumento: abaixo de 9 V ele não opera.` }
  return {
    estado: 'ok',
    corrente_mA: demanda,
    tensaoSaida: vs,
    tensaoEquip: ve,
    quedaCabo: queda,
    texto: `${fmt1(vs)} V na saída com ${demanda} mA; ${fmt1(ve)} V no instrumento. Normal: sobram ${fmt1(ve - TENSAO_MIN_EQUIP)} V acima do mínimo de 9 V.`,
  }
}

/**
 * Corrente que a barreira puxa do tronco (mA). Ela é um conversor: consome potência, não corrente.
 * Se a tensão do tronco cai, a corrente sobe. Calibrado com a folha de dados: ~115 mA a 16 V com 4 × 20 mA
 * e ~241 mA a 16 V com as 4 saídas em curto.
 */
export function correnteTronco_mA(vEntrada: number, correntesSaidas_mA: number[]): number {
  if (vEntrada <= 0) return 0
  const pSaidas = correntesSaidas_mA.reduce((a, i) => a + (BARREIRA.tensaoVazio * i) / 1000, 0)
  const p = BARREIRA.consumoProprio_W + pSaidas / BARREIRA.rendimento
  return (p / vEntrada) * 1000
}

export interface ResultadoTronco {
  /** Tensão nos bornes de entrada da barreira (V). */
  vEntrada: number
  corrente_mA: number
  estado: 'ok' | 'brownout' | 'colapso'
}

/**
 * Tensão na entrada da barreira com o tronco: V = Vfonte − I·R e I = P/V. Resolve V² − Vf·V + R·P = 0.
 * Sem solução real = o tronco não consegue entregar a potência pedida (colapso).
 */
export function resolverTronco(vFonte: number, rLacoTronco: number, correntesSaidas_mA: number[]): ResultadoTronco {
  const pSaidas = correntesSaidas_mA.reduce((a, i) => a + (BARREIRA.tensaoVazio * i) / 1000, 0)
  const p = BARREIRA.consumoProprio_W + pSaidas / BARREIRA.rendimento
  const disc = vFonte * vFonte - 4 * rLacoTronco * p
  if (disc < 0) return { vEntrada: vFonte / 2, corrente_mA: ((vFonte / 2) / rLacoTronco) * 1000, estado: 'colapso' }
  const v = (vFonte + Math.sqrt(disc)) / 2
  const i = (p / v) * 1000
  return { vEntrada: v, corrente_mA: i, estado: v < BARREIRA.troncoBrownout ? 'colapso' : v < BARREIRA.troncoMin ? 'brownout' : 'ok' }
}

/** Faixas para a tensão medida no instrumento atrás da barreira (é normal ser bem menor que no tronco). */
export function classificarTensaoEx(v: number): { faixa: 'bom' | 'atencao' | 'ruim'; texto: string } {
  if (v < TENSAO_MIN_EQUIP) return { faixa: 'ruim', texto: 'Abaixo de 9 V: o instrumento não opera.' }
  if (v < 10) return { faixa: 'atencao', texto: 'Entre 9 e 10 V: opera, mas no limite.' }
  if (v <= 14) return { faixa: 'bom', texto: 'Normal atrás da barreira: 10 a 13 V, conforme o consumo.' }
  return { faixa: 'atencao', texto: 'Acima do esperado para uma saída Ex: confira onde está medindo.' }
}

export function classificarTronco(v: number): { faixa: 'bom' | 'atencao' | 'ruim'; texto: string } {
  if (v < BARREIRA.troncoBrownout) return { faixa: 'ruim', texto: 'Abaixo de 15 V: a barreira desliga as saídas.' }
  if (v < BARREIRA.troncoMin) return { faixa: 'atencao', texto: 'Entre 15 e 16 V: brown-out, fora da faixa garantida.' }
  if (v <= BARREIRA.troncoMax) return { faixa: 'bom', texto: 'Dentro de 16 a 32 V.' }
  return { faixa: 'ruim', texto: 'Acima de 32 V: fora da faixa.' }
}
