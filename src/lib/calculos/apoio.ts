// Funções de apoio compartilhadas pelas calculadoras.
import type { Mostrador, Tabela } from './tipos'
import { deSI, fmt, num, unidade, type Dimensao } from './unidades'

/** Corrente 4–20 mA para uma fração 0–1 da faixa */
export const mA = (fracao: number) => 4 + 16 * fracao

/** Classificação da faixa calibrada (ISA 51.1) */
export function tipoDeZero(lrv: number, urv: number): string {
  const eps = Math.abs(urv - lrv) * 1e-9
  if (Math.abs(lrv) <= eps) return 'zero vivo (LRV = 0)'
  if (lrv > 0 && urv > 0) return 'zero suprimido (LRV acima de zero)'
  if (lrv < 0 && urv > 0) return 'zero elevado (LRV abaixo de zero)'
  if (lrv < 0 && urv <= 0) return 'zero elevado: faixa toda negativa'
  return 'faixa invertida'
}

/** Tabela % da faixa → variável → sinal, linear */
export function tabelaFaixa(
  titulo: string,
  rotuloVar: string,
  varDe: number,
  varAte: number,
  dimVar: Dimensao,
  unVar: string,
  rotuloSinal: string,
  sinalDe: number,
  sinalAte: number,
  dimSinal: Dimensao,
  unSinal: string,
): Tabela {
  const linhas = [0, 25, 50, 75, 100].map((p) => {
    const f = p / 100
    return [
      `${p}%`,
      fmt(varDe + (varAte - varDe) * f, dimVar, unVar),
      fmt(sinalDe + (sinalAte - sinalDe) * f, dimSinal, unSinal),
      `${num(mA(f), 2)} mA`,
    ]
  })
  return { titulo, colunas: ['Faixa', rotuloVar, rotuloSinal, 'Saída'], linhas }
}

/** Mostrador em uma unidade a partir de valores SI */
export function mostrador(
  rotulo: string,
  deSIv: number,
  ateSIv: number,
  dim: Dimensao,
  un: string,
  extra: Partial<Mostrador> = {},
): Mostrador {
  return { rotulo, de: deSI(deSIv, dim, un), ate: deSI(ateSIv, dim, un), unidade: unidade(dim, un).simbolo, ...extra }
}

export const mostradorMA = (de = 4, ate = 20, curva: Mostrador['curva'] = 'linear'): Mostrador => ({
  rotulo: 'Saída do transmissor',
  de,
  ate,
  unidade: 'mA',
  casas: 2,
  curva,
  barra: [4, 20],
})

/** Bisseção simples para inverter funções monotônicas */
export function bissecao(f: (x: number) => number, alvo: number, a: number, b: number, iter = 200): number {
  let fa = f(a) - alvo
  for (let i = 0; i < iter; i++) {
    const m = (a + b) / 2
    const fm = f(m) - alvo
    if (Math.abs(b - a) < 1e-12 * Math.max(1, Math.abs(m))) return m
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m
      fa = fm
    } else b = m
  }
  return (a + b) / 2
}

export const area = (d: number) => (Math.PI * d * d) / 4
export const CtoK = (t: number) => t + 273.15
