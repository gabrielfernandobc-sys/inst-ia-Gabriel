// Catálogo de módulos do app. O conteúdo de cada módulo (lições, práticas e quiz)
// fica em src/conteudo/<id>/ e é registrado em src/conteudo/index.ts.

export type StatusModulo = 'disponivel' | 'em-producao' | 'planejado'

export interface Modulo {
  id: string
  titulo: string
  resumo: string
  trilha: TrilhaId
  icone: IconeId
  status: StatusModulo
  /** Tópicos previstos, mostrados na página do módulo como sumário. */
  topicos: string[]
}

export type TrilhaId = 'fundamentos' | 'medicao' | 'analitica' | 'normas' | 'ferramentas'

export type IconeId =
  | 'pid'
  | 'malha'
  | 'pressao'
  | 'nivel'
  | 'vazao'
  | 'temperatura'
  | 'valvula'
  | 'analisador'
  | 'sis'
  | 'norma'
  | 'duvida'
  | 'glossario'

export const TRILHAS: Record<TrilhaId, { titulo: string; descricao: string }> = {
  fundamentos: {
    titulo: 'Fundamentos e P&ID',
    descricao: 'Simbologia, leitura de fluxogramas e malhas de controle.',
  },
  medicao: {
    titulo: 'Medição de variáveis',
    descricao: 'Pressão, nível, vazão, temperatura e elementos finais.',
  },
  analitica: {
    titulo: 'Instrumentação analítica',
    descricao: 'Analisadores de processo usados em refinaria.',
  },
  normas: {
    titulo: 'Normas de refinaria',
    descricao: 'ISA, IEC, API, NRs e padrões Petrobras explicados.',
  },
  ferramentas: {
    titulo: 'Tira-dúvidas',
    descricao: 'Glossário e assistente para consultas rápidas.',
  },
}

export const MODULOS: Modulo[] = [
  {
    id: 'pid-isa-5-1',
    titulo: 'P&ID e simbologia ISA 5.1',
    resumo: 'Leia fluxogramas de uma unidade de destilação tocando em cada instrumento.',
    trilha: 'fundamentos',
    icone: 'pid',
    status: 'disponivel',
    topicos: [
      'Identificação de instrumentos (tags e letras)',
      'Balões, localização e tipo de função',
      'Linhas de processo e de sinal',
      'Como ler uma malha de controle',
      'Fluxograma animado: destilação atmosférica',
      'Quiz com correção explicada',
    ],
  },
  {
    id: 'malhas-controle',
    titulo: 'Malhas de controle',
    resumo: 'Controle PID, cascata, razão e feedforward com simulação.',
    trilha: 'fundamentos',
    icone: 'malha',
    status: 'planejado',
    topicos: ['Malha aberta e fechada', 'Ações P, I e D', 'Cascata e razão', 'Sintonia na prática'],
  },
  {
    id: 'pressao',
    titulo: 'Pressão',
    resumo: 'Transmissores, manômetros, selos diafragma e instalação.',
    trilha: 'medicao',
    icone: 'pressao',
    status: 'planejado',
    topicos: ['Unidades e referências', 'Transmissores de pressão', 'Manifolds e tomadas', 'Calibração'],
  },
  {
    id: 'nivel',
    titulo: 'Nível',
    resumo: 'Pressão diferencial, radar, deslocador e visores.',
    trilha: 'medicao',
    icone: 'nivel',
    status: 'planejado',
    topicos: ['Nível por pressão diferencial', 'Radar e ultrassom', 'Deslocador e boia', 'Interface'],
  },
  {
    id: 'vazao',
    titulo: 'Vazão',
    resumo: 'Placa de orifício, Coriolis, magnético, vórtex e ultrassônico.',
    trilha: 'medicao',
    icone: 'vazao',
    status: 'planejado',
    topicos: ['Elementos deprimogênios', 'Coriolis', 'Magnético e vórtex', 'Medição fiscal'],
  },
  {
    id: 'temperatura',
    titulo: 'Temperatura',
    resumo: 'Termopares, RTDs, poços termométricos e transmissores.',
    trilha: 'medicao',
    icone: 'temperatura',
    status: 'planejado',
    topicos: ['Termopares', 'Termorresistências (RTD)', 'Poços termométricos', 'Pirômetros'],
  },
  {
    id: 'valvulas',
    titulo: 'Válvulas de controle',
    resumo: 'Corpo, atuador, posicionador e característica de vazão.',
    trilha: 'medicao',
    icone: 'valvula',
    status: 'planejado',
    topicos: ['Tipos de corpo', 'Atuadores e falha segura', 'Posicionadores', 'Dimensionamento (Cv)'],
  },
  {
    id: 'analisadores',
    titulo: 'Analisadores de processo',
    resumo: 'Cromatógrafos, O₂, pH, condutividade, H₂S e sistemas de amostragem.',
    trilha: 'analitica',
    icone: 'analisador',
    status: 'planejado',
    topicos: ['Sistemas de amostragem', 'Cromatografia gasosa', 'Analisadores de O₂ e H₂S', 'pH e condutividade'],
  },
  {
    id: 'sis-iec-61511',
    titulo: 'Segurança funcional (ISA-84 / IEC 61511)',
    resumo: 'SIS, SIF, SIL e ciclo de vida de segurança.',
    trilha: 'normas',
    icone: 'sis',
    status: 'planejado',
    topicos: ['O que é um SIS', 'SIF e níveis SIL', 'Camadas de proteção (LOPA)', 'Testes de prova'],
  },
  {
    id: 'api-rp',
    titulo: 'Práticas API para instrumentação',
    resumo: 'Visão geral das API RP 551, 552, 554 e 555.',
    trilha: 'normas',
    icone: 'norma',
    status: 'planejado',
    topicos: ['API RP 551: medição de processo', 'API RP 554: sistemas de controle', 'API RP 555: analisadores'],
  },
  {
    id: 'nrs',
    titulo: 'NR-10 e NR-13',
    resumo: 'Segurança em eletricidade e em vasos de pressão e caldeiras.',
    trilha: 'normas',
    icone: 'norma',
    status: 'planejado',
    topicos: ['NR-10 para instrumentistas', 'NR-13: vasos de pressão', 'Dispositivos de segurança'],
  },
  {
    id: 'petrobras-n',
    titulo: 'Normas Petrobras (N-)',
    resumo: 'Padrões de projeto e documentação de instrumentação.',
    trilha: 'normas',
    icone: 'norma',
    status: 'planejado',
    topicos: ['Documentos de projeto', 'Folhas de dados', 'Simbologia e identificação'],
  },
  {
    id: 'glossario',
    titulo: 'Glossário',
    resumo: 'Termos e siglas da instrumentação, com busca rápida.',
    trilha: 'ferramentas',
    icone: 'glossario',
    status: 'planejado',
    topicos: ['Siglas ISA', 'Termos de controle', 'Termos de segurança'],
  },
  {
    id: 'assistente',
    titulo: 'Assistente tira-dúvidas',
    resumo: 'Pergunte sobre instrumentação e receba explicações guiadas.',
    trilha: 'ferramentas',
    icone: 'duvida',
    status: 'planejado',
    topicos: ['Perguntas livres', 'Explicações com referência aos módulos'],
  },
]

export function buscarModulo(id: string): Modulo | undefined {
  return MODULOS.find((m) => m.id === id)
}

export function modulosDaTrilha(trilha: TrilhaId): Modulo[] {
  return MODULOS.filter((m) => m.trilha === trilha)
}
