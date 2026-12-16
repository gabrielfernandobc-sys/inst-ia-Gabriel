// Perguntas geradas na hora para válvulas de controle: tipo de corpo, falha segura, posicionador,
// split range, Kv/Cv e característica.
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, n } from '../../lib/quiz/formato'
import type { GeradorPergunta } from '../tipos'
import { CENARIOS_FALHA } from './cenarios'

const CORPOS = [
  { tipo: 'Globo (sede simples ou gaiola)', o: 'tem movimento linear da haste, controle preciso e internos anticavitação e de baixo ruído, mas é cara e pesada em diâmetros grandes' },
  { tipo: 'Borboleta', o: 'é leve e barata em diâmetros grandes, com muita capacidade, mas controla mal perto do fechamento' },
  { tipo: 'Esfera ou segmento esférico (V-ball)', o: 'tem alta capacidade e serve para fluidos com sólidos e fibras; para controle, usa-se o segmento em V' },
  { tipo: 'Rotativa de obturador excêntrico', o: 'é rotativa, robusta para fluidos sujos e tem boa faixa de controle' },
]
const corpo = geradorCatalogo({
  id: 'valvula-corpo',
  licao: 'tipos-corpo',
  itens: CORPOS,
  enunciado: (c) => `Qual tipo de válvula ${c.o}?`,
  resposta: (c) => c.tipo,
  explicacao: (c) => `${c.tipo}: ${c.o}.`,
})

const FALHAS = { FC: 'FC: falha fechada (ar para abrir)', FO: 'FO: falha aberta (ar para fechar)' }
const falha = geradorCatalogo({
  id: 'valvula-falha',
  licao: 'atuadores-falha',
  itens: CENARIOS_FALHA,
  enunciado: (c) => `Qual a posição de falha segura para: ${c.texto.toLowerCase()}?`,
  resposta: (c) => FALHAS[c.certo],
  conflita: (a, b) => a.certo === b.certo,
  total: 3,
  explicacao: (c) => `${FALHAS[c.certo]}. ${c.porque} A pergunta é sempre: se faltar ar ou sinal, o que deixa o processo seguro?`,
})
// O catálogo só tem duas respostas; a terceira alternativa é a falha travada.
const falhaSegura: GeradorPergunta = {
  ...falha,
  gerar(s) {
    const p = falha.gerar(s)
    return { ...p, ...alternativasTexto(p.alternativas[p.correta], [...p.alternativas.filter((_, i) => i !== p.correta), 'FL: trava na última posição']) }
  },
}

const posicionador: GeradorPergunta = {
  id: 'valvula-posicionador',
  licao: 'posicionadores',
  gerar(s) {
    const fc = s.chance()
    const f = s.entre(0.1, 0.9, 0.05)
    const ma = 4 + 16 * f
    const abertura = fc ? f * 100 : (1 - f) * 100
    const fmt = (v: number) => `${n(v)}% aberta`
    return {
      enunciado: `Uma válvula ${fc ? 'FC (ar para abrir)' : 'FO (ar para fechar)'} tem posicionador com ação direta e recebe ${dec(ma, 2)} mA. Qual a abertura esperada?`,
      ...alternativasNumero(abertura, [fc ? (1 - f) * 100 : f * 100, (ma / 20) * 100, (ma / 16) * 100], fmt),
      explicacao: `${dec(ma, 2)} mA = ${n(f * 100)}% do sinal. Mais sinal = mais ar no atuador. Na FC, o ar abre: ${fmt(f * 100)}. Na FO, o ar fecha: 100 − ${n(f * 100)} = ${fmt((1 - f) * 100)}.`,
    }
  },
}

