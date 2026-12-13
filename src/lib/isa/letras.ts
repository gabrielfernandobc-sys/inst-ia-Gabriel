// Letras de identificação no estilo da ISA 5.1, com significados resumidos em palavras próprias.
// Não é a tabela da norma: é um guia didático das letras mais usadas em refinaria.
// Algumas letras são "de livre escolha do usuário": cada projeto define o significado
// na sua legenda (folha de simbologia), e é lá que o técnico deve conferir.

export const PRIMEIRA_LETRA: Record<string, string> = {
  A: 'Análise (composição ou propriedade do fluido: O₂, H₂S, pH...)',
  B: 'Chama de queimador',
  C: 'Livre escolha (muito usada para condutividade)',
  D: 'Livre escolha (ex.: densidade)',
  E: 'Tensão elétrica',
  F: 'Vazão',
  G: 'Livre escolha',
  H: 'Acionamento manual',
  I: 'Corrente elétrica',
  J: 'Potência',
  K: 'Tempo ou programação',
  L: 'Nível',
  M: 'Livre escolha (ex.: umidade)',
  N: 'Livre escolha',
  O: 'Livre escolha',
  P: 'Pressão',
  Q: 'Quantidade',
  R: 'Radiação',
  S: 'Velocidade ou frequência',
  T: 'Temperatura',
  U: 'Multivariável (várias variáveis ao mesmo tempo)',
  V: 'Vibração',
  W: 'Peso ou força',
  X: 'Não classificada (definida na nota do desenho)',
  Y: 'Evento, estado ou presença',
  Z: 'Posição ou dimensão',
}

/** Modificadores que vêm logo depois da primeira letra e mudam a variável. */
export const MODIFICADOR_VARIAVEL: Record<string, string> = {
  D: 'Diferencial (diferença entre dois pontos)',
  F: 'Razão (relação entre duas grandezas)',
  J: 'Varredura (vários pontos lidos em sequência)',
  K: 'Taxa de variação no tempo',
  M: 'Momentâneo',
  Q: 'Integral ou totalização',
  S: 'Segurança (dispositivo de proteção, como a PSV)',
  X: 'Não classificado',
}

/** Letras sucessivas: o que o instrumento faz com a variável. */
export const FUNCAO: Record<string, string> = {
  A: 'Alarme',
  C: 'Controle',
  E: 'Elemento primário (o sensor em contato com o processo)',
  G: 'Visor ou indicador local sem escala (ex.: visor de nível)',
  I: 'Indicação',
  K: 'Estação de controle (manual/automático)',
  L: 'Lâmpada piloto',
  O: 'Orifício de restrição',
  P: 'Ponto de teste ou tomada',
  Q: 'Totalização',
  R: 'Registro',
  S: 'Chave (contato que muda de estado num ponto ajustado)',
  T: 'Transmissão (envia o sinal da medição)',
  U: 'Multifunção',
  V: 'Válvula ou elemento final de controle',
  W: 'Poço ou sonda (ex.: poço termométrico)',
  X: 'Não classificada',
  Y: 'Relé, conversor ou função de cálculo (ex.: conversor I/P)',
  Z: 'Atuador ou elemento final não classificado',
}

/** Modificadores de função: indicam o limite de um alarme ou chave. */
export const MODIFICADOR_FUNCAO: Record<string, string> = {
  H: 'Alto',
  HH: 'Muito alto',
  L: 'Baixo',
  LL: 'Muito baixo',
  M: 'Médio ou intermediário',
}

export type PapelLetra = 'variavel' | 'modificador-variavel' | 'funcao' | 'modificador-funcao'

export interface LetraExplicada {
  letra: string
  papel: PapelLetra
  significado: string
}

export const ROTULO_PAPEL: Record<PapelLetra, string> = {
  variavel: 'Variável medida',
  'modificador-variavel': 'Modificador da variável',
  funcao: 'Função',
  'modificador-funcao': 'Modificador da função',
}

/**
 * Decompõe as letras de um tag. `modificadores` diz quantas letras depois da primeira
 * modificam a variável (ex.: PDT tem 1, o D). H e L depois de A (alarme) ou S (chave)
 * são lidos como limite (alto/baixo), não como função.
 */
export function explicarLetras(letras: string, modificadores = 0): LetraExplicada[] {
  const r: LetraExplicada[] = []
  const v = letras[0]
  r.push({ letra: v, papel: 'variavel', significado: PRIMEIRA_LETRA[v] ?? '?' })
  let i = 1
  for (; i <= modificadores && i < letras.length; i++) {
    const l = letras[i]
    r.push({ letra: l, papel: 'modificador-variavel', significado: MODIFICADOR_VARIAVEL[l] ?? '?' })
  }
  let anterior = ''
  while (i < letras.length) {
    const l = letras[i]
    const dupla = letras.slice(i, i + 2)
    const limita = anterior === 'A' || anterior === 'S' || anterior === 'limite'
    if (limita && (dupla === 'HH' || dupla === 'LL')) {
      r.push({ letra: dupla, papel: 'modificador-funcao', significado: MODIFICADOR_FUNCAO[dupla] })
      i += 2
      anterior = 'limite'
      continue
    }
    if (limita && (l === 'H' || l === 'L' || l === 'M')) {
      r.push({ letra: l, papel: 'modificador-funcao', significado: MODIFICADOR_FUNCAO[l] })
      anterior = 'limite'
    } else {
      r.push({ letra: l, papel: 'funcao', significado: FUNCAO[l] ?? '?' })
      anterior = l
    }
    i++
  }
  return r
}

/**
 * Palpite de quantas letras modificam a variável, para tags digitados livremente.
 * D, F, Q, K, J e M na segunda posição costumam ser modificadores. O S só é lido como
 * "segurança" quando vem antes de V ou E (PSV, PSE); senão é a função "chave" (PSH, LSLL).
 */
export function detectarModificadores(letras: string): number {
  const l = letras.toUpperCase()
  if (l.length < 3) return 0
  const segunda = l[1]
  if ('DFQKJM'.includes(segunda)) return 1
  if (segunda === 'S' && (l[2] === 'V' || l[2] === 'E')) return 1
  return 0
}
