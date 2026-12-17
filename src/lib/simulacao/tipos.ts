// Modelo de dados do editor de diagramas (aba Simulações).
// Um diagrama é uma lista de peças (equipamentos e instrumentos) e de ligações entre portas.

export type TipoPeca =
  | 'entrada'
  | 'saida'
  | 'bomba'
  | 'tanque'
  | 'trocador'
  | 'valvula-controle'
  | 'valvula-manual'
  | 'placa'
  | 'transmissor'
  | 'controlador'
  | 'indicador'

/** Variável medida, pela primeira letra da ISA 5.1. */
export type Variavel = 'F' | 'L' | 'P' | 'T'

/** Lado para onde a porta "sai" da peça: esquerda, direita, cima, baixo. */
export type Direcao = 'e' | 'd' | 'c' | 'b'

/**
 * p-in / p-out: entrada e saída de processo (tubulação).
 * tomada: ponto onde um transmissor pode medir a peça.
 * mede: a "tomada de impulso" do transmissor.
 * s-in / s-out: sinal de instrumento. sp: set point remoto (cascata).
 */
export type TipoPorta = 'p-in' | 'p-out' | 'tomada' | 'mede' | 's-in' | 's-out' | 'sp'

export interface Porta {
  id: string
  tipo: TipoPorta
  x: number
  y: number
  dir: Direcao
}

export type TipoLigacao = 'processo' | 'tomada' | 'sinal'
export type MeioSinal = 'eletrico' | 'pneumatico' | 'dados'

export interface Peca {
  id: string
  tipo: TipoPeca
  x: number
  y: number
  /** Nome livre (equipamentos), ex.: "Das bombas P-101". */
  nome?: string
  /** Número da malha (instrumentos), ex.: "101". */
  numero?: string
  /** Transmissor e indicador: variável medida. */
  variavel?: Variavel
  /** Transmissor: HART sobre 4–20 mA (padrão) ou FOUNDATION Fieldbus H1. */
  protocolo?: 'hart' | 'ff'
  /** Entrada: pressão de alimentação (bar) e temperatura (°C). */
  pressao?: number
  temperatura?: number
  /** Entrada de vapor (cor da linha e temperatura alta). */
  vapor?: boolean
  /** Válvula manual: abertura em %. */
  abertura?: number
  /** Bomba ligada. */
  ligada?: boolean
  /** Válvula de controle: posição de falha (sem sinal ou sem ar). */
  falha?: 'fecha' | 'abre'
  /** Tanque: nível inicial em %. */
  nivelInicial?: number
  /** Controlador. */
  sp?: number
  kp?: number
  ti?: number
  td?: number
  acao?: 'reversa' | 'direta'
  auto?: boolean
  mvManual?: number
  /** Controlador: no SDCD (sala de controle) ou controlador de campo. */
  local?: 'sdcd' | 'campo'
  /** Peça que faz parte do enunciado de um desafio: não pode ser apagada. */
  fixa?: boolean
}

export interface Ligacao {
  id: string
  de: string
  portaDe: string
  para: string
  portaPara: string
  tipo: TipoLigacao
  meio?: MeioSinal
  fixa?: boolean
}

export interface Diagrama {
  pecas: Peca[]
  ligacoes: Ligacao[]
}
