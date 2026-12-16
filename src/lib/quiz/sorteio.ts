// Sorteio de valores para as perguntas geradas. Com semente, a sequência é repetível
// (útil nos testes); sem semente, usa Math.random e cada rodada sai diferente.

export interface Sorteio {
  /** Número em [0, 1). */
  real(): number
  /** Número entre min e max, múltiplo de `passo` (padrão: qualquer real). */
  entre(min: number, max: number, passo?: number): number
  /** Inteiro de min a max, inclusive. */
  inteiro(min: number, max: number): number
  /** Um item da lista. */
  item<T>(lista: readonly T[]): T
  /** n itens diferentes da lista (ou todos, se a lista for menor). */
  itens<T>(lista: readonly T[], n: number): T[]
  embaralhar<T>(lista: readonly T[]): T[]
  /** Verdadeiro com probabilidade p. */
  chance(p?: number): boolean
}

/** Gerador mulberry32: pequeno, rápido e bom o bastante para sortear perguntas. */
function mulberry32(semente: number): () => number {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function criarSorteio(semente?: number): Sorteio {
  const real = semente === undefined ? Math.random : mulberry32(semente)
  const inteiro = (min: number, max: number) => min + Math.floor(real() * (max - min + 1))
  const embaralhar = <T>(lista: readonly T[]): T[] => {
    const a = [...lista]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(real() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  return {
    real,
    inteiro,
    entre(min, max, passo) {
      if (!passo) return min + real() * (max - min)
      const n = Math.floor((max - min) / passo + 1e-9)
      // arredonda para tirar o "lixo" de ponto flutuante (0,1 + 0,2...)
      return Number((min + inteiro(0, n) * passo).toFixed(10))
    },
    item: (lista) => lista[Math.floor(real() * lista.length)],
    itens: (lista, n) => embaralhar(lista).slice(0, n),
    embaralhar,
    chance: (p = 0.5) => real() < p,
  }
}
