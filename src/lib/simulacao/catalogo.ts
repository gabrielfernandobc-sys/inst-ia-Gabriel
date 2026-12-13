// Catálogo do "almoxarifado": cada tipo de peça, suas portas, tamanho e textos de ajuda.
import type { Peca, Porta, TipoPeca, Variavel } from './tipos'

export type Categoria = 'equipamento' | 'linha' | 'instrumento'

export interface ItemCatalogo {
  tipo: TipoPeca
  rotulo: string
  categoria: Categoria
  /** O que a peça faz, em uma frase (aparece no almoxarifado e no painel). */
  ajuda: string
  /** Caixa de toque: largura e altura em unidades do desenho. */
  w: number
  h: number
  portas: Porta[]
  /** Propriedades iniciais ao tirar do almoxarifado. */
  padrao: Partial<Peca>
}

const p = (id: string, tipo: Porta['tipo'], x: number, y: number, dir: Porta['dir']): Porta => ({ id, tipo, x, y, dir })

export const CATALOGO: Record<TipoPeca, ItemCatalogo> = {
  entrada: {
    tipo: 'entrada',
    rotulo: 'Entrada de processo',
    categoria: 'equipamento',
    ajuda: 'De onde vem o fluido: outra unidade, um coletor ou a descarga de bombas. Tem pressão de alimentação.',
    w: 64,
    h: 34,
    portas: [p('out', 'p-out', 32, 0, 'd'), p('tomada', 'tomada', 0, -15, 'c')],
    padrao: { nome: 'Carga', pressao: 6, temperatura: 30 },
  },
  saida: {
    tipo: 'saida',
    rotulo: 'Saída de processo',
    categoria: 'equipamento',
    ajuda: 'Para onde o fluido vai: outra unidade ou um tanque de destino, à pressão atmosférica.',
    w: 64,
    h: 34,
    portas: [p('in', 'p-in', -32, 0, 'e'), p('tomada', 'tomada', 0, -15, 'c')],
    padrao: { nome: 'Para a unidade' },
  },
  bomba: {
    tipo: 'bomba',
    rotulo: 'Bomba centrífuga',
    categoria: 'equipamento',
    ajuda: 'Dá pressão ao fluido. Ligada, soma cerca de 5 bar; desligada, quase não deixa passar.',
    w: 48,
    h: 48,
    portas: [p('in', 'p-in', -20, 0, 'e'), p('out', 'p-out', 20, -12, 'd'), p('tomada', 'tomada', 0, -20, 'c')],
    padrao: { nome: 'P-101', ligada: true },
  },
  tanque: {
    tipo: 'tanque',
    rotulo: 'Tanque / vaso',
    categoria: 'equipamento',
    ajuda: 'Acumula fluido. O nível sobe quando entra mais do que sai e é ele que dá pressão para escoar por gravidade.',
    w: 70,
    h: 92,
    portas: [p('in', 'p-in', -14, -44, 'c'), p('out', 'p-out', 32, 28, 'd'), p('tomada', 'tomada', -32, 8, 'e')],
    padrao: { nome: 'V-101', nivelInicial: 30 },
  },
  trocador: {
    tipo: 'trocador',
    rotulo: 'Trocador de calor',
    categoria: 'equipamento',
    ajuda: 'O produto passa pelos tubos (esquerda → direita) e o vapor pelo casco (cima → baixo), aquecendo o produto.',
    w: 52,
    h: 52,
    portas: [
      p('in', 'p-in', -22, 0, 'e'),
      p('out', 'p-out', 22, 0, 'd'),
      p('casco-in', 'p-in', 0, -22, 'c'),
      p('casco-out', 'p-out', 0, 22, 'b'),
      p('tomada', 'tomada', 17, -15, 'c'),
    ],
    padrao: { nome: 'E-101' },
  },
  'valvula-controle': {
    tipo: 'valvula-controle',
    rotulo: 'Válvula de controle',
    categoria: 'linha',
    ajuda: 'Elemento final: abre e fecha conforme o sinal do controlador. Sem sinal, vai para a posição de falha.',
    w: 40,
    h: 48,
    portas: [p('in', 'p-in', -14, 0, 'e'), p('out', 'p-out', 14, 0, 'd'), p('sinal', 's-in', 0, -28, 'c')],
    padrao: { falha: 'fecha' },
  },
  'valvula-manual': {
    tipo: 'valvula-manual',
    rotulo: 'Válvula manual',
    categoria: 'linha',
    ajuda: 'Operada à mão pelo volante. Na simulação, use-a para criar perturbações ou bloquear a linha.',
    w: 40,
    h: 40,
    portas: [p('in', 'p-in', -14, 0, 'e'), p('out', 'p-out', 14, 0, 'd'), p('tomada', 'tomada', 0, 9, 'b')],
    padrao: { abertura: 100 },
  },
  placa: {
    tipo: 'placa',
    rotulo: 'Placa de orifício',
    categoria: 'linha',
    ajuda: 'Elemento primário de vazão: cria uma pressão diferencial que o transmissor de vazão (FT) lê.',
    w: 32,
    h: 36,
    portas: [p('in', 'p-in', -10, 0, 'e'), p('out', 'p-out', 10, 0, 'd'), p('tomada', 'tomada', 0, -13, 'c')],
    padrao: {},
  },
  transmissor: {
    tipo: 'transmissor',
    rotulo: 'Transmissor',
    categoria: 'instrumento',
    ajuda: 'Mede a variável no processo (vazão, nível, pressão ou temperatura) e envia um sinal 4–20 mA.',
    w: 44,
    h: 44,
    portas: [p('mede', 'mede', 0, 19, 'b'), p('sinal', 's-out', 19, 0, 'd')],
    padrao: { variavel: 'F' },
  },
  controlador: {
    tipo: 'controlador',
    rotulo: 'Controlador PID',
    categoria: 'instrumento',
    ajuda: 'Compara a medição (PV) com o set point (SP) e calcula a saída (MV) que vai para a válvula.',
    w: 44,
    h: 44,
    portas: [p('pv', 's-in', -21, 0, 'e'), p('mv', 's-out', 21, 0, 'd'), p('sp', 'sp', 0, -21, 'c')],
    padrao: { sp: 50, kp: 0.8, ti: 8, td: 0, acao: 'reversa', auto: true, mvManual: 50, local: 'sdcd' },
  },
  indicador: {
    tipo: 'indicador',
    rotulo: 'Indicador',
    categoria: 'instrumento',
    ajuda: 'Só mostra o valor ao operador, sem controlar nada. Recebe o sinal de um transmissor.',
    w: 44,
    h: 44,
    portas: [p('pv', 's-in', -19, 0, 'e')],
    padrao: { local: 'sdcd' },
  },
}

