// Perguntas geradas na hora para temperatura: termopar com junta fria, Pt100 (IEC 60751),
// erro dos fios, sinal 4–20 mA e alarmes NAMUR NE 43.
import { rtdR, rtdT, termoparMv, termoparT } from '../../lib/calculos/temperatura'
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, n } from '../../lib/quiz/formato'
import { geradorMaParaValor, geradorValorParaMa, TRANSMISSORES } from '../../lib/quiz/sinais'
import type { GeradorPergunta } from '../tipos'

const juntaFria: GeradorPergunta = {
  id: 'tc-junta-fria',
  licao: 'termopares',
  gerar(s) {
    const tipo = s.item(['K', 'K', 'J'] as const)
    const outro = tipo === 'K' ? 'J' : 'K'
    const t = s.entre(150, tipo === 'K' ? 1000 : 700, 10)
    const tjf = s.item([20, 25, 30, 35, 40])
    const mv = Number((termoparMv(tipo, t) - termoparMv(tipo, tjf)).toFixed(3))
    const certo = termoparT(tipo, mv + termoparMv(tipo, tjf))
    const fmt = (v: number) => `${n(v)} °C`
    return {
      enunciado: `Um termopar tipo ${tipo} mostra ${dec(mv, 3)} mV nos bornes do transmissor, que estão a ${tjf} °C. Qual a temperatura da junta quente?`,
      ...alternativasNumero(certo, [termoparT(tipo, mv), termoparT(tipo, mv - termoparMv(tipo, tjf)), termoparT(outro, mv + termoparMv(outro, tjf))], fmt),
      explicacao: `A tensão medida é a diferença entre as juntas. Some a tensão da junta fria: E(${tjf} °C) = ${dec(termoparMv(tipo, tjf), 3)} mV, total ${dec(mv + termoparMv(tipo, tjf), 3)} mV, que na tabela do tipo ${tipo} dá ${fmt(certo)}. Sem compensar, você leria ${fmt(termoparT(tipo, mv))}.`,
    }
  },
}

const TIPOS_TC = [
  { tipo: 'K', uso: 'é o mais comum na refinaria: fornos, tubos de forno (skin), chaminés e reatores, até ~1.200 °C' },
  { tipo: 'J', uso: 'aparece em instalações antigas, vai até ~750 °C e um dos fios é de ferro, que oxida' },
  { tipo: 'N', uso: 'é a alternativa ao K com melhor estabilidade em alta temperatura, até ~1.250 °C' },
  { tipo: 'T', uso: 'é o indicado para criogenia e medições abaixo de zero' },
  { tipo: 'R, S ou B', uso: 'usa platina e platina-ródio, para temperaturas muito altas (~1.600 °C), e é caro' },
]
const tipoTermopar = geradorCatalogo({
  id: 'tc-tipo',
  licao: 'termopares',
  itens: TIPOS_TC,
  enunciado: (x) => `Qual termopar ${x.uso}?`,
  resposta: (x) => `Tipo ${x.tipo}`,
  explicacao: (x) => `Tipo ${x.tipo}: ${x.uso}.`,
})

const pt100R: GeradorPergunta = {
  id: 'pt100-resistencia',
  licao: 'rtd',
  gerar(s) {
    const t = s.entre(-50, 400, 10)
    const r = rtdR(100, t)
    const fmt = (v: number) => `${n(v, 2)} Ω`
    return {
      enunciado: `Que resistência, aproximadamente, uma Pt100 deve ter a ${n(t)} °C?`,
      ...alternativasNumero(r, [rtdR(1000, t), 100 + t, 100 * (1 + 0.00385 * (t + 273.15))], fmt),
      explicacao: `Pt100: 100 Ω a 0 °C, subindo cerca de 0,385 Ω por °C. Pela curva da IEC 60751, a ${n(t)} °C dá ${fmt(r)}. ${fmt(rtdR(1000, t))} seria uma Pt1000.`,
    }
  },
}

