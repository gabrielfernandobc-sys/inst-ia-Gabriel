// Testes da lógica da aba Fieldbus: projeto de segmento, modos da malha e casos de diagnóstico.
import { describe, expect, it } from 'vitest'
import { BLOCOS, MODOS } from './blocos'
import { avaliarAterramento } from './aterramento'
import {
  analisarSaida,
  BARREIRA,
  classificarTensaoEx,
  correnteTronco_mA,
  resolverTronco,
  TENSAO_MIN_EQUIP,
  tensaoSaida,
} from './barreira'
import { caso, CASOS, CASOS_BARREIRA, classificarRuido, classificarSinal, piorFaixa } from './diagnostico'
import { PERGUNTAS } from './perguntas'
import { ARVORE, no, problema, PROBLEMAS } from './problemas'
import { avaliarMalha, CENARIO_PADRAO } from './modos'
import { amplitudeSinal, analisarSegmento, spurMaximo } from './segmento'

describe('segmento', () => {
  it('tabela de spur', () => {
    expect(spurMaximo(1)).toBe(120)
    expect(spurMaximo(12)).toBe(120)
    expect(spurMaximo(13)).toBe(90)
    expect(spurMaximo(18)).toBe(60)
    expect(spurMaximo(24)).toBe(30)
    expect(spurMaximo(32)).toBe(1)
  })
  it('queda de tensão no cabo tipo A (44 Ω/km de laço)', () => {
    const r = analisarSegmento({ tensaoFonte: 24, correnteFonte_mA: 500, correnteEquip_mA: 20, nEquip: 12, tronco_m: 1000, spur_m: 100, cabo: 'A' })
    expect(r.correnteTotal_mA).toBe(240)
    expect(r.quedaTronco_V).toBeCloseTo(0.24 * 44, 6)
    expect(r.quedaSpur_V).toBeCloseTo(0.02 * 4.4, 6)
    expect(r.tensaoUltimo_V).toBeCloseTo(24 - 10.56 - 0.088, 6)
    expect(r.comprimentoTotal_m).toBe(2200)
    expect(r.ok).toBe(false) // passa de 1900 m
  })
  it('segmento típico aprovado', () => {
    const r = analisarSegmento({ tensaoFonte: 24, correnteFonte_mA: 500, correnteEquip_mA: 20, nEquip: 8, tronco_m: 600, spur_m: 40, cabo: 'A' })
    expect(r.ok).toBe(true)
    expect(r.achados[0].gravidade).toBe('ok')
  })
  it('tensão abaixo de 9 V reprova', () => {
    const r = analisarSegmento({ tensaoFonte: 24, correnteFonte_mA: 500, correnteEquip_mA: 25, nEquip: 16, tronco_m: 1200, spur_m: 30, cabo: 'A' })
    expect(r.tensaoUltimo_V).toBeLessThan(9)
    expect(r.achados.some((a) => a.gravidade === 'erro' && a.texto.includes('9 V'))).toBe(true)
  })
  it('amplitude conforme terminadores', () => {
    expect(amplitudeSinal(2)).toBe(600)
    expect(amplitudeSinal(1)).toBe(1200)
    expect(amplitudeSinal(3)).toBe(400)
    expect(amplitudeSinal(2, false)).toBeLessThan(150)
  })
})

