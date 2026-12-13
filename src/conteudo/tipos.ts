// Contrato de conteúdo de um módulo. Todo módulo com conteúdo segue este formato:
// lições (aulas guiadas), práticas (diagramas, simulações) e um quiz.
// Para criar um módulo novo: crie a pasta src/conteudo/<id-do-modulo>/, exporte um
// ConteudoModulo como default em index.ts e registre em src/conteudo/index.ts.

import type { Component } from 'svelte'

export interface Licao {
  /** Identificador estável: entra na URL e no progresso salvo. Não renomeie depois de publicado. */
  id: string
  titulo: string
  resumo: string
  duracaoMin: number
  /** Corpo da aula. Use os blocos de src/components/aula para manter o visual padrão. */
  componente: Component
  /** Resumo em tópicos, mostrado ao final da lição. */
  pontosChave: string[]
  /** Perguntas rápidas respondidas dentro da lição, com retorno imediato (não contam nota). */
  verificacao?: PerguntaRapida[]
}

/** Pergunta curta de fixação, mostrada no fim da lição. */
export interface PerguntaRapida {
  enunciado: string
  alternativas: string[]
  correta: number
  explicacao: string
}

/** Junta as perguntas rápidas de um arquivo separado às lições, pelo id da lição. */
export function comVerificacao(licoes: Licao[], v: Record<string, PerguntaRapida[]>): Licao[] {
  return licoes.map((l) => (v[l.id] ? { ...l, verificacao: v[l.id] } : l))
}

export interface Pratica {
  id: string
  titulo: string
  resumo: string
  /** Componente interativo (diagrama, simulação). Ocupa a largura toda da página. */
  componente: Component
}

/** Figura opcional de uma pergunta: um componente qualquer com suas props. */
export interface FiguraPergunta {
  componente: Component<any>
  props?: Record<string, unknown>
  /** Descrição em texto para leitores de tela. */
  descricao: string
}

export interface Pergunta {
  id: string
  enunciado: string
  figura?: FiguraPergunta
  alternativas: string[]
  /** Índice da alternativa correta em `alternativas`. */
  correta: number
  /** Explicação mostrada depois da resposta, certa ou errada. */
  explicacao: string
  /** Lição onde o assunto é explicado, para o link "rever". */
  licao?: string
}

export interface Quiz {
  id: string
  titulo: string
  /** Nota mínima (0 a 100) para considerar aprovado. */
  aprovacao: number
  /** Quantas perguntas sortear por tentativa. Omitido: todas. */
  porTentativa?: number
  perguntas: Pergunta[]
}

export interface ConteudoModulo {
  introducao: string
  licoes: Licao[]
  praticas: Pratica[]
  quiz?: Quiz
}

export type SecaoModulo = 'licao' | 'pratica' | 'quiz'
