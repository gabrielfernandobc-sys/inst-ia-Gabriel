// Perguntas geradas na hora para pressão: absoluta × manométrica, unidades, sinal 4–20 mA,
// coluna na linha de impulso, manifold e calibração.
import { converter } from '../../lib/calculos/unidades'
import { alternativasNumero, alternativasTexto, casasPara, dec, n } from '../../lib/quiz/formato'
import { geradorMaParaValor, geradorValorParaMa, TRANSMISSORES } from '../../lib/quiz/sinais'
import type { GeradorPergunta } from '../tipos'

const PATM = 1.013

const absoluta: GeradorPergunta = {
  id: 'pressao-absoluta',
  licao: 'unidades-referencias',
  gerar(s) {
    const paraAbs = s.chance()
    const man = s.chance(0.3) ? -s.item([0.2, 0.4, 0.6, 0.8, 0.9]) : s.entre(0.5, 40, 0.5)
    const abs = man + PATM
    const fmt = (v: number, sufixo: string) => `${n(v, 3)} ${sufixo}`
    if (paraAbs) {
      return {
        enunciado: `Um manômetro marca ${dec(man, 2)} barg${man < 0 ? ' (vácuo)' : ''} ao nível do mar. Qual a pressão absoluta?`,
        ...alternativasNumero(abs, [man - PATM, man, -man + PATM], (v) => fmt(v, 'bara')),
        explicacao: `Absoluta = manométrica + atmosférica = ${dec(man, 2)} + ${dec(PATM, 3)} = ${fmt(abs, 'bara')}.${man < 0 ? ' No vácuo a manométrica é negativa, mas a absoluta nunca fica abaixo de zero.' : ''}`,
      }
    }
    return {
      enunciado: `Um transmissor de pressão absoluta lê ${dec(abs, 3)} bara ao nível do mar. Quanto é isso em pressão manométrica?`,
      ...alternativasNumero(man, [abs + PATM, abs, PATM - abs], (v) => fmt(v, 'barg')),
      explicacao: `Manométrica = absoluta − atmosférica = ${dec(abs, 3)} − ${dec(PATM, 3)} = ${fmt(man, 'barg')}. Confundir as duas referências dá cerca de 1 bar de erro.`,
    }
  },
}

const UNIDADES_P = [
  { id: 'bar', s: 'bar' },
  { id: 'kPa', s: 'kPa' },
  { id: 'psi', s: 'psi' },
  { id: 'kgfcm2', s: 'kgf/cm²' },
  { id: 'mmH2O', s: 'mmH₂O' },
]
const unidades: GeradorPergunta = {
  id: 'pressao-unidades',
  licao: 'unidades-referencias',
  gerar(s) {
    const [de, para] = s.itens(UNIDADES_P.slice(0, 4), 2)
    const valor = de.id === 'kPa' ? s.item([50, 150, 250, 400, 600, 1000]) : de.id === 'psi' ? s.item([15, 30, 50, 100, 150, 300]) : s.item([0.5, 1.5, 2.5, 4, 6, 10, 16, 25])
    const certo = converter(valor, 'pressao', de.id, para.id)
    const casas = Math.min(3, casasPara(certo, 3))
    const fmt = (v: number) => `${n(v, casas)} ${para.s}`
    // erros típicos: usar o número de outra unidade, ou trocar kgf/cm² por bar
    const outros = UNIDADES_P.filter((u) => u.id !== para.id && u.id !== de.id).map((u) => converter(valor, 'pressao', de.id, u.id))
    return {
      enunciado: `Quanto é ${dec(valor, 2)} ${de.s} em ${para.s}?`,
      ...alternativasNumero(certo, [valor, ...outros.slice(0, 2)], fmt),
      explicacao: `${dec(valor, 2)} ${de.s} = ${fmt(certo)}. Referências: 1 bar = 100 kPa ≈ 14,5 psi ≈ 1,02 kgf/cm² ≈ 10.197 mmH₂O. kgf/cm² e bar são parecidos, mas não iguais (1 kgf/cm² ≈ 0,98 bar).`,
    }
  },
}

const maPressao = geradorMaParaValor('pressao-ma-valor', 'transmissores', [TRANSMISSORES.pressao, TRANSMISSORES.pressaoKpa])

