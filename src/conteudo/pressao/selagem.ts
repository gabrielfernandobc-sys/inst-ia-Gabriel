// Escolha do fluido de selagem de transmissores de pressão e pressão diferencial.
// Uma única lógica de decisão serve à lição, ao assistente interativo e às perguntas geradas,
// para que as três digam sempre a mesma coisa.
//
// Referência Petrobras: N-1882 (Critérios para Elaboração de Projetos de Instrumentação).
// Conferimos a rev. D (fev/2011) e a rev. B (abr/1999). O texto da norma não é reproduzido:
// as referências abaixo são resumos com as nossas palavras, com o número do item para consulta.

export type Fase = 'vapor' | 'gas-seco' | 'gas-umido' | 'liquido'
export type Base = 'hidrocarboneto' | 'aquoso' | 'oxidante'
export type Medicao = 'vazao' | 'nivel' | 'pressao'
export type Solucao = 'seco' | 'proprio' | 'agua' | 'glicerina' | 'especifico' | 'diafragma' | 'reavaliar'

export interface Servico {
  fase: Fase
  medicao: Medicao
  /** Natureza do líquido (ou do condensado, no gás úmido). */
  base: Base
  /** Ataca o aço inox ou é tóxico a ponto de não poder chegar ao transmissor. */
  corrosivo: boolean
  /** Viscoso, ou solidifica/cristaliza na temperatura ambiente. */
  viscoso: boolean
  /** Pode congelar no inverno do local. */
  congela: boolean
  /** Vaporiza (flasheia) na linha de impulso: hidrocarboneto leve ou líquido quente. */
  vaporiza: boolean
  /** Opera em vácuo. */
  vacuo: boolean
  /** Gás úmido: dá para instalar o transmissor acima das tomadas? */
  acimaPossivel: boolean
}

export const SERVICO_PADRAO: Servico = {
  fase: 'liquido',
  medicao: 'vazao',
  base: 'hidrocarboneto',
  corrosivo: false,
  viscoso: false,
  congela: false,
  vaporiza: false,
  vacuo: false,
  acimaPossivel: true,
}

export interface InfoSolucao {
  /** Nome curto, usado nas alternativas das perguntas e no título do resultado. */
  nome: string
  resumo: string
  /** Cor do líquido nas figuras. */
  cor: string
}

export const SOLUCOES: Record<Solucao, InfoSolucao> = {
  seco: { nome: 'Sem selagem: perna seca', resumo: 'As linhas ficam cheias do próprio gás e drenam sozinhas para o processo.', cor: 'var(--p-gas)' },
  proprio: { nome: 'O próprio fluido de processo', resumo: 'Perna molhada: as linhas ficam cheias do líquido do processo, sem nenhum selante.', cor: 'var(--fluido)' },
  agua: { nome: 'Água (condensado)', resumo: 'Linhas e potes cheios de água ou condensado frio.', cor: '#5eaee8' },
  glicerina: { nome: 'Glicerina com água (50 a 60%)', resumo: 'Selante mais pesado que o hidrocarboneto, que não se mistura com ele e não congela.', cor: '#a78bfa' },
  especifico: { nome: 'Fluido específico (fluorado, silicone ou óleo)', resumo: 'Selante escolhido para não reagir nem se dissolver no processo.', cor: '#f472b6' },
  diafragma: { nome: 'Selo diafragma (enchimento de fábrica)', resumo: 'Diafragma na tomada e capilar selado com fluido de enchimento: o processo não entra nas linhas.', cor: '#fbbf24' },
  reavaliar: { nome: 'Reavaliar o medidor (ΔP não é a melhor escolha)', resumo: 'O serviço pede outro princípio de medição, ou selagem com aquecimento e purga.', cor: 'var(--texto-2)' },
}

