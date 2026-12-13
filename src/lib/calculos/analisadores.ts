// Calculadoras de analisadores: pH, condutividade, O₂ por zircônia, ppm, correção de O₂ e umidade.
import { CtoK, mostrador } from './apoio'
import type { Calculadora } from './tipos'
import { FARADAY, fmt, num, R_GAS } from './unidades'

/** Inclinação de Nernst, mV por unidade de pH */
export const nernstMv = (tC: number) => ((Math.LN10 * R_GAS * CtoK(tC)) / FARADAY) * 1000

export function calibraPh(ph1: number, mv1: number, ph2: number, mv2: number) {
  const S = (mv1 - mv2) / (ph2 - ph1)
  const E0 = mv1 + S * (ph1 - 7)
  return { S, E0 }
}

export function phMedido(mv: number, S: number, E0: number, tCal: number, tMed: number) {
  const St = (S * CtoK(tMed)) / CtoK(tCal)
  return 7 - (mv - E0) / St
}

/** % O₂ na amostra para a f.e.m. da célula de zircônia (mV) */
export const zirconiaO2 = (mv: number, tC: number, ref = 20.95) => ref * Math.exp((-4 * FARADAY * (mv / 1000)) / (R_GAS * CtoK(tC)))
export const zirconiaMv = (o2: number, tC: number, ref = 20.95) => ((R_GAS * CtoK(tC)) / (4 * FARADAY)) * Math.log(ref / o2) * 1000

/** ppm(v) → mg/m³ na pressão (Pa) e temperatura (°C) dadas */
export const ppmParaMg = (ppm: number, M: number, tC: number, p: number) => (ppm * M * p) / (R_GAS * CtoK(tC)) / 1000

/** Pressão de vapor de saturação (Magnus, WMO): sobre água ou gelo, Pa */
export const pvSat = (t: number) => (t >= 0 ? 611.2 * Math.exp((17.62 * t) / (243.12 + t)) : 611.2 * Math.exp((22.46 * t) / (272.62 + t)))
export function orvalho(e: number): number {
  const x = Math.log(e / 611.2)
  const tAgua = (243.12 * x) / (17.62 - x)
  return tAgua >= 0 ? tAgua : (272.62 * x) / (22.46 - x)
}

const GASES: Record<string, { nome: string; M: number }> = {
  h2s: { nome: 'H₂S', M: 34.08 },
  so2: { nome: 'SO₂', M: 64.066 },
  no: { nome: 'NO', M: 30.006 },
  no2: { nome: 'NO₂', M: 46.006 },
  co: { nome: 'CO', M: 28.01 },
  co2: { nome: 'CO₂', M: 44.009 },
  nh3: { nome: 'NH₃', M: 17.031 },
  ch4: { nome: 'CH₄', M: 16.043 },
  c6h6: { nome: 'Benzeno', M: 78.11 },
  outro: { nome: 'Outro', M: 0 },
}

