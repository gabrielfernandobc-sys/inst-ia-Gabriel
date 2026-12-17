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
  /** Rota própria (ferramentas como o glossário), em vez de #/modulo/<id>. */
  rota?: string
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
    descricao: 'Glossário e respostas rápidas para dúvidas de campo.',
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
    status: 'disponivel',
    topicos: ['Malha aberta e fechada, ação direta e reversa', 'Ações P, I e D, windup', 'Cascata, razão, feedforward, split range e seletores', 'Sintonia na prática', 'Prática: simulador de malha PID', 'Quiz com correção explicada'],
  },
  {
    id: 'pressao',
    titulo: 'Pressão',
    resumo: 'Transmissores, manômetros, selos diafragma e instalação.',
    trilha: 'medicao',
    icone: 'pressao',
    status: 'disponivel',
    topicos: ['Unidades e referências, com conversor', 'Manômetros, transmissores e selos diafragma', 'Tomadas, linhas de impulso e manifolds', 'Fluido de selagem: glicerina, água, próprio fluido ou específico (N-1882)', 'Calibração: as found e as left', 'Práticas: manifold de 3 vias, assistente de selagem e bancada de calibração', 'Quiz com correção explicada'],
  },
  {
    id: 'nivel',
    titulo: 'Nível',
    resumo: 'Pressão diferencial, radar, deslocador e visores.',
    trilha: 'medicao',
    icone: 'nivel',
    status: 'disponivel',
    topicos: ['Nível por pressão diferencial, perna seca e molhada', 'Radar livre, radar guiado e ultrassom', 'Deslocador, boia e interface', 'Prática: simulador de nível DP com falhas', 'Quiz com correção explicada'],
  },
  {
    id: 'vazao',
    titulo: 'Vazão',
    resumo: 'Placa de orifício, Coriolis, magnético, vórtex e ultrassônico.',
    trilha: 'medicao',
    icone: 'vazao',
    status: 'disponivel',
    topicos: ['Fundamentos: mássica, volumétrica e Reynolds', 'Placa de orifício e extração de raiz', 'Coriolis, magnético, vórtex e ultrassônico', 'Instalação e medição fiscal', 'Prática: simulador de placa de orifício', 'Quiz com correção explicada'],
  },
  {
    id: 'temperatura',
    titulo: 'Temperatura',
    resumo: 'Termopares, RTDs, poços termométricos e transmissores.',
    trilha: 'medicao',
    icone: 'temperatura',
    status: 'disponivel',
    topicos: ['Termopares e cabos de compensação', 'Pt100 e ligação a 2, 3 e 4 fios', 'Poços termométricos, transmissores e pirômetros', 'Prática: erro de Pt100 pelos fios', 'Quiz com correção explicada'],
  },
  {
    id: 'valvulas',
    titulo: 'Válvulas de controle',
    resumo: 'Corpo, atuador, posicionador e característica de vazão.',
    trilha: 'medicao',
    icone: 'valvula',
    status: 'disponivel',
    topicos: ['Tipos de corpo, internos e classes de vazamento', 'Atuadores e posição de falha', 'Posicionadores e agarramento', 'Cv, característica e cavitação', 'Práticas: falha segura e característica instalada', 'Quiz com correção explicada'],
  },
  {
    id: 'analisadores',
    titulo: 'Analisadores de processo',
    resumo: 'Cromatógrafos, O₂, pH, condutividade, H₂S e sistemas de amostragem.',
    trilha: 'analitica',
    icone: 'analisador',
    status: 'disponivel',
    topicos: ['Sistemas de amostragem e tempo de atraso', 'Cromatografia gasosa de processo', 'O₂, H₂S, pH e condutividade', 'Práticas: cromatograma animado e calculadora de atraso', 'Quiz com correção explicada'],
  },
  {
    id: 'sis-iec-61511',
    titulo: 'Segurança funcional (ISA-84 / IEC 61511)',
    resumo: 'SIS, SIF, SIL e ciclo de vida de segurança.',
    trilha: 'normas',
    icone: 'sis',
    status: 'disponivel',
    topicos: [
      'SIS, SIF e as normas IEC 61508, IEC 61511, ISA-84 e N-2595',
      'SIL e camadas de proteção (LOPA)',
      'Ciclo de vida de segurança',
      'Arquiteturas 1oo2/2oo3 e teste de prova',
      'Práticas: calculadora LOPA e simulador de votação',
      'Quiz com correção explicada',
    ],
  },
  {
    id: 'api-rp',
    titulo: 'Práticas API para instrumentação',
    resumo: 'RP 551 a 556, alívio de pressão (520/521) e tanques (2350).',
    trilha: 'normas',
    icone: 'norma',
    status: 'disponivel',
    topicos: [
      'Mapa das publicações API para instrumentação',
      'RP 551: instalação de instrumentos e linhas de impulso',
      'RP 554, 555 e 556: controle, analisadores e fornos',
      'Alívio de pressão (Std 520/521) e tanques (Std 2350)',
      'Prática: monte a ligação do transmissor',
      'Quiz com correção explicada',
    ],
  },
  {
    id: 'nrs',
    titulo: 'NR-10 e NR-13',
    resumo: 'Eletricidade (com a nova NR-10) e vasos de pressão e caldeiras.',
    trilha: 'normas',
    icone: 'norma',
    status: 'disponivel',
    topicos: [
      'NR-10 para instrumentistas, incluindo a nova redação de 2026',
      'NR-13: classificação e itens obrigatórios de vasos',
      'NR-13: caldeiras, tubulações e tanques',
      'Práticas: classificador de vasos e sequência de desenergização',
      'Quiz com correção explicada',
    ],
  },
  {
    id: 'petrobras-n',
    titulo: 'Normas Petrobras (N-)',
    resumo: 'Projeto, documentação, simbologia, SIS e alarmes nas normas N-.',
    trilha: 'normas',
    icone: 'norma',
    status: 'disponivel',
    topicos: [
      'Como funcionam as normas N-',
      'Documentos do projeto de instrumentação',
      'Simbologia, identificação e codificação de documentos',
      'SIS, alarmes e fogo e gás',
      'Prática: do P&ID ao campo',
      'Quiz com correção explicada',
    ],
  },
  {
    id: 'glossario',
    titulo: 'Glossário',
    resumo: 'Termos e siglas da instrumentação, com busca rápida.',
    trilha: 'ferramentas',
    icone: 'glossario',
    status: 'disponivel',
    rota: 'glossario',
    topicos: ['Mais de 120 termos e siglas', 'Busca sem acento e por sigla', 'Filtro por assunto e link para o módulo'],
  },
  {
    id: 'duvidas',
    titulo: 'Tira-dúvidas',
    resumo: 'Pergunte com suas palavras e receba respostas curtas com link para a lição.',
    trilha: 'ferramentas',
    icone: 'duvida',
    status: 'disponivel',
    rota: 'duvidas',
    topicos: ['Perguntas frequentes de campo', 'Busca no glossário e nos módulos', 'Pergunta pronta para levar a uma IA'],
  },
]

export function buscarModulo(id: string): Modulo | undefined {
  return MODULOS.find((m) => m.id === id)
}

export function modulosDaTrilha(trilha: TrilhaId): Modulo[] {
  return MODULOS.filter((m) => m.trilha === trilha)
}
