// Testes dos cálculos contra valores de referência publicados (NIST, IEC 60751)
// e contra uma implementação independente da ISO 5167 (biblioteca Python "fluids").
import { describe, expect, it } from 'vitest'
import { CALCULADORAS } from './index'
import { calibraPh, nernstMv, orvalho, phMedido, ppmParaMg, pvSat, zirconiaMv, zirconiaO2 } from './analisadores'
import { capacitanciaCoaxial, dpInterface, dpPernaMolhada, dpPernaSeca, dpSeloDuplo, dpSeloSimples, submersaoEsfera, velocidadeOnda } from './nivel'
import { escolherEscala, pAtmAltitude } from './pressao'
import { ntcR, ntcT, pirometroReal, rtdR, rtdT, termoparMv, termoparT } from './temperatura'
import { converter, paraSI } from './unidades'
import { coefDescarga, dpPorVazao, expansibilidade, perdaPermanente, rhoGas, vazaoPorDp, vazaoVertedouro } from './vazao'
import type { Opcoes, Valores } from './tipos'

const perto = (a: number, b: number, tolRel: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * tolRel)

describe('unidades', () => {
  it('pressão', () => {
    expect(converter(1, 'pressao', 'bar', 'kPa')).toBeCloseTo(100, 10)
    expect(converter(1, 'pressao', 'kgfcm2', 'kPa')).toBeCloseTo(98.0665, 10)
    expect(converter(1, 'pressao', 'psi', 'kPa')).toBeCloseTo(6.894757, 6)
    expect(converter(1000, 'pressao', 'mmH2O', 'mH2O')).toBeCloseTo(1, 10)
    expect(converter(1, 'pressao', 'atm', 'psi')).toBeCloseTo(14.69595, 4)
  })
  it('temperatura', () => {
    expect(converter(100, 'temperatura', 'C', 'F')).toBeCloseTo(212, 10)
    expect(converter(0, 'temperatura', 'C', 'K')).toBeCloseTo(273.15, 10)
    expect(converter(-40, 'temperatura', 'F', 'C')).toBeCloseTo(-40, 10)
    expect(converter(491.67, 'temperatura', 'R', 'C')).toBeCloseTo(0, 8)
  })
  it('vazão e densidade', () => {
    expect(converter(1, 'vazaoVol', 'gpm', 'Lmin')).toBeCloseTo(3.785411784, 9)
    expect(converter(1, 'vazaoVol', 'bpd', 'm3d')).toBeCloseTo(0.158987294928, 10)
    expect(paraSI(0.85, 'densidade', 'rel')).toBe(850)
  })
})

describe('nível', () => {
  const g = 9.80665
  it('DP perna seca: zero suprimido', () => {
    expect(dpPernaSeca(0, 850, 0.5)).toBeCloseTo(850 * g * 0.5, 9)
    expect(dpPernaSeca(3, 850, 0.5)).toBeCloseTo(850 * g * 3.5, 9)
    // densidade 1 e 1 m de coluna = 1000 mmH2O exatos
    expect(converter(dpPernaSeca(1, 1000, 0), 'pressao', 'Pa', 'mmH2O')).toBeCloseTo(1000, 9)
  })
  it('DP perna molhada: zero elevado e cancelamento da altura do transmissor', () => {
    // Mesma densidade nas duas pernas: h0 não altera o ΔP
    const a = dpPernaMolhada(1, 800, 3, 1000, 0, 1000)
    const b = dpPernaMolhada(1, 800, 3, 1000, 2, 1000)
    expect(a).toBeCloseTo(b, 9)
    expect(dpPernaMolhada(0, 800, 3, 1000, 0, 800)).toBeCloseTo(-1000 * g * 3, 9)
  })
  it('selo duplo e simples', () => {
    expect(dpSeloDuplo(0, 800, 3, 934)).toBeCloseTo(-27478.23, 2)
    expect(dpSeloDuplo(2.5, 800, 3, 934)).toBeCloseTo(800 * g * 2.5 - 934 * g * 3, 6)
    expect(dpSeloSimples(0, 1050, 1.2, 934)).toBeCloseTo(934 * g * 1.2, 9)
  })
  it('interface: span = (ρpes − ρleve)·g·ΔI', () => {
    const span = dpInterface(1.5, 1.5, 850, 1020, 934) - dpInterface(0, 1.5, 850, 1020, 934)
    expect(span).toBeCloseTo((1020 - 850) * g * 1.5, 9)
  })
  it('velocidade do som e do radar', () => {
    expect(velocidadeOnda('ultrassom', 20, 1)).toBeCloseTo(343.2, 1)
    expect(velocidadeOnda('radar', 0, 1)).toBe(299_792_458)
  })
  it('capacitância coaxial', () => {
    // 1 m de sonda no ar, D/d = e → C = 2π·ε0 = 55,63 pF
    expect(capacitanciaCoaxial(0, 1, 1, Math.E, 2, 1) * 1e12).toBeCloseTo(55.63, 2)
  })
  it('boia esférica: metade submersa quando ρ = 2·ρmédio', () => {
    const D = 0.1
    const massa = 0.5 * 1000 * (Math.PI * D ** 3) / 6
    expect(submersaoEsfera(massa, D, 1000)).toBeCloseTo(D / 2, 6)
  })
})

