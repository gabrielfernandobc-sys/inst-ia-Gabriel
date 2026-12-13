// Calculadoras de vazão.
import { area, CtoK, mostrador, mostradorMA, tabelaFaixa } from './apoio'
import type { Calculadora, Entrada, Mostrador, Opcoes, Saida, Tabela, Valores } from './tipos'
import { fmt, G, num, P_ATM, R_GAS } from './unidades'

const kPa = (p: number) => fmt(p, 'pressao', 'kPa', 3)
const mm = (x: number) => fmt(x, 'comprimento', 'mm', 2)

// ---------------------------------------------------------------------------
// Elementos deprimogênios (ISO 5167)
// ---------------------------------------------------------------------------

export type Tomadas = 'flange' | 'canto' | 'd-d2'
export interface Elemento {
  tipo: 'orificio' | 'venturi' | 'bocal-isa' | 'bocal-rl'
  tomadas?: Tomadas
  /** C fixo do Venturi clássico (ISO 5167-4) */
  cVenturi?: number
}

/** Coeficiente de descarga C. D em metros. */
export function coefDescarga(el: Elemento, beta: number, Re: number, D: number): number {
  if (el.tipo === 'venturi') return el.cVenturi ?? 0.984
  if (el.tipo === 'bocal-isa') return 0.99 - 0.2262 * beta ** 4.1 - (0.00175 * beta ** 2 - 0.0033 * beta ** 4.15) * (1e6 / Re) ** 1.15
  if (el.tipo === 'bocal-rl') return 0.9965 - 0.00653 * beta ** 0.5 * (1e6 / Re) ** 0.5
  // Placa de orifício: Reader-Harris/Gallagher (ISO 5167-2:2003)
  const Dmm = D * 1000
  let L1 = 0
  let L2 = 0
  if (el.tomadas === 'flange') L1 = L2 = 25.4 / Dmm
  else if (el.tomadas === 'd-d2') {
    L1 = 1
    L2 = 0.47
  }
  const A = ((19000 * beta) / Re) ** 0.8
  const M2 = (2 * L2) / (1 - beta)
  let C =
    0.5961 +
    0.0261 * beta ** 2 -
    0.216 * beta ** 8 +
    0.000521 * ((1e6 * beta) / Re) ** 0.7 +
    (0.0188 + 0.0063 * A) * beta ** 3.5 * (1e6 / Re) ** 0.3 +
    (0.043 + 0.08 * Math.exp(-10 * L1) - 0.123 * Math.exp(-7 * L1)) * (1 - 0.11 * A) * (beta ** 4 / (1 - beta ** 4)) -
    0.031 * (M2 - 0.8 * M2 ** 1.1) * beta ** 1.3
  if (Dmm < 71.12) C += 0.011 * (0.75 - beta) * (2.8 - Dmm / 25.4)
  return C
}

/** Fator de expansibilidade ε. Para líquidos ε = 1. */
export function expansibilidade(el: Elemento, beta: number, dp: number, p1: number, kappa: number): number {
  const tau = 1 - dp / p1
  if (tau <= 0) return NaN
  if (el.tipo === 'orificio') return 1 - (0.351 + 0.256 * beta ** 4 + 0.93 * beta ** 8) * (1 - tau ** (1 / kappa))
  if (tau >= 1) return 1
  const b4 = beta ** 4
  return Math.sqrt(
    ((kappa * tau ** (2 / kappa)) / (kappa - 1)) * ((1 - b4) / (1 - b4 * tau ** (2 / kappa))) * ((1 - tau ** ((kappa - 1) / kappa)) / (1 - tau)),
  )
}

export interface Fluido {
  rho: number
  mu: number
  gas: boolean
  p1: number
  kappa: number
}

export interface ResultadoDp {
  qm: number
  dp: number
  C: number
  eps: number
  Re: number
  beta: number
}

/** Vazão mássica a partir do ΔP (iterando C com o Reynolds). */
export function vazaoPorDp(el: Elemento, D: number, d: number, dp: number, f: Fluido): ResultadoDp {
  const beta = d / D
  const E = 1 / Math.sqrt(1 - beta ** 4)
  const eps = f.gas ? expansibilidade(el, beta, dp, f.p1, f.kappa) : 1
  let C = el.tipo === 'orificio' ? 0.6 : 0.99
  let qm = 0
  let Re = 1e5
  for (let i = 0; i < 100; i++) {
    qm = C * E * eps * area(d) * Math.sqrt(2 * dp * f.rho)
    Re = (4 * qm) / (Math.PI * f.mu * D)
    const novo = coefDescarga(el, beta, Re, D)
    if (Math.abs(novo - C) < 1e-12) {
      C = novo
      break
    }
    C = novo
  }
  qm = C * E * eps * area(d) * Math.sqrt(2 * dp * f.rho)
  return { qm, dp, C, eps, Re, beta }
}

/** ΔP gerado por uma vazão mássica (o Reynolds já é conhecido; itera só a expansibilidade). */
export function dpPorVazao(el: Elemento, D: number, d: number, qm: number, f: Fluido): ResultadoDp {
  const beta = d / D
  const E = 1 / Math.sqrt(1 - beta ** 4)
  const Re = (4 * qm) / (Math.PI * f.mu * D)
  const C = coefDescarga(el, beta, Re, D)
  let eps = 1
  let dp = 0
  for (let i = 0; i < 100; i++) {
    dp = (qm / (C * E * eps * area(d))) ** 2 / (2 * f.rho)
    if (!f.gas) break
    const novo = expansibilidade(el, beta, dp, f.p1, f.kappa)
    if (!Number.isFinite(novo)) break
    if (Math.abs(novo - eps) < 1e-12) {
      eps = novo
      break
    }
    eps = novo
  }
  return { qm, dp, C, eps, Re, beta }
}

/** Perda de carga permanente de placa e bocal (ISO 5167-2/-3) */
export function perdaPermanente(beta: number, C: number, dp: number): number {
  const a = Math.sqrt(1 - beta ** 4 * (1 - C * C))
  return ((a - C * beta ** 2) / (a + C * beta ** 2)) * dp
}

/** Massa específica de gás real: ρ = P·M / (Z·R·T) */
export const rhoGas = (pAbs: number, tC: number, M: number, Z: number) => (pAbs * (M / 1000)) / (Z * R_GAS * CtoK(tC))

// ---------------------------------------------------------------------------
// Entradas e saída comuns dos deprimogênios
// ---------------------------------------------------------------------------

const lig = (o: Opcoes) => o.fluido !== 'gas'
const gas = (o: Opcoes) => o.fluido === 'gas'

