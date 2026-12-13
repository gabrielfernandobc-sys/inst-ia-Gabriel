// Calculadoras de nível.
import { area, bissecao, mostrador, mostradorMA, tabelaFaixa, tipoDeZero } from './apoio'
import type { Calculadora, Entrada, Saida } from './tipos'
import { fmt, G, num, RHO_AGUA } from './unidades'

const kPa = (p: number) => fmt(p, 'pressao', 'kPa', 3)
const mmca = (p: number) => fmt(p, 'pressao', 'mmH2O', 1)
const m = (x: number) => fmt(x, 'comprimento', 'm', 3)
const rho = (r: number) => `${num(r, 1)} kg/m³`
const g = num(G, 5)

// ---------------------------------------------------------------------------
// Funções físicas (testadas em calculos.test.ts)
// ---------------------------------------------------------------------------

/** Pressão hidrostática ρ·g·h, Pa */
export const hidro = (r: number, h: number) => r * G * h

/** DP em tanque aberto ou vaso com perna seca. h0 = tomada de alta acima do transmissor. */
export function dpPernaSeca(L: number, rhoP: number, h0: number) {
  return hidro(rhoP, L + h0)
}

/** DP com perna molhada. H = distância entre tomadas, h0 = tomada de alta acima do transmissor. */
export function dpPernaMolhada(L: number, rhoP: number, H: number, rhoSelo: number, h0: number, rhoPernaAlta: number) {
  return hidro(rhoP, L) + hidro(rhoPernaAlta, h0) - hidro(rhoSelo, H + h0)
}

/** DP com dois selos remotos: a posição do transmissor se cancela. H = distância entre os selos. */
export function dpSeloDuplo(L: number, rhoP: number, H: number, rhoF: number) {
  return hidro(rhoP, L) - hidro(rhoF, H)
}

/** DP com um selo remoto no lado de alta e baixa aberta. hs = selo acima do transmissor (negativo se abaixo). */
export function dpSeloSimples(L: number, rhoP: number, hs: number, rhoF: number) {
  return hidro(rhoP, L) + hidro(rhoF, hs)
}

/** DP de interface: vaso sempre cheio acima da tomada de baixa; I = altura da interface acima da tomada de alta. */
export function dpInterface(I: number, H: number, rhoLeve: number, rhoPesado: number, rhoPernas: number) {
  return hidro(rhoPesado, I) + hidro(rhoLeve, H - I) - hidro(rhoPernas, H)
}

/** Velocidade da onda: radar no vapor (c/√εr), ultrassom no ar com temperatura, laser */
export function velocidadeOnda(tipo: string, tC: number, er: number) {
  const C = 299_792_458
  if (tipo === 'ultrassom') return 331.3 * Math.sqrt(1 + tC / 273.15)
  if (tipo === 'laser') return C / 1.0003
  return C / Math.sqrt(er)
}

/** Capacitância de sonda coaxial: C = 2πε₀[εL·L + εV·(Lp − L)] / ln(D/d) */
export function capacitanciaCoaxial(L: number, Lp: number, dHaste: number, dTubo: number, erL: number, erV: number) {
  const e0 = 8.8541878128e-12
  return (2 * Math.PI * e0 * (erL * L + erV * (Lp - L))) / Math.log(dTubo / dHaste)
}

/** Profundidade de submersão de uma boia esférica (calota com volume m/ρ) */
export function submersaoEsfera(massa: number, D: number, rhoL: number): number {
  const R = D / 2
  const vol = massa / rhoL
  const Vt = (Math.PI * D ** 3) / 6
  if (vol >= Vt) return D // afunda
  return bissecao((h) => (Math.PI * h * h * (3 * R - h)) / 3, vol, 0, D)
}

/** Coeficientes de atenuação mássica (cm²/g), NIST XCOM, aprox. */
export const MU_GAMA: Record<string, { agua: number; aco: number; nome: string }> = {
  cs137: { agua: 0.0857, aco: 0.0734, nome: 'Cs-137 (662 keV)' },
  co60: { agua: 0.0632, aco: 0.0550, nome: 'Co-60 (1,25 MeV)' },
}

// ---------------------------------------------------------------------------
// Entradas comuns
// ---------------------------------------------------------------------------

const eLmin = (dica = 'Altura do líquido acima da tomada de alta que deve corresponder a 4 mA'): Entrada => ({
  id: 'Lmin', rotulo: 'Nível em 0% (4 mA)', dim: 'comprimento', unidade: 'm', padrao: 0, dica, min: 0,
})
const eLmax = (dica = 'Altura do líquido acima da tomada de alta que deve corresponder a 20 mA', padrao = 3): Entrada => ({
  id: 'Lmax', rotulo: 'Nível em 100% (20 mA)', dim: 'comprimento', unidade: 'm', padrao, dica, min: 0,
})
const eRho = (padrao = 0.85, rotulo = 'Densidade do processo'): Entrada => ({
  id: 'rhoP', rotulo, dim: 'densidade', unidade: 'rel', padrao, dica: 'Na temperatura de operação. Densidade relativa 1 = 1000 kg/m³.', min: 1,
})

function avisoFaixa(Lmin: number, Lmax: number, avisos: string[]) {
  if (Lmax <= Lmin) avisos.push('O nível em 100% precisa ser maior que o nível em 0%.')
}

function saidaRangeDp(
  lrv: number,
  urv: number,
  Lmin: number,
  Lmax: number,
  passos: Saida['passos'],
  avisos: string[],
  cena: Saida['cena'],
  rotuloVar = 'Nível',
): Saida {
  avisoFaixa(Lmin, Lmax, avisos)
  return {
    resultados: [
      { rotulo: 'LRV (4 mA)', valor: lrv, dim: 'pressao', unidade: 'kPa', destaque: true },
      { rotulo: 'URV (20 mA)', valor: urv, dim: 'pressao', unidade: 'kPa', destaque: true },
      { rotulo: 'Span', valor: urv - lrv, dim: 'pressao', unidade: 'kPa', nota: tipoDeZero(lrv, urv) },
    ],
    passos,
    avisos,
    cena,
    mostradores: [
      mostrador(rotuloVar, Lmin, Lmax, 'comprimento', 'm', { casas: 2 }),
      mostrador('ΔP no transmissor', lrv, urv, 'pressao', 'kPa', { casas: 2 }),
      mostradorMA(),
    ],
    varia: rotuloVar,
    tabela: tabelaFaixa('Tabela de calibração', rotuloVar, Lmin, Lmax, 'comprimento', 'm', 'ΔP', lrv, urv, 'pressao', 'kPa'),
  }
}

