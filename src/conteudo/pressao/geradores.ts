// Perguntas geradas na hora para pressão: absoluta × manométrica, unidades, sinal 4–20 mA,
// coluna na linha de impulso, manifold, fluido de selagem e calibração.
import { converter } from '../../lib/calculos/unidades'
import { alternativasNumero, alternativasTexto, casasPara, dec, n } from '../../lib/quiz/formato'
import { geradorFatos } from '../../lib/quiz/catalogo'
import { geradorMaParaValor, geradorValorParaMa, TRANSMISSORES } from '../../lib/quiz/sinais'
import type { GeradorPergunta } from '../tipos'
import { EXEMPLOS, GLICERINA_AGUA, GLICERINA_PURA_FUSAO, erroPerdaSelante, recomendar, SOLUCOES, type Solucao } from './selagem'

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

// Fluido de selagem: a resposta sai da mesma lógica do assistente (selagem.ts).
// Distratores plausíveis para cada solução; fora deles, os que também valeriam no caso.
const DISTRATORES: Record<Solucao, Solucao[]> = {
  seco: ['proprio', 'glicerina', 'agua'],
  proprio: ['glicerina', 'diafragma', 'agua', 'especifico'],
  agua: ['glicerina', 'seco', 'especifico', 'diafragma'],
  glicerina: ['proprio', 'agua', 'diafragma', 'seco'],
  especifico: ['glicerina', 'agua', 'proprio'],
  diafragma: ['glicerina', 'proprio', 'agua'],
  reavaliar: ['diafragma', 'glicerina', 'proprio'],
}
const MEDE = { vazao: 'Transmissor de ΔP', nivel: 'Transmissor de nível por ΔP', pressao: 'Transmissor de pressão' } as const
const selagemServico: GeradorPergunta = {
  id: 'pressao-selagem-servico',
  licao: 'fluido-selagem',
  gerar(s) {
    const e = s.item(EXEMPLOS)
    const r = recomendar(e.servico)
    // processo aquoso ou vapor: "água" e "o próprio fluido" seriam a mesma coisa
    const aquoso = e.servico.base === 'aquoso' || e.servico.fase === 'vapor'
    const erradas = s.embaralhar(DISTRATORES[r.solucao]).filter((x) => !(aquoso && ((r.solucao === 'agua' && x === 'proprio') || (r.solucao === 'proprio' && x === 'agua'))))
    const nomes = erradas.map((x) => SOLUCOES[x].nome)
    return {
      enunciado: `${MEDE[e.servico.medicao]} para ${e.nome}. Qual a selagem mais indicada?`,
      ...alternativasTexto(SOLUCOES[r.solucao].nome, nomes, 4, [SOLUCOES.reavaliar.nome]),
      explicacao: `${r.motivos.join(' ')} Arranjo: ${r.arranjo}`,
    }
  },
}