/** Itens da norma citados nos resultados (resumos com palavras próprias). */
export const NORMA = {
  d9353: 'N-1882 rev. D, 9.3.5.3: líquido quente pede linha de impulso mais longa para dissipar calor; em vapor, tubo sifão ou serpentina.',
  d9354: 'N-1882 rev. D, 9.3.5.4: fluido corrosivo, viscoso ou que solidifica pede transmissor com tê de selagem ou selo diafragma.',
  d9355: 'N-1882 rev. D, 9.3.5.5: no selo diafragma, enchimento compatível com a temperatura; em ΔP, considerar a diferença de temperatura entre as tomadas e usar capilares iguais.',
  d9356: 'N-1882 rev. D, 9.3.5.6: evitar selo diafragma em vazão, em ΔP de internos de torre e em baixa pressão absoluta (vácuo).',
  d9463: 'N-1882 rev. D, 9.4.6.3: o ultrassônico tem entre as aplicações típicas os produtos de alta viscosidade.',
  d9542: 'N-1882 rev. D, 9.5.4.2: nível por ΔP com faixa abaixo de 300 mmH₂O exige avaliar o erro se o fluido de selagem se perder.',
  d9544: 'N-1882 rev. D, 9.5.4.4 a 9.5.4.6: selo remoto só onde a selagem convencional é difícil, em viscosos, tóxicos, corrosivos ou vácuo; evitar em faixas pequenas; enchimento compatível com a menor pressão e a maior temperatura.',
  d131: 'N-1882 rev. D, 13.1: a instalação segue a API RP 551, os requisitos da própria norma e o fabricante.',
  d135: 'N-1882 rev. D, 13.5: com diafragma de selagem em produto que solidifica ou tem sólidos, a primeira válvula de bloqueio é de passagem plena.',
  b10314: 'N-1882 rev. B, 10.3.14 a 10.3.16: selar contra congelamento, corrosão, viscosidade e mudança de fase perto do instrumento; tês de enchimento podem substituir potes, menos em vazão de vapor; traço de vapor só até o limite da selagem.',
  b1055: 'N-1882 rev. B, 10.5.5: em gás úmido o instrumento fica acima da tomada; se não der, tê de selagem ou pote de drenagem.',
  b10610: 'N-1882 rev. B, 10.6.10: potes de selagem ou de condensado na mesma elevação.',
} as const

export interface Recomendacao {
  solucao: Solucao
  /** Onde fica o transmissor em relação às tomadas. */
  transmissor: 'acima' | 'abaixo'
  /** O que fica entre a tomada e o transmissor. */
  elemento: 'nada' | 'pote' | 'te' | 'pote-condensado' | 'sifao' | 'selo' | 'outro'
  /** Selante mais pesado que o processo (fica embaixo da interface)? Só vale com pote ou tê. */
  selanteMaisPesado?: boolean
  arranjo: string
  motivos: string[]
  cuidados: string[]
  norma: string[]
}

const POTES_IGUAIS = 'Em vazão, potes ou tês das duas pernas na mesma elevação: colunas iguais se anulam.'
const VACUO_SELO =
  'A N-1882 pede evitar selo diafragma em baixa pressão absoluta (9.3.5.6), mas admite o selo remoto em nível de vácuo quando a selagem convencional não se mantém (9.5.4.4): use enchimento próprio para vácuo e confirme com o projeto.'

/** Selante para quando o processo não pode ficar na linha, escolhido pela natureza do fluido. */
function selante(s: Servico): Pick<Recomendacao, 'solucao' | 'selanteMaisPesado' | 'transmissor' | 'motivos' | 'cuidados'> {
  if (s.base === 'oxidante') {
    return {
      solucao: 'especifico',
      selanteMaisPesado: true,
      transmissor: 'abaixo',
      motivos: ['Com oxidante forte (cloro, oxigênio), só um fluido fluorado inerte é seguro: hidrocarboneto, glicerina e silicone podem reagir.'],
      cuidados: ['O fluorado é bem mais pesado (densidade perto de 1,9): o transmissor fica abaixo do tê.', 'Limpeza para serviço de oxigênio em todas as peças molhadas.'],
    }
  }
  if (s.base === 'hidrocarboneto') {
    return {
      solucao: 'glicerina',
      selanteMaisPesado: true,
      transmissor: 'abaixo',
      motivos: ['A glicerina com água não se mistura com hidrocarboneto, é mais pesada que ele (densidade de 1,13 a 1,16 na faixa de 50 a 60%) e não congela no frio brasileiro.'],
      cuidados: [
        'Mais pesada que o processo: o tê ou pote fica junto às tomadas e o transmissor abaixo, para a glicerina ficar presa entre os dois.',
        'Mistura de 50% congela perto de −23 °C e de 60% perto de −34 °C; glicerina pura solidifica perto de 18 °C.',
        'Glicerina absorve umidade e se dissolve em água, álcoois, glicóis e aminas: não serve para processo aquoso.',
      ],
    }
  }
  // aquoso: a glicerina se dissolveria; usa-se um selante imiscível em água
  return {
    solucao: 'especifico',
    selanteMaisPesado: false,
    transmissor: 'acima',
    motivos: ['Em processo aquoso a glicerina se dissolve e a água congelaria: usa-se um selante que não se mistura com água, como óleo de silicone ou um fluorado.'],
    cuidados: [
      'Óleo de silicone (densidade perto de 0,96) é mais leve que a solução: o transmissor fica acima do tê para o selante não escapar. Com fluorado (mais pesado), o transmissor fica abaixo.',
      ...(s.corrosivo ? ['Ácido ou base forte: confirme a compatibilidade do selante com o fabricante. Ácidos concentrados costumam pedir fluorado.'] : []),
    ],
  }
}