export const ORDEM_ALMOXARIFADO: TipoPeca[] = [
  'entrada',
  'saida',
  'bomba',
  'tanque',
  'trocador',
  'valvula-controle',
  'valvula-manual',
  'placa',
  'transmissor',
  'controlador',
  'indicador',
]

export const ROTULO_VARIAVEL: Record<Variavel, string> = {
  F: 'Vazão',
  L: 'Nível',
  P: 'Pressão',
  T: 'Temperatura',
}

/** Faixa calibrada de cada variável (para % do sinal) e unidade de engenharia. */
export const FAIXA: Record<Variavel, { min: number; max: number; unidade: string; casas: number }> = {
  F: { min: 0, max: 100, unidade: 'm³/h', casas: 1 },
  L: { min: 0, max: 100, unidade: '%', casas: 1 },
  P: { min: 0, max: 10, unidade: 'bar', casas: 2 },
  T: { min: 0, max: 200, unidade: '°C', casas: 1 },
}

/** Sintonia inicial típica por variável (ganho, tempo integral em s) e SP sugerido. */
export const SINTONIA_TIPICA: Record<Variavel, { kp: number; ti: number; sp: number }> = {
  F: { kp: 0.4, ti: 2.5, sp: 50 },
  L: { kp: 2, ti: 40, sp: 50 },
  P: { kp: 0.4, ti: 2.5, sp: 3 },
  T: { kp: 1.2, ti: 12, sp: 100 },
}

export function porta(peca: Peca, id: string): Porta | undefined {
  return CATALOGO[peca.tipo].portas.find((q) => q.id === id)
}

export function ehInstrumento(tipo: TipoPeca) {
  return CATALOGO[tipo].categoria === 'instrumento'
}
