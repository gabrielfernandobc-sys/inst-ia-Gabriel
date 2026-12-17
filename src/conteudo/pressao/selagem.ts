// Escolha do fluido de selagem de transmissores de pressão e pressão diferencial,
// pela PETROBRAS N-1882 rev. F (11/2023): Anexo E e itens 9.3.3, 9.5.4 e 14.5 a 14.7.
// Uma única lógica serve à lição, ao assistente e às perguntas geradas, para que as três
// digam sempre a mesma coisa.
//
// O texto da norma não é reproduzido: as famílias de fluido, os resumos e as notas estão
// com as nossas palavras, e o app manda sempre conferir o Anexo E da revisão do projeto.

export type Medicao = 'pressao' | 'vazao' | 'nivel'

export type Familia =
  | 'gas'
  | 'gas-natural'
  | 'gas-com-agua'
  | 'vapor-dagua'
  | 'agua'
  | 'agua-acida'
  | 'soda'
  | 'amina'
  | 'oleo-servico'
  | 'glp'
  | 'hc-leve-estavel'
  | 'nafta-leve-instavel'
  | 'hc-instavel'
  | 'hc-pesado'
  | 'hc-com-agua'
  | 'hc-frio'
  | 'enxofre'
  | 'outro'

export type Solucao = 'seco' | 'proprio' | 'agua' | 'glicerina' | 'oleo-frio' | 'sem-selagem' | 'diafragma' | 'especifico' | 'na'

/** Condições que mudam a resposta ou acrescentam cuidados. Cada família usa só as suas. */
export type Condicao = 'acimaPossivel' | 'formaSolidos' | 'solidos' | 'parafina' | 'fundoQuente' | 'enxofreAbaixo' | 'corrosivo' | 'oxidante'

export interface Servico {
  familia: Familia
  medicao: Medicao
  /** Gás: dá para instalar o transmissor acima das tomadas? */
  acimaPossivel: boolean
  /** Gás ácido, gás para tocha ou salmoura que pode formar sólidos. */
  formaSolidos: boolean
  /** Sólidos em suspensão. */
  solidos: boolean
  /** Muita parafina, ou ponto de fluidez acima da temperatura ambiente. */
  parafina: boolean
  /** Nível de fundo de torre a temperatura muito alta. */
  fundoQuente: boolean
  /** Enxofre: equipamento abaixo da superfície (senão, acima). */
  enxofreAbaixo: boolean
  /** Fora do Anexo E: corrosivo ao sensor, tóxico, viscoso ou que solidifica. */
  corrosivo: boolean
  /** Fora do Anexo E: oxidante forte (cloro, oxigênio). */
  oxidante: boolean
}

export const SERVICO_PADRAO: Servico = {
  familia: 'hc-pesado',
  medicao: 'vazao',
  acimaPossivel: true,
  formaSolidos: false,
  solidos: false,
  parafina: false,
  fundoQuente: false,
  enxofreAbaixo: true,
  corrosivo: false,
  oxidante: false,
}

export interface InfoFamilia {
  nome: string
  /** Exemplos de serviço, para o usuário se achar. */
  exemplos: string
  fase: 'gas' | 'liquido' | 'outro'
  condicoes: Condicao[]
}

