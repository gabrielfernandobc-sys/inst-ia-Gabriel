// Transmissor de pressão HART genérico usado nas simulações dos comunicadores.
// Modelo didático: guarda o que um transmissor real guarda (tag, unidade, range, trims) e
// calcula a variável primária (PV), o percentual da faixa e a corrente de saída.

export type UnidadePressao = 'kPa' | 'bar' | 'mbar' | 'psi' | 'inH2O' | 'mmH2O' | 'kgf/cm2'

/** Quanto vale 1 unidade em kPa */
export const KPA_POR: Record<UnidadePressao, number> = {
  kPa: 1,
  bar: 100,
  mbar: 0.1,
  psi: 6.894757,
  inH2O: 0.249089, // água a 4 °C
  mmH2O: 0.00980665,
  'kgf/cm2': 98.0665,
}
export const UNIDADES: UnidadePressao[] = ['kPa', 'bar', 'mbar', 'psi', 'inH2O', 'mmH2O', 'kgf/cm2']
export const simboloUnidade = (u: UnidadePressao) => (u === 'kgf/cm2' ? 'kgf/cm²' : u)

export type Transferencia = 'linear' | 'raiz'

export interface DispositivoHart {
  tag: string
  tagLongo: string
  descritor: string
  mensagem: string
  data: string
  endereco: number
  unidade: UnidadePressao
  /** Range guardado em kPa: trocar a unidade só muda a exibição, como num transmissor real */
  lrvKpa: number
  urvKpa: number
  /** Limites do sensor e span mínimo, em kPa */
  lslKpa: number
  uslKpa: number
  spanMinKpa: number
  amortecimento: number
  transferencia: Transferencia
  alarme: 'alto' | 'baixo'
  protegido: boolean
  /** Pressão realmente aplicada no sensor (kPa) */
  pressaoKpa: number
  /** Erros do sensor que a calibração (trim) corrige: leitura = pressão · ganho + zero */
  sensorZeroKpa: number
  sensorGanho: number
  /** Erros do conversor D/A: corrente real = comandada + daOffset + daGanho · (comandada − 4) */
  daOffsetMa: number
  daGanho: number
  /** Corrente fixada pelo teste de malha (null = saída segue a PV) */
  correnteFixa: number | null
  temperaturaSensor: number
  /** Último trim inferior (leitura bruta e valor aplicado), usado pelo trim superior */
  trimInferior: { bruto: number; aplicado: number }
}

export function criarHart(): DispositivoHart {
  return {
    tag: 'PT-101',
    tagLongo: 'PT-101 DESCARGA BOMBA B-101A',
    descritor: 'DESCARGA B-101A',
    mensagem: 'CALIBRADO NA OFICINA',
    data: '15/12/2026',
    endereco: 0,
    unidade: 'kPa',
    lrvKpa: 0,
    urvKpa: 250,
    lslKpa: -250,
    uslKpa: 2068,
    spanMinKpa: 20.7,
    amortecimento: 0.4,
    transferencia: 'linear',
    alarme: 'alto',
    protegido: false,
    pressaoKpa: 100,
    sensorZeroKpa: 1.6,
    sensorGanho: 1.004,
    daOffsetMa: 0.045,
    daGanho: -0.002,
    correnteFixa: null,
    temperaturaSensor: 31.4,
    trimInferior: { bruto: 0, aplicado: 0 },
  }
}

export const paraUnidade = (kpa: number, u: UnidadePressao) => kpa / KPA_POR[u]
export const deUnidade = (v: number, u: UnidadePressao) => v * KPA_POR[u]

/** Leitura do sensor (já com os erros de zero e ganho), em kPa */
export const pvKpa = (d: DispositivoHart) => d.pressaoKpa * d.sensorGanho + d.sensorZeroKpa

/** Percentual da faixa (pode passar de 0–100 %), já com a extração de raiz quando configurada */
export function percentual(d: DispositivoHart): number {
  const p = ((pvKpa(d) - d.lrvKpa) / (d.urvKpa - d.lrvKpa)) * 100
  if (d.transferencia === 'linear') return p
  // Raiz quadrada: abaixo de um pequeno corte a saída vai a zero (evita ruído perto de ΔP nulo)
  if (p <= 0.6) return 0
  return Math.sqrt(p / 100) * 100
}