function entradasDp(extras: Entrada[], dPadrao: number, DPadrao = 154.05): Entrada[] {
  return [
    { tipo: 'opcao', id: 'modo', rotulo: 'O que você quer calcular', padrao: 'dp', opcoes: [
      { valor: 'dp', rotulo: 'ΔP na vazão máxima (range)' }, { valor: 'vazao', rotulo: 'Vazão a partir do ΔP' }] },
    { tipo: 'opcao', id: 'fluido', rotulo: 'Fluido', padrao: 'liquido', opcoes: [{ valor: 'liquido', rotulo: 'Líquido' }, { valor: 'gas', rotulo: 'Gás ou vapor' }] },
    ...extras,
    { id: 'D', rotulo: 'Diâmetro interno do tubo (D)', dim: 'comprimento', unidade: 'mm', padrao: DPadrao, min: 0, dica: '6" sch 40 = 154,05 mm; 4" sch 40 = 102,26 mm; 8" sch 40 = 202,72 mm.' },
    { id: 'd', rotulo: 'Diâmetro do orifício/garganta (d)', dim: 'comprimento', unidade: 'mm', padrao: dPadrao, min: 0, dica: 'Na temperatura de operação (corrija a dilatação se precisar de precisão fina).' },
    { id: 'q', rotulo: 'Vazão máxima (condição de operação)', dim: 'vazaoVol', unidade: 'm3h', padrao: 120, min: 0, se: (o) => o.modo === 'dp' && lig(o) },
    { id: 'qs', rotulo: 'Vazão máxima (condição de referência)', dim: 'vazaoVol', unidade: 'm3h', padrao: 10000, min: 0, se: (o) => o.modo === 'dp' && gas(o),
      dica: 'Volume nas condições de referência escolhidas abaixo (m³ padrão).' },
    { id: 'dpMed', rotulo: 'ΔP medido', dim: 'pressao', unidade: 'kPa', padrao: 25, min: 0, se: (o) => o.modo === 'vazao' },
    { id: 'rho', rotulo: 'Densidade do líquido (operação)', dim: 'densidade', unidade: 'rel', padrao: 0.85, min: 1, se: lig },
    { id: 'mu', rotulo: 'Viscosidade (operação)', dim: 'viscosidade', unidade: 'cP', padrao: 2, min: 0, dica: 'Água a 20 °C ≈ 1 cP; diesel ≈ 3 cP; gás natural ≈ 0,011 cP; vapor ≈ 0,02 cP.' },
    { id: 'p1', rotulo: 'Pressão a montante (absoluta)', dim: 'pressao', unidade: 'kPa', padrao: 1500, min: 0, se: gas, dica: 'Absoluta = manométrica + atmosférica (≈ 101,3 kPa no nível do mar).' },
    { id: 'tC', rotulo: 'Temperatura de operação', dim: 'temperatura', unidade: 'C', padrao: 40, se: gas },
    { id: 'M', rotulo: 'Massa molar', dim: 'adimensional', unidade: 'un', padrao: 18.5, min: 0, se: gas, dica: 'g/mol. Gás natural ≈ 17–19; ar 28,96; metano 16,04; hidrogênio 2,016.' },
    { id: 'Z', rotulo: 'Fator de compressibilidade Z', dim: 'adimensional', unidade: 'un', padrao: 0.97, min: 0, se: gas },
    { id: 'kappa', rotulo: 'Expoente isentrópico κ (cp/cv)', dim: 'adimensional', unidade: 'un', padrao: 1.3, min: 1, se: gas, dica: 'Gás natural ≈ 1,3; ar 1,4; vapor d’água ≈ 1,3.' },
    { tipo: 'opcao', id: 'ref', rotulo: 'Condição de referência do gás', padrao: '20C', se: gas, opcoes: [
      { valor: '20C', rotulo: '20 °C e 101,325 kPa (padrão ANP)' }, { valor: '0C', rotulo: '0 °C e 101,325 kPa (normal)' }] },
  ]
}

function fluidoDe(v: Valores, o: Opcoes): Fluido {
  if (o.fluido === 'gas') return { rho: rhoGas(v.p1, v.tC, v.M, v.Z), mu: v.mu, gas: true, p1: v.p1, kappa: v.kappa }
  return { rho: v.rho, mu: v.mu, gas: false, p1: 0, kappa: 1.4 }
}

const rhoRef = (o: Opcoes, M: number) => rhoGas(P_ATM, o.ref === '0C' ? 0 : 20, M, 1)

/** Tabela da relação quadrática: transmissor linear × com extração de raiz */
export function tabelaRaiz(qMax: number, dimQ: 'vazaoVol' | 'vazaoMassa', unQ: string, dpMax: number): Tabela {
  return {
    titulo: 'Relação quadrática (ΔP ∝ Q²)',
    colunas: ['Vazão', 'Q', 'ΔP', 'mA sem raiz', 'mA com raiz'],
    linhas: [0, 10, 25, 50, 75, 100].map((p) => {
      const f = p / 100
      return [`${p}%`, fmt(qMax * f, dimQ, unQ), fmt(dpMax * f * f, 'pressao', 'kPa', 3), `${num(4 + 16 * f * f, 2)}`, `${num(4 + 16 * f, 2)}`]
    }),
  }
}

function mostradoresDp(qMaxSI: number, dimQ: 'vazaoVol' | 'vazaoMassa', unQ: string, dpMax: number): Mostrador[] {
  return [
    mostrador('Vazão', 0, qMaxSI, dimQ, unQ, { casas: 1 }),
    mostrador('ΔP', 0, dpMax, 'pressao', 'kPa', { casas: 2, curva: 'quadrado' }),
    { ...mostradorMA(4, 20, 'quadrado'), rotulo: 'Transmissor sem raiz' },
    { ...mostradorMA(4, 20, 'linear'), rotulo: 'Com extração de raiz' },
  ]
}