describe('modos da malha', () => {
  it('cenário normal: AI Auto, PID Auto, AO Cas', () => {
    const e = avaliarMalha(CENARIO_PADRAO)
    expect([e.ai.atual, e.pid.atual, e.ao.atual]).toEqual(['Auto', 'Auto', 'Cas'])
    expect(e.statusIn.qualidade).toBe('Good (Non-Cascade)')
  })
  it('RB do posicionador em OOS para PID e AO', () => {
    const e = avaliarMalha({ ...CENARIO_PADRAO, rbPosicionador: false })
    expect(e.pid.atual).toBe('OOS')
    expect(e.ao.atual).toBe('OOS')
  })
  it('AO fora de Cas deixa o PID em IMan', () => {
    const e = avaliarMalha({ ...CENARIO_PADRAO, alvoAO: 'Auto' })
    expect(e.pid.atual).toBe('IMan')
  })
  it('sensor aberto: IN Bad e PID em Man', () => {
    const e = avaliarMalha({ ...CENARIO_PADRAO, sensorFalhou: true })
    expect(e.statusIn.qualidade).toBe('Bad')
    expect(e.pid.atual).toBe('Man')
    expect(e.ao.atual).toBe('Cas')
  })
  it('PID em OOS leva a AO a fault state', () => {
    const e = avaliarMalha({ ...CENARIO_PADRAO, alvoPID: 'OOS' })
    expect(e.ao.atual).toBe('LO')
  })
  it('tracking põe o PID em LO', () => {
    expect(avaliarMalha({ ...CENARIO_PADRAO, tracking: true }).pid.atual).toBe('LO')
  })
})

describe('diagnóstico', () => {
  it('faixas de sinal e ruído', () => {
    expect(classificarSinal(600).faixa).toBe('bom')
    expect(classificarSinal(1200).faixa).toBe('atencao')
    expect(classificarSinal(100).faixa).toBe('ruim')
    expect(classificarRuido(20).faixa).toBe('bom')
    expect(classificarRuido(140).faixa).toBe('ruim')
  })
  it('só o caso normal é todo bom', () => {
    for (const c of CASOS) {
      if (c.id === 'normal') expect(piorFaixa(c.leitura)).toBe('bom')
      else if (c.id !== 'terminador-a-mais') expect(piorFaixa(c.leitura)).not.toBe('bom')
    }
  })
  it('ids únicos', () => {
    expect(new Set(CASOS.map((c) => c.id)).size).toBe(CASOS.length)
    expect(new Set(BLOCOS.map((b) => b.id)).size).toBe(BLOCOS.length)
  })
  it('modos dos blocos existem', () => {
    for (const b of BLOCOS) for (const m of b.modos) expect(MODOS[m]).toBeTruthy()
  })
})