/** Recomenda a selagem para um serviço. Função pura: a mesma entrada dá sempre a mesma saída. */
export function recomendar(s: Servico): Recomendacao {
  if (s.fase === 'vapor') {
    const pressao = s.medicao === 'pressao'
    return {
      solucao: 'agua',
      transmissor: 'abaixo',
      elemento: pressao ? 'sifao' : 'pote-condensado',
      selanteMaisPesado: true,
      arranjo: pressao
        ? 'Tomada com tubo sifão (ou serpentina) cheio de condensado e transmissor abaixo.'
        : 'Potes de condensado na mesma elevação, transmissor abaixo, linhas cheias de água antes de pôr em operação.',
      motivos: ['Em vapor, o próprio condensado sela: a coluna de água protege o sensor da temperatura e, em vazão, as duas colunas ficam iguais.'],
      cuidados: [
        'Em vazão de vapor use pote de condensado, não tê de enchimento.',
        ...(s.congela ? ['Risco de congelar: isole e aqueça linhas e potes. Glicerina não resolve, porque o condensado a dilui o tempo todo.'] : []),
      ],
      norma: pressao ? [NORMA.d9353] : [NORMA.b10314, NORMA.b10610],
    }
  }

  if (s.fase === 'gas-seco' || (s.fase === 'gas-umido' && s.acimaPossivel)) {
    const umido = s.fase === 'gas-umido'
    return {
      solucao: 'seco',
      transmissor: 'acima',
      elemento: 'nada',
      arranjo: 'Transmissor acima das tomadas, linhas com caimento contínuo para o processo.',
      motivos: [umido ? 'Com o transmissor acima, o condensado escorre de volta para a linha e a perna continua seca.' : 'Gás seco não forma líquido na linha: não há o que selar.'],
      cuidados: [
        ...(s.corrosivo || s.base === 'oxidante' ? ['Gás agressivo: partes molhadas em material compatível. Selo diafragma só em pressão, não em vazão.'] : []),
        'Evite pontos baixos nas linhas, onde o líquido se acumula e cria coluna.',
      ],
      norma: umido ? [NORMA.b1055] : [NORMA.d131],
    }
  }

  if (s.fase === 'gas-umido') {
    const sel = selante(s)
    return {
      ...sel,
      elemento: 'te',
      arranjo: 'O transmissor não pode ficar acima: tê de selagem (ou pote de drenagem) junto às tomadas, linhas cheias de selante.',
      motivos: ['Sem poder drenar, o condensado formaria colunas diferentes nas pernas. Enchendo as linhas com um selante, a coluna fica conhecida e igual.', ...sel.motivos],
      cuidados: [...sel.cuidados, POTES_IGUAIS],
      norma: [NORMA.b1055, NORMA.b10314],
    }
  }

  // líquido
  if (s.viscoso) {
    if (s.medicao === 'vazao') {
      return {
        solucao: 'reavaliar',
        transmissor: 'abaixo',
        elemento: 'outro',
        arranjo: 'Prefira outro princípio (ultrassônico, Coriolis). Se ficar com ΔP: tê de selagem com selante imiscível e aquecimento até o limite da selagem, ou purga.',
        motivos: ['Produto viscoso entope a linha de impulso, e o selo diafragma deve ser evitado em vazão.'],
        cuidados: ['Purga contínua com diluente ou vapor só se não houver alternativa, logo após a primeira válvula de bloqueio (API RP 551).'],
        norma: [NORMA.d9356, NORMA.d9463, NORMA.d9354],
      }
    }
    return {
      solucao: 'diafragma',
      transmissor: 'abaixo',
      elemento: 'selo',
      arranjo: 'Selo diafragma flangeado em cada tomada, capilares de mesmo comprimento até o transmissor.',
      motivos: ['Viscoso ou que solidifica não pode entrar na linha: o diafragma isola o processo e o enchimento selado transmite a pressão.'],
      cuidados: [
        'Enchimento compatível com a menor pressão e a maior temperatura do processo.',
        'Primeira válvula de bloqueio de passagem plena, da bitola da tomada.',
        ...(s.medicao === 'nivel' ? ['Em nível com faixa pequena (menos de 500 mm), o erro do selo pode ser grande demais.'] : []),
      ],
      norma: [NORMA.d9354, NORMA.d9544, NORMA.d135],
    }
  }

  if (s.base === 'oxidante') {
    const sel = selante(s)
    return { ...sel, elemento: 'te', arranjo: 'Tê de selagem junto às tomadas, linhas cheias de fluido fluorado, transmissor abaixo.', norma: [NORMA.d9354, NORMA.b10314] }
  }

  if (s.corrosivo || (s.vacuo && s.medicao === 'nivel')) {
    if (s.medicao !== 'vazao') {
      return {
        solucao: 'diafragma',
        transmissor: 'abaixo',
        elemento: 'selo',
        arranjo: 'Selo diafragma com material compatível com o processo, capilares iguais e protegidos.',
        motivos: [s.corrosivo ? 'Fluido corrosivo ou tóxico não deve chegar ao transmissor nem ficar parado numa linha de impulso.' : 'Em vácuo, a perna molhada evapora e é difícil manter a selagem convencional.'],
        cuidados: [
          'Material do diafragma adequado ao processo e aos limites de pressão e temperatura.',
          'Enchimento compatível com a menor pressão (vácuo) e a maior temperatura.',
          ...(s.vacuo ? [VACUO_SELO] : []),
        ],
        norma: s.vacuo ? [NORMA.d9354, NORMA.d9544, NORMA.d9356] : [NORMA.d9354, NORMA.d9355, NORMA.d9544],
      }
    }
    const sel = selante(s)
    return {
      ...sel,
      elemento: 'te',
      arranjo: 'Em vazão o selo diafragma deve ser evitado: tê de selagem junto às tomadas, com selante que não reage com o processo.',
      motivos: ['O corrosivo fica no tê e não chega ao transmissor.', ...sel.motivos],
      cuidados: [...sel.cuidados, POTES_IGUAIS],
      norma: [NORMA.d9354, NORMA.d9356, NORMA.b10610],
    }
  }

  if (s.vaporiza && s.base === 'aquoso') {
    return {
      solucao: 'agua',
      transmissor: 'abaixo',
      elemento: 'pote-condensado',
      selanteMaisPesado: true,
      arranjo: 'Linhas longas e cheias de água fria (o próprio fluido resfriado), com potes na mesma elevação e transmissor abaixo.',
      motivos: ['Água quente que pode vaporizar na linha: a linha cheia de água fria mantém a coluna estável e protege o sensor.'],
      cuidados: [POTES_IGUAIS, ...(s.congela ? ['Se puder congelar, aqueça as linhas.'] : [])],
      norma: [NORMA.d9353, NORMA.b10610],
    }
  }

  if (s.congela || s.vaporiza || s.vacuo) {
    // aquoso que congela, fora de vazão: selo. Só vácuo (em pressão) fica com selante, pois a N-1882 pede evitar selo em vácuo.
    if (s.base === 'aquoso' && s.medicao !== 'vazao' && s.congela) {
      return {
        solucao: 'diafragma',
        transmissor: 'abaixo',
        elemento: 'selo',
        arranjo: 'Selo diafragma com enchimento para baixa temperatura, ou o próprio fluido com aquecimento das linhas.',
        motivos: ['Processo aquoso que congela: glicerina se dissolveria; o selo isola sem depender de um selante na linha.'],
        cuidados: ['Enchimento com faixa de temperatura adequada ao inverno do local.'],
        norma: [NORMA.d9544, NORMA.b10314],
      }
    }
    const sel = selante(s)
    return {
      ...sel,
      elemento: s.medicao === 'vazao' ? 'te' : 'pote',
      arranjo: sel.selanteMaisPesado
        ? 'Tê ou pote de selagem junto às tomadas, linhas cheias de selante, transmissor abaixo.'
        : 'Tê de selagem junto às tomadas, transmissor acima, linhas cheias de selante mais leve.',
      motivos: [
        s.vaporiza ? 'O processo vaporiza na linha (leve ou quente): a perna molhada com o próprio fluido não fica estável.' : s.vacuo ? 'Em vácuo o líquido da perna tende a evaporar.' : 'O processo pode congelar na linha no inverno.',
        ...sel.motivos,
      ],
      cuidados: [...sel.cuidados, ...(s.medicao === 'vazao' ? [POTES_IGUAIS] : []), ...(s.medicao === 'nivel' ? ['Em nível, a coluna de selante entra no cálculo de elevação do zero.'] : [])],
      norma: s.medicao === 'nivel' ? [NORMA.b10314, NORMA.d9542] : [NORMA.b10314, NORMA.b10610],
    }
  }

  return {
    solucao: 'proprio',
    transmissor: 'abaixo',
    elemento: 'nada',
    arranjo: 'Transmissor abaixo das tomadas, linhas cheias do próprio líquido, com vents nos pontos altos.',
    motivos: ['Líquido limpo, que não ataca o instrumento, não congela, não vaporiza e não endurece: ele mesmo transmite a pressão. Selante só traria risco de contaminação e de perda.'],
    cuidados: ['Bolhas de gás voltam sozinhas para o processo com o transmissor abaixo. Ventile as linhas na partida.', ...(s.medicao === 'vazao' ? ['Pernas com a mesma altura de líquido.'] : [])],
    norma: [NORMA.d131],
  }
}