export const FAMILIAS: Record<Familia, InfoFamilia> = {
  'gas': { nome: 'Gases e vapores de hidrocarboneto', exemplos: 'ar, nitrogênio, hidrogênio, gás combustível, gás ácido, gás para tocha', fase: 'gas', condicoes: ['acimaPossivel', 'formaSolidos'] },
  'gas-natural': { nome: 'Gás natural', exemplos: 'gás natural', fase: 'gas', condicoes: ['acimaPossivel'] },
  'gas-com-agua': { nome: 'Vapores de hidrocarboneto com água', exemplos: 'vapores de hidrocarboneto com presença de água', fase: 'gas', condicoes: ['acimaPossivel'] },
  'vapor-dagua': { nome: 'Vapor d’água', exemplos: 'vapor de alta, média ou baixa pressão', fase: 'gas', condicoes: [] },
  'agua': { nome: 'Água e salmoura', exemplos: 'água de resfriamento, água de caldeira, salmoura', fase: 'liquido', condicoes: ['solidos', 'formaSolidos'] },
  'agua-acida': { nome: 'Água ácida e condensado ácido', exemplos: 'água ácida, condensado ácido', fase: 'liquido', condicoes: [] },
  'soda': { nome: 'Soda cáustica', exemplos: 'soda', fase: 'liquido', condicoes: [] },
  'amina': { nome: 'Aminas (DEA, MEA)', exemplos: 'DEA, MEA', fase: 'liquido', condicoes: [] },
  'oleo-servico': { nome: 'Óleos de comando, lubrificação e selagem', exemplos: 'óleo hidráulico, óleo lubrificante, óleo de selagem', fase: 'liquido', condicoes: [] },
  'glp': { nome: 'GLP, propano e butano, sem água', exemplos: 'GLP, propano, propeno, butano, buteno', fase: 'liquido', condicoes: [] },
  'hc-leve-estavel': { nome: 'Leves e médios estáveis, sem água', exemplos: 'nafta estável, condensado de hidrocarboneto, querosene, diesel estável', fase: 'liquido', condicoes: [] },
  'nafta-leve-instavel': { nome: 'Nafta leve instável', exemplos: 'nafta leve não estabilizada', fase: 'liquido', condicoes: [] },
  'hc-instavel': { nome: 'Médios e pesados instáveis', exemplos: 'nafta média e pesada instável, diesel instável', fase: 'liquido', condicoes: [] },
  'hc-pesado': { nome: 'Pesados sem água', exemplos: 'gasóleo, óleo combustível, óleo de lavagem, óleo decantado, óleo de reciclo', fase: 'liquido', condicoes: ['solidos', 'parafina', 'fundoQuente'] },
  'hc-com-agua': { nome: 'Hidrocarbonetos com água e petróleo', exemplos: 'petróleo, carga com água arrastada', fase: 'liquido', condicoes: ['solidos', 'parafina', 'fundoQuente'] },
  'hc-frio': { nome: 'Hidrocarbonetos abaixo de 0 °C', exemplos: 'correntes refrigeradas', fase: 'liquido', condicoes: [] },
  'enxofre': { nome: 'Enxofre líquido', exemplos: 'enxofre fundido', fase: 'liquido', condicoes: ['enxofreAbaixo'] },
  'outro': { nome: 'Outro serviço, fora do Anexo E', exemplos: 'cloro, oxigênio, ácidos e outros produtos não listados', fase: 'outro', condicoes: ['corrosivo', 'oxidante'] },
}

export const ROTULO_CONDICAO: Record<Condicao, string> = {
  acimaPossivel: 'Dá para instalar o transmissor acima das tomadas',
  formaSolidos: 'Pode formar sólidos (gás ácido, tocha, salmoura)',
  solidos: 'Tem sólidos em suspensão',
  parafina: 'Muita parafina ou ponto de fluidez acima do ambiente',
  fundoQuente: 'Fundo de torre muito quente (só nível)',
  enxofreAbaixo: 'Equipamento abaixo da superfície',
  corrosivo: 'Corrosivo, tóxico, viscoso ou que solidifica',
  oxidante: 'Oxidante forte (cloro, oxigênio)',
}

export interface InfoSolucao {
  /** Nome curto, usado nas alternativas das perguntas e no título do resultado. */
  nome: string
  resumo: string
  /** Cor do líquido nas figuras. */
  cor: string
}