const ph: Calculadora = {
  id: 'analise-ph',
  grandeza: 'analisadores',
  tecnologia: 'pH',
  tipo: 'Calibração em 2 tampões e medição',
  resumo: 'Calcula inclinação e offset do eletrodo com dois tampões e converte o mV medido em pH com compensação de temperatura.',
  entradas: [
    { id: 'ph1', rotulo: 'Tampão 1 (pH)', dim: 'adimensional', unidade: 'un', padrao: 7 },
    { id: 'mv1', rotulo: 'Leitura no tampão 1', dim: 'tensao', unidade: 'mV', padrao: -4 },
    { id: 'ph2', rotulo: 'Tampão 2 (pH)', dim: 'adimensional', unidade: 'un', padrao: 4.01 },
    { id: 'mv2', rotulo: 'Leitura no tampão 2', dim: 'tensao', unidade: 'mV', padrao: 167 },
    { id: 'tCal', rotulo: 'Temperatura na calibração', dim: 'temperatura', unidade: 'C', padrao: 25 },
    { id: 'mv', rotulo: 'Leitura no processo', dim: 'tensao', unidade: 'mV', padrao: -95 },
    { id: 'tMed', rotulo: 'Temperatura do processo', dim: 'temperatura', unidade: 'C', padrao: 45 },
  ],
  hipoteses: ['E = E₀ − S·(pH − 7), ponto isopotencial em pH 7.', 'Inclinação proporcional à temperatura absoluta (Nernst: 59,16 mV/pH a 25 °C).', 'Valores dos tampões na temperatura da calibração (veja a tabela do fabricante).'],
  norma: 'IEC 60746-2',
  calcular(v) {
    const mv1 = v.mv1 * 1000
    const mv2 = v.mv2 * 1000
    const mv = v.mv * 1000
    const { S, E0 } = calibraPh(v.ph1, mv1, v.ph2, mv2)
    const N = nernstMv(v.tCal)
    const ef = (S / N) * 100
    const p = phMedido(mv, S, E0, v.tCal, v.tMed)
    const avisos: string[] = []
    if (ef < 95 || ef > 102) avisos.push(`Eficiência de ${num(ef, 1)}%: fora de 95–102%. Limpe ou troque o eletrodo.`)
    if (Math.abs(E0) > 30) avisos.push(`Offset de ${num(E0, 1)} mV em pH 7: acima de ±30 mV indica referência contaminada.`)
    return {
      resultados: [
        { rotulo: 'pH do processo', valor: p, dim: 'adimensional', unidade: 'un', destaque: true, casas: 2 },
        { rotulo: 'Inclinação (slope)', valor: S / 1000, dim: 'tensao', unidade: 'mV', casas: 2, nota: 'por unidade de pH' },
        { rotulo: 'Eficiência', valor: ef, dim: 'percentual', unidade: 'pct', casas: 1, destaque: true },
        { rotulo: 'Offset em pH 7', valor: E0 / 1000, dim: 'tensao', unidade: 'mV', casas: 1 },
      ],
      passos: [
        { titulo: 'Inclinação', formula: 'S = (E₁ − E₂) / (pH₂ − pH₁)', conta: `(${num(mv1, 1)} − ${num(mv2, 1)}) / (${num(v.ph2, 2)} − ${num(v.ph1, 2)}) = ${num(S, 2)} mV/pH` },
        { titulo: 'Nernst e eficiência', formula: 'SN = ln10·R·T/F ; ef = S/SN', conta: `SN(${num(v.tCal, 1)} °C) = ${num(N, 2)} mV/pH → ${num(ef, 1)}%` },
        { titulo: 'Offset', formula: 'E₀ = E₁ + S·(pH₁ − 7)', conta: `${num(E0, 1)} mV` },
        { titulo: 'Compensação de temperatura', formula: 'S(T) = S·Tmed/Tcal (K)', conta: `${num((S * CtoK(v.tMed)) / CtoK(v.tCal), 2)} mV/pH` },
        { titulo: 'pH', formula: 'pH = 7 − (E − E₀)/S(T)', conta: num(p, 2) },
      ],
      avisos,
      cena: { tipo: 'analisador', variante: 'ph' },
      mostradores: [{ rotulo: 'Potencial', de: 0, ate: mv, unidade: 'mV', casas: 1 }, { rotulo: 'pH', de: 7, ate: p, unidade: '', casas: 2 }],
    }
  },
}