function calcularDp(el: Elemento, nomeEl: string, v: Valores, o: Opcoes, variante: 'orificio' | 'venturi' | 'bocal'): Saida {
  const f = fluidoDe(v, o)
  const { D, d } = v
  const beta = d / D
  const avisos: string[] = []
  let r: ResultadoDp
  if (o.modo === 'vazao') r = vazaoPorDp(el, D, d, v.dpMed, f)
  else {
    const qm = f.gas ? v.qs * rhoRef(o, v.M) : v.q * f.rho
    r = dpPorVazao(el, D, d, qm, f)
  }
  const qv = r.qm / f.rho
  const vel = qv / area(D)
  const perda = el.tipo === 'venturi' ? 0.1 * r.dp : perdaPermanente(beta, r.C, r.dp)

  // Limites de validade
  const lim = {
    orificio: { b: [0.1, 0.75], D: [50, 1000], Re: Math.max(5000, beta > 0.56 ? 16000 * beta ** 2 : 5000) },
    venturi: { b: [0.3, 0.75], D: [100, 800], Re: 2e5 },
    'bocal-isa': { b: [0.3, 0.8], D: [50, 500], Re: 2e4 },
    'bocal-rl': { b: [0.2, 0.8], D: [50, 630], Re: 1e4 },
  }[el.tipo]
  if (beta < lim.b[0] || beta > lim.b[1]) avisos.push(`β = ${num(beta, 4)} fora da faixa da norma (${num(lim.b[0], 2)} a ${num(lim.b[1], 2)}): a incerteza de C cresce.`)
  if (D * 1000 < lim.D[0] || D * 1000 > lim.D[1]) avisos.push(`D fora da faixa da norma (${lim.D[0]} a ${lim.D[1]} mm).`)
  if (r.Re < lim.Re) avisos.push(`Reynolds ${num(r.Re, 0)} abaixo do mínimo da norma (${num(lim.Re, 0)}).`)
  if (f.gas && r.dp / f.p1 > 0.25) avisos.push('ΔP passa de 25% da pressão a montante (p2/p1 < 0,75): fora da validade de ε na ISO 5167.')
  if (d >= D) avisos.push('O diâmetro do orifício precisa ser menor que o do tubo.')

  const qMaxSI = f.gas ? r.qm / rhoRef(o, v.M) : qv
  const rotQ = f.gas ? 'Vazão (referência)' : 'Vazão'
  const resultados: Saida['resultados'] =
    o.modo === 'vazao'
      ? [
          { rotulo: f.gas ? 'Vazão em m³ de referência' : 'Vazão volumétrica', valor: qMaxSI, dim: 'vazaoVol', unidade: 'm3h', destaque: true },
          { rotulo: 'Vazão mássica', valor: r.qm, dim: 'vazaoMassa', unidade: 'kgh', destaque: true },
          ...(f.gas ? [{ rotulo: 'Vazão na condição de operação', valor: qv, dim: 'vazaoVol' as const, unidade: 'm3h' }] : []),
        ]
      : [
          { rotulo: 'ΔP na vazão máxima (URV)', valor: r.dp, dim: 'pressao', unidade: 'kPa', destaque: true, nota: 'LRV = 0' },
          { rotulo: 'Vazão mássica máxima', valor: r.qm, dim: 'vazaoMassa', unidade: 'kgh' },
        ]
  resultados.push(
    { rotulo: 'β = d/D', valor: beta, dim: 'adimensional', unidade: 'un', casas: 4 },
    { rotulo: 'Coeficiente de descarga C', valor: r.C, dim: 'adimensional', unidade: 'un', casas: 4 },
    ...(f.gas ? [{ rotulo: 'Expansibilidade ε', valor: r.eps, dim: 'adimensional' as const, unidade: 'un', casas: 4 }] : []),
    { rotulo: 'Reynolds no tubo', valor: r.Re, dim: 'adimensional', unidade: 'un', casas: 0 },
    { rotulo: 'Velocidade no tubo', valor: vel, dim: 'velocidade', unidade: 'ms' },
    { rotulo: el.tipo === 'venturi' ? 'Perda permanente (estimada, ~10%)' : 'Perda de carga permanente', valor: perda, dim: 'pressao', unidade: 'kPa' },
  )

  const E = 1 / Math.sqrt(1 - beta ** 4)
  const passos: Saida['passos'] = [
    ...(f.gas ? [{ titulo: 'Massa específica do gás', formula: 'ρ = P·M / (Z·R·T)', conta: `${num(f.p1, 0)} Pa × ${num(v.M / 1000, 5)} / (${num(v.Z, 3)} × 8,3145 × ${num(CtoK(v.tC), 2)}) = ${num(f.rho, 3)} kg/m³` }] : []),
    { titulo: 'Relação de diâmetros', formula: 'β = d / D', conta: `${mm(d)} / ${mm(D)} = ${num(beta, 4)} → E = 1/√(1 − β⁴) = ${num(E, 4)}` },
    { titulo: 'Reynolds', formula: 'Re = 4·qm / (π·μ·D)', conta: `Re = ${num(r.Re, 0)}` },
    { titulo: `Coeficiente de descarga (${nomeEl})`, formula: el.tipo === 'orificio' ? 'C = Reader-Harris/Gallagher (ISO 5167-2)' : el.tipo === 'venturi' ? 'C fixo da ISO 5167-4' : 'C = f(β, Re) (ISO 5167-3)', conta: `C = ${num(r.C, 5)}` },
    ...(f.gas ? [{ titulo: 'Expansibilidade', formula: el.tipo === 'orificio' ? 'ε = 1 − (0,351 + 0,256β⁴ + 0,93β⁸)·[1 − (p₂/p₁)^(1/κ)]' : 'ε = f(β, κ, p₂/p₁) (ISO 5167-3/-4)', conta: `p₂/p₁ = ${num(1 - r.dp / f.p1, 4)} → ε = ${num(r.eps, 5)}` }] : []),
    o.modo === 'vazao'
      ? { titulo: 'Vazão mássica', formula: 'qm = C·E·ε·(π·d²/4)·√(2·ΔP·ρ)', conta: `qm = ${fmt(r.qm, 'vazaoMassa', 'kgh', 1)} = ${fmt(qMaxSI, 'vazaoVol', 'm3h', 2)}${f.gas ? ' (referência)' : ''}` }
      : { titulo: 'ΔP na vazão máxima', formula: 'ΔP = [qm / (C·E·ε·π·d²/4)]² / (2·ρ)', conta: `qm = ${fmt(r.qm, 'vazaoMassa', 'kgh', 1)} → ΔP = ${kPa(r.dp)} = ${fmt(r.dp, 'pressao', 'inH2O68', 1)}` },
    { titulo: 'Relação quadrática', formula: 'Q ∝ √ΔP', conta: 'Com 50% da vazão o ΔP é 25% do máximo. Use extração de raiz no transmissor ou no SDCD (nunca nos dois).' },
  ]

  return {
    resultados,
    passos,
    avisos,
    cena: { tipo: 'tubo', variante, beta },
    mostradores: mostradoresDp(qMaxSI, 'vazaoVol', 'm3h', r.dp).map((x, i) => (i === 0 ? { ...x, rotulo: rotQ } : x)),
    varia: 'Vazão',
    tabela: tabelaRaiz(qMaxSI, 'vazaoVol', 'm3h', r.dp),
  }
}

const HIP_DP = [
  'Escoamento turbulento, plenamente desenvolvido, monofásico, com trechos retos conforme a norma.',
  'Gases: p₁ é absoluta na tomada de montante; massa específica pela equação dos gases reais com Z informado.',
  'Diâmetros na temperatura de operação. Para projeto final, use o software do fabricante ou a planilha validada da empresa.',
]

const orificio: Calculadora = {
  id: 'vazao-orificio',
  grandeza: 'vazao',
  tecnologia: 'Pressão diferencial (deprimogênio)',
  tipo: 'Placa de orifício concêntrica',
  resumo: 'Range do transmissor de DP para a vazão máxima, ou a vazão a partir do ΔP, pela ISO 5167-2 (Reader-Harris/Gallagher).',
  entradas: entradasDp(
    [{ tipo: 'opcao', id: 'tomadas', rotulo: 'Tomadas', padrao: 'flange', opcoes: [
      { valor: 'flange', rotulo: 'Flange (1" de cada lado)' }, { valor: 'canto', rotulo: 'Canto (corner)' }, { valor: 'd-d2', rotulo: 'D e D/2 (radius)' }] }],
    92.43,
  ),
  hipoteses: HIP_DP,
  norma: 'ISO 5167-1/-2:2022; AGA 3 (gás natural)',
  calcular: (v, o) => calcularDp({ tipo: 'orificio', tomadas: o.tomadas as Tomadas }, 'placa', v, o, 'orificio'),
}