/** Corrente que o transmissor comanda (é o "PV AO" que o comunicador mostra) */
export function saidaComandadaMa(d: DispositivoHart): number {
  if (d.correnteFixa !== null) return d.correnteFixa
  const ma = 4 + (16 * percentual(d)) / 100
  // Saturação típica (NAMUR NE 43): 3,8 a 20,5 mA
  return Math.min(20.5, Math.max(3.8, ma))
}

/** Corrente que circula de verdade na malha (o que o multímetro de referência lê) */
export function saidaRealMa(d: DispositivoHart): number {
  const c = saidaComandadaMa(d)
  return c + d.daOffsetMa + d.daGanho * (c - 4)
}

/** Validação de range, com as mensagens que um transmissor devolve quando recusa o valor */
export function validarRange(d: DispositivoHart, lrvKpa: number, urvKpa: number): { en: string; pt: string } | undefined {
  if (lrvKpa < d.lslKpa - 1e-9) return { en: 'Lower range value too low', pt: 'LRV abaixo do limite inferior do sensor (LSL)' }
  if (urvKpa > d.uslKpa + 1e-9) return { en: 'Upper range value too high', pt: 'URV acima do limite superior do sensor (USL)' }
  if (lrvKpa > d.uslKpa) return { en: 'Lower range value too high', pt: 'LRV acima do limite superior do sensor' }
  if (urvKpa < d.lslKpa) return { en: 'Upper range value too low', pt: 'URV abaixo do limite inferior do sensor' }
  if (Math.abs(urvKpa - lrvKpa) < d.spanMinKpa) return { en: 'Span too small', pt: 'Span menor que o mínimo do sensor' }
  return undefined
}

/** Limite do zero trim: o transmissor recusa corrigir mais que isso (protege contra zerar com pressão aplicada) */
export const limiteZeroTrimKpa = (d: DispositivoHart) => 0.03 * d.uslKpa

/** Zero trim: a pressão aplicada deve ser zero; o transmissor passa a ler zero nessa condição */
export function zeroTrim(d: DispositivoHart): string | undefined {
  const leitura = pvKpa(d)
  if (Math.abs(leitura) > limiteZeroTrimKpa(d)) return 'Leitura muito longe de zero: confira se o sensor está mesmo sem pressão.'
  d.sensorZeroKpa -= leitura
  d.trimInferior = { bruto: d.pressaoKpa, aplicado: 0 }
  return undefined
}

/** Trim de sensor em um ponto: com a pressão conhecida aplicada, corrige o zero (inferior) ou a inclinação (superior).
 *  O transmissor conhece só a leitura bruta do sensor (aqui, pressaoKpa) e o valor que o técnico digitou. */
export function trimSensor(d: DispositivoHart, ponto: 'inferior' | 'superior', aplicadoKpa: number): string | undefined {
  const leitura = pvKpa(d)
  if (Math.abs(leitura - aplicadoKpa) > 0.1 * d.uslKpa) return 'Diferença grande demais entre a leitura e o valor informado.'
  const bruto = d.pressaoKpa
  if (ponto === 'inferior') {
    d.sensorZeroKpa += aplicadoKpa - leitura
    d.trimInferior = { bruto, aplicado: aplicadoKpa }
    return undefined
  }
  const inf = d.trimInferior
  if (Math.abs(bruto - inf.bruto) < d.spanMinKpa) return 'Pontos inferior e superior muito próximos: aplique uma pressão alta.'
  d.sensorGanho = (aplicadoKpa - inf.aplicado) / (bruto - inf.bruto)
  d.sensorZeroKpa = inf.aplicado - inf.bruto * d.sensorGanho
  return undefined
}

/** Trim do D/A num ponto (4 ou 20 mA), a partir do que o multímetro de referência leu */
export function trimDa(d: DispositivoHart, ponto: 4 | 20, lidoMa: number) {
  const desvio = lidoMa - ponto
  if (ponto === 4) d.daOffsetMa -= desvio
  else d.daGanho -= desvio / 16
}

export const fmt = (v: number, casas = 2) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: false })
export const fmtEn = (v: number, casas = 2) => v.toFixed(casas)