const condutividade: Calculadora = {
  id: 'analise-condutividade',
  grandeza: 'analisadores',
  tecnologia: 'Condutividade',
  tipo: 'Constante de célula e compensação a 25 °C',
  resumo: 'Converte a condutância medida em condutividade e refere a 25 °C com o coeficiente de temperatura.',
  entradas: [
    { id: 'K', rotulo: 'Constante da célula', dim: 'inversoComprimento', unidade: 'cm-1', padrao: 0.1, min: 0, dica: '0,01 cm⁻¹ para água ultrapura; 0,1 para condensado; 1 para água de processo; 10 para salmoura.' },
    { id: 'G', rotulo: 'Condutância medida', dim: 'condutancia', unidade: 'uS', padrao: 1.5, min: 0 },
    { id: 't', rotulo: 'Temperatura da amostra', dim: 'temperatura', unidade: 'C', padrao: 40 },
    { id: 'alfa', rotulo: 'Coeficiente de temperatura', dim: 'percentual', unidade: 'pct', padrao: 2, dica: '% por °C. Sais neutros ≈ 2,0; ácidos ≈ 1,5; água ultrapura usa curva própria.' },
  ],
  hipoteses: ['κ = K·G ; κ25 = κT / [1 + α·(T − 25)] (compensação linear).'],
  norma: 'IEC 60746-3; ASTM D1125',
  calcular(v) {
    const kT = v.K * v.G
    const k25 = kT / (1 + (v.alfa / 100) * (v.t - 25))
    return {
      resultados: [
        { rotulo: 'Condutividade a 25 °C', valor: k25, dim: 'condutividade', unidade: 'uScm', destaque: true },
        { rotulo: 'Condutividade na temperatura da amostra', valor: kT, dim: 'condutividade', unidade: 'uScm' },
      ],
      passos: [
        { titulo: 'Condutividade bruta', formula: 'κT = K · G', conta: `${num(v.K / 100, 4)} cm⁻¹ × ${num(v.G * 1e6, 3)} µS = ${fmt(kT, 'condutividade', 'uScm', 3)}` },
        { titulo: 'Referência a 25 °C', formula: 'κ25 = κT / [1 + α·(T − 25)]', conta: `${num(kT * 1e4, 3)} / [1 + ${num(v.alfa / 100, 4)} × ${num(v.t - 25, 1)}] = ${fmt(k25, 'condutividade', 'uScm', 3)}` },
      ],
      avisos: [],
      cena: { tipo: 'analisador', variante: 'condutividade' },
      mostradores: [mostrador('Condutividade a 25 °C', 0, k25, 'condutividade', 'uScm', { casas: 3 })],
    }
  },
}

const zirconia: Calculadora = {
  id: 'analise-zirconia',
  grandeza: 'analisadores',
  tecnologia: 'Oxigênio (zircônia)',
  tipo: 'Célula de óxido de zircônio',
  resumo: 'O₂ nos gases de combustão de fornos e caldeiras. A célula aquecida gera mV pela equação de Nernst.',
  entradas: [
    { id: 'mv', rotulo: 'f.e.m. da célula', dim: 'tensao', unidade: 'mV', padrao: 49 },
    { id: 't', rotulo: 'Temperatura da célula', dim: 'temperatura', unidade: 'C', padrao: 736, dica: 'Controlada pelo aquecedor (tipicamente 700–750 °C).' },
    { id: 'ref', rotulo: 'O₂ no gás de referência', dim: 'percentual', unidade: 'pct', padrao: 20.95 },
    { id: 'o2', rotulo: 'O₂ para conferir o mV esperado', dim: 'percentual', unidade: 'pct', padrao: 3 },
  ],
  hipoteses: ['E = (R·T / 4F)·ln(Pref/Pamostra), mesma pressão total nos dois lados.', 'Leitura em base úmida (o gás não é secado na sonda in situ).'],
  calcular(v) {
    const o2 = zirconiaO2(v.mv * 1000, v.t, v.ref)
    const mvEsp = zirconiaMv(v.o2, v.t, v.ref)
    const k = ((R_GAS * CtoK(v.t)) / (4 * FARADAY)) * 1000
    return {
      resultados: [
        { rotulo: 'O₂ na amostra', valor: o2, dim: 'percentual', unidade: 'pct', destaque: true, casas: 2 },
        { rotulo: `mV esperado com ${num(v.o2, 2)}% O₂`, valor: mvEsp / 1000, dim: 'tensao', unidade: 'mV', casas: 2, destaque: true },
      ],
      passos: [
        { titulo: 'Constante da célula', formula: 'R·T / 4F', conta: `8,3145 × ${num(CtoK(v.t), 2)} / (4 × 96 485) = ${num(k, 4)} mV` },
        { titulo: 'O₂', formula: '%O₂ = %ref · e^(−4F·E / R·T)', conta: `${num(v.ref, 2)} × e^(−${num(v.mv * 1000, 2)}/${num(k, 3)}) = ${num(o2, 3)}%` },
        { titulo: 'Conferência', formula: 'E = (R·T/4F)·ln(%ref / %O₂)', conta: `${num(mvEsp, 2)} mV para ${num(v.o2, 2)}%` },
      ],
      avisos: [],
      cena: { tipo: 'analisador', variante: 'zirconia' },
      mostradores: [{ rotulo: 'f.e.m.', de: 0, ate: v.mv * 1000, unidade: 'mV', casas: 1 }, { rotulo: 'O₂', de: v.ref, ate: o2, unidade: '%', casas: 2, valor: (x) => zirconiaO2(v.mv * 1000 * x, v.t, v.ref) }],
    }
  },
}