export const SOLUCOES: Record<Solucao, InfoSolucao> = {
  seco: { nome: 'Sem selagem, com o transmissor acima das tomadas', resumo: 'As linhas ficam com o próprio gás e drenam o condensado para o processo.', cor: 'var(--p-gas)' },
  proprio: { nome: 'O próprio fluido de processo', resumo: 'Perna molhada: as linhas ficam cheias do líquido do processo, sem selante.', cor: 'var(--fluido)' },
  agua: { nome: 'Água', resumo: 'Linhas cheias de água (ou do condensado, no vapor).', cor: '#5eaee8' },
  glicerina: { nome: 'Glicerina', resumo: 'Selante mais pesado que o hidrocarboneto e que não se mistura com ele.', cor: '#a78bfa' },
  'oleo-frio': { nome: 'Óleo próprio para temperaturas negativas', resumo: 'Selante que continua fluido abaixo de 0 °C.', cor: '#2dd4bf' },
  'sem-selagem': { nome: 'Sem selagem', resumo: 'Nenhum selante nas linhas; o cuidado está no aquecimento ou na purga.', cor: 'var(--fluido)' },
  diafragma: { nome: 'Selo diafragma remoto', resumo: 'Diafragma na tomada e capilar cheio de fluido de enchimento: o processo não entra nas linhas.', cor: '#fbbf24' },
  especifico: { nome: 'Fluido específico (ex.: fluorado)', resumo: 'Selante escolhido pelo projeto para não reagir com o processo.', cor: '#f472b6' },
  na: { nome: 'Não previsto no Anexo E', resumo: 'O Anexo E não traz essa combinação de fluido e tipo de medição.', cor: 'var(--texto-2)' },
}

/** Itens da N-1882 rev. F citados nos resultados (resumos com palavras próprias). */
export const NORMA = {
  anexoE: 'N-1882 rev. F, Anexo E: tabela dos fluidos de selagem por fluido de processo e tipo de medição (pressão, vazão e ΔP, nível).',
  nota1: 'Anexo E, nota 1: com o transmissor acima das tomadas não é preciso selar, e essa é a montagem preferencial.',
  nota2: 'Anexo E, nota 2: se puder formar sólidos, aquecer as tomadas até o ponto de selagem.',
  nota3: 'Anexo E, nota 3: o transmissor com diafragma remoto e capilar é a alternativa preferencial, para evitar a selagem.',
  nota4: 'Anexo E, nota 4: conforme os sólidos em suspensão, prever purga contínua ou eventual com fluido compatível.',
  nota5: 'Anexo E, nota 5: em fundo de torre muito quente, não usar diafragma remoto.',
  nota6: 'Anexo E, nota 6: prever purga contínua com nitrogênio.',
  nota7: 'Anexo E, nota 7: aquecer as tomadas.',
  nota8: 'Anexo E, nota 8: aquecer as tomadas se houver muita parafina ou se o ponto de fluidez passar da temperatura ambiente.',
  f9332: 'N-1882 rev. F, 9.3.3.2: líquido quente pede linha de impulso mais longa para dissipar calor; em vapor, tubo sifão ou serpentina.',
  f9333: 'N-1882 rev. F, 9.3.3.3: fluido corrosivo ao sensor, viscoso, que solidifica, com sólidos ou incrustante: manômetro com selo diafragma; transmissor com tê de selagem ou selo remoto.',
  f9334: 'N-1882 rev. F, 9.3.3.4: no selo remoto, enchimento compatível com a temperatura, materiais adequados, conjunto flangeado montado pelo fabricante, capilar curto e, em ΔP, capilares iguais.',
  f9335: 'N-1882 rev. F, 9.3.3.5: evitar selo remoto em vazão e em ΔP pequeno (tipicamente abaixo de 300 mmH₂O).',
  f9336: 'N-1882 rev. F, 9.3.3.6: selo remoto em vácuo pede o transmissor abaixo da tomada.',
  f9542: 'N-1882 rev. F, 9.5.4.2: em nível com faixa abaixo de 300 mmH₂O, evitar o ΔP e avaliar o erro por perda do fluido de selagem.',
  f9544: 'N-1882 rev. F, 9.5.4.4 a 9.5.4.6: selo remoto em nível só em casos como selagem difícil de manter, tóxicos, corrosivos, sólidos, viscosos ou vácuo com transmissor abaixo; não em faixas pequenas.',
  f1411: 'N-1882 rev. F, 14.1.1 e 14.1.4: instalação pela N-2791, pela API RP 551 e pelo fabricante; em conflito, vale a N-1882.',
  f1451: 'N-1882 rev. F, 14.5.1: selo diafragma em produto que solidifica ou com sólidos pede bloqueio de passagem plena do diâmetro da tomada.',
  f1466: 'N-1882 rev. F, 14.6.6: em vazão de gás e vapor, recomenda-se o transmissor acima das tomadas, com as linhas drenando para a tubulação.',
  f1467: 'N-1882 rev. F, 14.6.7: em vazão de líquido viscoso, com ponto de fluidez acima do ambiente, de vapor d’água e nos serviços do Anexo E, selar as linhas com fluido compatível.',
  f1478: 'N-1882 rev. F, 14.7.8: em nível por ΔP, documentar a posição do transmissor e o fluido de selagem, para o ajuste de supressão e elevação de zero.',
} as const

