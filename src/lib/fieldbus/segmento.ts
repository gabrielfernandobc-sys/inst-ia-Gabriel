// Projeto de segmento FF H1 (IEC 61158-2 / guia de engenharia FF AG-181): tensão no último equipamento,
// comprimento total, limite de spur e quantidade de equipamentos.

export type TipoCabo = 'A' | 'B' | 'C' | 'D'

export const CABOS: Record<TipoCabo, { nome: string; descricao: string; ohmKm: number; maxM: number }> = {
  A: { nome: 'Tipo A', descricao: 'Par trançado blindado, 18 AWG (0,8 mm²). O cabo FF de projeto.', ohmKm: 22, maxM: 1900 },
  B: { nome: 'Tipo B', descricao: 'Multipar com blindagem geral, 22 AWG (0,32 mm²).', ohmKm: 56, maxM: 1200 },
  C: { nome: 'Tipo C', descricao: 'Multipar sem blindagem, 26 AWG (0,13 mm²).', ohmKm: 132, maxM: 400 },
  D: { nome: 'Tipo D', descricao: 'Multicondutor sem par trançado e sem blindagem, 16 AWG (1,25 mm²).', ohmKm: 20, maxM: 200 },
}

/** Tabela de comprimento máximo de spur (um equipamento por spur), em metros. */
export const TABELA_SPUR: { ate: number; maxM: number }[] = [
  { ate: 12, maxM: 120 },
  { ate: 14, maxM: 90 },
  { ate: 18, maxM: 60 },
  { ate: 24, maxM: 30 },
  { ate: 32, maxM: 1 },
]

export const MAX_EQUIPAMENTOS = 32
export const TENSAO_MIN = 9
export const TENSAO_MAX = 32

export function spurMaximo(nEquip: number): number {
  for (const l of TABELA_SPUR) if (nEquip <= l.ate) return l.maxM
  return 0
}

export interface ProjetoSegmento {
  /** Tensão na saída do condicionador de energia (V). */
  tensaoFonte: number
  /** Corrente máxima do condicionador (mA). */
  correnteFonte_mA: number
  /** Consumo de cada equipamento (mA). */
  correnteEquip_mA: number
  nEquip: number
  /** Do condicionador até a caixa de junção (m). */
  tronco_m: number
  /** Spur mais longo (m). */
  spur_m: number
  cabo: TipoCabo
}

export type Gravidade = 'erro' | 'alerta' | 'ok'

export interface Achado {
  gravidade: Gravidade
  texto: string
}

export interface ResultadoSegmento {
  comprimentoTotal_m: number
  comprimentoMax_m: number
  spurMax_m: number
  correnteTotal_mA: number
  quedaTronco_V: number
  quedaSpur_V: number
  /** Tensão nos bornes do equipamento no fim do spur mais longo. */
  tensaoUltimo_V: number
  achados: Achado[]
  ok: boolean
}

const r2 = (x: number) => Math.round(x * 100) / 100

/**
 * Modelo "pé de galinha": todos os equipamentos na caixa de junção no fim do tronco.
 * Queda no tronco = corrente total × resistência de laço (ida e volta); no spur, só a corrente do equipamento.
 */
export function analisarSegmento(p: ProjetoSegmento): ResultadoSegmento {
  const cabo = CABOS[p.cabo]
  const rLacoKm = (2 * cabo.ohmKm) / 1000 // Ω por metro de cabo (dois condutores)
  const iTotal = p.nEquip * p.correnteEquip_mA
  const quedaTronco = (iTotal / 1000) * rLacoKm * p.tronco_m
  const quedaSpur = (p.correnteEquip_mA / 1000) * rLacoKm * p.spur_m
  const vUltimo = p.tensaoFonte - quedaTronco - quedaSpur
  const total = p.tronco_m + p.nEquip * p.spur_m
  const spurMax = spurMaximo(p.nEquip)
  const achados: Achado[] = []

  if (p.nEquip > MAX_EQUIPAMENTOS) achados.push({ gravidade: 'erro', texto: `Máximo de ${MAX_EQUIPAMENTOS} equipamentos por segmento.` })
  if (iTotal > p.correnteFonte_mA)
    achados.push({ gravidade: 'erro', texto: `Consumo de ${iTotal} mA passa do limite do condicionador (${p.correnteFonte_mA} mA).` })
  if (vUltimo < TENSAO_MIN)
    achados.push({
      gravidade: 'erro',
      texto: `Só ${r2(vUltimo).toLocaleString('pt-BR')} V no último equipamento: abaixo de ${TENSAO_MIN} V ele desliga ou cai da live list.`,
    })
  else if (vUltimo < 11)
    achados.push({ gravidade: 'alerta', texto: 'Tensão acima de 9 V, mas com pouca folga para ampliar o segmento ou para cabo mais longo.' })
  if (total > cabo.maxM)
    achados.push({
      gravidade: 'erro',
      texto: `Cabo total (tronco + spurs) de ${Math.round(total)} m passa de ${cabo.maxM} m para o ${cabo.nome}.`,
    })
  if (p.spur_m > spurMax)
    achados.push({
      gravidade: 'erro',
      texto: `Com ${p.nEquip} equipamentos, cada spur pode ter no máximo ${spurMax} m (está com ${p.spur_m} m).`,
    })
  if (p.nEquip > 12 && p.nEquip <= MAX_EQUIPAMENTOS)
    achados.push({
      gravidade: 'alerta',
      texto: 'Mais de 12 equipamentos: o macrociclo de 1 s fica apertado e uma falha derruba muita coisa. Na prática, refinarias usam 8 a 12 por segmento.',
    })
  if (!achados.some((a) => a.gravidade !== 'ok'))
    achados.push({ gravidade: 'ok', texto: 'Segmento dentro dos limites de tensão, comprimento e spur.' })

  return {
    comprimentoTotal_m: total,
    comprimentoMax_m: cabo.maxM,
    spurMax_m: spurMax,
    correnteTotal_mA: iTotal,
    quedaTronco_V: quedaTronco,
    quedaSpur_V: quedaSpur,
    tensaoUltimo_V: vUltimo,
    achados,
    ok: !achados.some((a) => a.gravidade === 'erro'),
  }
}

/**
 * Amplitude do sinal (mV pico a pico) que um equipamento produz no barramento, em função do número
 * de terminadores e da alimentação. O equipamento varia a corrente; a tensão aparece sobre a impedância
 * vista pelo barramento: dois terminadores de 100 Ω em paralelo = 50 Ω.
 */
export function amplitudeSinal(terminadores: number, condicionador = true, base_mV = 600): number {
  if (!condicionador) return Math.round(base_mV * 0.08) // fonte comum: baixa impedância "come" o sinal
  if (terminadores <= 0) return Math.round(base_mV * 3) // sem carga: sinal alto e cheio de reflexões
  // impedância = 100 Ω / n; referência (2 terminadores) = 50 Ω
  return Math.round(base_mV * (2 / terminadores))
}
