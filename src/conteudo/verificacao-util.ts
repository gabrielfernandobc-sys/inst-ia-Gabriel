import type { PerguntaRapida } from './tipos'

/** Atalho para escrever perguntas rápidas: a primeira alternativa é a correta (a tela embaralha). */
export const q = (enunciado: string, alternativas: string[], explicacao: string): PerguntaRapida => ({
  enunciado,
  alternativas,
  correta: 0,
  explicacao,
})
