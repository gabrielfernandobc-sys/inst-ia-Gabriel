// Progresso do usuário, salvo só no aparelho (localStorage): módulos (lições, práticas, quizzes), o que foi
// visto nas abas Fieldbus, Comunicadores, Simulações e Cálculos e a última página aberta ("continuar de onde parou").

import { avisarMudanca } from './conta/aviso'
import { zerarHistorico } from './quiz/historico'
import { zerarConcluidos } from './simulacao/armazenamento'

const CHAVE = 'instrumentacao:progresso:v1'

export interface ProgressoModulo {
  visitadoEm?: string
  licoesConcluidas: string[]
  /** Melhor resultado por quiz, de 0 a 100. */
  quizzes: Record<string, number>
}

/** Abas fora dos módulos que contam no progresso. */
export type AbaProgresso = 'fieldbus' | 'comunicadores' | 'simulacoes' | 'calculos'

/** Página aberta por último, em qualquer parte do app, para o "Continuar de onde parou" do Início. */
export interface UltimaPagina {
  /** Caminho no app, sem '#/'. */
  caminho: string
  titulo: string
  /** Onde fica: "Fieldbus", "Pressão · Lição"… */
  onde: string
  /** Quando foi aberta (ISO): com a conta, vale a página aberta por último em qualquer aparelho. */
  em?: string
}

export interface Progresso {
  versao: 1
  modulos: Record<string, ProgressoModulo>
  ultimoModulo?: string
  diasEstudados: string[]
  /**
   * O que já foi visto em cada aba: seções do Fieldbus ('' é a visão geral), lições e simuladores dos comunicadores,
   * exemplos das simulações ('exemplo:<id>') e calculadoras usadas (id da calculadora).
   */
  abas: Partial<Record<AbaProgresso, string[]>>
  ultimaPagina?: UltimaPagina
}

function vazio(): Progresso {
  return { versao: 1, modulos: {}, diasEstudados: [], abas: {} }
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

function gravar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(progresso))
  } catch {
    // Armazenamento cheio ou bloqueado (modo privado): o app segue sem salvar.
  }
}

function salvar() {
  gravar()
  avisarMudanca()
}

/** Troca o progresso pelo que veio da sincronização com a conta (já juntado com o deste aparelho). */
export function aplicarProgresso(novo: Progresso) {
  progresso.modulos = novo.modulos
  progresso.diasEstudados = novo.diasEstudados
  progresso.abas = novo.abas ?? {}
  progresso.ultimoModulo = novo.ultimoModulo
  progresso.ultimaPagina = novo.ultimaPagina
  gravar()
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

/** Guarda a página aberta para o "Continuar de onde parou". */
export function registrarPagina(pagina: UltimaPagina) {
  const atual = progresso.ultimaPagina
  if (atual && atual.caminho === pagina.caminho && atual.titulo === pagina.titulo) return
  progresso.ultimaPagina = { ...pagina, em: new Date().toISOString() }
  salvar()
}

/** Marca um item de uma aba como visto (seção, lição, simulador, exemplo ou calculadora usada). */
export function registrarAba(aba: AbaProgresso, item: string) {
  // Lê de volta pelo estado: o valor de `??=` é o array cru, e um push nele não chegaria ao proxy do $state.
  progresso.abas[aba] ??= []
  const lista = progresso.abas[aba]!
  const novo = !lista.includes(item)
  if (novo) lista.push(item)
  const dia = hoje()
  if (!novo && progresso.diasEstudados.includes(dia)) return
  registrarDia()
  salvar()
}

/** Itens vistos de uma aba, só entre os que existem hoje (um item renomeado ou removido não conta). */
export function vistosDaAba(aba: AbaProgresso, existentes: string[]): number {
  const vistos = new Set(progresso.abas[aba] ?? [])
  return existentes.filter((id) => vistos.has(id)).length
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
  progresso.abas = {}
  progresso.ultimaPagina = undefined
  gravar()
  zerarHistorico()
  zerarConcluidos()
  // Com a conta, o progresso zerado substitui o da nuvem (juntar traria tudo de volta).
  avisarMudanca({ substituir: true })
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
