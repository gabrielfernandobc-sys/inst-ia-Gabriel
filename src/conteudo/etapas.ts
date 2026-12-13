// Sequência linear de um módulo (lições → práticas → quiz), usada para
// navegação "anterior/próxima" e para medir o avanço.

import type { ProgressoModulo } from '../lib/progresso.svelte'
import type { ConteudoModulo, SecaoModulo } from './tipos'

export interface Etapa {
  secao: SecaoModulo
  id: string
  titulo: string
  resumo: string
  /** Chave usada no progresso salvo. */
  chave: string
}

export function listarEtapas(c: ConteudoModulo): Etapa[] {
  const etapas: Etapa[] = [
    ...c.licoes.map((l) => ({ secao: 'licao' as const, id: l.id, titulo: l.titulo, resumo: l.resumo, chave: l.id })),
    ...c.praticas.map((p) => ({
      secao: 'pratica' as const,
      id: p.id,
      titulo: p.titulo,
      resumo: p.resumo,
      chave: `pratica:${p.id}`,
    })),
  ]
  if (c.quiz) {
    etapas.push({ secao: 'quiz', id: c.quiz.id, titulo: c.quiz.titulo, resumo: 'Teste o que aprendeu.', chave: `quiz:${c.quiz.id}` })
  }
  return etapas
}

export function etapaConcluida(e: Etapa, p: ProgressoModulo | undefined, c: ConteudoModulo): boolean {
  if (!p) return false
  if (e.secao === 'quiz') return (p.quizzes[e.id] ?? 0) >= (c.quiz?.aprovacao ?? 70)
  return p.licoesConcluidas.includes(e.chave)
}

export function caminhoEtapa(moduloId: string, e: Etapa): string {
  return `modulo/${moduloId}/${e.secao}/${encodeURIComponent(e.id)}`
}
