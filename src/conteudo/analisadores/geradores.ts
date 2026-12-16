// Perguntas geradas na hora para analisadores: tempo de atraso da amostra, cromatografia,
// eletrodo de pH (Nernst e calibração) e escolha do analisador.
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, dec, n } from '../../lib/quiz/formato'
import type { Sorteio } from '../../lib/quiz/sorteio'
import type { GeradorPergunta } from '../tipos'

/** "2 min 15 s" ou "45 s". */
function tempo(seg: number): string {
  const s = Math.round(seg)
  if (s < 60) return `${s} s`
  const min = Math.floor(s / 60)
  const resto = s % 60
  return resto ? `${min} min ${resto} s` : `${min} min`
}

function linha(s: Sorteio) {
  const metros = s.entre(20, 150, 10)
  const diam = s.item([4, 6, 8, 10])
  const litros = Math.PI * (diam / 2000) ** 2 * metros * 1000
  return { metros, diam, litros }
}

const atraso: GeradorPergunta = {
  id: 'analis-atraso',
  licao: 'amostragem',
  gerar(s) {
    const { metros, diam, litros } = linha(s)
    const fast = s.chance(0.4)
    const vazao = fast ? s.item([10, 15, 20, 30]) : s.item([0.5, 1, 2, 3])
    const seg = (litros / vazao) * 60
    return {
      enunciado: `Uma linha de amostra tem ${n(metros)} m de tubo com diâmetro interno de ${diam} mm${fast ? `, num fast loop com ${n(vazao)} L/min` : ` e leva ${dec(vazao, 1)} L/min até o analisador`}. Quanto tempo a amostra leva para chegar?`,
      ...alternativasNumero(seg, [seg * 4, seg / 60, (Math.PI * (diam / 1000) ** 2 * metros * 1000 * 60) / vazao], tempo),
      explicacao: `Volume = π × (${diam} mm / 2)² × ${n(metros)} m ≈ ${dec(litros, 2)} L. Tempo = volume / vazão = ${dec(litros, 2)} / ${dec(vazao, 1)} L/min = ${tempo(seg)}.${fast ? ' O fast loop mantém a vazão alta na linha longa e o analisador puxa só uma derivação perto dele.' : ' Com tempo grande, a saída é um fast loop: vazão alta na linha e só uma derivação para o analisador.'}`,
    }
  },
}

const atrasoTotal: GeradorPergunta = {
  id: 'analis-atraso-total',
  licao: 'cromatografia',
  gerar(s) {
    const transporte = s.item([30, 45, 60, 90, 120, 180])
    const condic = s.item([20, 30, 45, 60])
    const ciclo = s.item([180, 240, 300, 360, 480, 600])
    const total = transporte + condic + ciclo
    return {
      enunciado: `Um cromatógrafo tem ciclo de análise de ${tempo(ciclo)}. A amostra leva ${tempo(transporte)} na linha e ${tempo(condic)} no condicionamento. Depois de uma mudança no processo, em quanto tempo, no máximo, ela aparece no resultado?`,
      ...alternativasNumero(total, [ciclo, transporte + condic, transporte + condic + 2 * ciclo], tempo),
      explicacao: `Some tudo: transporte (${tempo(transporte)}) + condicionamento (${tempo(condic)}) + um ciclo completo (${tempo(ciclo)}) = ${tempo(total)}. Para o controle, esse atraso é tempo morto: malhas com cromatógrafo precisam de sintonia lenta.`,
    }
  },
}

const ETAPAS = [
  { o: 'uma válvula de amostragem coloca um volume pequeno e exato da amostra no gás de arraste', etapa: 'Injeção' },
  { o: 'cada componente atravessa a coluna com velocidade diferente e eles saem um de cada vez', etapa: 'Separação' },
  { o: 'na saída da coluna, um sensor "vê" cada componente passando', etapa: 'Detecção' },
  { o: 'o sinal ao longo do tempo forma picos; o tempo do pico diz quem é, e a área, quanto tem', etapa: 'Cromatograma' },
  { o: 'um gás padrão certificado confere os fatores de resposta de cada componente', etapa: 'Calibração' },
]
const cromatografia = geradorCatalogo({
  id: 'cromato-etapa',
  licao: 'cromatografia',
  itens: ETAPAS,
  enunciado: (e) => `Num cromatógrafo de processo, em que etapa ${e.o}?`,
  resposta: (e) => e.etapa,
  explicacao: (e) => `${e.etapa}: ${e.o}. A sequência é injeção, separação na coluna, detecção e leitura do cromatograma, com calibração periódica.`,
})

