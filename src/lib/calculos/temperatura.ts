// Calculadoras de temperatura: termopar (NIST ITS-90), RTD (IEC 60751), termistor e pirômetro.
import { bissecao, CtoK, mostrador, mostradorMA } from './apoio'
import { NIST } from './nist-termopar'
import type { Calculadora, Entrada } from './tipos'
import { fmt, num } from './unidades'

// ---------------------------------------------------------------------------
// Termopar
// ---------------------------------------------------------------------------

export const TIPOS_TERMOPAR = ['K', 'J', 'T', 'E', 'N', 'R', 'S', 'B'] as const

export function faixaTermopar(tipo: string): [number, number] {
  const f = NIST[tipo]
  return [f[0].de, f[f.length - 1].ate]
}

/** f.e.m. de referência (junta fria a 0 °C), em mV, para t em °C */
export function termoparMv(tipo: string, t: number): number {
  const faixas = NIST[tipo]
  const fx = faixas.find((f) => t >= f.de && t <= f.ate) ?? (t < faixas[0].de ? faixas[0] : faixas[faixas.length - 1])
  let e = 0
  for (let i = fx.c.length - 1; i >= 0; i--) e = e * t + fx.c[i]
  if (fx.exp) e += fx.exp[0] * Math.exp(fx.exp[1] * (t - fx.exp[2]) ** 2)
  return e
}

/** Temperatura (°C) para uma f.e.m. referida a 0 °C (inversão numérica da função NIST) */
export function termoparT(tipo: string, mv: number): number {
  const [a, b] = faixaTermopar(tipo)
  // O tipo B é quase plano abaixo de 50 °C; a inversão vale de 250 °C para cima, como na NIST
  return bissecao((t) => termoparMv(tipo, t), mv, tipo === 'B' ? 250 : a, b)
}

// ---------------------------------------------------------------------------
// RTD (Callendar–Van Dusen, IEC 60751)
// ---------------------------------------------------------------------------

export const CVD = { A: 3.9083e-3, B: -5.775e-7, C: -4.183e-12 }

export function rtdR(R0: number, t: number): number {
  const { A, B, C } = CVD
  if (t >= 0) return R0 * (1 + A * t + B * t * t)
  return R0 * (1 + A * t + B * t * t + C * (t - 100) * t ** 3)
}

export function rtdT(R0: number, R: number): number {
  const { A, B } = CVD
  if (R >= R0) return (-A + Math.sqrt(A * A - 4 * B * (1 - R / R0))) / (2 * B)
  return bissecao((t) => rtdR(R0, t), R, -200, 0)
}

// ---------------------------------------------------------------------------
// Termistor NTC (equação β)
// ---------------------------------------------------------------------------

export const ntcR = (R25: number, beta: number, t: number) => R25 * Math.exp(beta * (1 / CtoK(t) - 1 / 298.15))
export const ntcT = (R25: number, beta: number, R: number) => 1 / (1 / 298.15 + Math.log(R / R25) / beta) - 273.15

// ---------------------------------------------------------------------------
// Pirômetro
// ---------------------------------------------------------------------------

/** Corrige a temperatura indicada para a emissividade real. Temperaturas em °C, λ em m. */
export function pirometroReal(tInd: number, epsAj: number, epsReal: number, modo: string, lambda: number): number {
  const Ti = CtoK(tInd)
  if (modo === 'total') return Ti * (epsAj / epsReal) ** 0.25 - 273.15
  const c2 = 0.014387768775 // m·K
  return 1 / (1 / Ti + (lambda / c2) * Math.log(epsReal / epsAj)) - 273.15
}

// ---------------------------------------------------------------------------
// Calculadoras
// ---------------------------------------------------------------------------

const opTipoTc: Entrada = {
  tipo: 'opcao', id: 'tc', rotulo: 'Tipo do termopar', padrao: 'K',
  opcoes: TIPOS_TERMOPAR.map((t) => ({ valor: t, rotulo: `Tipo ${t}` })),
  dica: 'K: uso geral até 1260 °C. J: até 760 °C. T: criogenia. N: substitui o K em alta. R/S/B: platina, alta temperatura.',
}

const c = (t: number) => fmt(t, 'temperatura', 'C', 2)
const mv = (e: number) => `${num(e, 3)} mV`