/** Serviços típicos de refinaria, com a resposta clara (usados no assistente e nas perguntas). */
export interface Exemplo {
  id: string
  nome: string
  servico: Servico
}

const ex = (id: string, nome: string, s: Partial<Servico>): Exemplo => ({ id, nome, servico: { ...SERVICO_PADRAO, ...s } })

export const EXEMPLOS: Exemplo[] = [
  ex('vapor-vazao', 'vazão de vapor de média pressão para uma turbina', { fase: 'vapor', base: 'aquoso' }),
  ex('vapor-pressao', 'pressão do coletor de vapor de baixa', { fase: 'vapor', base: 'aquoso', medicao: 'pressao' }),
  ex('glp-nivel', 'nível de uma esfera de GLP', { medicao: 'nivel', vaporiza: true }),
  ex('propano-vazao', 'vazão de propano líquido na carga da unidade', { vaporiza: true }),
  ex('butano-vazao', 'vazão de butano no fundo da desbutanizadora', { vaporiza: true }),
  ex('diesel-vazao', 'vazão de diesel na saída do tanque', {}),
  ex('qav-nivel', 'nível de um vaso de querosene de aviação', { medicao: 'nivel' }),
  ex('agua-resfriamento', 'vazão de água de resfriamento', { base: 'aquoso' }),
  ex('agua-caldeira', 'vazão de água de alimentação de caldeira a 130 °C', { base: 'aquoso', vaporiza: true }),
  ex('gas-combustivel', 'vazão de gás combustível seco para os fornos', { fase: 'gas-seco' }),
  ex('gas-topo', 'vazão do gás de topo com condensado de hidrocarboneto, sem espaço para o transmissor acima das tomadas', { fase: 'gas-umido', acimaPossivel: false }),
  ex('gas-umido-acima', 'vazão de gás úmido com espaço para o transmissor acima das tomadas', { fase: 'gas-umido', acimaPossivel: true }),
  ex('residuo-nivel', 'nível do fundo da torre de vácuo (resíduo)', { medicao: 'nivel', viscoso: true, vacuo: true }),
  ex('oleo-combustivel', 'vazão de óleo combustível pesado', { viscoso: true }),
  ex('soda-nivel', 'nível de um tanque de soda cáustica', { base: 'aquoso', medicao: 'nivel', corrosivo: true }),
  ex('agua-acida-nivel', 'nível do vaso de água ácida com H₂S', { base: 'aquoso', medicao: 'nivel', corrosivo: true }),
  ex('acido-vazao', 'vazão de ácido sulfúrico concentrado', { base: 'aquoso', corrosivo: true }),
  ex('cloro-vazao', 'vazão de cloro líquido na estação de tratamento de água', { base: 'oxidante', corrosivo: true }),
]

