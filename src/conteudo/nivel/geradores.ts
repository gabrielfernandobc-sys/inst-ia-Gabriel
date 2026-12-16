// Perguntas geradas na hora para medição de nível: faixa por pressão diferencial, perna molhada,
// tempo de trânsito (radar e ultrassom) e empuxo no deslocador.
import { alternativasNumero, dec, n } from '../../lib/quiz/formato'
import { geradorMaParaValor, TRANSMISSORES } from '../../lib/quiz/sinais'
import type { GeradorPergunta } from '../tipos'

const G = 9.80665
const DENSIDADES = [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1.05, 1.1]

const faixaDp: GeradorPergunta = {
  id: 'nivel-dp-faixa',
  licao: 'pressao-diferencial',
  gerar(s) {
    const h = s.item([1, 1.5, 2, 2.5, 3, 4, 5, 6])
    const d = s.item(DENSIDADES)
    const emMm = s.chance(0.4)
    if (emMm) {
      const urv = d * h * 1000
      const fmt = (v: number) => `${n(v)} mmH₂O`
      return {
        enunciado: `Tanque aberto, transmissor de pressão na tomada do fundo (o zero do nível). Faixa de 0 a ${dec(h, 1)} m de um líquido com densidade ${dec(d, 2)}. Qual o URV em mmH₂O?`,
        ...alternativasNumero(urv, [h * 1000, (h * 1000) / d, d * h * 100], fmt),
        explicacao: `Em mmH₂O basta multiplicar a altura pela densidade relativa: ${n(h * 1000)} mm × ${dec(d, 2)} = ${fmt(urv)}. O transmissor mede pressão; o nível só sai certo se a densidade de calibração for a do produto.`,
      }
    }
    const urv = (d * 1000 * G * h) / 1000
    const fmt = (v: number) => `${n(v, 1)} kPa`
    return {
      enunciado: `Tanque aberto, transmissor na tomada do fundo (o zero do nível). Faixa de 0 a ${dec(h, 1)} m de um líquido com densidade ${dec(d, 2)}. Qual o URV em kPa?`,
      ...alternativasNumero(urv, [G * h, d * h, (G * h) / d], fmt),
      explicacao: `ΔP = ρ·g·h = ${n(d * 1000)} kg/m³ × 9,81 m/s² × ${dec(h, 1)} m ≈ ${n(d * 1000 * G * h)} Pa = ${fmt(urv)}. O LRV é 0 kPa (tanque vazio no nível da tomada).`,
    }
  },
}

const pernaMolhada: GeradorPergunta = {
  id: 'nivel-perna-molhada',
  licao: 'pressao-diferencial',
  gerar(s) {
    const l = s.item([1, 1.5, 2, 2.5, 3, 4])
    const hp = l + s.item([0.3, 0.5, 0.8, 1])
    const dp = s.item(DENSIDADES)
    const ds = s.item([1, 1, 1.1])
    const k = (G * 1000) / 1000 // kPa por metro de coluna com densidade 1
    const lrv = -ds * k * hp
    const urv = dp * k * l - ds * k * hp
    const fmt = (v: number) => `${n(v, 1)} kPa`
    const pedeLrv = s.chance()
    const dados = `Vaso com faixa de ${dec(l, 1)} m de líquido (densidade ${dec(dp, 2)}). A perna de baixa é molhada: ${dec(hp, 1)} m de altura, cheia de selante com densidade ${dec(ds, 1)}. O transmissor está na altura da tomada de baixo.`
    const contaLrv = `Vazio: ΔP = 0 − ${dec(ds, 1)} × 9,81 × ${dec(hp, 1)} = ${fmt(lrv)} (LRV).`
    const contaUrv = `Cheio: ${dec(dp, 2)} × 9,81 × ${dec(l, 1)} − ${dec(ds * k * hp, 1)} = ${fmt(urv)} (URV).`
    return pedeLrv
      ? {
          enunciado: `${dados} Qual o LRV (vaso vazio)?`,
          ...alternativasNumero(lrv, [-lrv, -ds * k * l, -dp * k * hp], fmt),
          explicacao: `${contaLrv} A coluna fixa da perna molhada empurra o lado de baixa, por isso o ΔP fica negativo: é a elevação de zero. ${contaUrv}`,
        }
      : {
          enunciado: `${dados} Qual o URV (vaso cheio)?`,
          ...alternativasNumero(urv, [dp * k * l, dp * k * l + ds * k * hp, (dp - ds) * k * l], fmt),
          explicacao: `${contaLrv} ${contaUrv} O span continua sendo ${dec(dp, 2)} × 9,81 × ${dec(l, 1)} = ${fmt(dp * k * l)}; a perna só desloca a faixa.`,
        }
  },
}