const splitRange: GeradorPergunta = {
  id: 'valvula-split-range',
  licao: 'posicionadores',
  gerar(s) {
    const ma = s.entre(5, 19, 0.5)
    const a = Math.min(100, Math.max(0, ((ma - 4) / 8) * 100))
    const b = Math.min(100, Math.max(0, ((ma - 12) / 8) * 100))
    const perguntaB = s.chance()
    const certo = perguntaB ? b : a
    const fmt = (v: number) => `${n(v)}%`
    return {
      enunciado: `Split range: a válvula A trabalha de 4 a 12 mA (0 a 100%) e a B de 12 a 20 mA. Com ${dec(ma, 1)} mA, qual a abertura da válvula ${perguntaB ? 'B' : 'A'}?`,
      ...alternativasNumero(certo, [perguntaB ? a : b, ((ma - 4) / 16) * 100, 100 - certo, (ma / 20) * 100, 50], fmt),
      explicacao: `Cada válvula usa metade do sinal (8 mA de faixa). A: (${dec(ma, 1)} − 4) / 8 = ${fmt(a)}${a >= 100 ? ' (já toda aberta)' : ''}. B: (${dec(ma, 1)} − 12) / 8 = ${fmt(b)}${b <= 0 ? ' (ainda fechada)' : ''}. O posicionador de cada uma é calibrado para a sua metade.`,
    }
  },
}

const vazaoKv: GeradorPergunta = {
  id: 'valvula-kv-vazao',
  licao: 'dimensionamento-cv',
  gerar(s) {
    const kv = s.item([10, 16, 25, 40, 63, 100, 160])
    const dp = s.item([0.5, 1, 1.5, 2, 3, 4, 6])
    const g = s.item([0.7, 0.8, 0.85, 1, 1.1])
    const q = kv * Math.sqrt(dp / g)
    const fmt = (v: number) => `${n(v, 1)} m³/h`
    return {
      enunciado: `Uma válvula com Kv = ${kv} (aberta) trabalha com queda de ${dec(dp, 1)} bar num líquido de densidade relativa ${dec(g, 2)}. Qual a vazão?`,
      ...alternativasNumero(q, [(kv * dp) / g, kv * Math.sqrt(dp * g), kv * 0.865 * Math.sqrt(dp / g)], fmt),
      explicacao: `Q = Kv × √(ΔP / G) = ${kv} × √(${dec(dp, 1)} / ${dec(g, 2)}) = ${fmt(q)}. A vazão cresce com a raiz da queda: dobrar o ΔP dá só 41% a mais.`,
    }
  },
}

const cvKv: GeradorPergunta = {
  id: 'valvula-cv-kv',
  licao: 'dimensionamento-cv',
  gerar(s) {
    const cvParaKv = s.chance()
    const v = s.item([12, 25, 40, 60, 90, 150, 230])
    const certo = cvParaKv ? 0.865 * v : v / 0.865
    const fmt = (x: number) => n(x, 1)
    return {
      enunciado: cvParaKv ? `A folha de dados americana dá Cv = ${v}. Qual o Kv equivalente?` : `O catálogo europeu dá Kv = ${v}. Qual o Cv equivalente?`,
      ...alternativasNumero(certo, [cvParaKv ? v / 0.865 : 0.865 * v, v], fmt),
      explicacao: `Kv ≈ 0,865 × Cv (Cv em gpm com 1 psi; Kv em m³/h com 1 bar). ${cvParaKv ? `${v} × 0,865` : `${v} / 0,865`} = ${fmt(certo)}. O Kv é sempre um pouco menor que o Cv da mesma válvula.`,
    }
  },
}

const igualPorcentagem: GeradorPergunta = {
  id: 'valvula-igual-porcentagem',
  licao: 'dimensionamento-cv',
  gerar(s) {
    const x = s.item([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])
    const frac = 50 ** (x - 1)
    const fmt = (v: number) => `${n(v, 1)}% do Kv máximo`
    return {
      enunciado: `Uma válvula de igual porcentagem com rangeabilidade 50 segue Kv/Kvmáx = 50^(abertura − 1). Com ${n(x * 100)}% de abertura, quanto ela entrega da capacidade?`,
      ...alternativasNumero(frac * 100, [x * 100, Math.sqrt(x) * 100, x * x * 100], fmt),
      explicacao: `50^(${dec(x, 1)} − 1) = 50^(${dec(x - 1, 1)}) = ${dec(frac, 3)}, ou ${fmt(frac * 100)}. Uma linear daria ${n(x * 100)}%. Na igual porcentagem, cada 10% de abertura multiplica a capacidade pelo mesmo fator (≈ 1,48 com R = 50).`,
    }
  },
}

export const geradores: GeradorPergunta[] = [corpo, falhaSegura, posicionador, splitRange, vazaoKv, cvKv, igualPorcentagem]