const coluna: GeradorPergunta = {
  id: 'pressao-coluna',
  licao: 'instalacao-manifold',
  gerar(s) {
    const h = s.item([1.5, 2, 3, 4, 5, 6, 8])
    const liquido = s.item([
      { nome: 'condensado (densidade 1,0)', d: 1 },
      { nome: 'fluido de selagem (densidade 0,93)', d: 0.93 },
      { nome: 'água com glicol (densidade 1,1)', d: 1.1 },
    ])
    const kpa = liquido.d * 9.80665 * h
    const fmt = (v: number) => `${n(v, 1)} kPa`
    return {
      enunciado: `Um transmissor de pressão está ${dec(h, 1)} m abaixo da tomada, com a linha de impulso cheia de ${liquido.nome}. Com o processo em 0 kPa, quanto ele lê?`,
      ...alternativasNumero(kpa, [9.80665 * h, liquido.d * h, -kpa], fmt),
      explicacao: `A coluna da linha soma ρ·g·h = ${n(liquido.d * 1000)} × 9,81 × ${dec(h, 1)} ≈ ${fmt(kpa)} a tudo que o transmissor mede. Ou se corrige o zero (supressão de ${fmt(kpa)}), ou se monta o transmissor na altura da tomada.`,
    }
  },
}

const PROCEDIMENTOS = {
  operacao: {
    nome: 'colocar o transmissor de ΔP em operação, partindo de tudo fechado',
    passos: ['Abrir a equalizadora', 'Abrir o bloqueio de alta', 'Fechar a equalizadora', 'Abrir o bloqueio de baixa'],
  },
  zero: {
    nome: 'conferir o zero com o processo em operação',
    passos: ['Fechar o bloqueio de baixa', 'Abrir a equalizadora', 'Fechar a equalizadora', 'Abrir o bloqueio de baixa'],
  },
}
const ACOES_MANIFOLD = ['Abrir a equalizadora', 'Fechar a equalizadora', 'Abrir o bloqueio de alta', 'Fechar o bloqueio de alta', 'Abrir o bloqueio de baixa', 'Fechar o bloqueio de baixa']
const manifold: GeradorPergunta = {
  id: 'pressao-manifold',
  licao: 'instalacao-manifold',
  gerar(s) {
    const p = s.item([PROCEDIMENTOS.operacao, PROCEDIMENTOS.zero])
    const i = s.inteiro(0, p.passos.length - 1)
    const certo = p.passos[i]
    const anterior = i === 0 ? '' : ` Você já fez: ${p.passos.slice(0, i).map((x) => x.toLowerCase()).join(', ')}${p === PROCEDIMENTOS.zero && i >= 2 ? ' (e leu o zero)' : ''}.`
    return {
      enunciado: `Manifold de 3 vias: ${p.nome}.${anterior} Qual o ${i === 0 ? 'primeiro' : 'próximo'} passo?`,
      ...alternativasTexto(certo, s.embaralhar(ACOES_MANIFOLD.filter((a) => a !== certo))),
      explicacao: `Sequência para ${p.nome}: ${p.passos.map((x, k) => `${k + 1}) ${x.toLowerCase()}`).join('; ')}. Nunca deixe a equalizadora aberta com os dois bloqueios abertos: vira um atalho entre alta e baixa.`,
    }
  },
}

const PONTOS = [0, 0.25, 0.5, 0.75, 1]
const erroCalibracao: GeradorPergunta = {
  id: 'pressao-calib-erro',
  licao: 'calibracao',
  gerar(s) {
    const [lrv, urv] = s.item([[0, 10], [0, 16], [0, 25], [0, 6], [-1, 5]] as const)
    const f = s.item(PONTOS)
    const p = lrv + f * (urv - lrv)
    const esperado = 4 + 16 * f
    const desvio = s.item([-0.12, -0.08, -0.05, -0.03, 0.02, 0.04, 0.06, 0.1])
    const lido = esperado + desvio
    const erro = (desvio / 16) * 100
    const tol = s.item([0.25, 0.5])
    const fmt = (v: number) => `${v > 0 ? '+' : ''}${n(v, 3)}% do span`
    return {
      enunciado: `Calibrando um transmissor de ${n(lrv)} a ${n(urv)} bar: o padrão aplica ${dec(p, 2)} bar e o transmissor dá ${dec(lido, 2)} mA. Qual o erro? (Tolerância: ±${dec(tol, 2)}%.)`,
      ...alternativasNumero(erro, [(desvio / 20) * 100, -erro, (desvio / esperado) * 100], fmt),
      explicacao: `Esperado: 4 + 16 × ${dec(f, 2)} = ${dec(esperado, 2)} mA. Erro = (${dec(lido, 2)} − ${dec(esperado, 2)}) / 16 × 100 = ${fmt(erro)}: ${Math.abs(erro) <= tol ? 'dentro' : 'fora'} da tolerância de ±${dec(tol, 2)}%.${Math.abs(erro) > tol ? ' Registre o "como encontrado", ajuste e registre o "como deixado".' : ''}`,
    }
  },
}

const esperadoCal = geradorValorParaMa('pressao-calib-esperada', 'calibracao', [TRANSMISSORES.pressao])

export const geradores: GeradorPergunta[] = [absoluta, unidades, maPressao, coluna, manifold, erroCalibracao, esperadoCal]
