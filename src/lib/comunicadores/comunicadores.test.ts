// Testes do motor dos comunicadores: regras de ligação, transmissor HART, blocos FF e navegação nos menus.
import { describe, expect, it } from 'vitest'
import { principal475 } from './aparelhos'
import { bloco, criarSegmento, equipamento, escreverParam, modoReal, mudarModo, passoSegmento, statusSaidaAi, zeroTrimTb } from './ff'
import { criarHart, percentual, pvKpa, saidaComandadaMa, saidaRealMa, trimDa, trimSensor, validarRange, zeroTrim } from './hart'
import { analisarMalha, avaliarLigacao, type Ligacao } from './ligacao'
import { Navegador } from './navegador.svelte'
import { Simulacao } from './simulacao.svelte'

const lig = (x: Partial<Ligacao>): Ligacao => ({
  aparelho: '475',
  cenario: 'campo',
  ponto: 'tx',
  borne: 'hart',
  resistorKit: false,
  resistorInterno: false,
  invertido: false,
  ...x,
})

describe('ligação HART', () => {
  it('em paralelo com o transmissor ou com o resistor, comunica', () => {
    expect(avaliarLigacao(lig({ ponto: 'tx' })).ok).toBe(true)
    expect(avaliarLigacao(lig({ ponto: 'resistor' })).ok).toBe(true)
    expect(avaliarLigacao(lig({ ponto: 'tx', invertido: true })).ok).toBe(true) // HART sem polaridade
  })
  it('nos bornes da fonte ou em série, não comunica', () => {
    expect(avaliarLigacao(lig({ ponto: 'fonte' })).ok).toBe(false)
    const serie = avaliarLigacao(lig({ ponto: 'serie' }))
    expect(serie.ok).toBe(false)
    expect(serie.malhaAberta).toBe(true)
    expect(serie.correnteMa).toBe(0)
  })
  it('fonte direto sem resistor precisa do resistor de 250 Ω', () => {
    expect(avaliarLigacao(lig({ cenario: 'bancada' })).ok).toBe(false)
    expect(avaliarLigacao(lig({ cenario: 'bancada', resistorKit: true })).ok).toBe(true)
    expect(avaliarLigacao(lig({ cenario: 'bancada', resistorKit: true, ponto: 'fonte' })).ok).toBe(false)
  })
  it('Trex: resistor interno só vale em série; HART + pwr só sem fonte externa', () => {
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'bancada', resistorInterno: true, ponto: 'tx' })).ok).toBe(false)
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'bancada', resistorInterno: true, ponto: 'serie' })).ok).toBe(true)
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'solto', borne: 'hart-pwr' })).ok).toBe(true)
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'campo', borne: 'hart-pwr' })).perigo).toBe(true)
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'campo', borne: 'ma' })).perigo).toBe(true)
  })
  it('bornes FF não falam HART', () => {
    expect(avaliarLigacao(lig({ borne: 'ff' })).ok).toBe(false)
  })
})

describe('ligação FF', () => {
  it('475 nos bornes FF do segmento comunica; polaridade invertida não', () => {
    expect(avaliarLigacao(lig({ cenario: 'ff', borne: 'ff', ponto: 'caixa' })).protocolo).toBe('ff')
    expect(avaliarLigacao(lig({ cenario: 'ff', borne: 'ff', invertido: true })).ok).toBe(false)
  })
  it('Trex alimenta um equipamento solto pelo FF pwr, mas não num segmento energizado', () => {
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'ff-solto', borne: 'ff-pwr' })).ok).toBe(true)
    expect(avaliarLigacao(lig({ aparelho: 'trex', cenario: 'ff', borne: 'ff-pwr' })).perigo).toBe(true)
  })
})

describe('análise do resistor', () => {
  it('sinal e tensão disponível', () => {
    const a = analisarMalha(250, 24, 10.5)
    expect(a.sinalMv).toBe(250)
    expect(a.hartOk).toBe(true)
    expect(a.tensaoTxV).toBeCloseTo(18.5, 6)
    expect(a.rMax).toBeCloseTo(613.6, 1)
    expect(analisarMalha(100, 24, 10.5).hartOk).toBe(false)
    expect(analisarMalha(700, 24, 10.5).tensaoOk).toBe(false)
  })
})

