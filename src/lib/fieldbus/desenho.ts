// Geometria do desenho de blocos FF em SVG (usada por BlocoFF.svelte e por quem liga os blocos).
import { bloco, type BlocoFF } from './blocos'

export const CABECALHO = 20
export const LINHA = 14

export interface GeometriaBloco {
  x: number
  y: number
  largura: number
  altura: number
  entradas: string[]
  saidas: string[]
  /** Ponto de ligação de uma entrada (lado esquerdo). */
  entrada(nome: string): [number, number]
  /** Ponto de ligação de uma saída (lado direito). */
  saida(nome: string): [number, number]
}

/**
 * Calcula a caixa e os pontos de ligação de um bloco.
 * `entradas` e `saidas` permitem mostrar só parte dos conectores do bloco.
 */
export function geometria(
  b: BlocoFF | string,
  x: number,
  y: number,
  largura = 116,
  entradas?: string[],
  saidas?: string[],
): GeometriaBloco {
  const def = typeof b === 'string' ? bloco(b) : b
  const ent = entradas ?? def?.entradas ?? []
  const sai = saidas ?? def?.saidas ?? []
  const linhas = Math.max(ent.length, sai.length, 1)
  const altura = CABECALHO + linhas * LINHA + 6
  const yPorta = (i: number) => y + CABECALHO + 10 + i * LINHA
  return {
    x,
    y,
    largura,
    altura,
    entradas: ent,
    saidas: sai,
    entrada: (nome) => [x, yPorta(Math.max(0, ent.indexOf(nome)))],
    saida: (nome) => [x + largura, yPorta(Math.max(0, sai.indexOf(nome)))],
  }
}

/** Caminho ortogonal entre uma saída e uma entrada (desvia por baixo quando a entrada fica atrás). */
export function caminhoLigacao(de: [number, number], para: [number, number], desvio = 0): string {
  const [x0, y0] = de
  const [x1, y1] = para
  if (x1 - x0 >= 24) {
    const xm = Math.round((x0 + x1) / 2) + desvio
    return `M${x0} ${y0} H${xm} V${y1} H${x1}`
  }
  // Retorno (ex.: BKCAL_OUT da AO voltando para o PID): sai, desce, volta e entra.
  const yb = Math.max(y0, y1) + 26 + desvio
  return `M${x0} ${y0} h12 V${yb} H${x1 - 12} V${y1} H${x1}`
}