function avisoFaixaTc(tipo: string, t: number, avisos: string[]) {
  const [a, b] = faixaTermopar(tipo)
  if (t < a || t > b) avisos.push(`Fora da faixa da tabela NIST do tipo ${tipo} (${num(a, 0)} a ${num(b, 0)} °C).`)
}

const tcMv: Calculadora = {
  id: 'temp-termopar-mv',
  grandeza: 'temperatura',
  tecnologia: 'Termopar',
  tipo: 'Temperatura → mV (com junta fria)',
  resumo: 'Quanto o termopar gera para uma temperatura, considerando a temperatura da junta de referência no borne.',
  entradas: [
    opTipoTc,
    { id: 't', rotulo: 'Temperatura do processo', dim: 'temperatura', unidade: 'C', padrao: 350 },
    { id: 'tjr', rotulo: 'Temperatura da junta de referência (borne)', dim: 'temperatura', unidade: 'C', padrao: 25 },
  ],
  hipoteses: ['Tabelas NIST ITS-90 (SRD 60), referência 0 °C, as mesmas da IEC 60584-1.', 'Cabo de extensão/compensação do tipo correto até o borne.'],
  norma: 'IEC 60584-1; ASTM E230',
  calcular(v, o) {
    const tipo = o.tc
    const eT = termoparMv(tipo, v.t)
    const eJ = termoparMv(tipo, v.tjr)
    const e = eT - eJ
    const avisos: string[] = []
    avisoFaixaTc(tipo, v.t, avisos)
    return {
      resultados: [
        { rotulo: 'f.e.m. nos bornes', valor: e / 1000, dim: 'tensao', unidade: 'mV', destaque: true, casas: 3 },
        { rotulo: 'E(t) referida a 0 °C', valor: eT / 1000, dim: 'tensao', unidade: 'mV', casas: 3 },
        { rotulo: 'E(junta de referência)', valor: eJ / 1000, dim: 'tensao', unidade: 'mV', casas: 3 },
      ],
      passos: [
        { titulo: 'E do processo (tabela NIST)', formula: 'E(t) = Σ cᵢ·tⁱ', conta: `E(${c(v.t)}) = ${mv(eT)}` },
        { titulo: 'E da junta de referência', formula: 'E(tjr)', conta: `E(${c(v.tjr)}) = ${mv(eJ)}` },
        { titulo: 'Nos bornes', formula: 'E = E(t) − E(tjr)', conta: `${mv(eT)} − ${mv(eJ)} = ${mv(e)}` },
      ],
      avisos,
      cena: { tipo: 'termica', variante: 'termopar', de: v.tjr, ate: v.t },
      mostradores: [mostrador('Temperatura', v.tjr, v.t, 'temperatura', 'C', { casas: 1 }), { rotulo: 'f.e.m.', de: 0, ate: e, unidade: 'mV', casas: 3, valor: (t) => termoparMv(tipo, v.tjr + (v.t - v.tjr) * t) - eJ }],
      varia: 'Temperatura',
    }
  },
}

const tcT: Calculadora = {
  id: 'temp-termopar-t',
  grandeza: 'temperatura',
  tecnologia: 'Termopar',
  tipo: 'mV → temperatura (compensação de junta fria)',
  resumo: 'Você mediu milivolts no borne com um multímetro: qual é a temperatura do processo?',
  entradas: [
    opTipoTc,
    { id: 'e', rotulo: 'f.e.m. medida nos bornes', dim: 'tensao', unidade: 'mV', padrao: 13.2 },
    { id: 'tjr', rotulo: 'Temperatura dos bornes (junta de referência)', dim: 'temperatura', unidade: 'C', padrao: 28 },
  ],
  hipoteses: ['Tabelas NIST ITS-90, invertidas numericamente.', 'O multímetro mede só a diferença: é preciso somar E(tjr).'],
  norma: 'IEC 60584-1',
  calcular(v, o) {
    const tipo = o.tc
    const e = v.e * 1000
    const eJ = termoparMv(tipo, v.tjr)
    const t = termoparT(tipo, e + eJ)
    const tSem = termoparT(tipo, e)
    return {
      resultados: [
        { rotulo: 'Temperatura do processo', valor: t, dim: 'temperatura', unidade: 'C', destaque: true },
        { rotulo: 'Se esquecer a junta fria', valor: tSem, dim: 'temperatura', unidade: 'C', nota: `erro de ${num(tSem - t, 1)} °C` },
      ],
      passos: [
        { titulo: 'E da junta de referência', formula: 'E(tjr)', conta: `E(${c(v.tjr)}) = ${mv(eJ)}` },
        { titulo: 'Soma (compensação)', formula: 'E(t) = Emedido + E(tjr)', conta: `${mv(e)} + ${mv(eJ)} = ${mv(e + eJ)}` },
        { titulo: 'Inversão da tabela', formula: 't = E⁻¹(E(t))', conta: c(t) },
      ],
      avisos: [],
      cena: { tipo: 'termica', variante: 'termopar', de: v.tjr, ate: t },
      mostradores: [{ rotulo: 'f.e.m.', de: 0, ate: e, unidade: 'mV', casas: 3 }, mostrador('Temperatura', v.tjr, t, 'temperatura', 'C', { casas: 1 })],
    }
  },
}