const pt100T: GeradorPergunta = {
  id: 'pt100-temperatura',
  licao: 'rtd',
  gerar(s) {
    const r = s.entre(85, 240, 0.5)
    const t = rtdT(100, r)
    const fmt = (v: number) => `${n(v, 1)} °C`
    return {
      enunciado: `Medindo uma Pt100 desligada do transmissor, o multímetro mostra ${dec(r, 1)} Ω (cabo desprezível). Qual a temperatura aproximada?`,
      ...alternativasNumero(t, [r / 0.385, (r - 100) * 0.385, (r - 100) / 3.85], fmt),
      explicacao: `(R − 100) / 0,385 ≈ (${dec(r, 1)} − 100) / 0,385 ≈ ${dec((r - 100) / 0.385, 1)} °C. Pela curva da IEC 60751, que não é exatamente reta, dá ${fmt(t)}.`,
    }
  },
}

const doisFios: GeradorPergunta = {
  id: 'pt100-2fios',
  licao: 'rtd',
  gerar(s) {
    const l = s.item([10, 15, 20, 30, 50, 80, 100])
    const cabo = s.item([
      { secao: '0,5 mm²', r: 0.036 },
      { secao: '1,0 mm²', r: 0.018 },
      { secao: '1,5 mm²', r: 0.012 },
    ])
    const dr = 2 * l * cabo.r
    const erro = dr / 0.385
    const fmt = (v: number) => `${n(v, 1)} °C`
    return {
      enunciado: `Uma Pt100 ligada a 2 fios está a ${l} m do transmissor, com cabo de ${cabo.secao} (${dec(cabo.r, 3)} Ω por metro em cada condutor). Quanto o transmissor lê a mais?`,
      ...alternativasNumero(erro, [(l * cabo.r) / 0.385, dr, erro * 2], fmt),
      explicacao: `A 2 fios, os dois condutores somam ao sensor: 2 × ${l} m × ${dec(cabo.r, 3)} Ω/m = ${dec(dr, 2)} Ω. Cada 0,385 Ω vale cerca de 1 °C: ${dec(dr, 2)} / 0,385 ≈ ${fmt(erro)} a mais. A 3 fios, o transmissor desconta o cabo.`,
    }
  },
}

const maTemp = geradorMaParaValor('temp-ma-valor', 'pocos-transmissores', [TRANSMISSORES.temperatura])
const tempMa = geradorValorParaMa('temp-valor-ma', 'pocos-transmissores', [TRANSMISSORES.temperatura])

const NE43 = [
  { nome: 'Falha do sensor ou do transmissor (alarme baixo)', valores: [3.2, 3.4, 3.5], faixa: '3,6 mA ou menos' },
  { nome: 'Temperatura abaixo da faixa calibrada (saturação baixa)', valores: [3.8, 3.9], faixa: 'de 3,8 a 4 mA' },
  { nome: 'Medição normal, dentro da faixa', valores: [5.6, 8.2, 11.4, 15, 18.7], faixa: 'de 4 a 20 mA' },
  { nome: 'Temperatura acima da faixa calibrada (saturação alta)', valores: [20.2, 20.5], faixa: 'de 20 a 20,5 mA' },
  { nome: 'Falha do sensor ou do transmissor (alarme alto)', valores: [21.5, 22, 22.5], faixa: '21 mA ou mais' },
]
const namur: GeradorPergunta = {
  id: 'temp-ne43',
  licao: 'pocos-transmissores',
  gerar(s) {
    const certo = s.item(NE43)
    const ma = s.item(certo.valores)
    return {
      enunciado: `Um transmissor de temperatura configurado conforme NAMUR NE 43 está mandando ${dec(ma, 1)} mA. O que isso indica?`,
      ...alternativasTexto(certo.nome, s.embaralhar(NE43.filter((x) => x !== certo)).map((x) => x.nome)),
      explicacao: `${certo.nome}: ${certo.faixa}. Pela NE 43, o sinal de medição vai de 3,8 a 20,5 mA; 3,6 mA ou menos e 21 mA ou mais são reservados para falha, conforme a ação em falha configurada (upscale ou downscale).`,
    }
  },
}

export const geradores: GeradorPergunta[] = [juntaFria, tipoTermopar, pt100R, pt100T, doisFios, maTemp, tempMa, namur]