const SELANTES = [
  { nome: 'glicerina com água a 50% (densidade 1,13)', d: 1.13 },
  { nome: 'glicerina com água a 60% (densidade 1,16)', d: 1.16 },
  { nome: 'água (densidade 1,00)', d: 1.0 },
]
const PROCESSOS_LEVES = [
  { nome: 'propano (densidade 0,50)', d: 0.5 },
  { nome: 'butano (densidade 0,58)', d: 0.58 },
  { nome: 'nafta (densidade 0,70)', d: 0.7 },
]
const selagemPerda: GeradorPergunta = {
  id: 'pressao-selagem-perda',
  licao: 'fluido-selagem',
  gerar(s) {
    const sel = s.item(SELANTES)
    const proc = s.item(PROCESSOS_LEVES)
    const perda = s.item([100, 150, 200, 250, 300, 400])
    const span = s.item([1250, 2000, 2500, 3000, 5000])
    const perna = s.chance() ? 'alta' : 'baixa'
    const erro = erroPerdaSelante(sel.d, proc.d, perda, perna)
    const pct = (erro / span) * 100
    const fmt = (v: number) => `${v > 0 ? '+' : '−'}${n(Math.abs(v), 1)}% (lê a ${v > 0 ? 'mais' : 'menos'})`
    const semProcesso = (Math.sign(erro) * sel.d * perda * 100) / span
    return {
      enunciado: `FT por placa, faixa de 0 a ${n(span)} mmH₂O, transmissor abaixo das tomadas, pernas seladas com ${sel.nome}. O processo é ${proc.nome}. Um vazamento na perna de ${perna} deixou ${n(perda)} mm de linha sem selante, ocupados pelo processo. Qual o erro na leitura de ΔP?`,
      ...alternativasNumero(pct, [-pct, semProcesso, -semProcesso], fmt),
      explicacao: `A perna de ${perna} ficou (${n(sel.d, 2)} − ${n(proc.d, 2)}) × ${n(perda)} = ${n(Math.abs(erro))} mmH₂O mais leve. ${perna === 'alta' ? 'Menos pressão do lado de alta: o ΔP lido cai' : 'Menos pressão do lado de baixa: o ΔP lido sobe'}, ${fmt(pct)} da faixa. Em vazão o erro ainda passa pela raiz quadrada. Por isso os potes ficam na mesma elevação e a selagem é conferida na manutenção.`,
    }
  },
}

const MISTURAS = GLICERINA_AGUA.filter((m) => [30, 40, 50, 60].includes(m.pct))
const selagemCongelamento: GeradorPergunta = {
  id: 'pressao-selagem-congelamento',
  licao: 'fluido-selagem',
  gerar(s) {
    const tmin = s.item([-3, -5, -8, -10, -12, -15, -18, -25])
    const margem = 5
    const alvo = tmin - margem
    const certa = MISTURAS.find((m) => m.congela <= alvo) ?? MISTURAS[MISTURAS.length - 1]
    const t = (v: number, casas = 0) => n(v, casas).replace('-', '−')
    const rotulo = (m: (typeof MISTURAS)[number]) => `${n(m.pct)}% de glicerina (congela a ${t(m.congela, 1)} °C)`
    const erradas = MISTURAS.filter((m) => m !== certa).map(rotulo)
    return {
      enunciado: `A mínima de inverno no local da unidade é ${t(tmin)} °C. Com margem de ${n(margem)} °C, qual a menor concentração de glicerina em água que atende para selar um transmissor de hidrocarboneto?`,
      ...alternativasTexto(rotulo(certa), s.embaralhar([...erradas, `Glicerina pura (solidifica perto de ${n(GLICERINA_PURA_FUSAO)} °C)`])),
      explicacao: `É preciso congelar abaixo de ${t(tmin)} − ${n(margem)} = ${t(alvo)} °C. A menor mistura que atende é ${rotulo(certa)}. Mais glicerina abaixa o ponto de congelamento só até cerca de 67% (−46 °C); acima disso ele volta a subir, e a glicerina pura solidifica perto de ${n(GLICERINA_PURA_FUSAO)} °C. Muitos projetos padronizam 50% ou 60% para ter folga.`,
    }
  },
}