const opR0: Entrada = { tipo: 'opcao', id: 'R0', rotulo: 'Sensor', padrao: '100', opcoes: [{ valor: '100', rotulo: 'Pt100' }, { valor: '500', rotulo: 'Pt500' }, { valor: '1000', rotulo: 'Pt1000' }] }

const rtd: Calculadora = {
  id: 'temp-rtd',
  grandeza: 'temperatura',
  tecnologia: 'Termorresistência (RTD)',
  tipo: 'Temperatura → resistência e erro de fiação',
  resumo: 'Resistência do Pt100 pela Callendar–Van Dusen e o erro que a resistência dos fios causa na ligação a 2 fios.',
  entradas: [
    opR0,
    { id: 't', rotulo: 'Temperatura', dim: 'temperatura', unidade: 'C', padrao: 150 },
    { tipo: 'opcao', id: 'fios', rotulo: 'Ligação', padrao: '2', opcoes: [{ valor: '2', rotulo: '2 fios' }, { valor: '3', rotulo: '3 fios' }, { valor: '4', rotulo: '4 fios' }] },
    { id: 'rf', rotulo: 'Resistência de cada fio', dim: 'resistencia', unidade: 'ohm', padrao: 0.6, min: 0, dica: 'Cobre 1,5 mm² ≈ 12 Ω/km por condutor: 50 m ≈ 0,6 Ω.' },
  ],
  hipoteses: ['IEC 60751: A = 3,9083×10⁻³, B = −5,775×10⁻⁷, C = −4,183×10⁻¹² (só abaixo de 0 °C).', '3 fios: compensa se os fios forem iguais. 4 fios: a corrente não passa nos fios de medição.'],
  norma: 'IEC 60751',
  calcular(v, o) {
    const R0 = Number(o.R0)
    const R = rtdR(R0, v.t)
    const nFios = Number(o.fios)
    const Rmed = nFios === 2 ? R + 2 * v.rf : R
    const tMed = rtdT(R0, Rmed)
    const avisos: string[] = []
    if (v.t < -200 || v.t > 850) avisos.push('Fora da faixa da IEC 60751 (−200 a 850 °C).')
    return {
      resultados: [
        { rotulo: 'Resistência do sensor', valor: R, dim: 'resistencia', unidade: 'ohm', destaque: true, casas: 3 },
        { rotulo: 'Resistência vista pelo transmissor', valor: Rmed, dim: 'resistencia', unidade: 'ohm', casas: 3 },
        { rotulo: 'Erro de temperatura', valor: tMed - v.t, dim: 'temperatura', unidade: 'C', destaque: nFios === 2, casas: 2, nota: nFios === 2 ? 'efeito dos dois fios em série' : 'fiação compensada' },
      ],
      passos: [
        { titulo: 'Callendar–Van Dusen', formula: v.t >= 0 ? 'R = R₀·(1 + A·t + B·t²)' : 'R = R₀·[1 + A·t + B·t² + C·(t − 100)·t³]', conta: `R(${c(v.t)}) = ${num(R, 3)} Ω` },
        { titulo: 'Fiação', formula: nFios === 2 ? 'Rmedida = R + 2·Rfio' : nFios === 3 ? 'ponte compensa Rfio (fios iguais)' : 'medição a 4 fios: sem erro de fio', conta: `${num(Rmed, 3)} Ω` },
        { titulo: 'Temperatura indicada', formula: 't = R⁻¹(Rmedida)', conta: `${c(tMed)} (erro ${num(tMed - v.t, 2)} °C)` },
      ],
      avisos,
      cena: { tipo: 'termica', variante: 'rtd', de: 0, ate: v.t, fios: nFios as 2 | 3 | 4 },
      mostradores: [mostrador('Temperatura', 0, v.t, 'temperatura', 'C', { casas: 1 }), { rotulo: 'Resistência', de: R0, ate: R, unidade: 'Ω', casas: 2, valor: (t) => rtdR(R0, v.t * t) }],
      varia: 'Temperatura',
    }
  },
}