const ppm: Calculadora = {
  id: 'analise-ppm',
  grandeza: 'analisadores',
  tecnologia: 'Analisadores de gás',
  tipo: 'ppm ↔ mg/m³',
  resumo: 'Converte concentração em volume (ppm) para massa por volume, na pressão e temperatura de referência.',
  entradas: [
    { tipo: 'opcao', id: 'gas', rotulo: 'Gás', padrao: 'h2s', opcoes: Object.entries(GASES).map(([valor, g]) => ({ valor, rotulo: g.nome })) },
    { id: 'M', rotulo: 'Massa molar (g/mol)', dim: 'adimensional', unidade: 'un', padrao: 34.08, min: 0, se: (o) => o.gas === 'outro' },
    { id: 'ppm', rotulo: 'Concentração', dim: 'adimensional', unidade: 'un', padrao: 10, dica: 'Em ppm (v/v).' },
    { id: 'mg', rotulo: 'Concentração em massa (para converter ao contrário)', dim: 'concentracao', unidade: 'mgm3', padrao: 50 },
    { id: 't', rotulo: 'Temperatura de referência', dim: 'temperatura', unidade: 'C', padrao: 25, dica: '25 °C (higiene ocupacional, NR-15 usa 25 °C); 0 °C para Nm³ de emissões.' },
    { id: 'p', rotulo: 'Pressão de referência', dim: 'pressao', unidade: 'kPa', padrao: 101.325, min: 0 },
  ],
  hipoteses: ['Gás ideal: volume molar = R·T/P (24,45 L/mol a 25 °C e 1 atm; 22,41 L/mol a 0 °C).'],
  calcular(v, o) {
    const M = o.gas === 'outro' ? v.M : GASES[o.gas].M
    const mg = ppmParaMg(v.ppm, M, v.t, v.p)
    const ppmInv = v.mg / ppmParaMg(1, M, v.t, v.p)
    const vm = ((R_GAS * CtoK(v.t)) / v.p) * 1000
    return {
      resultados: [
        { rotulo: `${num(v.ppm, 3)} ppm equivalem a`, valor: mg, dim: 'concentracao', unidade: 'mgm3', destaque: true, casas: 3 },
        { rotulo: `${num(v.mg, 3)} mg/m³ equivalem a (ppm)`, valor: ppmInv, dim: 'adimensional', unidade: 'un', destaque: true, casas: 3 },
        { rotulo: 'Volume molar (L/mol)', valor: vm, dim: 'adimensional', unidade: 'un', casas: 3 },
      ],
      passos: [
        { titulo: 'Volume molar', formula: 'Vm = R·T / P', conta: `8,3145 × ${num(CtoK(v.t), 2)} / ${num(v.p, 0)} Pa = ${num(vm, 3)} L/mol` },
        { titulo: 'Conversão', formula: 'mg/m³ = ppm · M / Vm', conta: `${num(v.ppm, 3)} × ${num(M, 3)} / ${num(vm, 3)} = ${num(mg, 3)} mg/m³` },
        { titulo: 'Inversa', formula: 'ppm = (mg/m³) · Vm / M', conta: `${num(v.mg, 3)} × ${num(vm, 3)} / ${num(M, 3)} = ${num(ppmInv, 3)} ppm` },
      ],
      avisos: [],
      cena: { tipo: 'analisador', variante: 'gas' },
      mostradores: [{ rotulo: 'ppm', de: 0, ate: v.ppm, unidade: 'ppm', casas: 2 }, { rotulo: 'mg/m³', de: 0, ate: mg, unidade: 'mg/m³', casas: 2 }],
    }
  },
}