const venturi: Calculadora = {
  id: 'vazao-venturi',
  grandeza: 'vazao',
  tecnologia: 'Pressão diferencial (deprimogênio)',
  tipo: 'Tubo Venturi clássico',
  resumo: 'Menor perda de carga que a placa e boa recuperação de pressão. ISO 5167-4.',
  entradas: entradasDp(
    [{ tipo: 'opcao', id: 'acab', rotulo: 'Construção do convergente', padrao: 'fundido', opcoes: [
      { valor: 'fundido', rotulo: 'Fundido (C = 0,984)' }, { valor: 'usinado', rotulo: 'Usinado (C = 0,995)' }, { valor: 'soldado', rotulo: 'Chapa soldada (C = 0,985)' }] }],
    92.43,
  ),
  hipoteses: [...HIP_DP, 'C constante dentro da faixa de Reynolds da norma (2×10⁵ a 2×10⁶ para o fundido).'],
  norma: 'ISO 5167-4:2022',
  calcular: (v, o) =>
    calcularDp({ tipo: 'venturi', cVenturi: o.acab === 'usinado' ? 0.995 : o.acab === 'soldado' ? 0.985 : 0.984 }, 'Venturi', v, o, 'venturi'),
}

const bocal: Calculadora = {
  id: 'vazao-bocal',
  grandeza: 'vazao',
  tecnologia: 'Pressão diferencial (deprimogênio)',
  tipo: 'Bocal (ISA 1932 ou raio longo)',
  resumo: 'Muito usado em vapor de alta velocidade e água de alimentação de caldeira. ISO 5167-3.',
  entradas: entradasDp(
    [{ tipo: 'opcao', id: 'bocal', rotulo: 'Tipo de bocal', padrao: 'isa', opcoes: [{ valor: 'isa', rotulo: 'ISA 1932' }, { valor: 'rl', rotulo: 'Raio longo' }] }],
    92.43,
  ),
  hipoteses: HIP_DP,
  norma: 'ISO 5167-3:2022',
  calcular: (v, o) => calcularDp({ tipo: o.bocal === 'rl' ? 'bocal-rl' : 'bocal-isa' }, 'bocal', v, o, 'bocal'),
}

const pitot: Calculadora = {
  id: 'vazao-pitot',
  grandeza: 'vazao',
  tecnologia: 'Pressão diferencial (deprimogênio)',
  tipo: 'Tubo de Pitot e Annubar',
  resumo: 'Mede a pressão de impacto menos a estática. O Annubar faz a média em vários furos ao longo do diâmetro.',
  entradas: [
    { tipo: 'opcao', id: 'modo', rotulo: 'O que você quer calcular', padrao: 'dp', opcoes: [{ valor: 'dp', rotulo: 'ΔP na vazão máxima (range)' }, { valor: 'vazao', rotulo: 'Vazão a partir do ΔP' }] },
    { id: 'D', rotulo: 'Diâmetro interno do tubo', dim: 'comprimento', unidade: 'mm', padrao: 304.8, min: 0 },
    { id: 'K', rotulo: 'Coeficiente K do sensor', dim: 'adimensional', unidade: 'un', padrao: 0.62, min: 0, dica: 'Do certificado do fabricante. Annubar/barra de média ≈ 0,6–0,8. Pitot pontual ≈ 1 (velocidade local).' },
    { id: 'rho', rotulo: 'Massa específica do fluido (operação)', dim: 'densidade', unidade: 'kgm3', padrao: 12.5, min: 0 },
    { id: 'q', rotulo: 'Vazão máxima (operação)', dim: 'vazaoVol', unidade: 'm3h', padrao: 2500, min: 0, se: (o) => o.modo === 'dp' },
    { id: 'dpMed', rotulo: 'ΔP medido', dim: 'pressao', unidade: 'kPa', padrao: 1, min: 0, se: (o) => o.modo === 'vazao' },
  ],
  hipoteses: ['Q = K·A·√(2·ΔP/ρ). O K do fabricante já inclui o perfil de velocidade e o bloqueio da barra.', 'Sem correção de expansibilidade (ΔP pequeno frente à pressão).'],
  norma: 'ISO 3966 (Pitot); ASME MFC-12M (barras de média)',
  calcular(v, o) {
    const { D, K, rho } = v
    const A = area(D)
    let q: number
    let dp: number
    if (o.modo === 'vazao') {
      dp = v.dpMed
      q = K * A * Math.sqrt((2 * dp) / rho)
    } else {
      q = v.q
      dp = (rho / 2) * (q / (K * A)) ** 2
    }
    const vel = q / A
    return {
      resultados: [
        o.modo === 'vazao'
          ? { rotulo: 'Vazão (operação)', valor: q, dim: 'vazaoVol', unidade: 'm3h', destaque: true }
          : { rotulo: 'ΔP na vazão máxima (URV)', valor: dp, dim: 'pressao', unidade: 'kPa', destaque: true, nota: 'LRV = 0' },
        { rotulo: 'Velocidade média', valor: vel, dim: 'velocidade', unidade: 'ms' },
        { rotulo: 'Vazão mássica', valor: q * rho, dim: 'vazaoMassa', unidade: 'kgh' },
      ],
      passos: [
        { titulo: 'Área do tubo', formula: 'A = π·D²/4', conta: `${num(A, 5)} m²` },
        { titulo: 'Velocidade média', formula: 'v = Q / A', conta: `${fmt(vel, 'velocidade', 'ms', 2)}` },
        { titulo: o.modo === 'vazao' ? 'Vazão' : 'ΔP', formula: o.modo === 'vazao' ? 'Q = K·A·√(2·ΔP/ρ)' : 'ΔP = (ρ/2)·(Q / (K·A))²', conta: o.modo === 'vazao' ? fmt(q, 'vazaoVol', 'm3h', 1) : `${kPa(dp)} = ${fmt(dp, 'pressao', 'mmH2O', 1)}` },
      ],
      avisos: dp < 125 ? ['ΔP abaixo de ~0,5 inH₂O (125 Pa): sinal muito pequeno para boa precisão.'] : [],
      cena: { tipo: 'tubo', variante: 'pitot' },
      mostradores: mostradoresDp(q, 'vazaoVol', 'm3h', dp),
      varia: 'Vazão',
      tabela: tabelaRaiz(q, 'vazaoVol', 'm3h', dp),
    }
  },
}