export interface Recomendacao {
  solucao: Solucao
  /** Onde fica o transmissor em relação às tomadas. */
  transmissor: 'acima' | 'abaixo'
  /** O que fica entre a tomada e o transmissor. */
  elemento: 'nada' | 'pote' | 'te' | 'pote-condensado' | 'sifao' | 'selo'
  aquecimento: boolean
  purga: '' | 'fluido' | 'nitrogenio'
  arranjo: string
  motivos: string[]
  cuidados: string[]
  /** O que fazer se a montagem preferida não for possível. */
  alternativa?: string
  norma: string[]
}

const POTES_IGUAIS = 'Em vazão, potes ou tês das duas pernas na mesma elevação: colunas iguais se anulam.'
const DOC_NIVEL = 'Registre no projeto a posição do transmissor e o selante: a coluna de selante entra na supressão ou elevação do zero.'

/** Selante que o Anexo E indica para cada família de líquido, por tipo de medição. */
function selanteLiquido(f: Familia, m: Medicao): Solucao {
  switch (f) {
    case 'agua':
    case 'oleo-servico':
      return 'proprio'
    case 'agua-acida':
    case 'nafta-leve-instavel':
    case 'hc-com-agua':
      return 'agua'
    case 'soda':
      return m === 'pressao' ? 'sem-selagem' : 'agua'
    case 'amina':
      return m === 'nivel' ? 'diafragma' : 'proprio'
    case 'glp':
      return m === 'nivel' ? 'agua' : 'proprio'
    case 'hc-leve-estavel':
      return m === 'nivel' ? 'glicerina' : 'proprio'
    case 'hc-instavel':
    case 'hc-pesado':
      return 'glicerina'
    case 'hc-frio':
      return 'oleo-frio'
    case 'enxofre':
      return m === 'vazao' ? 'na' : 'sem-selagem'
    default:
      return 'proprio'
  }
}

/** Por que o Anexo E vai por esse caminho, com nossas palavras. */
const MOTIVO: Partial<Record<Familia, Partial<Record<Solucao, string>>>> = {
  'agua': { proprio: 'Água limpa não congela na linha nem ataca o sensor: ela mesma transmite a pressão.' },
  'oleo-servico': { proprio: 'Óleo limpo e estável: ele mesmo enche as linhas.' },
  'agua-acida': { agua: 'Para água ácida, o Anexo E indica linhas cheias de água.' },
  'nafta-leve-instavel': { agua: 'Nafta leve instável tem leves dissolvidos que vaporizam na linha; o Anexo E indica água.' },
  'hc-com-agua': { agua: 'Com água presente no processo, o Anexo E indica água como selante.' },
  'soda': {
    'sem-selagem': 'Em medição de pressão de soda, o Anexo E não pede selagem.',
    agua: 'Em vazão e nível de soda, o Anexo E indica linhas cheias de água.',
  },
  'amina': { proprio: 'Em pressão e vazão de amina, a própria solução enche as linhas.' },
  'glp': {
    proprio: 'Em pressão e vazão, o próprio GLP enche as linhas.',
    agua: 'Em nível, a perna de referência fica cheia de água, mais pesada que o GLP e que não se mistura com ele.',
  },
  'hc-leve-estavel': {
    proprio: 'Produto estável e sem água: em pressão e vazão ele mesmo enche as linhas.',
    glicerina: 'Em nível, o Anexo E indica glicerina na perna molhada.',
  },
  'hc-instavel': { glicerina: 'Produto instável tem leves dissolvidos que vaporizam na linha; o Anexo E indica glicerina.' },
  'hc-pesado': { glicerina: 'Pesados endurecem ou ficam viscosos na linha fria; o Anexo E indica glicerina.' },
  'hc-frio': { 'oleo-frio': 'Abaixo de 0 °C a glicerina e a água congelariam: o Anexo E indica um óleo próprio para temperaturas negativas.' },
  'enxofre': { 'sem-selagem': 'Para enxofre líquido, o Anexo E não usa selante: o cuidado é a purga ou o aquecimento das tomadas.' },
}

