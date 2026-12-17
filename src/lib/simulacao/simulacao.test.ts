// Testes da malha da aba Simulações com a instrumentação de campo: o SDCD lê a corrente do transmissor
// com o range dele, o comunicador configura o mesmo objeto e os defeitos aparecem e somem como no campo.
import { describe, expect, it } from 'vitest'
import { bloco, equipamento, modoReal } from '../comunicadores/ff'
import { deUnidade, paraUnidade, pvKpa } from '../comunicadores/hart'
import { avaliarLigacao, type Ligacao } from '../comunicadores/ligacao'
import { mTesteMalha } from '../comunicadores/menus-hart'
import { Navegador } from '../comunicadores/navegador.svelte'
import { Simulacao } from '../comunicadores/simulacao.svelte'
import { aplicarDefeito, DEFEITOS, defeitoResolvido, defeitosPara, desfazerDefeito, type AlvoDefeito } from './defeitos'
import { InstrumentacaoSimples, leituraSdcd } from './instrumentos'
import { EXEMPLOS } from './modelos'
import { Motor } from './motor'
import type { Diagrama, Peca } from './tipos'

function rodar(motor: Motor, d: Diagrama, s: number) {
  for (let t = 0; t < s; t += 0.05) motor.passo(d)
}

function malhaVazao(protocolo?: 'hart' | 'ff') {
  const d = EXEMPLOS.find((x) => x.id === 'vazao')!.criar()
  const ft = d.pecas.find((p) => p.tipo === 'transmissor')!
  if (protocolo) ft.protocolo = protocolo
  const fic = d.pecas.find((p) => p.tipo === 'controlador')!
  const inst = new InstrumentacaoSimples()
  const motor = new Motor(d, inst)
  return { d, ft, fic, inst, motor }
}

/** Vazão "de verdade" que passa na placa (sem ruído nem transmissor) */
const vazaoReal = (m: Motor, d: Diagrama) => m.valorReal(d, d.pecas.find((p) => p.tipo === 'placa')!, 'F')