// ---------------------------------------------------------------------------
// Calculadoras
// ---------------------------------------------------------------------------

const dpSeca: Calculadora = {
  id: 'nivel-dp-seca',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Tanque aberto ou perna seca',
  resumo: 'Range do transmissor de nível por DP com o lado de baixa aberto para a atmosfera ou ligado ao vapor por perna seca.',
  entradas: [
    eLmin(),
    eLmax(),
    eRho(),
    { id: 'h0', rotulo: 'Tomada de alta acima do transmissor', dim: 'comprimento', unidade: 'm', padrao: 0.5, min: 0,
      dica: 'Desnível entre a tomada do tanque e o diafragma do transmissor. A linha cheia de líquido soma pressão e suprime o zero.' },
  ],
  hipoteses: [
    'Linha de impulso do lado de alta cheia com o próprio líquido do processo.',
    'Lado de baixa aberto para a atmosfera (tanque aberto) ou ligado ao topo do vaso por perna seca, sem condensado.',
    'Densidade do vapor desprezada. g = 9,80665 m/s².',
  ],
  norma: 'ISA 51.1 (zero suprimido e elevado)',
  calcular(v) {
    const { Lmin, Lmax, rhoP, h0 } = v
    const lrv = dpPernaSeca(Lmin, rhoP, h0)
    const urv = dpPernaSeca(Lmax, rhoP, h0)
    const avisos: string[] = []
    const ta = 0.12 * Math.max(Lmax, 0.5)
    return saidaRangeDp(lrv, urv, Lmin, Lmax, [
      { titulo: 'Pressão no lado de alta', formula: 'P(H) = ρ · g · (L + h₀)', conta: `ρ = ${rho(rhoP)}, g = ${g} m/s², h₀ = ${m(h0)}` },
      { titulo: 'Em 0% (LRV)', formula: 'LRV = ρ · g · (Lmin + h₀)', conta: `${num(rhoP, 1)} × ${g} × (${num(Lmin, 3)} + ${num(h0, 3)}) = ${kPa(lrv)} = ${mmca(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'URV = ρ · g · (Lmax + h₀)', conta: `${num(rhoP, 1)} × ${g} × (${num(Lmax, 3)} + ${num(h0, 3)}) = ${kPa(urv)} = ${mmca(urv)}` },
      { titulo: 'Span', formula: 'Span = URV − LRV = ρ · g · (Lmax − Lmin)', conta: `${kPa(urv - lrv)}: o desnível h₀ só desloca a faixa, não muda o span` },
    ], avisos, {
      tipo: 'tanque', variante: 'dp', altura: ta + Lmax * 1.15, nivelDe: ta + Lmin, nivelAte: ta + Lmax,
      tomadaAlta: ta, tx: ta - h0, pernaBaixa: 'atm', pernaAlta: 'processo',
    })
  },
}

const dpMolhada: Calculadora = {
  id: 'nivel-dp-molhada',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Vaso fechado com perna molhada',
  resumo: 'Vaso pressurizado com vapor condensável: a perna de baixa fica cheia de líquido de selagem e o zero sai elevado (negativo).',
  entradas: [
    eLmin(),
    eLmax(),
    { id: 'H', rotulo: 'Distância entre as tomadas', dim: 'comprimento', unidade: 'm', padrao: 3.2, min: 0,
      dica: 'Da tomada de alta (embaixo) até a tomada de baixa (em cima).' },
    eRho(),
    { id: 'rhoS', rotulo: 'Densidade do líquido na perna molhada', dim: 'densidade', unidade: 'rel', padrao: 1.0, min: 1,
      dica: 'Condensado (≈ 1,0), glicol (≈ 1,11) ou o fluido de selagem usado.' },
    { id: 'h0', rotulo: 'Tomada de alta acima do transmissor', dim: 'comprimento', unidade: 'm', padrao: 0.5, min: 0 },
    { tipo: 'opcao', id: 'pernaAlta', rotulo: 'Perna de alta cheia com', padrao: 'processo',
      opcoes: [{ valor: 'processo', rotulo: 'Líquido do processo' }, { valor: 'selagem', rotulo: 'Mesmo fluido de selagem' }] },
  ],
  hipoteses: [
    'A pressão do vapor age igual nos dois lados e se cancela.',
    'As duas pernas descem até o transmissor; a perna de baixa fica cheia do fluido de selagem até a tomada de baixa.',
    'Com o mesmo fluido nas duas pernas, a altura do transmissor se cancela.',
  ],
  norma: 'ISA 51.1 (zero elevado)',
  calcular(v, o) {
    const { Lmin, Lmax, H, rhoP, rhoS, h0 } = v
    const rhoA = o.pernaAlta === 'selagem' ? rhoS : rhoP
    const lrv = dpPernaMolhada(Lmin, rhoP, H, rhoS, h0, rhoA)
    const urv = dpPernaMolhada(Lmax, rhoP, H, rhoS, h0, rhoA)
    const avisos: string[] = []
    if (Lmax > H) avisos.push('O nível em 100% passa da tomada de baixa: acima dela o transmissor não enxerga variação.')
    const ta = 0.12 * Math.max(H, 0.5)
    return saidaRangeDp(lrv, urv, Lmin, Lmax, [
      { titulo: 'Lado de alta', formula: 'P(H) = Pv + ρp·g·L + ρa·g·h₀', conta: `ρp = ${rho(rhoP)}, perna de alta com ${rho(rhoA)}, h₀ = ${m(h0)}` },
      { titulo: 'Lado de baixa (perna molhada)', formula: 'P(L) = Pv + ρs·g·(H + h₀)', conta: `ρs = ${rho(rhoS)}, H = ${m(H)} → coluna de ${kPa(hidro(rhoS, H + h0))}` },
      { titulo: 'ΔP = P(H) − P(L)', formula: 'ΔP = ρp·g·L + ρa·g·h₀ − ρs·g·(H + h₀)', conta: 'A pressão do vapor (Pv) se cancela' },
      { titulo: 'Em 0% (LRV)', formula: 'L = Lmin', conta: `LRV = ${kPa(lrv)} = ${mmca(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'L = Lmax', conta: `URV = ${kPa(urv)} = ${mmca(urv)}` },
    ], avisos, {
      tipo: 'tanque', variante: 'dp', altura: ta + H * 1.12, nivelDe: ta + Lmin, nivelAte: ta + Lmax,
      tomadaAlta: ta, tomadaBaixa: ta + H, tx: ta - h0, pernaBaixa: 'molhada', pernaAlta: o.pernaAlta === 'selagem' ? 'selagem' : 'processo',
    })
  },
}

const seloDuplo: Calculadora = {
  id: 'nivel-selo-duplo',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Selo remoto duplo (capilares)',
  resumo: 'Dois selos diafragma com capilares cheios de fluido de enchimento. Comum em vasos pressurizados de refinaria.',
  entradas: [
    { ...eLmin('Altura do líquido acima do selo de baixo em 4 mA'), id: 'Lmin' },
    { ...eLmax('Altura do líquido acima do selo de baixo em 20 mA', 2.5), id: 'Lmax' },
    { id: 'H', rotulo: 'Distância entre os selos', dim: 'comprimento', unidade: 'm', padrao: 3, min: 0 },
    eRho(0.8),
    { id: 'rhoF', rotulo: 'Densidade do fluido de enchimento', dim: 'densidade', unidade: 'rel', padrao: 0.934, min: 1,
      dica: 'Silicone DC 200 ≈ 0,934; DC 704 (alta temperatura) ≈ 1,07; Halocarbon ≈ 1,85; glicerina/água ≈ 1,13.' },
  ],
  hipoteses: [
    'Os dois capilares estão cheios do mesmo fluido, então a altura do transmissor se cancela no ΔP (só importa para limites de vácuo).',
    'Densidade do fluido de enchimento na temperatura ambiente média.',
  ],
  norma: 'ISA 51.1; IEC 61518 (selos diafragma)',
  calcular(v) {
    const { Lmin, Lmax, H, rhoP, rhoF } = v
    const lrv = dpSeloDuplo(Lmin, rhoP, H, rhoF)
    const urv = dpSeloDuplo(Lmax, rhoP, H, rhoF)
    const avisos: string[] = []
    if (Lmax > H) avisos.push('O nível em 100% passa do selo de cima: acima dele o ΔP não muda mais.')
    const ta = 0.12 * Math.max(H, 0.5)
    return saidaRangeDp(lrv, urv, Lmin, Lmax, [
      { titulo: 'Lado de alta (selo de baixo)', formula: 'P(H) = Pv + ρp·g·L + ρf·g·hₜ', conta: 'hₜ = desnível entre o selo de baixo e o transmissor' },
      { titulo: 'Lado de baixa (selo de cima)', formula: 'P(L) = Pv + ρf·g·(H + hₜ)', conta: `O capilar de baixa é mais alto que o de alta em H = ${m(H)}` },
      { titulo: 'ΔP: hₜ e Pv se cancelam', formula: 'ΔP = ρp·g·L − ρf·g·H', conta: `ρf·g·H = ${rho(rhoF)} × ${g} × ${num(H, 3)} = ${kPa(hidro(rhoF, H))}` },
      { titulo: 'Em 0% (LRV)', formula: 'LRV = ρp·g·Lmin − ρf·g·H', conta: `${kPa(hidro(rhoP, Lmin))} − ${kPa(hidro(rhoF, H))} = ${kPa(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'URV = ρp·g·Lmax − ρf·g·H', conta: `${kPa(hidro(rhoP, Lmax))} − ${kPa(hidro(rhoF, H))} = ${kPa(urv)}` },
    ], avisos, {
      tipo: 'tanque', variante: 'selo-duplo', altura: ta + H * 1.12, nivelDe: ta + Lmin, nivelAte: ta + Lmax,
      tomadaAlta: ta, tomadaBaixa: ta + H, tx: ta - 0.3 * H, pernaBaixa: 'capilar', pernaAlta: 'capilar',
    })
  },
}

const seloSimples: Calculadora = {
  id: 'nivel-selo-simples',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Selo remoto simples (tanque aberto)',
  resumo: 'Um selo no fundo do tanque e o lado de baixa aberto. A coluna do capilar entra no range.',
  entradas: [
    { ...eLmin('Altura do líquido acima do selo em 4 mA'), id: 'Lmin' },
    { ...eLmax('Altura do líquido acima do selo em 20 mA'), id: 'Lmax' },
    eRho(1.05),
    { id: 'rhoF', rotulo: 'Densidade do fluido de enchimento', dim: 'densidade', unidade: 'rel', padrao: 0.934, min: 1 },
    { id: 'hs', rotulo: 'Selo acima do transmissor', dim: 'comprimento', unidade: 'm', padrao: 1.2,
      dica: 'Positivo com o transmissor abaixo do selo; negativo com o transmissor acima.' },
  ],
  hipoteses: ['Lado de baixa do transmissor aberto para a atmosfera.', 'Capilar totalmente cheio, sem bolhas.'],
  norma: 'ISA 51.1; IEC 61518',
  calcular(v) {
    const { Lmin, Lmax, rhoP, rhoF, hs } = v
    const lrv = dpSeloSimples(Lmin, rhoP, hs, rhoF)
    const urv = dpSeloSimples(Lmax, rhoP, hs, rhoF)
    const ta = 0.12 * Math.max(Lmax, 0.5)
    return saidaRangeDp(lrv, urv, Lmin, Lmax, [
      { titulo: 'Pressão no transmissor', formula: 'P = ρp·g·L + ρf·g·hs', conta: `coluna do capilar: ${rho(rhoF)} × ${g} × ${num(hs, 3)} = ${kPa(hidro(rhoF, hs))}` },
      { titulo: 'Em 0% (LRV)', formula: 'LRV = ρp·g·Lmin + ρf·g·hs', conta: `${kPa(lrv)} = ${mmca(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'URV = ρp·g·Lmax + ρf·g·hs', conta: `${kPa(urv)} = ${mmca(urv)}` },
    ], [], {
      tipo: 'tanque', variante: 'selo-simples', altura: ta + Lmax * 1.15, nivelDe: ta + Lmin, nivelAte: ta + Lmax,
      tomadaAlta: ta, tx: ta - hs, pernaBaixa: 'atm', pernaAlta: 'capilar',
    })
  },
}

const interfaceDp: Calculadora = {
  id: 'nivel-interface-dp',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Interface entre dois líquidos',
  resumo: 'Interface água/hidrocarboneto em separadores e dessalgadoras, com o vaso sempre cheio acima da tomada de baixa.',
  entradas: [
    { id: 'Imin', rotulo: 'Interface em 0% (acima da tomada de alta)', dim: 'comprimento', unidade: 'm', padrao: 0, min: 0 },
    { id: 'Imax', rotulo: 'Interface em 100% (acima da tomada de alta)', dim: 'comprimento', unidade: 'm', padrao: 1.5, min: 0 },
    { id: 'H', rotulo: 'Distância entre as tomadas', dim: 'comprimento', unidade: 'm', padrao: 1.5, min: 0 },
    { id: 'rhoL', rotulo: 'Densidade do líquido leve (em cima)', dim: 'densidade', unidade: 'rel', padrao: 0.85, min: 1 },
    { id: 'rhoH', rotulo: 'Densidade do líquido pesado (embaixo)', dim: 'densidade', unidade: 'rel', padrao: 1.02, min: 1 },
    { id: 'rhoF', rotulo: 'Densidade do fluido nas pernas/capilares', dim: 'densidade', unidade: 'rel', padrao: 0.934, min: 1,
      dica: 'Com pernas molhadas cheias do líquido leve, use a densidade do leve.' },
  ],
  hipoteses: [
    'O líquido leve cobre sempre a tomada de baixa (vaso cheio).',
    'As duas pernas ou capilares têm o mesmo fluido, então a altura do transmissor se cancela.',
  ],
  norma: 'ISA 51.1',
  calcular(v) {
    const { Imin, Imax, H, rhoL, rhoH, rhoF } = v
    const lrv = dpInterface(Imin, H, rhoL, rhoH, rhoF)
    const urv = dpInterface(Imax, H, rhoL, rhoH, rhoF)
    const avisos: string[] = []
    if (Imax > H) avisos.push('A interface em 100% está acima da tomada de baixa: fora da faixa mensurável.')
    if (rhoH <= rhoL) avisos.push('O líquido pesado precisa ser mais denso que o leve.')
    if ((rhoH - rhoL) / RHO_AGUA < 0.1) avisos.push('Diferença de densidade pequena (< 0,1): o span fica pequeno e qualquer variação de densidade vira erro grande.')
    const ta = 0.12 * Math.max(H, 0.5)
    const s = saidaRangeDp(lrv, urv, Imin, Imax, [
      { titulo: 'Lado de alta', formula: 'P(H) = Pv + ρpes·g·I + ρleve·g·(H − I) + ρf·g·hₜ', conta: 'I = altura da interface acima da tomada de alta' },
      { titulo: 'Lado de baixa', formula: 'P(L) = Pv + ρf·g·(H + hₜ)', conta: `ρf·g·H = ${kPa(hidro(rhoF, H))}` },
      { titulo: 'ΔP', formula: 'ΔP = g·[ρpes·I + ρleve·(H − I) − ρf·H]', conta: `a cada metro de interface o ΔP muda (ρpes − ρleve)·g = ${kPa(hidro(rhoH - rhoL, 1))}/m` },
      { titulo: 'Em 0% (LRV)', formula: 'I = Imin', conta: `LRV = ${kPa(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'I = Imax', conta: `URV = ${kPa(urv)}` },
    ], avisos, {
      tipo: 'tanque', variante: 'interface', altura: ta + H * 1.25, nivelDe: ta + Imin, nivelAte: ta + Imax, topo: ta + H * 1.15,
      tomadaAlta: ta, tomadaBaixa: ta + H, tx: ta - 0.3 * H, pernaBaixa: 'capilar', pernaAlta: 'capilar',
    }, 'Interface')
    return s
  },
}

const borbulhador: Calculadora = {
  id: 'nivel-borbulhador',
  grandeza: 'nivel',
  tecnologia: 'Pressão diferencial (DP)',
  tipo: 'Borbulhamento (purga)',
  resumo: 'Um tubo mergulhado recebe ar ou nitrogênio; a pressão para formar bolhas na ponta é a coluna de líquido acima dela.',
  entradas: [
    { id: 'Lmin', rotulo: 'Nível em 0% (a partir do fundo)', dim: 'comprimento', unidade: 'm', padrao: 0.2, min: 0 },
    { id: 'Lmax', rotulo: 'Nível em 100% (a partir do fundo)', dim: 'comprimento', unidade: 'm', padrao: 2.5, min: 0 },
    { id: 'ponta', rotulo: 'Ponta do tubo acima do fundo', dim: 'comprimento', unidade: 'm', padrao: 0.1, min: 0 },
    eRho(1.1),
  ],
  hipoteses: ['Vazão de purga pequena: a perda de carga no tubo é desprezada.', 'Tanque aberto (em vaso fechado, use um transmissor de DP com a baixa no topo).'],
  calcular(v) {
    const { Lmin, Lmax, ponta, rhoP } = v
    const lrv = hidro(rhoP, Math.max(0, Lmin - ponta))
    const urv = hidro(rhoP, Math.max(0, Lmax - ponta))
    const avisos: string[] = []
    if (Lmin < ponta) avisos.push('O nível em 0% está abaixo da ponta do tubo: abaixo dela não há medição.')
    return saidaRangeDp(lrv, urv, Lmin, Lmax, [
      { titulo: 'Pressão do gás de purga', formula: 'P = ρ·g·(L − hponta)', conta: `hponta = ${m(ponta)}` },
      { titulo: 'Em 0% (LRV)', formula: 'LRV = ρ·g·(Lmin − hponta)', conta: `${kPa(lrv)} = ${mmca(lrv)}` },
      { titulo: 'Em 100% (URV)', formula: 'URV = ρ·g·(Lmax − hponta)', conta: `${kPa(urv)} = ${mmca(urv)}` },
    ], avisos, {
      tipo: 'tanque', variante: 'borbulhador', altura: Lmax * 1.15, nivelDe: Lmin, nivelAte: Lmax, ponta,
    })
  },
}

const tempoDeVoo: Calculadora = {
  id: 'nivel-tempo-voo',
  grandeza: 'nivel',
  tecnologia: 'Tempo de voo',
  tipo: 'Radar, onda guiada, ultrassom e laser',
  resumo: 'O sensor mede a distância até a superfície pelo tempo de ida e volta do pulso. O nível é a altura de referência menos a distância.',
  entradas: [
    { tipo: 'opcao', id: 'tec', rotulo: 'Tecnologia', padrao: 'radar', opcoes: [
      { valor: 'radar', rotulo: 'Radar sem contato' }, { valor: 'onda-guiada', rotulo: 'Radar de onda guiada (GWR)' },
      { valor: 'ultrassom', rotulo: 'Ultrassom' }, { valor: 'laser', rotulo: 'Laser' }] },
    { id: 'Href', rotulo: 'Altura de referência (flange até o fundo)', dim: 'comprimento', unidade: 'm', padrao: 12, min: 0 },
    { id: 'Lmin', rotulo: 'Nível em 0% (4 mA)', dim: 'comprimento', unidade: 'm', padrao: 0.5, min: 0 },
    { id: 'Lmax', rotulo: 'Nível em 100% (20 mA)', dim: 'comprimento', unidade: 'm', padrao: 11, min: 0 },
    { id: 'zm', rotulo: 'Zona morta (distância de bloqueio)', dim: 'comprimento', unidade: 'm', padrao: 0.3, min: 0,
      dica: 'Distância mínima abaixo do flange que o sensor consegue medir (do manual).' },
    { id: 'tC', rotulo: 'Temperatura do ar/vapor', dim: 'temperatura', unidade: 'C', padrao: 25, se: (o) => o.tec === 'ultrassom' },
    { id: 'er', rotulo: 'Constante dielétrica do vapor (εr)', dim: 'adimensional', unidade: 'un', padrao: 1.0, min: 1,
      se: (o) => o.tec === 'radar' || o.tec === 'onda-guiada', dica: 'Ar e a maioria dos vapores ≈ 1,0. Vapor d’água em alta pressão pode passar de 1,1.' },
  ],
  hipoteses: [
    'Nível = altura de referência − distância medida.',
    'Ultrassom: velocidade do som no ar c = 331,3·√(1 + T/273,15) m/s. Radar: c/√εr na fase vapor.',
  ],
  calcular(v, o) {
    const { Href, Lmin, Lmax, zm } = v
    const c = velocidadeOnda(o.tec, v.tC ?? 25, v.er ?? 1)
    const d0 = Href - Lmin
    const d100 = Href - Lmax
    const t0 = (2 * d0) / c
    const t100 = (2 * d100) / c
    const avisos: string[] = []
    avisoFaixa(Lmin, Lmax, avisos)
    if (d100 < zm) avisos.push(`O nível em 100% fica a ${m(d100)} do flange, dentro da zona morta de ${m(zm)}. Baixe o URV ou use extensão de bocal.`)
    if (Lmax > Href) avisos.push('O nível em 100% não pode passar da altura de referência.')
    const un = o.tec === 'ultrassom' ? 'ms' : 'ns'
    return {
      resultados: [
        { rotulo: 'Distância em 0% (4 mA)', valor: d0, dim: 'comprimento', unidade: 'm', destaque: true },
        { rotulo: 'Distância em 100% (20 mA)', valor: d100, dim: 'comprimento', unidade: 'm', destaque: true },
        { rotulo: 'Velocidade da onda', valor: c, dim: 'velocidade', unidade: 'ms' },
        { rotulo: 'Tempo de ida e volta em 0%', valor: t0, dim: 'tempo', unidade: un },
        { rotulo: 'Tempo de ida e volta em 100%', valor: t100, dim: 'tempo', unidade: un },
      ],
      passos: [
        { titulo: 'Velocidade da onda', formula: o.tec === 'ultrassom' ? 'c = 331,3·√(1 + T/273,15)' : o.tec === 'laser' ? 'c ≈ 299 792 458 / 1,0003 m/s' : 'c = 299 792 458 / √εr', conta: `c = ${num(c, o.tec === 'ultrassom' ? 2 : 0)} m/s` },
        { titulo: 'Distância em 0%', formula: 'd₀ = Href − Lmin', conta: `${num(Href, 3)} − ${num(Lmin, 3)} = ${m(d0)}` },
        { titulo: 'Distância em 100%', formula: 'd₁₀₀ = Href − Lmax', conta: `${num(Href, 3)} − ${num(Lmax, 3)} = ${m(d100)}` },
        { titulo: 'Tempo de voo', formula: 't = 2·d / c', conta: `0%: ${fmt(t0, 'tempo', un, 3)} · 100%: ${fmt(t100, 'tempo', un, 3)}` },
      ],
      avisos,
      cena: { tipo: 'tanque', variante: o.tec as 'radar', altura: Href, nivelDe: Lmin, nivelAte: Lmax, zonaMorta: zm },
      mostradores: [
        mostrador('Nível', Lmin, Lmax, 'comprimento', 'm', { casas: 2 }),
        mostrador('Distância medida', d0, d100, 'comprimento', 'm', { casas: 2 }),
        mostradorMA(),
      ],
      varia: 'Nível',
      tabela: tabelaFaixa('Tabela de configuração', 'Nível', Lmin, Lmax, 'comprimento', 'm', 'Distância', d0, d100, 'comprimento', 'm'),
    }
  },
}

const capacitivo: Calculadora = {
  id: 'nivel-capacitivo',
  grandeza: 'nivel',
  tecnologia: 'Capacitivo',
  tipo: 'Sonda coaxial (líquido isolante)',
  resumo: 'A capacitância entre a haste e o tubo cresce quando o líquido (εr maior) substitui o vapor.',
  entradas: [
    { id: 'Lp', rotulo: 'Comprimento ativo da sonda', dim: 'comprimento', unidade: 'm', padrao: 2, min: 0 },
    { id: 'Lmin', rotulo: 'Nível em 0% (acima da ponta)', dim: 'comprimento', unidade: 'm', padrao: 0.1, min: 0 },
    { id: 'Lmax', rotulo: 'Nível em 100% (acima da ponta)', dim: 'comprimento', unidade: 'm', padrao: 1.9, min: 0 },
    { id: 'd', rotulo: 'Diâmetro da haste', dim: 'comprimento', unidade: 'mm', padrao: 16, min: 0 },
    { id: 'D', rotulo: 'Diâmetro interno do tubo de referência', dim: 'comprimento', unidade: 'mm', padrao: 50, min: 0 },
    { id: 'erL', rotulo: 'εr do líquido', dim: 'adimensional', unidade: 'un', padrao: 2.2, min: 1, dica: 'Hidrocarbonetos 1,8–2,5; óleos 2–4; álcool ≈ 25; água ≈ 80 (condutora: use sonda isolada).' },
    { id: 'erV', rotulo: 'εr do vapor', dim: 'adimensional', unidade: 'un', padrao: 1.0, min: 1 },
  ],
  hipoteses: ['Geometria coaxial ideal: C = 2πε₀[εL·L + εV·(Lp − L)] / ln(D/d).', 'Líquido não condutor. Em tanque sem tubo coaxial a capacitância é menor e se calibra no campo.'],
  calcular(v) {
    const { Lp, Lmin, Lmax, d, D, erL, erV } = v
    const c0 = capacitanciaCoaxial(Lmin, Lp, d, D, erL, erV)
    const c1 = capacitanciaCoaxial(Lmax, Lp, d, D, erL, erV)
    const avisos: string[] = []
    avisoFaixa(Lmin, Lmax, avisos)
    if (Lmax > Lp) avisos.push('O nível em 100% passa do comprimento ativo da sonda.')
    if (D <= d) avisos.push('O tubo precisa ser maior que a haste.')
    const k = (2 * Math.PI * 8.8541878128e-12) / Math.log(D / d)
    return {
      resultados: [
        { rotulo: 'Capacitância em 0%', valor: c0, dim: 'capacitancia', unidade: 'pF', destaque: true },
        { rotulo: 'Capacitância em 100%', valor: c1, dim: 'capacitancia', unidade: 'pF', destaque: true },
        { rotulo: 'Sensibilidade', valor: k * (erL - erV), dim: 'capacitancia', unidade: 'pF', nota: 'por metro de nível' },
      ],
      passos: [
        { titulo: 'Capacitância por metro de vapor', formula: "C' = 2π·ε₀·εV / ln(D/d)", conta: `ln(${num(D * 1000, 1)}/${num(d * 1000, 1)}) = ${num(Math.log(D / d), 4)} → ${fmt(k * erV, 'capacitancia', 'pF', 2)}/m` },
        { titulo: 'Capacitância total', formula: 'C = 2π·ε₀·[εL·L + εV·(Lp − L)] / ln(D/d)', conta: 'cada metro molhado vale εL/εV vezes mais que um metro seco' },
        { titulo: 'Em 0% e 100%', formula: 'L = Lmin e L = Lmax', conta: `${fmt(c0, 'capacitancia', 'pF', 1)} → ${fmt(c1, 'capacitancia', 'pF', 1)}` },
      ],
      avisos,
      cena: { tipo: 'tanque', variante: 'capacitivo', altura: Lp * 1.15, nivelDe: Lmin, nivelAte: Lmax, ponta: Lp },
      mostradores: [
        mostrador('Nível', Lmin, Lmax, 'comprimento', 'm', { casas: 2 }),
        mostrador('Capacitância', c0, c1, 'capacitancia', 'pF', { casas: 1 }),
        mostradorMA(),
      ],
      varia: 'Nível',
      tabela: tabelaFaixa('Tabela de calibração', 'Nível', Lmin, Lmax, 'comprimento', 'm', 'Capacitância', c0, c1, 'capacitancia', 'pF'),
    }
  },
}

const deslocador: Calculadora = {
  id: 'nivel-deslocador',
  grandeza: 'nivel',
  tecnologia: 'Deslocador (empuxo)',
  tipo: 'Nível ou interface com tubo de torque',
  resumo: 'O deslocador perde peso aparente conforme fica submerso (Arquimedes). A faixa é o comprimento do deslocador.',
  entradas: [
    { tipo: 'opcao', id: 'modo', rotulo: 'Medição', padrao: 'nivel', opcoes: [{ valor: 'nivel', rotulo: 'Nível (líquido/vapor)' }, { valor: 'interface', rotulo: 'Interface (dois líquidos)' }] },
    { id: 'D', rotulo: 'Diâmetro do deslocador', dim: 'comprimento', unidade: 'mm', padrao: 76, min: 0 },
    { id: 'Ld', rotulo: 'Comprimento do deslocador (faixa)', dim: 'comprimento', unidade: 'mm', padrao: 813, min: 0, dica: '32 in = 813 mm, 48 in = 1219 mm são comprimentos comuns.' },
    { id: 'massa', rotulo: 'Massa do deslocador', dim: 'massa', unidade: 'kg', padrao: 6.5, min: 0 },
    { id: 'rhoH', rotulo: 'Densidade do líquido (de baixo)', dim: 'densidade', unidade: 'rel', padrao: 0.75, min: 1 },
    { id: 'rhoL', rotulo: 'Densidade do vapor ou líquido de cima', dim: 'densidade', unidade: 'rel', padrao: 0.0, dica: 'Para nível, use a densidade do vapor (≈ 0 em baixa pressão).' },
  ],
  hipoteses: ['Deslocador cilíndrico. 0% = deslocador todo na fase de cima; 100% = todo na fase de baixo.', 'Calibração com água: câmara vazia, água sobe até a altura equivalente.'],
  norma: 'API RP 551 (instrumentos de nível)',
  calcular(v, o) {
    const { D, Ld, massa, rhoH, rhoL } = v
    const V = area(D) * Ld
    const W = massa * G
    const w0 = W - rhoL * G * V
    const w100 = W - rhoH * G * V
    const dF = (rhoH - rhoL) * G * V
    const hAgua = (Ld * (rhoH - rhoL)) / RHO_AGUA
    const avisos: string[] = []
    if (w100 <= 0) avisos.push('O deslocador flutuaria: a massa é menor que o empuxo em 100%. Use um deslocador mais pesado.')
    if (rhoH <= rhoL) avisos.push('A fase de baixo precisa ser mais densa que a de cima.')
    if (hAgua > Ld) avisos.push('A densidade efetiva passa de 1: a calibração com água não alcança 100%. Use massas de calibração.')
    return {
      resultados: [
        { rotulo: 'Peso aparente em 0%', valor: w0, dim: 'forca', unidade: 'N', destaque: true },
        { rotulo: 'Peso aparente em 100%', valor: w100, dim: 'forca', unidade: 'N', destaque: true },
        { rotulo: 'Variação de empuxo (span)', valor: dF, dim: 'forca', unidade: 'N' },
        { rotulo: 'Volume do deslocador', valor: V, dim: 'volume', unidade: 'L' },
        { rotulo: 'Água para simular 100%', valor: hAgua, dim: 'comprimento', unidade: 'mm', nota: 'calibração com água, câmara vazia' },
      ],
      passos: [
        { titulo: 'Volume', formula: 'V = π·D²/4 · Ld', conta: `π × ${num(D, 4)}² / 4 × ${num(Ld, 4)} = ${fmt(V, 'volume', 'L', 3)}` },
        { titulo: 'Peso no ar', formula: 'W = m·g', conta: `${num(massa, 3)} × ${g} = ${fmt(W, 'forca', 'N', 2)}` },
        { titulo: 'Em 0% (todo na fase de cima)', formula: 'W₀ = W − ρcima·g·V', conta: fmt(w0, 'forca', 'N', 2) },
        { titulo: 'Em 100% (todo na fase de baixo)', formula: 'W₁₀₀ = W − ρbaixo·g·V', conta: fmt(w100, 'forca', 'N', 2) },
        { titulo: 'Calibração com água', formula: 'h(água) = Ld · (ρbaixo − ρcima) / ρágua', conta: `${num(Ld * 1000, 0)} mm × ${num((rhoH - rhoL) / RHO_AGUA, 3)} = ${fmt(hAgua, 'comprimento', 'mm', 0)} de água para 100%` },
      ],
      avisos,
      cena: { tipo: 'tanque', variante: 'deslocador', altura: Ld * 1.6, nivelDe: Ld * 0.3, nivelAte: Ld * 1.3, ponta: Ld * 0.3, topo: o.modo === 'interface' ? Ld * 1.5 : undefined },
      mostradores: [
        mostrador(o.modo === 'interface' ? 'Interface no deslocador' : 'Nível no deslocador', 0, Ld, 'comprimento', 'mm', { casas: 0 }),
        mostrador('Peso aparente', w0, w100, 'forca', 'N', { casas: 2 }),
        mostradorMA(),
      ],
      varia: o.modo === 'interface' ? 'Interface' : 'Nível',
      tabela: tabelaFaixa('Calibração com água', 'Nível', 0, Ld, 'comprimento', 'mm', 'Água equivalente', 0, hAgua, 'comprimento', 'mm'),
    }
  },
}

const boia: Calculadora = {
  id: 'nivel-boia',
  grandeza: 'nivel',
  tecnologia: 'Boia',
  tipo: 'Boia esférica (régua magnética ou chave)',
  resumo: 'Quanto a boia afunda depende da densidade. Se a densidade real for diferente da de projeto, a indicação desloca.',
  entradas: [
    { id: 'D', rotulo: 'Diâmetro da boia', dim: 'comprimento', unidade: 'mm', padrao: 100, min: 0 },
    { id: 'massa', rotulo: 'Massa da boia', dim: 'massa', unidade: 'g', padrao: 280, min: 0 },
    { id: 'rhoP', rotulo: 'Densidade real do líquido', dim: 'densidade', unidade: 'rel', padrao: 0.7, min: 1 },
    { id: 'rhoC', rotulo: 'Densidade de projeto (calibração)', dim: 'densidade', unidade: 'rel', padrao: 0.85, min: 1 },
  ],
  hipoteses: ['Boia esférica livre; atrito e o ímã/haste desprezados.'],
  calcular(v) {
    const { D, massa, rhoP, rhoC } = v
    const Vt = (Math.PI * D ** 3) / 6
    const rhoMin = massa / Vt
    const h = submersaoEsfera(massa, D, rhoP)
    const hc = submersaoEsfera(massa, D, rhoC)
    const avisos: string[] = []
    if (rhoP <= rhoMin) avisos.push('A boia afunda neste líquido: a densidade é menor que a densidade média da boia.')
    if (rhoC <= rhoMin) avisos.push('A boia afundaria na densidade de projeto.')
    const erro = hc - h
    return {
      resultados: [
        { rotulo: 'Submersão com o líquido real', valor: h, dim: 'comprimento', unidade: 'mm', destaque: true },
        { rotulo: 'Submersão na calibração', valor: hc, dim: 'comprimento', unidade: 'mm' },
        { rotulo: 'Erro de indicação', valor: erro, dim: 'comprimento', unidade: 'mm', destaque: true, nota: erro < 0 ? 'indica abaixo do real' : 'indica acima do real' },
        { rotulo: 'Densidade mínima para flutuar', valor: rhoMin, dim: 'densidade', unidade: 'rel' },
      ],
      passos: [
        { titulo: 'Equilíbrio', formula: 'm = ρ · Vsubmerso', conta: `volume submerso = ${num(massa * 1000, 1)} g / ${num(rhoP / 1000, 3)} g/cm³ = ${fmt(massa / rhoP, 'volume', 'cm3', 1)}` },
        { titulo: 'Calota esférica', formula: 'Vcalota = π·h²·(3R − h)/3', conta: `resolvendo para h: ${fmt(h, 'comprimento', 'mm', 1)} com o líquido real; ${fmt(hc, 'comprimento', 'mm', 1)} na calibração` },
        { titulo: 'Erro', formula: 'erro = h(calibração) − h(real)', conta: `${fmt(erro, 'comprimento', 'mm', 1)}: a boia afunda mais em líquido mais leve` },
        { titulo: 'Densidade mínima', formula: 'ρmín = m / (π·D³/6)', conta: fmt(rhoMin, 'densidade', 'rel', 3) },
      ],
      avisos,
      cena: { tipo: 'tanque', variante: 'boia', altura: 1, nivelDe: 0.15, nivelAte: 0.85 },
      mostradores: [mostrador('Submersão', 0, h, 'comprimento', 'mm', { casas: 1 }), mostrador('Erro de indicação', 0, erro, 'comprimento', 'mm', { casas: 1 })],
    }
  },
}

const pesagem: Calculadora = {
  id: 'nivel-pesagem',
  grandeza: 'nivel',
  tecnologia: 'Pesagem (células de carga)',
  tipo: 'Tanque cilíndrico vertical',
  resumo: 'O nível sai da massa pesada. Calcula a massa em 100%, a carga em cada célula e a capacidade sugerida.',
  entradas: [
    { id: 'Dt', rotulo: 'Diâmetro interno do tanque', dim: 'comprimento', unidade: 'm', padrao: 2, min: 0 },
    { id: 'Lmax', rotulo: 'Nível em 100%', dim: 'comprimento', unidade: 'm', padrao: 3, min: 0 },
    eRho(1.0),
    { id: 'tara', rotulo: 'Massa do tanque vazio (tara)', dim: 'massa', unidade: 'kg', padrao: 1500, min: 0 },
    { id: 'n', rotulo: 'Número de células de carga', dim: 'adimensional', unidade: 'un', padrao: 3, min: 1 },
  ],
  hipoteses: ['Fundo plano; carga dividida igualmente entre as células.', 'Margem de 25% na capacidade para vento, impacto e desbalanço (prática usual; confira o fabricante).'],
  calcular(v) {
    const { Dt, Lmax, rhoP, tara } = v
    const n = Math.max(1, Math.round(v.n))
    const mProd = rhoP * area(Dt) * Lmax
    const total = tara + mProd
    const porCelula = total / n
    const sens = rhoP * area(Dt) * 0.01
    return {
      resultados: [
        { rotulo: 'Massa de produto em 100%', valor: mProd, dim: 'massa', unidade: 'kg', destaque: true },
        { rotulo: 'Carga em cada célula', valor: porCelula, dim: 'massa', unidade: 'kg', destaque: true },
        { rotulo: 'Capacidade sugerida por célula', valor: porCelula * 1.25, dim: 'massa', unidade: 'kg', nota: 'com 25% de margem' },
        { rotulo: 'Massa por centímetro de nível', valor: sens, dim: 'massa', unidade: 'kg' },
      ],
      passos: [
        { titulo: 'Volume em 100%', formula: 'V = π·D²/4 · Lmax', conta: fmt(area(Dt) * Lmax, 'volume', 'm3', 3) },
        { titulo: 'Massa de produto', formula: 'm = ρ · V', conta: `${num(rhoP, 1)} × ${num(area(Dt) * Lmax, 3)} = ${fmt(mProd, 'massa', 'kg', 0)}` },
        { titulo: 'Carga por célula', formula: '(tara + produto) / n', conta: `(${num(tara, 0)} + ${num(mProd, 0)}) / ${n} = ${fmt(porCelula, 'massa', 'kg', 0)}` },
      ],
      avisos: [],
      cena: { tipo: 'tanque', variante: 'pesagem', altura: Lmax * 1.15, nivelDe: 0, nivelAte: Lmax },
      mostradores: [mostrador('Nível', 0, Lmax, 'comprimento', 'm', { casas: 2 }), mostrador('Massa total', tara, total, 'massa', 'kg', { casas: 0 }), mostradorMA()],
      varia: 'Nível',
      tabela: tabelaFaixa('Tabela de calibração', 'Nível', 0, Lmax, 'comprimento', 'm', 'Massa total', tara, total, 'massa', 'kg'),
    }
  },
}

const radiometrico: Calculadora = {
  id: 'nivel-radiometrico',
  grandeza: 'nivel',
  tecnologia: 'Radiométrico (gama)',
  tipo: 'Fonte e detector externos',
  resumo: 'A radiação atravessa as paredes e o produto; quanto mais produto no caminho, menos contagens no detector.',
  entradas: [
    { tipo: 'opcao', id: 'fonte', rotulo: 'Fonte', padrao: 'cs137', opcoes: [{ valor: 'cs137', rotulo: MU_GAMA.cs137.nome }, { valor: 'co60', rotulo: MU_GAMA.co60.nome }] },
    { id: 'e', rotulo: 'Espessura de cada parede de aço', dim: 'comprimento', unidade: 'mm', padrao: 20, min: 0 },
    { id: 'Di', rotulo: 'Caminho no produto (diâmetro interno)', dim: 'comprimento', unidade: 'm', padrao: 1.5, min: 0 },
    eRho(0.8),
  ],
  hipoteses: ['Atenuação exponencial I = I₀·e^(−μ·ρ·x), feixe estreito, sem espalhamento (build-up).', 'μ/ρ do produto aproximado pelo da água (hidrocarbonetos ficam até ~5% acima). Projeto real: fabricante e licença CNEN.'],
  calcular(v, o) {
    const { e, Di, rhoP } = v
    const mu = MU_GAMA[o.fonte] ?? MU_GAMA.cs137
    // μ/ρ em cm²/g; ρ em g/cm³; x em cm
    const tAco = Math.exp(-mu.aco * 7.85 * (2 * e * 100))
    const tProd = Math.exp(-mu.agua * (rhoP / 1000) * (Di * 100))
    return {
      resultados: [
        { rotulo: 'Transmissão pelas duas paredes', valor: tAco * 100, dim: 'percentual', unidade: 'pct', casas: 2 },
        { rotulo: 'Contagens cheio / vazio', valor: tProd * 100, dim: 'percentual', unidade: 'pct', destaque: true, casas: 3, nota: 'quanto menor, maior o contraste' },
        { rotulo: 'Contraste vazio / cheio', valor: 1 / tProd, dim: 'adimensional', unidade: 'un', destaque: true, casas: 1 },
      ],
      passos: [
        { titulo: 'Paredes de aço (ρ = 7,85 g/cm³)', formula: 'T = e^(−μaço·ρaço·2e)', conta: `μ/ρ = ${num(mu.aco, 4)} cm²/g → T = ${num(tAco * 100, 2)}%` },
        { titulo: 'Produto no caminho', formula: 'T = e^(−μ·ρ·D)', conta: `μ/ρ = ${num(mu.agua, 4)} cm²/g, ρ = ${num(rhoP / 1000, 3)} g/cm³, D = ${num(Di * 100, 1)} cm → ${num(tProd * 100, 3)}%` },
      ],
      avisos: [],
      cena: { tipo: 'tanque', variante: 'radiometrico', altura: 1, nivelDe: 0.1, nivelAte: 0.9 },
      mostradores: [{ rotulo: 'Contagens (relativo ao vazio)', de: 100, ate: tProd * 100, unidade: '%', casas: 2 }, mostradorMA()],
      varia: 'Nível',
    }
  },
}

export const CALC_NIVEL: Calculadora[] = [
  dpSeca, dpMolhada, seloDuplo, seloSimples, interfaceDp, borbulhador,
  tempoDeVoo, capacitivo, deslocador, boia, pesagem, radiometrico,
]