/** Recomenda a selagem para um serviço. Função pura: a mesma entrada dá sempre a mesma saída. */
export function recomendar(s: Servico): Recomendacao {
  const base = { aquecimento: false, purga: '' as const }
  const info = FAMILIAS[s.familia]

  // ---- gás e vapor ----
  if (info.fase === 'gas') {
    if (s.medicao === 'nivel') {
      return {
        ...base,
        solucao: 'na',
        transmissor: 'abaixo',
        elemento: 'nada',
        arranjo: 'Nível não se aplica a gás ou vapor.',
        motivos: ['O Anexo E não traz nível para gás e vapor: escolha pressão ou vazão.'],
        cuidados: [],
        norma: [NORMA.anexoE],
      }
    }
    if (s.familia === 'vapor-dagua') {
      const pressao = s.medicao === 'pressao'
      return {
        ...base,
        solucao: 'agua',
        transmissor: 'abaixo',
        elemento: pressao ? 'sifao' : 'pote-condensado',
        arranjo: pressao
          ? 'Tubo sifão ou serpentina cheio de condensado, transmissor abaixo da tomada.'
          : 'Potes de condensado na mesma elevação, transmissor abaixo, linhas cheias de água antes de pôr em operação.',
        motivos: ['Em vapor d’água o Anexo E indica água: o condensado enche as linhas e protege o sensor da temperatura.'],
        cuidados: pressao ? [] : [POTES_IGUAIS],
        norma: pressao ? [NORMA.anexoE, NORMA.f9332] : [NORMA.anexoE, NORMA.f1467],
      }
    }
    const selante: Solucao = s.familia === 'gas-com-agua' ? 'agua' : 'glicerina'
    const nomeSel = s.familia === 'gas-natural' ? 'glicerina, ou óleo próprio para temperaturas negativas' : SOLUCOES[selante].nome.toLowerCase()
    const solidos = s.familia === 'gas' && s.formaSolidos
    const cuidadoSolidos = solidos ? ['Se puder formar sólidos, aqueça as tomadas até o ponto de selagem.'] : []
    if (s.acimaPossivel) {
      return {
        ...base,
        aquecimento: solidos,
        solucao: 'seco',
        transmissor: 'acima',
        elemento: 'nada',
        arranjo: 'Transmissor acima das tomadas, linhas com caimento contínuo para o processo.',
        motivos: ['É a montagem preferencial: com o transmissor acima, o condensado escorre de volta para o processo e não há o que selar.'],
        cuidados: ['Evite pontos baixos nas linhas, onde o líquido se acumula e cria coluna.', ...cuidadoSolidos],
        alternativa: `Se não houver como instalar acima: ${nomeSel}, com o transmissor abaixo.`,
        norma: [NORMA.nota1, ...(s.medicao === 'vazao' ? [NORMA.f1466] : []), ...(solidos ? [NORMA.nota2] : [])],
      }
    }
    return {
      ...base,
      aquecimento: solidos,
      solucao: selante,
      transmissor: 'abaixo',
      elemento: 'te',
      arranjo: `Tê de selagem junto às tomadas, linhas cheias de ${nomeSel}, transmissor abaixo.`,
      motivos: [
        'Sem poder montar acima, o condensado formaria colunas diferentes nas pernas. Com as linhas cheias de selante, a coluna fica conhecida.',
        s.familia === 'gas-com-agua' ? 'Com água no vapor, o Anexo E indica água como selante.' : `Para este gás, o Anexo E indica ${nomeSel}.`,
      ],
      cuidados: [
        ...(s.familia === 'gas-natural' ? ['Onde a temperatura puder ficar abaixo de 0 °C, use o óleo próprio para isso no lugar da glicerina.'] : []),
        ...cuidadoSolidos,
        ...(s.medicao === 'vazao' ? [POTES_IGUAIS] : []),
      ],
      norma: [NORMA.anexoE, NORMA.nota1, ...(solidos ? [NORMA.nota2] : [])],
    }
  }

  // ---- fora do Anexo E ----
  if (s.familia === 'outro') {
    if (s.oxidante) {
      return {
        ...base,
        solucao: 'especifico',
        transmissor: 'abaixo',
        elemento: 'te',
        arranjo: 'Tê de selagem com fluido fluorado inerte, transmissor abaixo (o fluorado é bem mais pesado que a água).',
        motivos: ['Cloro e oxigênio não estão no Anexo E. Como oxidantes fortes, reagem com glicerina e óleos: só um fluorado inerte é seguro.'],
        cuidados: ['Limpeza para serviço de oxigênio em todas as peças molhadas.', 'Confirme o selante com o projeto e o fabricante.'],
        norma: [NORMA.f9333, NORMA.f1411],
      }
    }
    if (s.corrosivo) {
      if (s.medicao === 'vazao') {
        return {
          ...base,
          solucao: 'especifico',
          transmissor: 'abaixo',
          elemento: 'te',
          arranjo: 'Tê de selagem junto às tomadas, com selante compatível escolhido pelo projeto.',
          motivos: ['O produto não pode chegar ao transmissor, e em vazão o selo remoto deve ser evitado: fica o tê de selagem.'],
          cuidados: [POTES_IGUAIS, 'Confirme a compatibilidade química do selante com o fabricante.'],
          norma: [NORMA.f9333, NORMA.f9335],
        }
      }
      return {
        ...base,
        solucao: 'diafragma',
        transmissor: 'abaixo',
        elemento: 'selo',
        arranjo: 'Selo diafragma remoto flangeado, com material compatível e capilares iguais e protegidos.',
        motivos: ['Produto corrosivo, tóxico, viscoso ou que solidifica não deve entrar nas linhas de impulso.'],
        cuidados: ['Enchimento compatível com a temperatura do processo.', 'Bloqueio de passagem plena se o produto solidificar ou tiver sólidos.'],
        norma: [NORMA.f9333, NORMA.f9334, ...(s.medicao === 'nivel' ? [NORMA.f9544] : []), NORMA.f1451],
      }
    }
    return {
      ...base,
      solucao: 'proprio',
      transmissor: 'abaixo',
      elemento: 'nada',
      arranjo: 'Transmissor abaixo das tomadas, linhas cheias do próprio líquido, com vents nos pontos altos.',
      motivos: ['Líquido limpo, que não ataca o sensor, não congela, não vaporiza e não endurece: ele mesmo transmite a pressão. Se o serviço constar no Anexo E, vale a tabela.'],
      cuidados: ['Ventile as linhas na partida.'],
      norma: [NORMA.f1411],
    }
  }

  // ---- líquidos do Anexo E ----
  const solucao = selanteLiquido(s.familia, s.medicao)
  const motivo = MOTIVO[s.familia]?.[solucao]
  if (solucao === 'na') {
    return {
      ...base,
      solucao,
      transmissor: 'abaixo',
      elemento: 'nada',
      arranjo: 'Combinação não prevista na tabela.',
      motivos: ['O Anexo E não traz vazão de enxofre por ΔP: consulte o projeto.'],
      cuidados: [],
      norma: [NORMA.anexoE],
    }
  }

  const notas: string[] = []
  const cuidados: string[] = []
  let aquecimento = false
  let purga: Recomendacao['purga'] = ''
  const comNotas = s.familia === 'hc-pesado' || s.familia === 'hc-com-agua' || s.familia === 'agua'
  if (comNotas && s.solidos) {
    purga = 'fluido'
    cuidados.push('Sólidos em suspensão: preveja purga contínua ou eventual das tomadas com fluido compatível.')
    notas.push(NORMA.nota4)
  }
  if ((s.familia === 'hc-pesado' || s.familia === 'hc-com-agua') && s.parafina) {
    aquecimento = true
    cuidados.push('Muita parafina ou ponto de fluidez acima do ambiente: aqueça as tomadas.')
    notas.push(NORMA.nota8)
  }
  if (s.familia === 'agua' && s.formaSolidos) {
    aquecimento = true
    cuidados.push('Salmoura que pode formar sólidos: aqueça as tomadas até o ponto de selagem.')
    notas.push(NORMA.nota2)
  }
  if ((s.familia === 'hc-pesado' || s.familia === 'hc-com-agua') && s.medicao === 'nivel' && s.fundoQuente) {
    cuidados.push('Fundo de torre muito quente: não use transmissor com diafragma remoto.')
    notas.push(NORMA.nota5)
  }
  if (s.familia === 'enxofre') {
    if (s.enxofreAbaixo) {
      purga = 'nitrogenio'
      cuidados.push('Equipamento abaixo da superfície: purga contínua com nitrogênio nas tomadas.')
      notas.push(NORMA.nota6)
    } else {
      aquecimento = true
      cuidados.push('Equipamento acima da superfície: aqueça as tomadas.')
      notas.push(NORMA.nota7)
    }
  }

  if (solucao === 'diafragma') {
    return {
      ...base,
      solucao,
      transmissor: 'abaixo',
      elemento: 'selo',
      arranjo: 'Transmissor com diafragma remoto e capilares iguais, sem selagem nas linhas.',
      motivos: ['Em nível de amina, o Anexo E prefere o diafragma remoto, que evita a selagem.'],
      cuidados: ['Capilares curtos e protegidos, diafragma de 3" no mínimo, enchimento para a maior temperatura.', 'Em faixa pequena (menos de 300 mmH₂O) o selo remoto não serve.'],
      alternativa: 'Se não usar selo remoto: glicerina na perna molhada, transmissor abaixo.',
      norma: [NORMA.nota3, NORMA.f9544],
    }
  }

  if (solucao === 'proprio' || solucao === 'sem-selagem') {
    return {
      ...base,
      aquecimento,
      purga,
      solucao,
      transmissor: 'abaixo',
      elemento: 'nada',
      arranjo:
        solucao === 'proprio'
          ? 'Transmissor abaixo das tomadas, linhas cheias do próprio líquido, com vents nos pontos altos.'
          : 'Linhas sem selante, com o cuidado indicado (aquecimento ou purga).',
      motivos: [motivo ?? 'O Anexo E indica esse arranjo para o serviço.'],
      cuidados: [
        ...(solucao === 'proprio' ? ['Bolhas de gás voltam sozinhas para o processo com o transmissor abaixo. Ventile as linhas na partida.'] : []),
        ...cuidados,
        ...(s.medicao === 'nivel' ? [DOC_NIVEL] : []),
      ],
      norma: [NORMA.anexoE, ...notas, ...(s.medicao === 'nivel' ? [NORMA.f1478] : [])],
    }
  }

  // água, glicerina ou óleo para frio nas linhas
  const nome = SOLUCOES[solucao].nome.toLowerCase()
  const elemento = s.medicao === 'pressao' ? 'te' : 'pote'
  return {
    ...base,
    aquecimento,
    purga,
    solucao,
    transmissor: 'abaixo',
    elemento,
    arranjo:
      s.medicao === 'pressao'
        ? `Tê de selagem junto à tomada, linha cheia de ${nome}, transmissor abaixo.`
        : `Potes ou tês de selagem junto às tomadas, linhas cheias de ${nome}, transmissor abaixo.`,
    motivos: [motivo ?? `O Anexo E indica ${nome} para o serviço.`],
    cuidados: [
      ...(solucao === 'glicerina' ? ['Glicerina é mais pesada que os hidrocarbonetos (1,26 pura): o transmissor fica abaixo do tê, com o selante preso entre os dois.'] : []),
      ...(solucao === 'oleo-frio' ? ['Confira a densidade do óleo em relação ao processo para definir a posição do transmissor.'] : []),
      ...cuidados,
      ...(s.medicao === 'vazao' ? [POTES_IGUAIS] : []),
      ...(s.medicao === 'nivel' ? [DOC_NIVEL] : []),
    ],
    norma: [NORMA.anexoE, ...notas, ...(s.medicao === 'vazao' ? [NORMA.f1467] : []), ...(s.medicao === 'nivel' ? [NORMA.f1478] : [])],
  }
}