const rtdInv: Calculadora = {
  id: 'temp-rtd-inverso',
  grandeza: 'temperatura',
  tecnologia: 'Termorresistência (RTD)',
  tipo: 'Resistência → temperatura',
  resumo: 'Você mediu a resistência do Pt100 com o multímetro: qual é a temperatura?',
  entradas: [opR0, { id: 'R', rotulo: 'Resistência medida', dim: 'resistencia', unidade: 'ohm', padrao: 157.33, min: 0 }],
  hipoteses: ['IEC 60751, inversão exata acima de 0 °C e numérica abaixo.'],
  norma: 'IEC 60751',
  calcular(v, o) {
    const R0 = Number(o.R0)
    const t = rtdT(R0, v.R)
    return {
      resultados: [{ rotulo: 'Temperatura', valor: t, dim: 'temperatura', unidade: 'C', destaque: true }],
      passos: [
        { titulo: 'Acima de 0 °C (R ≥ R₀)', formula: 't = [−A + √(A² − 4B·(1 − R/R₀))] / (2B)', conta: `R/R₀ = ${num(v.R / R0, 5)}` },
        { titulo: 'Resultado', formula: 't', conta: c(t) },
      ],
      avisos: [],
      cena: { tipo: 'termica', variante: 'rtd', de: 0, ate: t, fios: 4 },
      mostradores: [{ rotulo: 'Resistência', de: R0, ate: v.R, unidade: 'Ω', casas: 2 }, mostrador('Temperatura', 0, t, 'temperatura', 'C', { casas: 1 })],
    }
  },
}

const ntc: Calculadora = {
  id: 'temp-ntc',
  grandeza: 'temperatura',
  tecnologia: 'Termistor',
  tipo: 'NTC (equação β)',
  resumo: 'A resistência cai muito com a temperatura. Converte nos dois sentidos.',
  entradas: [
    { id: 'R25', rotulo: 'Resistência a 25 °C (R₂₅)', dim: 'resistencia', unidade: 'kohm', padrao: 10, min: 0 },
    { id: 'beta', rotulo: 'Constante β', dim: 'adimensional', unidade: 'un', padrao: 3950, min: 0, dica: 'Em kelvin, da folha de dados (ex.: β25/85).' },
    { id: 't', rotulo: 'Temperatura (para achar R)', dim: 'temperatura', unidade: 'C', padrao: 60 },
    { id: 'R', rotulo: 'Resistência medida (para achar t)', dim: 'resistencia', unidade: 'kohm', padrao: 4.5, min: 0 },
  ],
  hipoteses: ['R = R₂₅·e^[β·(1/T − 1/298,15)], com T em kelvin. Para ±0,1 °C em faixa larga use Steinhart–Hart.'],
  calcular(v) {
    const R = ntcR(v.R25, v.beta, v.t)
    const t = ntcT(v.R25, v.beta, v.R)
    return {
      resultados: [
        { rotulo: `Resistência a ${num(v.t, 1)} °C`, valor: R, dim: 'resistencia', unidade: 'kohm', destaque: true, casas: 3 },
        { rotulo: 'Temperatura para a resistência medida', valor: t, dim: 'temperatura', unidade: 'C', destaque: true },
      ],
      passos: [
        { titulo: 'Resistência', formula: 'R = R₂₅·e^[β·(1/T − 1/298,15)]', conta: `T = ${num(CtoK(v.t), 2)} K → ${fmt(R, 'resistencia', 'kohm', 3)}` },
        { titulo: 'Temperatura', formula: '1/T = 1/298,15 + ln(R/R₂₅)/β', conta: `${num(CtoK(t), 2)} K = ${c(t)}` },
      ],
      avisos: [],
      cena: { tipo: 'termica', variante: 'ntc', de: 25, ate: v.t },
      mostradores: [mostrador('Temperatura', 25, v.t, 'temperatura', 'C', { casas: 1 }), { rotulo: 'Resistência', de: v.R25 / 1000, ate: R / 1000, unidade: 'kΩ', casas: 3, valor: (x) => ntcR(v.R25, v.beta, 25 + (v.t - 25) * x) / 1000 }],
      varia: 'Temperatura',
    }
  },
}

