// Modelos de pergunta do sinal 4–20 mA, reaproveitados pelos módulos (pressão, nível, temperatura...).
import type { GeradorPergunta } from '../../conteudo/tipos'
import { alternativasNumero, n } from './formato'
import type { Sorteio } from './sorteio'

/** Um tipo de transmissor: letra ISA, nome da variável, unidade e faixas de calibração possíveis. */
export interface TipoTransmissor {
  letra: string
  /** Nome da variável com artigo: "a pressão", "o nível". */
  variavel: string
  unidade: string
  faixas: readonly (readonly [number, number])[]
  /** Casas decimais da resposta. */
  casas: number
}

export const TRANSMISSORES: Record<string, TipoTransmissor> = {
  pressao: { letra: 'P', variavel: 'a pressão', unidade: 'bar', faixas: [[0, 10], [0, 16], [0, 25], [0, 40], [-1, 5], [-1, 9], [2, 12], [0, 4]], casas: 2 },
  pressaoKpa: { letra: 'P', variavel: 'a pressão', unidade: 'kPa', faixas: [[0, 250], [0, 600], [-100, 300], [0, 1000], [100, 500]], casas: 1 },
  temperatura: { letra: 'T', variavel: 'a temperatura', unidade: '°C', faixas: [[0, 200], [0, 400], [-50, 150], [0, 600], [50, 450], [0, 1000]], casas: 1 },
  nivel: { letra: 'L', variavel: 'o nível', unidade: '%', faixas: [[0, 100]], casas: 1 },
  nivelMm: { letra: 'L', variavel: 'o nível', unidade: 'mm', faixas: [[0, 2000], [0, 3000], [200, 2200], [0, 1500]], casas: 0 },
  vazao: { letra: 'F', variavel: 'a vazão', unidade: 'm³/h', faixas: [[0, 50], [0, 120], [0, 250], [0, 400]], casas: 1 },
}

const tagDe = (t: TipoTransmissor, s: Sorteio) => `${t.letra}T-${s.inteiro(1, 39)}${s.inteiro(0, 9)}${s.inteiro(1, 9)}`

function sortearPonto(tipos: readonly TipoTransmissor[], s: Sorteio) {
  const t = s.item(tipos)
  const [lrv, urv] = s.item(t.faixas)
  const f = s.entre(0.05, 0.95, 0.05)
  return { t, lrv, urv, span: urv - lrv, f, ma: 4 + 16 * f, pv: lrv + f * (urv - lrv), tag: tagDe(t, s) }
}

/** "O SDCD lê 13,6 mA: qual a pressão?" — corrente para valor de engenharia. */
export function geradorMaParaValor(id: string, licao: string | undefined, tipos: readonly TipoTransmissor[]): GeradorPergunta {
  return {
    id,
    licao,
    gerar(s) {
      const { t, lrv, urv, span, f, ma, pv, tag } = sortearPonto(tipos, s)
      const fmt = (v: number) => `${n(v, t.casas)} ${t.unidade}`
      const erros = [
        lrv + (ma / 20) * span, // proporção direta de 0 a 20 mA, esquecendo o zero vivo
        lrv + ((ma - 4) / 20) * span, // tirou os 4 mA mas dividiu por 20
        urv - f * span, // leu a escala ao contrário
        lrv + (ma / 16) * span, // dividiu por 16 sem tirar os 4 mA
      ]
      return {
        enunciado: `O ${tag} está calibrado de ${n(lrv)} a ${n(urv)} ${t.unidade} (4–20 mA). O sinal medido é ${n(ma, 2)} mA. Qual é ${t.variavel}?`,
        ...alternativasNumero(pv, erros, fmt),
        explicacao: `Fração da faixa = (I − 4) / 16 = (${n(ma, 2)} − 4) / 16 = ${n(f * 100)}%. Valor = LRV + fração × span = ${n(lrv)} + ${n(f, 2)} × ${n(span)} = ${fmt(pv)}. O erro mais comum é esquecer que o zero está em 4 mA, não em 0.`,
      }
    },
  }
}

/** "Qual corrente o transmissor deve dar com 6 bar?" — valor de engenharia para corrente. */
export function geradorValorParaMa(id: string, licao: string | undefined, tipos: readonly TipoTransmissor[]): GeradorPergunta {
  return {
    id,
    licao,
    gerar(s) {
      const { t, lrv, urv, span, f, ma, pv, tag } = sortearPonto(tipos, s)
      const fmt = (v: number) => `${n(v, 2)} mA`
      const erros = [16 * f, 4 + 20 * f, 20 * f, 4 + 16 * (1 - f)]
      return {
        enunciado: `O ${tag} tem faixa de ${n(lrv)} a ${n(urv)} ${t.unidade}. Com ${t.variavel} em ${n(pv, t.casas)} ${t.unidade}, qual corrente ele deve enviar?`,
        ...alternativasNumero(ma, erros, fmt),
        explicacao: `Fração = (valor − LRV) / span = (${n(pv, t.casas)} − ${lrv < 0 ? `(${n(lrv)})` : n(lrv)}) / ${n(span)} = ${n(f * 100)}%. I = 4 + 16 × ${n(f, 2)} = ${fmt(ma)}.`,
      }
    },
  }
}