const magnetico: Calculadora = {
  id: 'vazao-magnetico',
  grandeza: 'vazao',
  tecnologia: 'Eletromagnético',
  tipo: 'Medidor magnético (lei de Faraday)',
  resumo: 'A tensão nos eletrodos é proporcional à velocidade do líquido condutor. Confere velocidade, diâmetro e condutividade.',
  entradas: [
    { id: 'q', rotulo: 'Vazão máxima', dim: 'vazaoVol', unidade: 'm3h', padrao: 60, min: 0 },
    { id: 'D', rotulo: 'Diâmetro interno do medidor', dim: 'comprimento', unidade: 'mm', padrao: 100, min: 0 },
    { id: 'cond', rotulo: 'Condutividade do líquido', dim: 'condutividade', unidade: 'uScm', padrao: 500, min: 0 },
    { id: 'B', rotulo: 'Indução magnética (típica)', dim: 'campo', unidade: 'mT', padrao: 5, min: 0, dica: 'Valor ilustrativo; o fabricante não costuma informar.' },
  ],
  hipoteses: ['E = B·D·v (campo uniforme). Faixa usual de velocidade 0,3 a 10 m/s; ideal 1 a 3 m/s (2 a 5 m/s para polpa).', 'Condutividade mínima típica 5 µS/cm (20 µS/cm para água desmineralizada em alguns modelos).'],
  norma: 'ISO 6817 / IEC 60041',
  calcular(v) {
    const { q, D, cond, B } = v
    const vel = q / area(D)
    const E = B * D * vel
    const Dideal = Math.sqrt((4 * q) / (Math.PI * 2))
    const avisos: string[] = []
    if (vel < 0.3) avisos.push('Velocidade abaixo de 0,3 m/s: sinal fraco e erro alto. Reduza o diâmetro do medidor.')
    else if (vel < 1) avisos.push('Velocidade abaixo de 1 m/s: funciona, mas a precisão e a autolimpeza dos eletrodos pioram.')
    if (vel > 10) avisos.push('Velocidade acima de 10 m/s: desgaste do revestimento. Aumente o diâmetro.')
    if (cond < 5e-4) avisos.push('Condutividade abaixo de 5 µS/cm: o medidor magnético não é indicado (hidrocarbonetos e água desmineralizada).')
    return {
      resultados: [
        { rotulo: 'Velocidade na vazão máxima', valor: vel, dim: 'velocidade', unidade: 'ms', destaque: true },
        { rotulo: 'Tensão nos eletrodos', valor: E, dim: 'tensao', unidade: 'mV', destaque: true },
        { rotulo: 'Diâmetro para 2 m/s', valor: Dideal, dim: 'comprimento', unidade: 'mm' },
      ],
      passos: [
        { titulo: 'Velocidade', formula: 'v = Q / (π·D²/4)', conta: fmt(vel, 'velocidade', 'ms', 3) },
        { titulo: 'Lei de Faraday', formula: 'E = B · D · v', conta: `${num(B * 1000, 2)} mT × ${num(D, 4)} m × ${num(vel, 3)} m/s = ${fmt(E, 'tensao', 'mV', 3)}` },
        { titulo: 'Diâmetro sugerido', formula: 'D = √(4·Q / (π·2 m/s))', conta: fmt(Dideal, 'comprimento', 'mm', 1) },
      ],
      avisos,
      cena: { tipo: 'tubo', variante: 'magnetico' },
      mostradores: [mostrador('Vazão', 0, q, 'vazaoVol', 'm3h', { casas: 1 }), mostrador('Velocidade', 0, vel, 'velocidade', 'ms', { casas: 2 }), mostrador('Tensão', 0, E, 'tensao', 'mV', { casas: 3 }), mostradorMA()],
      varia: 'Vazão',
      tabela: tabelaFaixa('Tabela de calibração', 'Vazão', 0, q, 'vazaoVol', 'm3h', 'Velocidade', 0, vel, 'velocidade', 'ms'),
    }
  },
}

const vortex: Calculadora = {
  id: 'vazao-vortex',
  grandeza: 'vazao',
  tecnologia: 'Vórtex',
  tipo: 'Medidor vórtex (esteira de von Kármán)',
  resumo: 'A barra solta vórtices alternados com frequência proporcional à velocidade (número de Strouhal).',
  entradas: [
    { id: 'q', rotulo: 'Vazão (operação)', dim: 'vazaoVol', unidade: 'm3h', padrao: 80, min: 0 },
    { id: 'D', rotulo: 'Diâmetro interno', dim: 'comprimento', unidade: 'mm', padrao: 102.26, min: 0 },
    { id: 'razao', rotulo: 'Largura da barra / D', dim: 'adimensional', unidade: 'un', padrao: 0.28, min: 0 },
    { id: 'St', rotulo: 'Número de Strouhal', dim: 'adimensional', unidade: 'un', padrao: 0.2, min: 0, dica: 'Do fabricante; fica perto de 0,2 a 0,26 para Re entre 2×10⁴ e 7×10⁶.' },
    { id: 'rho', rotulo: 'Massa específica', dim: 'densidade', unidade: 'kgm3', padrao: 998, min: 0 },
    { id: 'mu', rotulo: 'Viscosidade', dim: 'viscosidade', unidade: 'cP', padrao: 1, min: 0 },
  ],
  hipoteses: ['f = St·v/d, com v = velocidade média no tubo e d = largura da barra.', 'Linear para Re acima de ~20 000; abaixo de ~10 000 a esteira deixa de ser regular.'],
  norma: 'ISO 12764',
  calcular(v) {
    const { q, D, razao, St, rho, mu } = v
    const vel = q / area(D)
    const dBar = razao * D
    const f = (St * vel) / dBar
    const K = f / q // pulsos por m³
    const Re = (rho * vel * D) / mu
    const avisos: string[] = []
    if (Re < 1e4) avisos.push(`Reynolds ${num(Re, 0)}: abaixo de ~10 000 o vórtex não mede.`)
    else if (Re < 2e4) avisos.push(`Reynolds ${num(Re, 0)}: região não linear (abaixo de ~20 000).`)
    return {
      resultados: [
        { rotulo: 'Frequência dos vórtices', valor: f, dim: 'frequencia', unidade: 'Hz', destaque: true },
        { rotulo: 'Fator K', valor: K / 1000, dim: 'adimensional', unidade: 'un', casas: 3, nota: 'pulsos por litro' },
        { rotulo: 'Velocidade', valor: vel, dim: 'velocidade', unidade: 'ms' },
        { rotulo: 'Reynolds', valor: Re, dim: 'adimensional', unidade: 'un', casas: 0 },
      ],
      passos: [
        { titulo: 'Velocidade', formula: 'v = Q / (π·D²/4)', conta: fmt(vel, 'velocidade', 'ms', 3) },
        { titulo: 'Largura da barra', formula: 'd = (d/D)·D', conta: fmt(dBar, 'comprimento', 'mm', 1) },
        { titulo: 'Frequência', formula: 'f = St · v / d', conta: `${num(St, 3)} × ${num(vel, 3)} / ${num(dBar, 4)} = ${fmt(f, 'frequencia', 'Hz', 2)}` },
        { titulo: 'Fator K', formula: 'K = f / Q', conta: `${num(K / 1000, 3)} pulsos/L` },
        { titulo: 'Reynolds', formula: 'Re = ρ·v·D / μ', conta: num(Re, 0) },
      ],
      avisos,
      cena: { tipo: 'tubo', variante: 'vortex' },
      mostradores: [mostrador('Vazão', 0, q, 'vazaoVol', 'm3h', { casas: 1 }), mostrador('Frequência', 0, f, 'frequencia', 'Hz', { casas: 1 }), mostradorMA()],
      varia: 'Vazão',
    }
  },
}