describe('malha com transmissor HART', () => {
  it('com a configuração de fábrica, o SDCD lê o processo e o FIC segura o set point', () => {
    const { d, ft, fic, motor } = malhaVazao()
    rodar(motor, d, 60)
    expect(motor.medida.get(ft.id)).toBeCloseTo(fic.sp!, 0)
    expect(Math.abs(motor.medida.get(ft.id)! - vazaoReal(motor, d))).toBeLessThan(1.5)
    expect(motor.qualidade.get(ft.id)).toBe('Good')
    expect(motor.ma.get(ft.id)).toBeCloseTo(4 + 16 * 0.6, 0)
  })

  it('re-range no transmissor sem mexer no SDCD: o SDCD lê o dobro', () => {
    const { d, ft, fic, inst, motor } = malhaVazao()
    fic.auto = false
    fic.mvManual = 40
    rodar(motor, d, 20)
    const real = vazaoReal(motor, d)
    inst.hart[ft.id].urvKpa = 50 // range do transmissor 0–50 m³/h; o SDCD continua 0–100
    rodar(motor, d, 3)
    expect(motor.medida.get(ft.id)! / real).toBeCloseTo(2, 1)
  })

  it('trocar a unidade só muda o display: a corrente é a mesma', () => {
    const { d, ft, fic, inst, motor } = malhaVazao()
    fic.auto = false
    rodar(motor, d, 20)
    const antes = motor.ma.get(ft.id)!
    inst.hart[ft.id].unidade = 'L/min'
    rodar(motor, d, 1)
    expect(Math.abs(motor.ma.get(ft.id)! - antes)).toBeLessThan(0.15)
    expect(paraUnidade(pvKpa(inst.hart[ft.id]), 'L/min')).toBeGreaterThan(500)
  })

  it('amortecimento alto deixa a medição lenta', () => {
    const resposta = (damp: number) => {
      const { d, ft, fic, inst, motor } = malhaVazao()
      fic.auto = false
      fic.mvManual = 20
      rodar(motor, d, 20)
      inst.hart[ft.id].amortecimento = damp
      const antes = motor.medida.get(ft.id)!
      fic.mvManual = 70
      rodar(motor, d, 4)
      const real = vazaoReal(motor, d)
      return (motor.medida.get(ft.id)! - antes) / (real - antes)
    }
    expect(resposta(0.4)).toBeGreaterThan(0.9)
    expect(resposta(30)).toBeLessThan(0.3)
  })

  it('saída fixada congela a PV do SDCD; sensor em falha e cabo aberto deixam a medição ruim', () => {
    const { d, ft, fic, inst, motor } = malhaVazao()
    fic.auto = false
    rodar(motor, d, 10)
    inst.hart[ft.id].correnteFixa = 12
    fic.mvManual = 90
    rodar(motor, d, 5)
    expect(motor.medida.get(ft.id)).toBeCloseTo(50, 6)
    inst.hart[ft.id].correnteFixa = null
    inst.hart[ft.id].falhaSensor = true
    rodar(motor, d, 1)
    expect(motor.ma.get(ft.id)).toBeGreaterThan(21)
    expect(motor.medida.get(ft.id)).toBeNaN()
    expect(motor.qualidade.get(ft.id)).toBe('Bad')
    expect(motor.alertas(d, (p) => p.id).some((a) => a.peca === ft.id && a.nivel === 'perigo')).toBe(true)
    inst.hart[ft.id].falhaSensor = false
    inst.fisico(ft.id).cabo = true
    rodar(motor, d, 1)
    expect(motor.ma.get(ft.id)).toBe(0)
    expect(motor.sinalVivo(ft.id)).toBe(false)
  })

  it('com a PV ruim o controlador segura a saída', () => {
    const { d, ft, fic, inst, motor } = malhaVazao()
    rodar(motor, d, 30)
    const mv = motor.mv(fic.id)!
    inst.hart[ft.id].falhaSensor = true
    rodar(motor, d, 10)
    expect(motor.mv(fic.id)).toBeCloseTo(mv, 6)
    expect(motor.alertas(d, (p) => p.id).some((a) => a.peca === fic.id)).toBe(true)
  })

  it('o teste de malha do comunicador fixa 4 mA e o SDCD mostra o início da escala', () => {
    const { d, ft, fic, inst, motor } = malhaVazao()
    fic.auto = false
    rodar(motor, d, 5)
    const sim = new Simulacao('475', { fonteExterna: true })
    sim.cenario = 'malha'
    sim.hart = inst.hart[ft.id]
    const nav = new Navegador(sim)
    nav.abrir(mTesteMalha)
    nav.selecionar() // aviso de tirar de automático
    nav.escolherItem(0) // 4 mA
    expect(inst.hart[ft.id].correnteFixa).toBe(4)
    rodar(motor, d, 0.2)
    expect(motor.medida.get(ft.id)).toBeCloseTo(0, 6)
    nav.selecionar() // volta à escolha
    nav.escolherItem(3) // End
    nav.pularEspera()
    expect(inst.hart[ft.id].correnteFixa).toBeNull()
  })
})

describe('malha com transmissor FF', () => {
  it('o SDCD lê o OUT do AI; AI em OOS deixa a medição ruim', () => {
    const { d, ft, inst, motor } = malhaVazao('ff')
    rodar(motor, d, 40)
    expect(Math.abs(motor.medida.get(ft.id)! - vazaoReal(motor, d))).toBeLessThan(1.5)
    expect(motor.ma.get(ft.id)).toBeNaN()
    const eq = equipamento(inst.seg, inst.tagFF[ft.id])
    bloco(eq, 'ai').alvo = 'OOS'
    rodar(motor, d, 0.5)
    expect(motor.qualidade.get(ft.id)).toBe('Bad')
    expect(motor.medida.get(ft.id)).toBeNaN()
    bloco(eq, 'ai').alvo = 'Auto'
    rodar(motor, d, 1)
    expect(motor.qualidade.get(ft.id)).toBe('Good')
  })
  it('cada transmissor FF entra no segmento com endereço e tag próprios', () => {
    const { d, ft, inst, motor } = malhaVazao('ff')
    const outro: Peca = { ...ft, id: 'ft2', numero: '102' }
    d.pecas.push(outro)
    rodar(motor, d, 0.1)
    expect(inst.seg.equipamentos.map((e) => e.tag)).toEqual(['FT-101', 'FT-102'])
    expect(inst.seg.equipamentos.map((e) => e.endereco)).toEqual([20, 21])
  })
})