describe('transmissor HART', () => {
  it('saída 4–20 mA linear e com raiz', () => {
    const d = criarHart()
    d.sensorZeroKpa = 0
    d.sensorGanho = 1
    d.pressaoKpa = 125
    expect(percentual(d)).toBeCloseTo(50, 9)
    expect(saidaComandadaMa(d)).toBeCloseTo(12, 9)
    d.transferencia = 'raiz'
    expect(percentual(d)).toBeCloseTo(Math.sqrt(0.5) * 100, 9)
    d.pressaoKpa = 1000
    expect(saidaComandadaMa(d)).toBe(20.5) // satura
  })
  it('zero trim só com o sensor perto de zero', () => {
    const d = criarHart()
    d.pressaoKpa = 100
    expect(zeroTrim(d)).toBeTruthy()
    d.pressaoKpa = 0
    expect(zeroTrim(d)).toBeUndefined()
    expect(pvKpa(d)).toBeCloseTo(0, 9)
  })
  it('trim inferior e superior acertam dois pontos', () => {
    const d = criarHart()
    d.pressaoKpa = 0
    expect(trimSensor(d, 'inferior', 0)).toBeUndefined()
    d.pressaoKpa = 200
    expect(trimSensor(d, 'superior', 200)).toBeUndefined()
    expect(pvKpa(d)).toBeCloseTo(200, 9)
    d.pressaoKpa = 0
    expect(pvKpa(d)).toBeCloseTo(0, 9)
    d.pressaoKpa = 100
    expect(pvKpa(d)).toBeCloseTo(100, 9)
  })
  it('trim do D/A com o valor do multímetro', () => {
    const d = criarHart()
    d.correnteFixa = 4
    trimDa(d, 4, saidaRealMa(d))
    expect(saidaRealMa(d)).toBeCloseTo(4, 9)
    d.correnteFixa = 20
    trimDa(d, 20, saidaRealMa(d))
    expect(saidaRealMa(d)).toBeCloseTo(20, 9)
    d.correnteFixa = 4
    expect(saidaRealMa(d)).toBeCloseTo(4, 9)
  })
  it('range fora do sensor é recusado', () => {
    const d = criarHart()
    expect(validarRange(d, 0, 5000)).toBeTruthy()
    expect(validarRange(d, 0, 10)).toBeTruthy()
    expect(validarRange(d, 0, 200)).toBeUndefined()
  })
})

describe('blocos FF', () => {
  it('escala do AI só muda em OOS', () => {
    const seg = criarSegmento()
    const pt = equipamento(seg, 'PT-201')
    const ai = bloco(pt, 'ai')
    expect(escreverParam(seg, pt, ai, 'XD_MAX', 200)).toBeTruthy()
    mudarModo(pt, ai, 'OOS')
    expect(escreverParam(seg, pt, ai, 'XD_MAX', 200)).toBeUndefined()
    mudarModo(pt, ai, 'Auto')
    expect(modoReal(pt, ai)).toBe('Auto')
  })
  it('unidade do XD_SCALE diferente do TB trava o AI em OOS', () => {
    const seg = criarSegmento()
    const pt = equipamento(seg, 'PT-201')
    const ai = bloco(pt, 'ai')
    mudarModo(pt, ai, 'OOS')
    escreverParam(seg, pt, ai, 'XD_UNIT', 'bar')
    mudarModo(pt, ai, 'Auto')
    expect(modoReal(pt, ai)).toBe('OOS')
    expect(statusSaidaAi(seg).qualidade).toBe('Bad')
  })
  it('RB em OOS para todos os blocos; o PID perde a medição e vai para Man', () => {
    const seg = criarSegmento()
    const pt = equipamento(seg, 'PT-201')
    const fv = equipamento(seg, 'FV-201')
    mudarModo(pt, bloco(pt, 'rb'), 'OOS')
    expect(modoReal(pt, bloco(pt, 'ai'))).toBe('OOS')
    expect(modoReal(fv, bloco(fv, 'pid'), seg)).toBe('Man')
  })
  it('zero do TB exige OOS e sensor ventilado', () => {
    const seg = criarSegmento()
    const pt = equipamento(seg, 'PT-201')
    seg.ventilado = true
    expect(zeroTrimTb(seg)).toBeTruthy()
    mudarModo(pt, bloco(pt, 'tb'), 'OOS')
    expect(zeroTrimTb(seg)).toBeUndefined()
  })
  it('o PID no posicionador segura a pressão perto do SP', () => {
    const seg = criarSegmento()
    for (let i = 0; i < 2400; i++) passoSegmento(seg, 0.05)
    const ai = bloco(equipamento(seg, 'PT-201'), 'ai')
    expect(Math.abs(Number(ai.p.OUT) - 40)).toBeLessThan(8)
  })
})

describe('navegação do 475', () => {
  it('liga no campo, entra Online e muda o range com SEND', () => {
    const s = new Simulacao('475')
    const nav = new Navegador(s)
    nav.reiniciar(principal475)
    nav.selecionar() // HART Application
    expect(nav.topo?.tipo).toBe('metodo') // procurando o equipamento
    nav.pularEspera()
    expect(s.conexao).toBe('hart')
    expect(nav.topo?.no.id).toBe('online')
    nav.escolherItem(4) // PV URV
    expect(nav.topo?.tipo).toBe('edicao')
    nav.digitar('2')
    nav.digitar('0')
    nav.digitar('0')
    nav.selecionar()
    expect(nav.pendentes.length).toBe(1)
    nav.enviar()
    expect(nav.popup).toBeTruthy() // aviso de malha em automático
    nav.selecionar()
    expect(s.hart.urvKpa).toBe(200)
    expect(s.eventos).toContain('range')
  })
})