const turbina: Calculadora = {
  id: 'vazao-turbina',
  grandeza: 'vazao',
  tecnologia: 'Turbina',
  tipo: 'Medidor tipo turbina (fator K)',
  resumo: 'Cada pá que passa no pickup gera um pulso. Frequência = K × vazão.',
  entradas: [
    { id: 'K', rotulo: 'Fator K (pulsos por litro)', dim: 'adimensional', unidade: 'un', padrao: 22.5, min: 0, dica: 'Do certificado de calibração.' },
    { id: 'q', rotulo: 'Vazão máxima', dim: 'vazaoVol', unidade: 'm3h', padrao: 40, min: 0 },
    { id: 'f', rotulo: 'Frequência medida (opcional)', dim: 'frequencia', unidade: 'Hz', padrao: 120, min: 0 },
  ],
  hipoteses: ['K constante na faixa linear do medidor (tipicamente 10:1).'],
  norma: 'API MPMS 5.3',
  calcular(v) {
    const { K, q, f } = v
    const fMax = K * 1000 * q
    const qMed = f / (K * 1000)
    return {
      resultados: [
        { rotulo: 'Frequência na vazão máxima', valor: fMax, dim: 'frequencia', unidade: 'Hz', destaque: true },
        { rotulo: 'Vazão para a frequência medida', valor: qMed, dim: 'vazaoVol', unidade: 'm3h', destaque: true },
      ],
      passos: [
        { titulo: 'Frequência máxima', formula: 'f = K · Q', conta: `${num(K, 3)} pulsos/L × ${num(q * 1000, 3)} L/s = ${fmt(fMax, 'frequencia', 'Hz', 1)}` },
        { titulo: 'Vazão medida', formula: 'Q = f / K', conta: `${num(f, 2)} / ${num(K, 3)} = ${num(qMed * 1000, 3)} L/s = ${fmt(qMed, 'vazaoVol', 'm3h', 2)}` },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'turbina' },
      mostradores: [mostrador('Vazão', 0, q, 'vazaoVol', 'm3h', { casas: 1 }), mostrador('Frequência', 0, fMax, 'frequencia', 'Hz', { casas: 0 }), mostradorMA()],
      varia: 'Vazão',
    }
  },
}

const ultrassom: Calculadora = {
  id: 'vazao-ultrassom',
  grandeza: 'vazao',
  tecnologia: 'Ultrassônico',
  tipo: 'Tempo de trânsito',
  resumo: 'O pulso a favor do fluxo chega antes do pulso contra. A diferença de tempo (nanossegundos) dá a velocidade.',
  entradas: [
    { id: 'q', rotulo: 'Vazão', dim: 'vazaoVol', unidade: 'm3h', padrao: 150, min: 0 },
    { id: 'D', rotulo: 'Diâmetro interno', dim: 'comprimento', unidade: 'mm', padrao: 202.72, min: 0 },
    { id: 'theta', rotulo: 'Ângulo do caminho com o eixo', dim: 'angulo', unidade: 'grau', padrao: 45, min: 0.01 },
    { id: 'c', rotulo: 'Velocidade do som no fluido', dim: 'velocidade', unidade: 'ms', padrao: 1482, min: 0, dica: 'Água 20 °C ≈ 1482 m/s; diesel ≈ 1350; gás natural ≈ 400–450; ar 343.' },
    { id: 'k', rotulo: 'Fator de perfil (v média / v no caminho)', dim: 'adimensional', unidade: 'un', padrao: 0.93, min: 0, dica: 'Turbulento ≈ 0,93–0,95 (um caminho diametral); laminar 0,75.' },
  ],
  hipoteses: ['Caminho diametral único; L = D / sen θ.', 'tdesce = L / (c + vp·cos θ), tsobe = L / (c − vp·cos θ).'],
  norma: 'ISO 12242 (líquidos); AGA 9 (gás)',
  calcular(v) {
    const { q, D, theta, c, k } = v
    const vm = q / area(D)
    const vp = vm / k
    const L = D / Math.sin(theta)
    const td = L / (c + vp * Math.cos(theta))
    const tu = L / (c - vp * Math.cos(theta))
    const dt = tu - td
    return {
      resultados: [
        { rotulo: 'Diferença de tempo Δt', valor: dt, dim: 'tempo', unidade: 'ns', destaque: true },
        { rotulo: 'Velocidade média', valor: vm, dim: 'velocidade', unidade: 'ms', destaque: true },
        { rotulo: 'Comprimento do caminho', valor: L, dim: 'comprimento', unidade: 'mm' },
        { rotulo: 'Tempo a favor do fluxo', valor: td, dim: 'tempo', unidade: 'us' },
        { rotulo: 'Tempo contra o fluxo', valor: tu, dim: 'tempo', unidade: 'us' },
      ],
      passos: [
        { titulo: 'Velocidade média e no caminho', formula: 'v = Q/A ; vp = v / k', conta: `${fmt(vm, 'velocidade', 'ms', 3)} → vp = ${fmt(vp, 'velocidade', 'ms', 3)}` },
        { titulo: 'Caminho acústico', formula: 'L = D / sen θ', conta: fmt(L, 'comprimento', 'mm', 1) },
        { titulo: 'Tempos de trânsito', formula: 't = L / (c ± vp·cos θ)', conta: `a favor ${fmt(td, 'tempo', 'us', 4)} · contra ${fmt(tu, 'tempo', 'us', 4)}` },
        { titulo: 'Diferença', formula: 'Δt = tsobe − tdesce ≈ 2·L·vp·cos θ / c²', conta: fmt(dt, 'tempo', 'ns', 2) },
      ],
      avisos: dt < 1e-9 ? ['Δt menor que 1 ns: vazão baixa demais para boa resolução.'] : [],
      cena: { tipo: 'tubo', variante: 'ultrassom' },
      mostradores: [mostrador('Vazão', 0, q, 'vazaoVol', 'm3h', { casas: 1 }), mostrador('Δt', 0, dt, 'tempo', 'ns', { casas: 1 }), mostradorMA()],
      varia: 'Vazão',
    }
  },
}