const correcaoO2: Calculadora = {
  id: 'analise-correcao-o2',
  grandeza: 'analisadores',
  tecnologia: 'Analisadores de gás',
  tipo: 'Correção para O₂ de referência (emissões)',
  resumo: 'Emissões de fornos e caldeiras são comparadas ao limite numa mesma diluição: corrige a concentração para o O₂ de referência.',
  entradas: [
    { id: 'c', rotulo: 'Concentração medida (base seca)', dim: 'concentracao', unidade: 'mgm3', padrao: 180 },
    { id: 'o2m', rotulo: 'O₂ medido (base seca)', dim: 'percentual', unidade: 'pct', padrao: 6 },
    { id: 'o2r', rotulo: 'O₂ de referência', dim: 'percentual', unidade: 'pct', padrao: 3, dica: 'Definido na licença ou na resolução aplicável (ex.: CONAMA 382/436, por tipo de fonte).' },
  ],
  hipoteses: ['Cref = Cmed·(21 − O₂ref)/(21 − O₂med), com concentração e O₂ na mesma base (seca).'],
  norma: 'CONAMA 382/2006 e 436/2011',
  calcular(v) {
    const cr = (v.c * (21 - v.o2r)) / (21 - v.o2m)
    return {
      resultados: [{ rotulo: `Concentração a ${num(v.o2r, 1)}% O₂`, valor: cr, dim: 'concentracao', unidade: 'mgm3', destaque: true, casas: 1 }],
      passos: [{ titulo: 'Correção', formula: 'Cref = Cmed · (21 − O₂ref) / (21 − O₂med)', conta: `${num(v.c, 1)} × (21 − ${num(v.o2r, 1)}) / (21 − ${num(v.o2m, 1)}) = ${num(cr, 1)} mg/m³` }],
      avisos: v.o2m >= 21 ? ['O₂ medido precisa ser menor que 21%.'] : [],
      cena: { tipo: 'analisador', variante: 'gas' },
      mostradores: [{ rotulo: 'Medida', de: v.c, ate: v.c, unidade: 'mg/m³', casas: 1 }, { rotulo: 'Corrigida', de: v.c, ate: cr, unidade: 'mg/m³', casas: 1 }],
    }
  },
}

const umidade: Calculadora = {
  id: 'analise-umidade',
  grandeza: 'analisadores',
  tecnologia: 'Umidade',
  tipo: 'Ponto de orvalho ↔ ppmv',
  resumo: 'Converte ponto de orvalho em teor de água (ppmv) e calcula o ponto de orvalho em outra pressão (ar comprimido, gases).',
  entradas: [
    { id: 'td', rotulo: 'Ponto de orvalho medido', dim: 'temperatura', unidade: 'C', padrao: -40 },
    { id: 'p', rotulo: 'Pressão na medição (absoluta)', dim: 'pressao', unidade: 'kPa', padrao: 801.3, min: 0 },
    { id: 'p2', rotulo: 'Converter para a pressão (absoluta)', dim: 'pressao', unidade: 'kPa', padrao: 101.325, min: 0 },
  ],
  hipoteses: ['Magnus (WMO): sobre água acima de 0 °C e sobre gelo abaixo (ponto de geada).', 'Gás ideal; vale para ar e gases inertes. Gás natural com hidrocarbonetos pesados exige ISO 18453.'],
  norma: 'ISO 8573-3 (ar comprimido)',
  calcular(v) {
    const e = pvSat(v.td)
    const ppmv = (e / v.p) * 1e6
    const td2 = orvalho((e * v.p2) / v.p)
    return {
      resultados: [
        { rotulo: 'Teor de água', valor: ppmv, dim: 'adimensional', unidade: 'un', destaque: true, casas: 1, nota: 'ppmv' },
        { rotulo: 'Ponto de orvalho na outra pressão', valor: td2, dim: 'temperatura', unidade: 'C', destaque: true },
        { rotulo: 'Pressão parcial de vapor', valor: e, dim: 'pressao', unidade: 'Pa', casas: 3 },
      ],
      passos: [
        { titulo: 'Pressão de vapor no orvalho', formula: v.td >= 0 ? 'e = 611,2·e^(17,62·t / (243,12 + t))' : 'e = 611,2·e^(22,46·t / (272,62 + t))  (gelo)', conta: `${num(e, 4)} Pa` },
        { titulo: 'Fração molar', formula: 'ppmv = e / P · 10⁶', conta: `${num(e, 4)} / ${num(v.p, 0)} × 10⁶ = ${num(ppmv, 1)} ppmv` },
        { titulo: 'Outra pressão', formula: 'e₂ = e · P₂/P → t₂ = Magnus⁻¹(e₂)', conta: `e₂ = ${num((e * v.p2) / v.p, 4)} Pa → ${fmt(td2, 'temperatura', 'C', 1)}` },
      ],
      avisos: [],
      cena: { tipo: 'analisador', variante: 'umidade' },
      mostradores: [mostrador('Orvalho', 20, v.td, 'temperatura', 'C', { casas: 1 }), { rotulo: 'ppmv', de: (pvSat(20) / v.p) * 1e6, ate: ppmv, unidade: 'ppmv', casas: 1, valor: (x) => (pvSat(20 + (v.td - 20) * x) / v.p) * 1e6 }],
    }
  },
}