const slope: GeradorPergunta = {
  id: 'ph-slope',
  licao: 'o2-h2s-ph',
  gerar(s) {
    const t = s.item([5, 10, 15, 35, 40, 50, 60, 70, 80])
    const sl = 0.198416 * (t + 273.15)
    const fmt = (v: number) => `${n(v, 1)} mV/pH`
    return {
      enunciado: `O slope teórico de um eletrodo de pH é 59,16 mV/pH a 25 °C e é proporcional à temperatura absoluta. Qual o slope a ${t} °C?`,
      ...alternativasNumero(sl, [59.16, (59.16 * t) / 25, 59.16 * (298.15 / (t + 273.15))], fmt),
      explicacao: `Slope = 59,16 × (${t} + 273,15) / 298,15 = ${fmt(sl)}. Por isso o transmissor de pH precisa de compensação de temperatura: sem ela, longe de pH 7 o erro cresce.`,
    }
  },
}

const calibracaoPh: GeradorPergunta = {
  id: 'ph-calibracao',
  licao: 'o2-h2s-ph',
  gerar(s) {
    const e7 = s.inteiro(-15, 15)
    const efic = s.item([86, 88, 90, 92, 94, 95, 96, 98, 100])
    const outro = s.item([4, 10])
    const mvOutro = e7 - (outro - 7) * 0.5916 * efic
    const mvRed = Math.round(mvOutro)
    const real = ((e7 - mvRed) / (outro - 7) / 59.16) * 100
    const fmt = (v: number) => `${n(v, 1)}%`
    return {
      enunciado: `Calibração de pH a 25 °C: no tampão 7 o eletrodo dá ${n(e7)} mV; no tampão ${outro}, ${n(mvRed)} mV. Qual a eficiência (slope em % do teórico, 59,16 mV/pH)?`,
      ...alternativasNumero(real, [((e7 - mvRed) / 59.16) * 100, (Math.abs(mvRed) / (Math.abs(outro - 7) * 59.16)) * 100, real * 1.1], fmt),
      explicacao: `Slope = |${n(mvRed)} − (${n(e7)})| / |${outro} − 7| = ${dec(Math.abs(e7 - mvRed) / Math.abs(outro - 7), 2)} mV/pH. Dividido por 59,16: ${fmt(real)}. O mV no tampão 7 é o offset (zero). Eficiência caindo de uma calibração para outra indica eletrodo envelhecido ou sujo.`,
    }
  },
}

const phPorMv: GeradorPergunta = {
  id: 'ph-mv',
  licao: 'o2-h2s-ph',
  gerar(s) {
    const ph = s.entre(2, 12, 0.5)
    if (ph === 7) return phPorMv.gerar(s)
    const mv = Math.round(-59.16 * (ph - 7))
    const certo = 7 - mv / 59.16
    const fmt = (v: number) => `pH ${n(v, 1)}`
    return {
      enunciado: `Um eletrodo de pH ideal a 25 °C segue E = −59,16 × (pH − 7) mV. Ele está medindo ${n(mv)} mV. Qual o pH?`,
      ...alternativasNumero(certo, [7 + mv / 59.16, Math.abs(mv) / 59.16, 7 - mv / 100], fmt),
      explicacao: `pH = 7 − E / 59,16 = 7 − (${n(mv)}) / 59,16 = ${fmt(certo)}. mV positivo é meio ácido (pH abaixo de 7); negativo, básico.`,
    }
  },
}

const ANALISADORES = [
  { nome: 'Zircônia (O₂)', uso: 'controlar o excesso de ar de fornos e caldeiras, instalado direto na chaminé' },
  { nome: 'Paramagnético (O₂)', uso: 'medir oxigênio em sistemas extrativos e de laboratório, pela atração do O₂ por campos magnéticos' },
  { nome: 'pH', uso: 'acompanhar a injeção de produtos químicos no topo de torres para controle de corrosão' },
  { nome: 'Condutividade', uso: 'vigiar a água de alimentação da caldeira e detectar vazamento em trocadores' },
  { nome: 'Cromatógrafo', uso: 'separar e medir vários componentes de uma corrente gasosa, um por vez' },
]
const qualAnalisador = geradorCatalogo({
  id: 'analis-tipo',
  licao: 'o2-h2s-ph',
  itens: ANALISADORES,
  perguntar: (a) => a.nome !== 'Cromatógrafo',
  enunciado: (a) => `Qual analisador se usa para ${a.uso}?`,
  resposta: (a) => a.nome,
  explicacao: (a) => `${a.nome}: ${a.uso}.`,
})

export const geradores: GeradorPergunta[] = [atraso, atrasoTotal, cromatografia, slope, calibracaoPh, phPorMv, qualAnalisador]
