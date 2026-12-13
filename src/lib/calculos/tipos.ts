// Tipos das calculadoras da aba Cálculos.
import type { Dimensao } from './unidades'

export type Grandeza = 'nivel' | 'vazao' | 'pressao' | 'temperatura' | 'analisadores' | 'sinais'

export interface EntradaNumero {
  tipo?: 'numero'
  id: string
  rotulo: string
  dim: Dimensao
  /** Unidade inicial (id em UNIDADES[dim]) */
  unidade: string
  /** Valor inicial, na unidade inicial */
  padrao: number
  dica?: string
  /** Limites no SI (validação) */
  min?: number
  max?: number
  /** Só aparece quando a condição é verdadeira */
  se?: (o: Opcoes) => boolean
}

export interface EntradaOpcao {
  tipo: 'opcao'
  id: string
  rotulo: string
  opcoes: { valor: string; rotulo: string }[]
  padrao: string
  dica?: string
  se?: (o: Opcoes) => boolean
}

export type Entrada = EntradaNumero | EntradaOpcao

/** Valores numéricos já convertidos para o SI */
export type Valores = Record<string, number>
export type Opcoes = Record<string, string>

export interface Resultado {
  rotulo: string
  /** Valor no SI */
  valor: number
  dim: Dimensao
  /** Unidade em que aparece primeiro */
  unidade: string
  destaque?: boolean
  casas?: number
  /** Texto curto embaixo do valor */
  nota?: string
  /** Não deixa trocar a unidade (conversor) */
  fixo?: boolean
}

export interface Passo {
  titulo: string
  formula: string
  conta: string
}

/** Contador animado: vai de `de` até `ate` enquanto a animação corre (valores já na unidade mostrada). */
export interface Mostrador {
  rotulo: string
  de: number
  ate: number
  unidade: string
  casas?: number
  /** Como o valor acompanha o progresso t (0→1) da animação */
  curva?: 'linear' | 'quadrado' | 'raiz'
  /** Função exata do valor em t (substitui de/ate/curva quando a relação não é simples) */
  valor?: (t: number) => number
  /** Mostra barra de 4–20 mA ou similar */
  barra?: [number, number]
}

export type VarTanque =
  | 'dp'
  | 'selo-duplo'
  | 'selo-simples'
  | 'interface'
  | 'borbulhador'
  | 'radar'
  | 'onda-guiada'
  | 'ultrassom'
  | 'laser'
  | 'capacitivo'
  | 'deslocador'
  | 'boia'
  | 'pesagem'
  | 'radiometrico'

export interface CenaTanque {
  tipo: 'tanque'
  variante: VarTanque
  /** Altura do tanque desenhado, m */
  altura: number
  /** Nível (ou interface) em 0% e 100%, m acima do fundo desenhado */
  nivelDe: number
  nivelAte: number
  /** Para interface: nível total fixo (m) */
  topo?: number
  tomadaAlta?: number
  tomadaBaixa?: number
  /** Elevação do transmissor (m, pode ser negativa: abaixo do fundo) */
  tx?: number
  pernaBaixa?: 'atm' | 'seca' | 'molhada' | 'capilar'
  pernaAlta?: 'processo' | 'selagem' | 'capilar'
  /** Ponta do tubo (borbulhador), comprimento da sonda/deslocador etc., m acima do fundo */
  ponta?: number
  /** Zona morta abaixo do sensor (radar/ultrassom), m */
  zonaMorta?: number
}

export type VarTubo =
  | 'orificio'
  | 'venturi'
  | 'bocal'
  | 'pitot'
  | 'magnetico'
  | 'vortex'
  | 'turbina'
  | 'ultrassom'
  | 'coriolis'
  | 'deslocamento'
  | 'vertedouro'
  | 'compensacao'

export interface CenaTubo {
  tipo: 'tubo'
  variante: VarTubo
  /** β = d/D (elementos deprimogênios) */
  beta?: number
}

export interface CenaTermica {
  tipo: 'termica'
  variante: 'termopar' | 'rtd' | 'ntc' | 'pirometro'
  /** Temperatura no início e no fim da animação, °C */
  de: number
  ate: number
  fios?: 2 | 3 | 4
}

export interface CenaPressao {
  tipo: 'pressao'
  variante: 'coluna-u' | 'inclinado' | 'tomada' | 'manometro' | 'absoluta'
  /** Posição final do ponteiro/coluna, 0–1 */
  fracao?: number
  /** Tomada acima (+) ou abaixo (−) do transmissor, só para desenhar */
  sentido?: 1 | -1
}

export interface CenaAnalisador {
  tipo: 'analisador'
  variante: 'ph' | 'condutividade' | 'zirconia' | 'gas' | 'umidade' | 'calibracao'
}

export interface CenaMalha {
  tipo: 'malha'
  variante: 'escala' | 'carga' | 'calibracao'
}

export type Cena = CenaTanque | CenaTubo | CenaTermica | CenaPressao | CenaAnalisador | CenaMalha

export interface Tabela {
  titulo: string
  colunas: string[]
  linhas: string[][]
}

export interface Saida {
  resultados: Resultado[]
  passos: Passo[]
  avisos: string[]
  cena: Cena
  mostradores: Mostrador[]
  /** O que o controle deslizante varia depois da animação (ex.: "Nível") */
  varia?: string
  tabela?: Tabela
  /** Sem cena animada (ex.: conversor) */
  semAnimacao?: boolean
}

export interface Calculadora {
  id: string
  grandeza: Grandeza
  /** Tecnologia de medição (agrupa as calculadoras na lista) */
  tecnologia: string
  /** Tipo/variante dentro da tecnologia */
  tipo: string
  resumo: string
  entradas: Entrada[]
  /** Hipóteses e limites do cálculo, mostrados junto do resultado */
  hipoteses: string[]
  norma?: string
  calcular: (v: Valores, o: Opcoes) => Saida
}

export const GRANDEZAS: { id: Grandeza; nome: string; resumo: string }[] = [
  { id: 'nivel', nome: 'Nível', resumo: 'Range de DP, selo remoto, interface, radar, deslocador e mais' },
  { id: 'vazao', nome: 'Vazão', resumo: 'Placa de orifício, Venturi, magnético, Coriolis, vórtex e mais' },
  { id: 'pressao', nome: 'Pressão', resumo: 'Correção de coluna, manômetro de coluna, escala, absoluta' },
  { id: 'temperatura', nome: 'Temperatura', resumo: 'Termopar, RTD, termistor, pirômetro e range de transmissor' },
  { id: 'analisadores', nome: 'Analisadores', resumo: 'pH, condutividade, O₂ por zircônia, ppm, umidade' },
  { id: 'sinais', nome: 'Sinais e calibração', resumo: '4–20 mA, raiz quadrada, carga da malha, erro de calibração' },
]