const coriolis: Calculadora = {
  id: 'vazao-coriolis',
  grandeza: 'vazao',
  tecnologia: 'Coriolis',
  tipo: 'Vazão mássica pelo defasamento',
  resumo: 'A força de Coriolis torce os tubos vibrando; o atraso entre os sensores é proporcional à vazão mássica.',
  entradas: [
    { id: 'FCF', rotulo: 'Fator de calibração de vazão (FCF)', dim: 'adimensional', unidade: 'un', padrao: 45.8, min: 0, dica: 'Em g/s por µs, da plaqueta do sensor.' },
    { id: 'dt', rotulo: 'Defasagem medida Δt', dim: 'tempo', unidade: 'us', padrao: 12.5 },
    { id: 'dt0', rotulo: 'Defasagem no zero (vazão nula)', dim: 'tempo', unidade: 'us', padrao: 0.04 },
    { id: 'rho', rotulo: 'Densidade medida', dim: 'densidade', unidade: 'kgm3', padrao: 850, min: 1 },
  ],
  hipoteses: ['qm = FCF·(Δt − Δt₀). O ajuste de zero se faz com o tubo cheio e a vazão bloqueada.'],
  calcular(v) {
    const { FCF, dt, dt0, rho } = v
    const qm = (FCF * 1e-3 * (dt - dt0)) / 1e-6 // g/s/µs → kg/s
    return {
      resultados: [
        { rotulo: 'Vazão mássica', valor: qm, dim: 'vazaoMassa', unidade: 'kgh', destaque: true },
        { rotulo: 'Vazão volumétrica', valor: qm / rho, dim: 'vazaoVol', unidade: 'm3h', destaque: true },
      ],
      passos: [
        { titulo: 'Vazão mássica', formula: 'qm = FCF · (Δt − Δt₀)', conta: `${num(FCF, 3)} g/s/µs × (${num(dt * 1e6, 3)} − ${num(dt0 * 1e6, 3)}) µs = ${num(qm * 1000, 2)} g/s = ${fmt(qm, 'vazaoMassa', 'kgh', 1)}` },
        { titulo: 'Vazão volumétrica', formula: 'Q = qm / ρ', conta: fmt(qm / rho, 'vazaoVol', 'm3h', 3) },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'coriolis' },
      mostradores: [mostrador('Defasagem', dt0, dt, 'tempo', 'us', { casas: 2 }), mostrador('Vazão mássica', 0, qm, 'vazaoMassa', 'kgh', { casas: 0 }), mostradorMA()],
      varia: 'Vazão',
    }
  },
}

const coriolisDens: Calculadora = {
  id: 'vazao-coriolis-densidade',
  grandeza: 'vazao',
  tecnologia: 'Coriolis',
  tipo: 'Densidade pela frequência do tubo',
  resumo: 'O tubo vibra mais devagar quando está mais pesado. Com dois pontos (ar e água) o período vira densidade.',
  entradas: [
    { id: 'tAr', rotulo: 'Período com ar (τ₁)', dim: 'tempo', unidade: 'us', padrao: 1200, min: 0 },
    { id: 'tAgua', rotulo: 'Período com água (τ₂)', dim: 'tempo', unidade: 'us', padrao: 1450, min: 0 },
    { id: 'rAr', rotulo: 'Densidade do ar na calibração', dim: 'densidade', unidade: 'kgm3', padrao: 1.2, min: 0 },
    { id: 'rAgua', rotulo: 'Densidade da água na calibração', dim: 'densidade', unidade: 'kgm3', padrao: 998.2, min: 0 },
    { id: 'tMed', rotulo: 'Período medido', dim: 'tempo', unidade: 'us', padrao: 1410, min: 0 },
  ],
  hipoteses: ['Frequência natural f = (1/2π)·√(k / (m_tubo + ρ·V)), logo ρ é linear com τ².', 'Correções de temperatura e pressão do tubo desprezadas.'],
  calcular(v) {
    const { tAr, tAgua, rAr, rAgua, tMed } = v
    const rho = rAr + ((rAgua - rAr) * (tMed ** 2 - tAr ** 2)) / (tAgua ** 2 - tAr ** 2)
    return {
      resultados: [{ rotulo: 'Densidade do fluido', valor: rho, dim: 'densidade', unidade: 'kgm3', destaque: true }],
      passos: [
        { titulo: 'Modelo do tubo vibrante', formula: 'τ² = (4π²/k)·(m + ρ·V) → ρ = a·τ² + b', conta: 'reta entre os pontos (τ₁², ρar) e (τ₂², ρágua)' },
        { titulo: 'Densidade', formula: 'ρ = ρ₁ + (ρ₂ − ρ₁)·(τ² − τ₁²)/(τ₂² − τ₁²)', conta: fmt(rho, 'densidade', 'kgm3', 2) },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'coriolis' },
      mostradores: [mostrador('Período', tAr, tMed, 'tempo', 'us', { casas: 1 }), mostrador('Densidade', rAr, rho, 'densidade', 'kgm3', { casas: 1 })],
    }
  },
}

const deslocamento: Calculadora = {
  id: 'vazao-deslocamento',
  grandeza: 'vazao',
  tecnologia: 'Deslocamento positivo',
  tipo: 'Engrenagens ovais, palhetas, pistão',
  resumo: 'Cada volta transfere um volume fixo. Vazão = volume por volta × rotação.',
  entradas: [
    { id: 'Vr', rotulo: 'Volume por rotação', dim: 'volume', unidade: 'L', padrao: 0.5, min: 0 },
    { id: 'n', rotulo: 'Rotação', dim: 'frequencia', unidade: 'rpm', padrao: 300, min: 0 },
    { id: 'ppr', rotulo: 'Pulsos por rotação', dim: 'adimensional', unidade: 'un', padrao: 4, min: 0 },
  ],
  hipoteses: ['Escorregamento (vazamento interno) desprezado; cresce com baixa viscosidade.'],
  norma: 'API MPMS 5.2',
  calcular(v) {
    const { Vr, n, ppr } = v
    const q = Vr * n
    return {
      resultados: [
        { rotulo: 'Vazão', valor: q, dim: 'vazaoVol', unidade: 'm3h', destaque: true },
        { rotulo: 'Fator K', valor: ppr / (Vr * 1000), dim: 'adimensional', unidade: 'un', casas: 3, nota: 'pulsos por litro' },
        { rotulo: 'Frequência de pulsos', valor: n * ppr, dim: 'frequencia', unidade: 'Hz' },
      ],
      passos: [
        { titulo: 'Vazão', formula: 'Q = Vrot · n', conta: `${num(Vr * 1000, 3)} L × ${num(n * 60, 1)} rpm = ${fmt(q, 'vazaoVol', 'Lmin', 2)} = ${fmt(q, 'vazaoVol', 'm3h', 3)}` },
        { titulo: 'Fator K', formula: 'K = pulsos por rotação / Vrot', conta: `${num(ppr, 0)} / ${num(Vr * 1000, 3)} L = ${num(ppr / (Vr * 1000), 3)} pulsos/L` },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'deslocamento' },
      mostradores: [mostrador('Rotação', 0, n, 'frequencia', 'rpm', { casas: 0 }), mostrador('Vazão', 0, q, 'vazaoVol', 'm3h', { casas: 2 })],
      varia: 'Vazão',
    }
  },
}

/** Vertedouro triangular (Thomson) e retangular contraído (Francis) */
export function vazaoVertedouro(tipo: string, h: number, theta: number, L: number, Cd: number) {
  if (tipo === 'retangular') return 1.838 * (L - 0.2 * h) * h ** 1.5
  return (8 / 15) * Cd * Math.sqrt(2 * G) * Math.tan(theta / 2) * h ** 2.5
}