describe('defeitos', () => {
  it('cada defeito tira a malha do normal e desfazer devolve', () => {
    for (const protocolo of ['hart', 'ff'] as const) {
      for (const def of defeitosPara(protocolo, 'F')) {
        const { d, ft, inst, motor } = malhaVazao(protocolo)
        rodar(motor, d, 2)
        const alvo: AlvoDefeito = { variavel: 'F', dev: inst.hart[ft.id], seg: inst.seg, tagFF: inst.tagFF[ft.id], fisico: inst.fisico(ft.id) }
        expect(defeitoResolvido(def.id, alvo), def.id).toBe(true)
        aplicarDefeito(def.id, alvo, () => 0.3)
        expect(defeitoResolvido(def.id, alvo), def.id).toBe(false)
        desfazerDefeito(def.id, alvo)
        expect(defeitoResolvido(def.id, alvo), def.id).toBe(true)
      }
    }
  })
  it('a raiz quadrada só aparece em vazão; todos os defeitos têm textos', () => {
    expect(defeitosPara('hart', 'L').some((x) => x.id === 'raiz')).toBe(false)
    for (const x of DEFEITOS) {
      expect(x.titulo.length).toBeGreaterThan(10)
      expect(x.comoAchar.length).toBeGreaterThan(40)
      expect(x.correcao.length).toBeGreaterThan(20)
    }
  })
  it('escala do AI errada: o SDCD lê o dobro, e só se corrige com o AI em OOS', () => {
    const { d, ft, fic, inst, motor } = malhaVazao('ff')
    fic.auto = false
    rodar(motor, d, 10)
    const alvo: AlvoDefeito = { variavel: 'F', seg: inst.seg, tagFF: inst.tagFF[ft.id], fisico: inst.fisico(ft.id) }
    aplicarDefeito('ff-escala', alvo)
    rodar(motor, d, 4)
    expect(motor.medida.get(ft.id)! / vazaoReal(motor, d)).toBeCloseTo(2, 1)
    const eq = equipamento(inst.seg, inst.tagFF[ft.id])
    expect(modoReal(eq, bloco(eq, 'ai'), inst.seg)).toBe('Auto')
  })
})

describe('ligação do comunicador na malha da simulação', () => {
  const lig = (x: Partial<Ligacao>): Ligacao => ({
    aparelho: '475',
    cenario: 'malha',
    ponto: 'tx',
    borne: 'hart',
    resistorKit: false,
    resistorInterno: false,
    invertido: false,
    ...x,
  })
  it('com o resistor de 250 Ω do cartão, comunica', () => {
    expect(avaliarLigacao(lig({})).ok).toBe(true)
    expect(avaliarLigacao(lig({ ponto: 'resistor' })).ok).toBe(true)
  })
  it('resistência baixa: só com o resistor do kit (475) ou em série com o resistor interno (Trex)', () => {
    expect(avaliarLigacao(lig({ rCartao: 50 })).ok).toBe(false)
    expect(avaliarLigacao(lig({ rCartao: 50, resistorKit: true })).ok).toBe(true)
    expect(avaliarLigacao(lig({ aparelho: 'trex', rCartao: 50, resistorInterno: true, ponto: 'serie' })).ok).toBe(true)
  })
  it('cabo aberto: ninguém responde e em série o Trex mede 0 mA', () => {
    expect(avaliarLigacao(lig({ semCorrente: true })).ok).toBe(false)
    expect(avaliarLigacao(lig({ aparelho: 'trex', semCorrente: true, resistorInterno: true, ponto: 'serie' })).ok).toBe(false)
    expect(avaliarLigacao(lig({ aparelho: 'trex', semCorrente: true, borne: 'ma', ponto: 'serie' })).correnteMa).toBe(0)
  })
  it('transmissor FF da simulação: bornes FF no segmento', () => {
    expect(avaliarLigacao(lig({ cenario: 'malha-ff', borne: 'ff', ponto: 'caixa' })).protocolo).toBe('ff')
  })
})

describe('unidades e cartão do SDCD', () => {
  it('conversões com deslocamento (°F, K) e de nível em metros', () => {
    expect(paraUnidade(100, 'degF')).toBeCloseTo(212, 9)
    expect(deUnidade(32, 'degF')).toBeCloseTo(0, 9)
    expect(paraUnidade(0, 'K')).toBeCloseTo(273.15, 9)
    expect(paraUnidade(50, 'm')).toBeCloseTo(2, 9)
  })
  it('o cartão marca BAD fora de 3,6–21 mA', () => {
    expect(leituraSdcd(12, 'F').valor).toBeCloseTo(50, 9)
    expect(leituraSdcd(3.8, 'F').qualidade).toBe('Good')
    expect(leituraSdcd(3.6, 'F').qualidade).toBe('Bad')
    expect(leituraSdcd(21.75, 'F').qualidade).toBe('Bad')
    expect(leituraSdcd(0, 'F').valor).toBeNaN()
  })
})