describe('vazão (ISO 5167)', () => {
  const D = 0.15405
  const d = 0.09243
  const rho = 850
  const mu = 2e-3
  const qm = (120 / 3600) * rho
  const Re = (4 * qm) / (Math.PI * mu * D)

  it('C de Reader-Harris/Gallagher bate com implementação independente', () => {
    perto(coefDescarga({ tipo: 'orificio', tomadas: 'flange' }, d / D, Re, D), 0.6098363674121046, 1e-9)
    perto(coefDescarga({ tipo: 'orificio', tomadas: 'canto' }, d / D, Re, D), 0.6098004034500276, 1e-9)
    perto(coefDescarga({ tipo: 'orificio', tomadas: 'd-d2' }, d / D, Re, D), 0.6112538265685247, 1e-9)
    // tubo pequeno (termo de D < 71,12 mm)
    const Re2 = (4 * 3.2) / (Math.PI * 1e-3 * 0.0525)
    perto(coefDescarga({ tipo: 'orificio', tomadas: 'flange' }, 0.03 / 0.0525, Re2, 0.0525), 0.6119560461911584, 1e-9)
  })
  it('bocais', () => {
    perto(coefDescarga({ tipo: 'bocal-isa' }, d / D, Re, D), 0.9593890515221419, 1e-9)
    perto(coefDescarga({ tipo: 'bocal-rl' }, d / D, Re, D), 0.981718082951952, 1e-9)
  })
  it('expansibilidade', () => {
    perto(expansibilidade({ tipo: 'orificio' }, d / D, 30000, 1.5e6, 1.3), 0.9938349493027868, 1e-9)
    perto(expansibilidade({ tipo: 'bocal-isa' }, d / D, 30000, 1.5e6, 1.3), 0.9861600310673105, 1e-9)
    perto(expansibilidade({ tipo: 'venturi' }, d / D, 3e5, 1.5e6, 1.3), 0.8599369695872837, 1e-9)
  })
  it('ΔP por vazão e vazão por ΔP são inversas', () => {
    const f = { rho, mu, gas: false, p1: 0, kappa: 1.4 }
    const el = { tipo: 'orificio' as const, tomadas: 'flange' as const }
    const r = dpPorVazao(el, D, d, qm, f)
    const v = vazaoPorDp(el, D, d, r.dp, f)
    perto(v.qm, qm, 1e-9)
    // conferência manual da equação da ISO 5167-1
    const beta = d / D
    const qCalc = (r.C / Math.sqrt(1 - beta ** 4)) * ((Math.PI * d * d) / 4) * Math.sqrt(2 * r.dp * rho)
    perto(qCalc, qm, 1e-12)
  })
  it('gás: inversão com expansibilidade', () => {
    const rhoG = rhoGas(1.5e6, 40, 18.5, 0.97)
    perto(rhoG, 10.987645828625853, 1e-9)
    const f = { rho: rhoG, mu: 1.1e-5, gas: true, p1: 1.5e6, kappa: 1.3 }
    const el = { tipo: 'orificio' as const, tomadas: 'flange' as const }
    const r = dpPorVazao(el, D, d, 2.136, f)
    perto(vazaoPorDp(el, D, d, r.dp, f).qm, 2.136, 1e-8)
    expect(r.eps).toBeLessThan(1)
  })
  it('perda permanente da placa entre 40% e 90% do ΔP para β 0,6', () => {
    const p = perdaPermanente(0.6, 0.605, 1)
    expect(p).toBeGreaterThan(0.5)
    expect(p).toBeLessThan(0.7)
  })
  it('vertedouro triangular 90°: Q ≈ 1,38·h^2,5', () => {
    perto(vazaoVertedouro('triangular', 0.2, Math.PI / 2, 0, 0.585), 1.3817 * 0.2 ** 2.5, 2e-3)
  })
})