const vertedouro: Calculadora = {
  id: 'vazao-vertedouro',
  grandeza: 'vazao',
  tecnologia: 'Canal aberto',
  tipo: 'Vertedouro triangular ou retangular',
  resumo: 'A vazão sai da altura da lâmina sobre a soleira, medida por um transmissor de nível (ultrassom ou radar).',
  entradas: [
    { tipo: 'opcao', id: 'tipo', rotulo: 'Vertedouro', padrao: 'triangular', opcoes: [{ valor: 'triangular', rotulo: 'Triangular (V)' }, { valor: 'retangular', rotulo: 'Retangular contraído' }] },
    { id: 'hmax', rotulo: 'Altura máxima da lâmina (h)', dim: 'comprimento', unidade: 'mm', padrao: 250, min: 0 },
    { id: 'theta', rotulo: 'Ângulo do V', dim: 'angulo', unidade: 'grau', padrao: 90, min: 0, se: (o) => o.tipo !== 'retangular' },
    { id: 'Cd', rotulo: 'Coeficiente de descarga', dim: 'adimensional', unidade: 'un', padrao: 0.585, min: 0, se: (o) => o.tipo !== 'retangular', dica: '≈ 0,58–0,59 para V de 90° bem ventilado.' },
    { id: 'L', rotulo: 'Largura da soleira', dim: 'comprimento', unidade: 'm', padrao: 0.6, min: 0, se: (o) => o.tipo === 'retangular' },
  ],
  hipoteses: ['Triangular: Q = (8/15)·Cd·√(2g)·tg(θ/2)·h^2,5.', 'Retangular contraído (Francis, SI): Q = 1,838·(L − 0,2h)·h^1,5.', 'Lâmina livre e ventilada; h medida a montante (3 a 4 h antes da soleira).'],
  norma: 'ISO 1438',
  calcular(v, o) {
    const { hmax } = v
    const Q = (h: number) => vazaoVertedouro(o.tipo, h, v.theta ?? Math.PI / 2, v.L ?? 0.6, v.Cd ?? 0.585)
    const qMax = Q(hmax)
    return {
      resultados: [{ rotulo: 'Vazão na lâmina máxima', valor: qMax, dim: 'vazaoVol', unidade: 'm3h', destaque: true }],
      passos: [
        o.tipo === 'retangular'
          ? { titulo: 'Fórmula de Francis', formula: 'Q = 1,838·(L − 0,2·h)·h^1,5', conta: `${fmt(qMax, 'vazaoVol', 'm3s', 4)} = ${fmt(qMax, 'vazaoVol', 'm3h', 1)}` }
          : { titulo: 'Vertedouro triangular', formula: 'Q = (8/15)·Cd·√(2g)·tg(θ/2)·h^2,5', conta: `${fmt(qMax, 'vazaoVol', 'm3s', 4)} = ${fmt(qMax, 'vazaoVol', 'm3h', 1)}` },
        { titulo: 'Linearização', formula: o.tipo === 'retangular' ? 'Q ∝ h^1,5' : 'Q ∝ h^2,5', conta: 'O transmissor mede nível; a vazão sai de uma tabela ou função no SDCD (veja a tabela).' },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'vertedouro' },
      mostradores: [mostrador('Lâmina h', 0, hmax, 'comprimento', 'mm', { casas: 0 }), mostrador('Vazão', 0, qMax, 'vazaoVol', 'm3h', { casas: 1, valor: (t) => Q(hmax * t) * 3600 })],
      varia: 'Lâmina',
      tabela: {
        titulo: 'Linearização nível → vazão',
        colunas: ['Nível', 'h', 'Vazão', '% da vazão'],
        linhas: [0, 10, 25, 50, 75, 100].map((p) => {
          const q = Q((hmax * p) / 100)
          return [`${p}%`, fmt((hmax * p) / 100, 'comprimento', 'mm', 0), fmt(q, 'vazaoVol', 'm3h', 2), `${num((q / qMax) * 100, 1)}%`]
        }),
      },
    }
  },
}

const compensacao: Calculadora = {
  id: 'vazao-compensacao-pt',
  grandeza: 'vazao',
  tecnologia: 'Pressão diferencial (deprimogênio)',
  tipo: 'Compensação de pressão e temperatura (gás)',
  resumo: 'Placa dimensionada para uma condição de projeto: corrija a vazão de gás quando a pressão e a temperatura reais mudam.',
  entradas: [
    { id: 'qInd', rotulo: 'Vazão indicada (sem compensação)', dim: 'vazaoVol', unidade: 'm3h', padrao: 10000, min: 0, dica: 'Em m³ de referência ou em massa: a correção é a mesma.' },
    { id: 'pP', rotulo: 'Pressão de projeto (absoluta)', dim: 'pressao', unidade: 'kPa', padrao: 1500, min: 0 },
    { id: 'tP', rotulo: 'Temperatura de projeto', dim: 'temperatura', unidade: 'C', padrao: 40 },
    { id: 'zP', rotulo: 'Z de projeto', dim: 'adimensional', unidade: 'un', padrao: 0.97, min: 0 },
    { id: 'pR', rotulo: 'Pressão real (absoluta)', dim: 'pressao', unidade: 'kPa', padrao: 1300, min: 0 },
    { id: 'tR', rotulo: 'Temperatura real', dim: 'temperatura', unidade: 'C', padrao: 25 },
    { id: 'zR', rotulo: 'Z real', dim: 'adimensional', unidade: 'un', padrao: 0.975, min: 0 },
  ],
  hipoteses: ['qm ∝ √(ΔP·ρ) e ρ = P·M/(Z·R·T): com o mesmo ΔP, Q real = Q indicada · √[(P/Pp)·(Tp/T)·(Zp/Z)].', 'Temperaturas em kelvin e pressões absolutas.'],
  norma: 'ISO 5167; AGA 3',
  calcular(v) {
    const { qInd, pP, tP, zP, pR, tR, zR } = v
    const fator = Math.sqrt((pR / pP) * (CtoK(tP) / CtoK(tR)) * (zP / zR))
    const q = qInd * fator
    return {
      resultados: [
        { rotulo: 'Vazão compensada', valor: q, dim: 'vazaoVol', unidade: 'm3h', destaque: true },
        { rotulo: 'Fator de correção', valor: fator, dim: 'adimensional', unidade: 'un', casas: 4 },
        { rotulo: 'Erro sem compensação', valor: ((qInd - q) / q) * 100, dim: 'percentual', unidade: 'pct', casas: 2 },
      ],
      passos: [
        { titulo: 'Razões', formula: 'P/Pp, Tp/T (K), Zp/Z', conta: `${num(pR / pP, 4)} · ${num(CtoK(tP) / CtoK(tR), 4)} · ${num(zP / zR, 4)}` },
        { titulo: 'Fator', formula: 'F = √[(P/Pp)·(Tp/T)·(Zp/Z)]', conta: num(fator, 5) },
        { titulo: 'Vazão compensada', formula: 'Q = Qind · F', conta: `${num(qInd * 3600, 1)} × ${num(fator, 5)} = ${fmt(q, 'vazaoVol', 'm3h', 1)}` },
      ],
      avisos: [],
      cena: { tipo: 'tubo', variante: 'compensacao' },
      mostradores: [mostrador('Indicada', qInd, qInd, 'vazaoVol', 'm3h', { casas: 0 }), mostrador('Compensada', qInd, q, 'vazaoVol', 'm3h', { casas: 0 })],
    }
  },
}

export const CALC_VAZAO: Calculadora[] = [
  orificio, venturi, bocal, pitot, compensacao, magnetico, vortex, turbina, ultrassom, coriolis, coriolisDens, deslocamento, vertedouro,
]