const sinalSensor = (sensor: string, t: number) => (sensor === 'pt100' ? rtdR(100, t) : termoparMv(sensor, t))

const rangeTx: Calculadora = {
  id: 'temp-range-transmissor',
  grandeza: 'temperatura',
  tecnologia: 'Transmissor de temperatura',
  tipo: 'Range e sinal do sensor (termopar ou Pt100)',
  resumo: 'Para o range escolhido: o que o sensor entrega em 4 e 20 mA, e a saída para uma temperatura.',
  entradas: [
    { tipo: 'opcao', id: 'sensor', rotulo: 'Sensor', padrao: 'pt100', opcoes: [{ valor: 'pt100', rotulo: 'Pt100' }, ...TIPOS_TERMOPAR.map((t) => ({ valor: t, rotulo: `Termopar ${t}` }))] },
    { id: 'lrv', rotulo: 'LRV (4 mA)', dim: 'temperatura', unidade: 'C', padrao: 0 },
    { id: 'urv', rotulo: 'URV (20 mA)', dim: 'temperatura', unidade: 'C', padrao: 400 },
    { id: 't', rotulo: 'Temperatura medida', dim: 'temperatura', unidade: 'C', padrao: 250 },
  ],
  hipoteses: ['Transmissor linear em temperatura (linearização interna do sensor).', 'Sinais do termopar referidos a 0 °C (o transmissor compensa a junta fria).'],
  norma: 'IEC 60751; IEC 60584-1; NAMUR NE 43 (alarmes ≤ 3,6 e ≥ 21 mA)',
  calcular(v, o) {
    const s = o.sensor
    const un = s === 'pt100' ? 'Ω' : 'mV'
    const a = sinalSensor(s, v.lrv)
    const b = sinalSensor(s, v.urv)
    const st = sinalSensor(s, v.t)
    const f = (v.t - v.lrv) / (v.urv - v.lrv)
    const corrente = 4 + 16 * f
    const avisos: string[] = []
    if (v.urv <= v.lrv) avisos.push('O URV precisa ser maior que o LRV.')
    if (f < 0 || f > 1) avisos.push('A temperatura está fora do range: a saída satura (NAMUR NE 43: 3,8 a 20,5 mA).')
    if (s !== 'pt100') {
      avisoFaixaTc(s, v.lrv, avisos)
      avisoFaixaTc(s, v.urv, avisos)
    }
    return {
      resultados: [
        { rotulo: 'Saída para a temperatura medida', valor: corrente / 1000, dim: 'corrente', unidade: 'mA', destaque: true, casas: 3 },
        { rotulo: `Sinal do sensor em 4 mA (${un})`, valor: a, dim: 'adimensional', unidade: 'un', casas: 3 },
        { rotulo: `Sinal do sensor em 20 mA (${un})`, valor: b, dim: 'adimensional', unidade: 'un', casas: 3 },
        { rotulo: `Sinal na temperatura medida (${un})`, valor: st, dim: 'adimensional', unidade: 'un', casas: 3 },
      ],
      passos: [
        { titulo: 'Sinal do sensor', formula: s === 'pt100' ? 'R(t) pela IEC 60751' : 'E(t) pela tabela NIST', conta: `${num(a, 3)} ${un} em ${c(v.lrv)} · ${num(b, 3)} ${un} em ${c(v.urv)}` },
        { titulo: 'Fração da faixa', formula: '% = (t − LRV) / (URV − LRV)', conta: `${num(f * 100, 2)}%` },
        { titulo: 'Saída', formula: 'I = 4 + 16 · %', conta: `${num(corrente, 3)} mA` },
      ],
      avisos,
      cena: { tipo: 'termica', variante: s === 'pt100' ? 'rtd' : 'termopar', de: v.lrv, ate: v.urv, fios: 3 },
      mostradores: [mostrador('Temperatura', v.lrv, v.urv, 'temperatura', 'C', { casas: 1 }), { rotulo: `Sensor (${un})`, de: a, ate: b, unidade: un, casas: 3, valor: (x) => sinalSensor(s, v.lrv + (v.urv - v.lrv) * x) }, mostradorMA()],
      varia: 'Temperatura',
      tabela: {
        titulo: 'Tabela de calibração',
        colunas: ['Faixa', 'Temperatura', `Sensor (${un})`, 'Saída'],
        linhas: [0, 25, 50, 75, 100].map((p) => {
          const tt = v.lrv + ((v.urv - v.lrv) * p) / 100
          return [`${p}%`, c(tt), num(sinalSensor(s, tt), 3), `${num(4 + (16 * p) / 100, 2)} mA`]
        }),
      },
    }
  },
}