/** Pontos de congelamento de misturas de glicerina e água (% em massa), em °C, e densidade a 15,6 °C. */
export const GLICERINA_AGUA = [
  { pct: 30, congela: -9.4, densidade: 1.075 },
  { pct: 40, congela: -15.6, densidade: 1.102 },
  { pct: 50, congela: -22.8, densidade: 1.129 },
  { pct: 60, congela: -34.4, densidade: 1.157 },
  { pct: 66.7, congela: -46.1, densidade: 1.178 },
  { pct: 70, congela: -38.9, densidade: 1.185 },
  { pct: 80, congela: -20.6, densidade: 1.213 },
] as const

/** Glicerina pura: ponto de fusão perto de 18 °C (pode ficar super-resfriada, mas cristaliza). */
export const GLICERINA_PURA_FUSAO = 17.8

/**
 * Erro em mmH₂O quando uma perna perde `perdaMm` de selante e o processo ocupa o lugar.
 * Positivo: o transmissor passa a ler mais ΔP. Transmissor abaixo das tomadas.
 */
export function erroPerdaSelante(dSelante: number, dProcesso: number, perdaMm: number, perna: 'alta' | 'baixa'): number {
  const deficit = (dSelante - dProcesso) * perdaMm
  return perna === 'alta' ? -deficit : deficit
}