const selagemFatos = geradorFatos('pressao-selagem-fatos', 'fluido-selagem', [
  {
    pergunta: 'Por que a glicerina não serve para selar uma linha de soda cáustica, amina ou água?',
    certa: 'Ela se dissolve em soluções aquosas e a selagem se perde',
    erradas: ['É mais leve que essas soluções', 'Congela a 0 °C', 'Conduz eletricidade e afeta o sinal', 'É corrosiva para o inox'],
    explicacao: 'Glicerina é miscível em água, álcoois, glicóis e aminas. Em processo aquoso ela se dilui, a densidade da coluna muda e o zero anda. Use um selante imiscível em água ou selo diafragma.',
  },
  {
    pergunta: 'O selante é mais pesado que o processo (glicerina com hidrocarboneto). Onde fica o transmissor?',
    certa: 'Abaixo do tê ou pote de selagem',
    erradas: ['Acima do tê ou pote de selagem', 'Na mesma altura da tubulação', 'Em qualquer posição'],
    explicacao: 'O selante mais pesado fica embaixo da interface. Com o transmissor abaixo, ele fica preso entre o tê e o sensor e o processo, mais leve, fica em cima.',
  },
  {
    pergunta: 'O selante é mais leve que o processo (óleo de silicone com uma solução ácida). Onde fica o transmissor?',
    certa: 'Acima do tê de selagem',
    erradas: ['Abaixo do tê de selagem', 'Sempre abaixo das tomadas, como em todo líquido', 'Em qualquer posição'],
    explicacao: 'O selante mais leve sobe. Com o transmissor acima do tê, o óleo ocupa a linha até o sensor e a solução, mais pesada, fica embaixo, do lado do processo.',
  },
  {
    pergunta: 'Na vazão por ΔP com potes ou tês de selagem, como devem ficar os das duas pernas?',
    certa: 'Na mesma elevação',
    erradas: ['O de alta mais alto que o de baixa', 'O de baixa mais alto que o de alta', 'Tanto faz: o ajuste de zero corrige'],
    explicacao: 'Colunas de selante de mesma altura se anulam no ΔP. Diferença de cota vira erro fixo, que muda se a densidade do selante mudar.',
  },
  {
    pergunta: 'Em vazão de vapor d\'água, o que sela as linhas do transmissor?',
    certa: 'O próprio condensado, em potes de condensado',
    erradas: ['Glicerina, em tês de enchimento', 'Óleo de silicone', 'Nada: as linhas ficam secas'],
    explicacao: 'O vapor condensa nos potes e enche as linhas de água, que protege o sensor da temperatura. A N-1882 (rev. B) aceitava tês de enchimento no lugar de potes, menos em vazão de vapor.',
  },
  {
    pergunta: 'Que selante usar num transmissor em serviço de cloro ou oxigênio?',
    certa: 'Fluido fluorado inerte',
    erradas: ['Glicerina com água', 'Óleo mineral', 'Querosene', 'Óleo de silicone comum'],
    explicacao: 'Oxidantes fortes podem reagir com hidrocarbonetos, glicerina e silicone. Fluidos fluorados (halocarbono) são inertes; as peças também precisam de limpeza para oxigênio.',
  },
  {
    pergunta: 'Pela N-1882 (rev. D), em que aplicação o selo diafragma deve ser evitado?',
    certa: 'Medição de vazão',
    erradas: ['Nível de produto viscoso', 'Fluido corrosivo', 'Produto que solidifica'],
    explicacao: 'O item 9.3.5.6 lista vazão, ΔP em internos de torre e baixa pressão absoluta como aplicações onde o selo diafragma deve ser evitado. Em viscosos, corrosivos e solidificáveis ele é justamente a solução.',
  },
  {
    pergunta: 'Por que não se usa glicerina pura como selante?',
    certa: 'Ela solidifica perto de 18 °C; a mistura com água congela bem mais baixo',
    erradas: ['É cara demais', 'É mais leve que os hidrocarbonetos', 'Evapora com facilidade'],
    explicacao: 'Glicerina pura cristaliza perto de 18 °C. Misturada com água o ponto de congelamento cai até cerca de −46 °C (67%); 50% congela perto de −23 °C.',
  },
  {
    pergunta: 'Quando o próprio fluido de processo pode encher as linhas, sem selante?',
    certa: 'Líquido limpo, que não ataca, não congela, não vaporiza e não endurece',
    erradas: ['Sempre que o processo for líquido', 'Só em gás seco', 'Quando o fluido é corrosivo, para não contaminar'],
    explicacao: 'É a perna molhada simples: o próprio líquido transmite a pressão, sem risco de contaminar o processo nem de perder selante. Diesel, querosene e água de resfriamento são exemplos.',
  },
])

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

export const geradores: GeradorPergunta[] = [
  absoluta,
  unidades,
  maPressao,
  coluna,
  manifold,
  selagemServico,
  selagemPerda,
  selagemCongelamento,
  selagemFatos,
  erroCalibracao,
  esperadoCal,
]