const calibracao: Calculadora = {
  id: 'analise-calibracao',
  grandeza: 'analisadores',
  tecnologia: 'Analisadores de gás',
  tipo: 'Calibração com gás de zero e span',
  resumo: 'Com as leituras no gás de zero e no gás padrão, corrige a leitura do analisador (ganho e offset).',
  entradas: [
    { id: 'z', rotulo: 'Concentração do gás de zero', dim: 'adimensional', unidade: 'un', padrao: 0 },
    { id: 'zl', rotulo: 'Leitura no zero', dim: 'adimensional', unidade: 'un', padrao: 0.4 },
    { id: 's', rotulo: 'Concentração do gás de span (certificado)', dim: 'adimensional', unidade: 'un', padrao: 80 },
    { id: 'sl', rotulo: 'Leitura no span', dim: 'adimensional', unidade: 'un', padrao: 76.8 },
    { id: 'l', rotulo: 'Leitura atual no processo', dim: 'adimensional', unidade: 'un', padrao: 42 },
  ],
  hipoteses: ['Resposta linear entre zero e span. Mesma unidade em todas as entradas (ppm, %, mg/m³).'],
  calcular(v) {
    const ganho = (v.s - v.z) / (v.sl - v.zl)
    const corr = v.z + (v.l - v.zl) * ganho
    const derivaSpan = ((v.sl - v.s) / v.s) * 100
    return {
      resultados: [
        { rotulo: 'Leitura corrigida', valor: corr, dim: 'adimensional', unidade: 'un', destaque: true, casas: 3 },
        { rotulo: 'Ganho', valor: ganho, dim: 'adimensional', unidade: 'un', casas: 4 },
        { rotulo: 'Deriva no span', valor: derivaSpan, dim: 'percentual', unidade: 'pct', casas: 2 },
      ],
      passos: [
        { titulo: 'Ganho', formula: 'k = (Cspan − Czero) / (Lspan − Lzero)', conta: num(ganho, 5) },
        { titulo: 'Correção', formula: 'C = Czero + (L − Lzero) · k', conta: `${num(v.z, 3)} + (${num(v.l, 3)} − ${num(v.zl, 3)}) × ${num(ganho, 5)} = ${num(corr, 3)}` },
      ],
      avisos: Math.abs(derivaSpan) > 5 ? ['Deriva de span acima de 5%: verifique o analisador antes de só ajustar.'] : [],
      cena: { tipo: 'analisador', variante: 'calibracao' },
      mostradores: [{ rotulo: 'Lida', de: v.zl, ate: v.l, unidade: '', casas: 2 }, { rotulo: 'Corrigida', de: v.z, ate: corr, unidade: '', casas: 2 }],
    }
  },
}

export const CALC_ANALISADORES: Calculadora[] = [ph, condutividade, zirconia, ppm, correcaoO2, umidade, calibracao]
