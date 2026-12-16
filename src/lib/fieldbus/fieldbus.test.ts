// Testes da lógica da aba Fieldbus: projeto de segmento, modos da malha e casos de diagnóstico.
import { describe, expect, it } from 'vitest'
import { BLOCOS, MODOS } from './blocos'
import { CASOS, classificarRuido, classificarSinal, piorFaixa } from './diagnostico'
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