const pirometro: Calculadora = {
  id: 'temp-pirometro',
  grandeza: 'temperatura',
  tecnologia: 'Pirômetro (infravermelho)',
  tipo: 'Correção de emissividade',
  resumo: 'Se a emissividade ajustada no pirômetro não for a da superfície, a leitura erra. Corrige a temperatura.',
  entradas: [
    { tipo: 'opcao', id: 'modo', rotulo: 'Tipo de pirômetro', padrao: 'espectral', opcoes: [{ valor: 'espectral', rotulo: 'Banda estreita (espectral)' }, { valor: 'total', rotulo: 'Radiação total' }] },
    { id: 'tInd', rotulo: 'Temperatura indicada', dim: 'temperatura', unidade: 'C', padrao: 850 },
    { id: 'epsAj', rotulo: 'Emissividade ajustada no aparelho', dim: 'adimensional', unidade: 'un', padrao: 0.95, min: 0 },
    { id: 'epsReal', rotulo: 'Emissividade real da superfície', dim: 'adimensional', unidade: 'un', padrao: 0.8, min: 0, dica: 'Aço oxidado ≈ 0,8; tubo de forno ≈ 0,85; alumínio polido ≈ 0,05.' },
    { id: 'lambda', rotulo: 'Comprimento de onda', dim: 'comprimento', unidade: 'mm', padrao: 0.001, min: 0, se: (o) => o.modo === 'espectral', dica: 'Em mm: 1 µm = 0,001 mm; 1,6 µm = 0,0016; 8–14 µm ≈ 0,011.' },
  ],
  hipoteses: ['Total: Stefan–Boltzmann, T⁴ ∝ 1/ε. Espectral: aproximação de Wien, 1/Treal = 1/Tind + (λ/c₂)·ln(εreal/εaj).', 'Sem radiação refletida do ambiente nem absorção no caminho.'],
  calcular(v, o) {
    const t = pirometroReal(v.tInd, v.epsAj, v.epsReal, o.modo, v.lambda ?? 1e-6)
    return {
      resultados: [
        { rotulo: 'Temperatura real', valor: t, dim: 'temperatura', unidade: 'C', destaque: true },
        { rotulo: 'Erro da leitura', valor: v.tInd - t, dim: 'temperatura', unidade: 'C', casas: 1, nota: v.tInd < t ? 'lendo abaixo do real' : 'lendo acima do real' },
      ],
      passos: o.modo === 'total'
        ? [{ titulo: 'Stefan–Boltzmann', formula: 'Treal = Tind·(εaj/εreal)^¼', conta: `${num(CtoK(v.tInd), 2)} K × (${num(v.epsAj, 3)}/${num(v.epsReal, 3)})^¼ = ${num(CtoK(t), 2)} K = ${c(t)}` }]
        : [{ titulo: 'Wien', formula: '1/Treal = 1/Tind + (λ/c₂)·ln(εreal/εaj)', conta: `λ = ${num((v.lambda ?? 1e-6) * 1e6, 2)} µm, c₂ = 0,014388 m·K → ${num(CtoK(t), 2)} K = ${c(t)}` }],
      avisos: [],
      cena: { tipo: 'termica', variante: 'pirometro', de: 25, ate: t },
      mostradores: [mostrador('Indicada', 25, v.tInd, 'temperatura', 'C', { casas: 1 }), mostrador('Real', 25, t, 'temperatura', 'C', { casas: 1 })],
    }
  },
}

export const CALC_TEMPERATURA: Calculadora[] = [tcMv, tcT, rangeTx, rtd, rtdInv, ntc, pirometro]