describe('temperatura', () => {
  it('termopares batem com a tabela NIST ITS-90', () => {
    const tabela: [string, number, number][] = [
      ['K', 100, 4.096], ['K', 500, 20.644], ['K', 1000, 41.276], ['K', -100, -3.554], ['K', 25, 1.0],
      ['J', 100, 5.269], ['J', 500, 27.393], ['J', 760, 42.919],
      ['T', 100, 4.279], ['T', 300, 14.862], ['T', -100, -3.379],
      ['E', 100, 6.319], ['E', 500, 37.005],
      ['N', 100, 2.774], ['N', 1000, 36.256],
      ['R', 1000, 10.506], ['S', 1000, 9.587], ['B', 1000, 4.834],
    ]
    for (const [tipo, t, mv] of tabela) expect(termoparMv(tipo, t), `${tipo} ${t} °C`).toBeCloseTo(mv, 3)
  })
  it('inversão do termopar', () => {
    for (const tipo of ['K', 'J', 'T', 'E', 'N', 'R', 'S']) expect(termoparT(tipo, termoparMv(tipo, 300))).toBeCloseTo(300, 6)
    expect(termoparT('B', termoparMv('B', 1200))).toBeCloseTo(1200, 6)
  })
  it('Pt100 pela IEC 60751', () => {
    expect(rtdR(100, 0)).toBeCloseTo(100, 10)
    expect(rtdR(100, 100)).toBeCloseTo(138.5055, 4)
    expect(rtdR(100, -100)).toBeCloseTo(60.2558, 4)
    expect(rtdR(100, 200)).toBeCloseTo(175.8560, 3)
    expect(rtdT(100, 138.5055)).toBeCloseTo(100, 3)
    expect(rtdT(100, 60.2558)).toBeCloseTo(-100, 3)
  })
  it('NTC', () => {
    expect(ntcR(10000, 3950, 25)).toBeCloseTo(10000, 6)
    expect(ntcT(10000, 3950, ntcR(10000, 3950, 60))).toBeCloseTo(60, 8)
  })
  it('pirômetro: com ε certo não há correção', () => {
    expect(pirometroReal(800, 0.9, 0.9, 'espectral', 1e-6)).toBeCloseTo(800, 9)
    // ε real menor que o ajustado → superfície está mais quente do que o lido
    expect(pirometroReal(800, 0.95, 0.8, 'espectral', 1e-6)).toBeGreaterThan(800)
    expect(pirometroReal(800, 0.95, 0.8, 'total', 0)).toBeGreaterThan(800)
  })
})

describe('pressão', () => {
  it('atmosfera padrão', () => {
    expect(pAtmAltitude(0)).toBeCloseTo(101325, 6)
    perto(pAtmAltitude(1000), 89875, 1e-3)
  })
  it('escala de manômetro', () => {
    expect(escolherEscala(7e5, 9e5, false)).toBe(10e5)
    expect(escolherEscala(7e5, 7e5, true)).toBe(16e5)
  })
})

describe('analisadores', () => {
  it('Nernst a 25 °C = 59,16 mV/pH', () => expect(nernstMv(25)).toBeCloseTo(59.16, 2))
  it('pH com calibração ideal', () => {
    const { S, E0 } = calibraPh(7, 0, 4, 3 * 59.16)
    expect(S).toBeCloseTo(59.16, 6)
    expect(E0).toBeCloseTo(0, 9)
    expect(phMedido(-59.16, S, E0, 25, 25)).toBeCloseTo(8, 6)
  })
  it('zircônia: ar dá 0 mV e a inversa fecha', () => {
    expect(zirconiaMv(20.95, 700)).toBeCloseTo(0, 9)
    expect(zirconiaO2(zirconiaMv(3, 736), 736)).toBeCloseTo(3, 9)
    // 2% O₂ a 736 °C ≈ 51 mV (tabelas de fabricantes)
    expect(zirconiaMv(2, 736)).toBeCloseTo(51.0, 0)
  })
  it('ppm ↔ mg/m³: H₂S a 25 °C', () => {
    perto(ppmParaMg(1, 34.08, 25, 101325), 34.08 / 24.465, 1e-4)
  })
  it('umidade: ponto de geada −40 °C', () => {
    perto(pvSat(-40), 12.84, 5e-3)
    perto((pvSat(-40) / 101325) * 1e6, 126.8, 5e-3)
    expect(orvalho(pvSat(-40))).toBeCloseTo(-40, 8)
    expect(orvalho(pvSat(15))).toBeCloseTo(15, 8)
  })
})

describe('todas as calculadoras rodam com os valores padrão', () => {
  for (const c of CALCULADORAS) {
    it(c.id, () => {
      const o: Opcoes = {}
      const v: Valores = {}
      for (const e of c.entradas) if (e.tipo === 'opcao') o[e.id] = e.padrao
      for (const e of c.entradas) if (e.tipo !== 'opcao') v[e.id] = paraSI(e.padrao, e.dim, e.unidade)
      // todas as combinações de cada opção
      const opcoes = c.entradas.filter((e) => e.tipo === 'opcao')
      const casos: Opcoes[] = [o, ...opcoes.flatMap((e) => (e.tipo === 'opcao' ? e.opcoes.map((x) => ({ ...o, [e.id]: x.valor })) : []))]
      for (const caso of casos) {
        const s = c.calcular(v, caso)
        expect(s.resultados.length).toBeGreaterThan(0)
        for (const r of s.resultados) expect(Number.isFinite(r.valor), `${c.id} ${JSON.stringify(caso)} ${r.rotulo}`).toBe(true)
        for (const m of s.mostradores) {
          expect(Number.isFinite(m.de) && Number.isFinite(m.ate), `${c.id} ${m.rotulo}`).toBe(true)
          if (m.valor) expect(Number.isFinite(m.valor(0.5))).toBe(true)
        }
      }
    })
  }
  it('ids únicos', () => {
    const ids = CALCULADORAS.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