/** Serviços típicos de refinaria, com a resposta do Anexo E (usados no assistente e nas perguntas). */
export interface Exemplo {
  id: string
  nome: string
  servico: Servico
}

const ex = (id: string, nome: string, familia: Familia, medicao: Medicao, extra: Partial<Servico> = {}): Exemplo => ({
  id,
  nome,
  servico: { ...SERVICO_PADRAO, familia, medicao, ...extra },
})

export const EXEMPLOS: Exemplo[] = [
  ex('vapor-vazao', 'vazão de vapor de média pressão para uma turbina', 'vapor-dagua', 'vazao'),
  ex('vapor-pressao', 'pressão do coletor de vapor de baixa', 'vapor-dagua', 'pressao'),
  ex('gas-comb-acima', 'vazão de gás combustível, com espaço para o transmissor acima das tomadas', 'gas', 'vazao'),
  ex('gas-comb-abaixo', 'vazão de gás combustível, sem espaço para o transmissor acima das tomadas', 'gas', 'vazao', { acimaPossivel: false }),
  ex('hidrogenio-abaixo', 'pressão de hidrogênio, com o transmissor abaixo da tomada', 'gas', 'pressao', { acimaPossivel: false }),
  ex('vapores-agua-abaixo', 'vazão de vapores de hidrocarboneto com água, sem espaço acima das tomadas', 'gas-com-agua', 'vazao', { acimaPossivel: false }),
  ex('agua-resfriamento', 'vazão de água de resfriamento', 'agua', 'vazao'),
  ex('agua-acida-nivel', 'nível do vaso de água ácida', 'agua-acida', 'nivel'),
  ex('soda-pressao', 'pressão na descarga da bomba de soda', 'soda', 'pressao'),
  ex('soda-nivel', 'nível do tanque de soda', 'soda', 'nivel'),
  ex('amina-vazao', 'vazão de MEA para a absorvedora', 'amina', 'vazao'),
  ex('amina-nivel', 'nível do fundo da regeneradora de DEA', 'amina', 'nivel'),
  ex('glp-vazao', 'vazão de GLP para a esfera', 'glp', 'vazao'),
  ex('glp-nivel', 'nível de uma esfera de GLP', 'glp', 'nivel'),
  ex('querosene-vazao', 'vazão de querosene de aviação', 'hc-leve-estavel', 'vazao'),
  ex('querosene-nivel', 'nível de um vaso de querosene', 'hc-leve-estavel', 'nivel'),
  ex('diesel-estavel-nivel', 'nível do vaso de diesel estabilizado', 'hc-leve-estavel', 'nivel'),
  ex('diesel-instavel-vazao', 'vazão de diesel instável na saída do reator de HDT', 'hc-instavel', 'vazao'),
  ex('nafta-leve-instavel', 'vazão de nafta leve instável', 'nafta-leve-instavel', 'vazao'),
  ex('gasoleo-vazao', 'vazão de gasóleo pesado', 'hc-pesado', 'vazao'),
  ex('oleo-comb-nivel', 'nível do tanque de óleo combustível', 'hc-pesado', 'nivel'),
  ex('petroleo-vazao', 'vazão de petróleo na carga da destilação', 'hc-com-agua', 'vazao'),
  ex('hc-frio-vazao', 'vazão de propano refrigerado a −30 °C', 'hc-frio', 'vazao'),
  ex('oleo-lub-pressao', 'pressão do óleo de lubrificação de um compressor', 'oleo-servico', 'pressao'),
  ex('enxofre-nivel', 'nível do poço de enxofre líquido, abaixo da superfície', 'enxofre', 'nivel', { enxofreAbaixo: true }),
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
  { pct: 100, congela: 17.8, densidade: 1.261 },
] as const

/** Glicerina pura: funde perto de 18 °C (tende a ficar super-resfriada, mas fica muito viscosa no frio). */
export const GLICERINA_PURA_FUSAO = 17.8

/**
 * Erro em mmH₂O quando uma perna perde `perdaMm` de selante e o processo ocupa o lugar.
 * Positivo: o transmissor passa a ler mais ΔP. Transmissor abaixo das tomadas.
 */
export function erroPerdaSelante(dSelante: number, dProcesso: number, perdaMm: number, perna: 'alta' | 'baixa'): number {
  const deficit = (dSelante - dProcesso) * perdaMm
  return perna === 'alta' ? -deficit : deficit
}