const maNivel = geradorMaParaValor('nivel-ma', 'pressao-diferencial', [TRANSMISSORES.nivel, TRANSMISSORES.nivelMm])

const tempoTransito: GeradorPergunta = {
  id: 'nivel-tempo-transito',
  licao: 'radar-ultrassom',
  gerar(s) {
    const radar = s.chance()
    const h = s.item([4, 5, 6, 8, 10, 12, 15])
    const nivelReal = s.entre(0.1 * h, 0.9 * h, 0.1)
    const d0 = h - nivelReal
    // velocidade: luz ≈ 0,3 m/ns (radar); som no ar a 20 °C ≈ 343 m/s = 0,343 m/ms
    const c = radar ? 0.3 : 0.343
    const unidadeT = radar ? 'ns' : 'ms'
    const t = Number(((2 * d0) / c).toFixed(radar ? 1 : 2))
    const d = (c * t) / 2
    const nivel = h - d
    const fmt = (v: number) => `${n(v, 2)} m`
    return {
      enunciado: `Um ${radar ? 'radar' : 'medidor ultrassônico'} está a ${n(h)} m do fundo do tanque (altura de referência). O eco volta em ${dec(t, 2)} ${unidadeT}. Considerando ${radar ? 'a velocidade da luz, 0,3 m/ns' : 'o som no ar a 20 °C, 343 m/s (0,343 m/ms)'}, qual o nível?`,
      ...alternativasNumero(nivel, [h - c * t, d, h - (c * t) / 4], fmt),
      explicacao: `O pulso vai e volta: distância = velocidade × tempo / 2 = ${dec(c, 3)} × ${dec(t, 2)} / 2 = ${fmt(d)}. Nível = referência − distância = ${n(h)} − ${dec(d, 2)} = ${fmt(nivel)}.${radar ? '' : ' Se a temperatura ou o gás acima do líquido mudarem, a velocidade do som muda e o nível lido erra.'}`,
    }
  },
}

const empuxo: GeradorPergunta = {
  id: 'nivel-empuxo',
  licao: 'deslocador-interface',
  gerar(s) {
    const v = s.item([1, 1.5, 2, 2.5, 3, 4]) // litros
    const dOleo = s.item([0.7, 0.75, 0.8, 0.85, 0.9])
    const dAgua = s.item([1, 1.02, 1.05])
    const delta = (dAgua - dOleo) * 1000 * G * (v / 1000)
    const fmt = (v: number) => `${n(v, 2)} N`
    return {
      enunciado: `Um deslocador de ${dec(v, 1)} L fica sempre submerso num separador. Com a interface no fundo da faixa ele está todo em óleo (densidade ${dec(dOleo, 2)}); no topo, todo em água (densidade ${dec(dAgua, 2)}). Quanto varia o empuxo entre os dois extremos?`,
      ...alternativasNumero(delta, [dAgua * 1000 * G * (v / 1000), dOleo * 1000 * G * (v / 1000), ((dAgua + dOleo) / 2) * 1000 * G * (v / 1000)], fmt),
      explicacao: `Empuxo = ρ·g·V. A variação vem só da diferença de densidade: (${n(dAgua * 1000)} − ${n(dOleo * 1000)}) kg/m³ × 9,81 × ${dec(v / 1000, 4)} m³ = ${fmt(delta)}. Quanto mais parecidas as densidades, menor o sinal, e mais a emulsão atrapalha.`,
    }
  },
}

export const geradores: GeradorPergunta[] = [faixaDp, pernaMolhada, maNivel, tempoTransito, empuxo]