describe('barreira de campo', () => {
  it('13 V em vazio, ~10 V em 43 mA', () => {
    expect(tensaoSaida(0)).toBeCloseTo(13, 6)
    expect(tensaoSaida(43)).toBeCloseTo(10, 6)
    const r = analisarSaida({ consumos_mA: [20], spur_m: 80 })
    expect(r.estado).toBe('ok')
    expect(r.tensaoSaida).toBeGreaterThan(11.5)
    expect(r.tensaoSaida).toBeLessThan(11.7)
    expect(r.tensaoEquip).toBeLessThan(r.tensaoSaida)
  })
  it('dois instrumentos passam de 43 mA e a saída limita', () => {
    const r = analisarSaida({ consumos_mA: [14, 30], spur_m: 60 })
    expect(r.estado).toBe('sobrecarga')
    expect(r.tensaoEquip).toBeLessThan(TENSAO_MIN_EQUIP)
  })
  it('curto: corrente limitada e tensão zero', () => {
    const r = analisarSaida({ consumos_mA: [20], spur_m: 50, curto: true })
    expect(r.estado).toBe('curto')
    expect(r.corrente_mA).toBe(BARREIRA.correnteCurto_mA)
    expect(r.tensaoEquip).toBe(0)
  })
  it('consumo no tronco bate com a folha de dados (±5 %)', () => {
    expect(correnteTronco_mA(16, [20, 20, 20, 20])).toBeGreaterThan(115 * 0.95)
    expect(correnteTronco_mA(16, [20, 20, 20, 20])).toBeLessThan(115 * 1.05)
    expect(correnteTronco_mA(16, [50, 50, 50, 50])).toBeGreaterThan(241 * 0.95)
    expect(correnteTronco_mA(16, [50, 50, 50, 50])).toBeLessThan(241 * 1.05)
    // conversor: menos tensão, mais corrente
    expect(correnteTronco_mA(20, [20, 20])).toBeGreaterThan(correnteTronco_mA(30, [20, 20]))
  })
  it('tronco: solução estável e colapso', () => {
    const ok = resolverTronco(28, 17.6, [16, 14, 20, 26])
    expect(ok.estado).toBe('ok')
    expect(ok.vEntrada).toBeLessThan(28)
    expect(ok.vEntrada * (ok.corrente_mA / 1000)).toBeCloseTo(0.45 + (13 * 0.076) / 0.75, 3)
    expect(resolverTronco(18, 44, Array(16).fill(26)).estado).toBe('colapso')
  })
  it('classificação da tensão atrás da barreira', () => {
    expect(classificarTensaoEx(11.2).faixa).toBe('bom')
    expect(classificarTensaoEx(9.5).faixa).toBe('atencao')
    expect(classificarTensaoEx(6).faixa).toBe('ruim')
  })
  it('casos da bancada com barreira', () => {
    expect(piorFaixa(CASOS_BARREIRA.find((c) => c.id === 'b-normal')!.leitura)).toBe('bom')
    for (const c of CASOS_BARREIRA) {
      expect(c.leitura.vTronco).toBeDefined()
      if (c.id !== 'b-normal') expect(piorFaixa(c.leitura)).not.toBe('bom')
    }
    const ids = [...CASOS, ...CASOS_BARREIRA].map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('aterramento', () => {
  it('um ponto: sem corrente na blindagem, mesmo com ΔV alto', () => {
    const r = avaliarAterramento({ ligacao: 'um-ponto', dV: 5, fuga: false })
    expect(r.correnteBlindagem).toBe(0)
    expect(r.faixa).toBe('bom')
  })
  it('dois pontos com motor partindo: laço de terra e ruído ruim', () => {
    const r = avaliarAterramento({ ligacao: 'dois-pontos', dV: 5, fuga: false })
    expect(r.correnteBlindagem).toBeCloseTo(2.5, 6)
    expect(r.ruido).toBeGreaterThanOrEqual(100)
  })
  it('capacitivo bloqueia 60 Hz (µA)', () => {
    const r = avaliarAterramento({ ligacao: 'capacitivo', dV: 5, fuga: false })
    expect(r.correnteBlindagem).toBeLessThan(1e-4)
    expect(r.faixa).toBe('bom')
  })
  it('fuga de um condutor desbalanceia o par', () => {
    expect(avaliarAterramento({ ligacao: 'um-ponto', dV: 0.3, fuga: true }).desbalanco).toBeGreaterThan(10)
  })
})

describe('problemas típicos', () => {
  it('toda opção do assistente leva a uma pergunta ou a um problema existente', () => {
    for (const n of ARVORE)
      for (const o of n.opcoes) {
        if (o.vai.startsWith('p:')) expect(problema(o.vai.slice(2)), o.vai).toBeTruthy()
        else expect(no(o.vai), o.vai).toBeTruthy()
      }
  })
  it('todo problema é alcançável pelo assistente ou tem caso na bancada', () => {
    const folhas = new Set(ARVORE.flatMap((n) => n.opcoes.map((o) => o.vai)).filter((v) => v.startsWith('p:')).map((v) => v.slice(2)))
    for (const p of PROBLEMAS) expect(folhas.has(p.id) || !!p.caso, p.id).toBe(true)
  })
  it('casos citados existem na bancada', () => {
    for (const p of PROBLEMAS) if (p.caso) expect(caso(p.caso), p.caso).toBeTruthy()
  })
  it('perguntas novas', () => {
    for (const s of ['barreiras', 'aterramento', 'problemas']) expect(PERGUNTAS[s]?.length).toBeGreaterThanOrEqual(3)
  })
})
