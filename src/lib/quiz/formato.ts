// Formatação e montagem de alternativas para as perguntas geradas.

/** Número no padrão brasileiro com casas decimais fixas: n(12.5, 2) → "12,50". */
export function n(v: number, casas = 0): string {
  const x = Object.is(Math.round(v * 10 ** casas), -0) ? 0 : v
  return x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
}

/** Casas decimais para mostrar um valor com cerca de `alg` algarismos significativos. */
export function casasPara(v: number, alg = 3): number {
  const a = Math.abs(v)
  if (a === 0 || !Number.isFinite(a)) return 0
  return Math.max(0, alg - 1 - Math.floor(Math.log10(a)))
}

/** Número com cerca de `alg` algarismos significativos: sig(0.012345) → "0,0123". */
export const sig = (v: number, alg = 3) => n(v, casasPara(v, alg))

/** Potência de dez legível: 0,0004 → "4 × 10⁻⁴". */
export function cientifico(v: number, alg = 2): string {
  if (v === 0) return '0'
  const exp = Math.floor(Math.log10(Math.abs(v)))
  const mant = v / 10 ** exp
  const sup: Record<string, string> = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
  const e = String(exp).split('').map((c) => sup[c]).join('')
  const m = n(mant, alg - 1).replace(/,0+$/, '')
  return m === '1' ? `10${e}` : `${m} × 10${e}`
}

export interface Alternativas {
  alternativas: string[]
  /** A correta é sempre a primeira: as telas embaralham a ordem. */
  correta: 0
}

/**
 * Junta a resposta certa com as erradas, sem repetir texto. Se faltarem erradas,
 * usa as de `reserva`. Devolve no máximo `total` alternativas.
 */
export function alternativasTexto(certa: string, erradas: string[], total = 4, reserva: string[] = []): Alternativas {
  const lista = [certa]
  for (const e of [...erradas, ...reserva]) {
    if (lista.length >= total) break
    if (e && !lista.includes(e)) lista.push(e)
  }
  return { alternativas: lista, correta: 0 }
}

/**
 * Alternativas numéricas: a correta e os erros típicos (esquecer o zero vivo, inverter a conta...).
 * Erros que, formatados, coincidem com a correta ou entre si são descartados e trocados por
 * valores vizinhos, para sempre sobrarem alternativas distintas.
 */
export function alternativasNumero(
  correta: number,
  erros: number[],
  formatar: (v: number) => string,
  total = 4,
): Alternativas {
  const certa = formatar(correta)
  const erradas = erros.filter((e) => Number.isFinite(e)).map(formatar)
  const base = correta !== 0 ? correta : erros.find((e) => Number.isFinite(e) && e !== 0) ?? 1
  const fatores = [1.25, 0.8, 1.5, 0.5, 2, 0.6, 1.1, 0.9, 3, 0.3]
  const reserva = fatores.map((f) => formatar(correta !== 0 ? correta * f : base * (f - 1)))
  return alternativasTexto(certa, erradas, total, reserva)
}

/** "1 sensor", "2 sensores": escolhe singular ou plural pela quantidade. */
export const plural = (qtd: number, um: string, varios: string) => `${n(qtd)} ${Math.abs(qtd) === 1 ? um : varios}`

/** Mostra uma razão sem zeros inúteis: 2 → "2"; 0,5 → "0,5"; 1/6 → "0,17". */
export const razao = (x: number) => (Number.isInteger(x) ? n(x) : Number.isInteger(x * 10) ? n(x, 1) : n(x, 2))

/** Número sem zeros à direita, com até `max` casas: dec(0.0040) → "0,004". */
export const dec = (v: number, max = 6) => v.toLocaleString('pt-BR', { maximumFractionDigits: max })

/** Primeira letra minúscula, sem estragar siglas: "Função no SDCD" → "função no SDCD"; "SDCD" fica "SDCD". */
export const minuscula = (t: string) => (t.length > 1 && t[1] === t[1].toUpperCase() && t[1] !== t[1].toLowerCase() ? t : t.charAt(0).toLowerCase() + t.slice(1))

/** Primeira letra maiúscula. */
export const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** "a, b e c": junta itens como numa frase. */
export function lista(itens: readonly string[]): string {
  if (itens.length <= 1) return itens.join('')
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`
}
