// Tipos do exercício "Monte a malha": o aluno coloca os instrumentos nos lugares certos da planta
// e depois liga os sinais entre eles. Cada módulo descreve o seu exercício com estes tipos.
import type { LocalInstrumento, TipoFuncao, TipoSinal } from '../isa/tipos'

export interface PecaMalha {
  id: string
  /** Nome mostrado no almoxarifado. */
  nome: string
  tipo: 'balao' | 'valvula' | 'placa'
  letras?: string
  numero?: string
  local?: LocalInstrumento
  funcao?: TipoFuncao
  /** Válvula liga-desliga (bloqueio), em vez de válvula de controle. */
  onoff?: boolean
}

export interface PosicaoMalha {
  id: string
  x: number
  y: number
  /** id da peça que vai aqui. */
  pede: string
  /** Dica mostrada quando o aluno toca na posição vazia. */
  dica: string
  /** Peça já instalada no começo (o aluno não precisa colocar). */
  fixa?: boolean
}

export interface LigacaoMalha {
  de: string
  para: string
  tipo?: TipoSinal
  /** Pontos intermediários do traçado. */
  via?: [number, number][]
}

export interface DesenhoProcesso {
  /** Linhas de processo (tubulação). */
  tubos: [number, number, number, number][]
  /** Retângulos de equipamentos (vasos, fornos). */
  equipamentos?: { x: number; y: number; w: number; h: number; rotulo?: string; nivel?: number }[]
  /** Textos soltos (nome de linhas, origem e destino). */
  rotulos?: { x: number; y: number; txt: string; ancora?: 'start' | 'middle' | 'end' }[]
  /** Tomadas de impulso (linha fina do processo ao instrumento). */
  tomadas?: [number, number, number, number][]
}

export interface ExercicioMalha {
  titulo: string
  largura: number
  altura: number
  processo: DesenhoProcesso
  pecas: PecaMalha[]
  posicoes: PosicaoMalha[]
  ligacoes: LigacaoMalha[]
  /** Texto exibido quando a malha fica pronta. */
  final: string
}
