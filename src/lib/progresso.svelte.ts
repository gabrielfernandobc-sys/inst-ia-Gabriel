// Progresso do usuário, salvo só no aparelho (localStorage).
// A estrutura já prevê lições e quizzes, que chegam nos próximos passos.

import { zerarHistorico } from './quiz/historico'

const CHAVE = 'instrumentacao:progresso:v1'

export interface ProgressoModulo {
  visitadoEm?: string
  licoesConcluidas: string[]
  /** Melhor resultado por quiz, de 0 a 100. */
  quizzes: Record<string, number>
}

export interface Progresso {
  versao: 1
  modulos: Record<string, ProgressoModulo>
  ultimoModulo?: string
  diasEstudados: string[]
}

function vazio(): Progresso {
  return { versao: 1, modulos: {}, diasEstudados: [] }
}

function carregar(): Progresso {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (!bruto) return vazio()
    const dados = JSON.parse(bruto) as Progresso
    if (dados?.versao !== 1 || typeof dados.modulos !== 'object') return vazio()
    return { ...vazio(), ...dados }
  } catch {
    return vazio()
  }
}

export const progresso = $state<Progresso>(carregar())

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(progresso))
  } catch {
    // Armazenamento cheio ou bloqueado (modo privado): o app segue sem salvar.
  }
}

function hoje(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function registrarDia() {
  const dia = hoje()
  if (!progresso.diasEstudados.includes(dia)) progresso.diasEstudados.push(dia)
}

function garantirModulo(id: string): ProgressoModulo {
  return (progresso.modulos[id] ??= { licoesConcluidas: [], quizzes: {} })
}

export function registrarVisita(id: string) {
  garantirModulo(id).visitadoEm = new Date().toISOString()
  progresso.ultimoModulo = id
  registrarDia()
  salvar()
}

export function concluirLicao(moduloId: string, licaoId: string) {
  const m = garantirModulo(moduloId)
  if (!m.licoesConcluidas.includes(licaoId)) m.licoesConcluidas.push(licaoId)
  registrarDia()
  salvar()
}

export function registrarQuiz(moduloId: string, quizId: string, nota: number) {
  const m = garantirModulo(moduloId)
  m.quizzes[quizId] = Math.max(m.quizzes[quizId] ?? 0, Math.round(nota))
  registrarDia()
  salvar()
}

export function zerarProgresso() {
  const novo = vazio()
  progresso.modulos = novo.modulos
  progresso.diasEstudados = novo.diasEstudados
  progresso.ultimoModulo = undefined
  salvar()
  zerarHistorico()
}

/** Dias seguidos de estudo terminando hoje (ou ontem, se ainda não estudou hoje). */
export function sequenciaAtual(dias: string[]): number {
  const conjunto = new Set(dias)
  const d = new Date()
  const fmt = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
  if (!conjunto.has(fmt(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (conjunto.has(fmt(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
