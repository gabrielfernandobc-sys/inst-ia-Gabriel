// Ajudantes das animações da aba Fieldbus.

export type Ponto = [number, number]

/** Ponto a uma fração f (0..1) do comprimento de uma poligonal. */
export function pontoNaPoligonal(pontos: Ponto[], f: number): Ponto {
  if (pontos.length === 1) return pontos[0]
  const trechos = pontos.slice(1).map((p, i) => Math.hypot(p[0] - pontos[i][0], p[1] - pontos[i][1]))
  const total = trechos.reduce((a, b) => a + b, 0)
  let resto = Math.min(1, Math.max(0, f)) * total
  for (let i = 0; i < trechos.length; i++) {
    if (resto <= trechos[i] || i === trechos.length - 1) {
      const k = trechos[i] ? resto / trechos[i] : 0
      const [x0, y0] = pontos[i]
      const [x1, y1] = pontos[i + 1]
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]
    }
    resto -= trechos[i]
  }
  return pontos[pontos.length - 1]
}

export const poligonal = (pontos: Ponto[]) => pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')

/** Número pseudoaleatório estável em [0, 1) a partir de um inteiro. */
export function ruido01(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

/** Formatação pt-BR com casas fixas. */
export const fmt = (x: number, casas = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** Bits de uma mensagem H1 de exemplo: preâmbulo 10101010 seguido de dados. */
export const BITS_EXEMPLO = [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0]

export interface ParamOnda {
  /** mV pico a pico. */
  amplitude: number
  /** 0..1: intensidade das reflexões (terminação errada). */
  reflexao: number
  /** mV pico a pico de ruído. */
  ruido: number
  /** µs de desvio das transições. */
  jitter: number
}

/**
 * Amostras (tempo em µs, tensão em mV relativa ao nível DC) de um trecho de sinal Manchester H1.
 * 1 bit = 32 µs; bit 1 sobe no meio, bit 0 desce no meio. `quadro` muda ruído e jitter a cada desenho.
 */
export function amostrasManchester(p: ParamOnda, bits: number[], quadro: number, passoUs = 0.5): [number, number][] {
  const BIT = 32
  // transições: no meio de cada bit e na borda entre bits iguais
  const nivel = (b: number, segundaMetade: boolean) => (b === 1 ? (segundaMetade ? 1 : -1) : segundaMetade ? -1 : 1)
  const trans: { t: number; de: number; para: number }[] = []
  let anterior = nivel(bits[0], false)
  for (let i = 0; i < bits.length; i++) {
    const a = nivel(bits[i], false)
    const b = nivel(bits[i], true)
    if (a !== anterior) trans.push({ t: i * BIT, de: anterior, para: a })
    trans.push({ t: i * BIT + BIT / 2, de: a, para: b })
    anterior = b
  }
  const tj = trans.map((tr, k) => ({ ...tr, t: tr.t + (ruido01(k * 7 + quadro * 131) - 0.5) * 2 * p.jitter }))
  const A = p.amplitude / 2
  const subida = 1.6 // µs
  const out: [number, number][] = []
  const fim = bits.length * BIT
  for (let t = 0; t <= fim; t += passoUs) {
    let v = nivel(bits[0], false) * A
    for (const tr of tj) {
      const dt = t - tr.t
      if (dt < -4 * subida) break
      const passo = (tr.para - tr.de) * A
      v += passo * 0.5 * (1 + Math.tanh(dt / subida))
      if (p.reflexao > 0 && dt > 0) v += passo * p.reflexao * Math.exp(-dt / 6) * Math.cos((2 * Math.PI * dt) / 9)
    }
    if (p.ruido > 0) {
      const n =
        (ruido01(Math.round(t * 2) + quadro * 977) - 0.5) * 0.7 +
        Math.sin(t * 0.21 + quadro * 1.7) * 0.2 +
        Math.sin(t * 0.047 + quadro) * 0.1
      v += n * p.ruido
    }
    out.push([t, v])
  }
  return out
}
