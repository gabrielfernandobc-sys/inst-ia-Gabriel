// Junta o que está no aparelho com o que está na conta, sem perder nada dos dois lados: lição concluída num aparelho
// continua concluída no outro, a melhor nota de cada quiz vale, e assim por diante. Funções puras (sem localStorage),
// testadas em mesclar.test.ts.

import type { Progresso, ProgressoModulo } from '../progresso.svelte'

export const CHAVE_PROGRESSO = 'instrumentacao:progresso:v1'
export const CHAVE_SIMULACOES = 'instrumentacao:simulacoes:v1'
export const CHAVE_PERGUNTAS = 'instrumentacao:perguntas-vistas:v1'

/**
 * O que vai para a conta. Fica de fora o que só faz sentido neste aparelho: os últimos valores das calculadoras, o
 * aceite dos termos e a sessão.
 */
export const CHAVES_SINCRONIZADAS = [CHAVE_PROGRESSO, CHAVE_SIMULACOES, CHAVE_PERGUNTAS] as const

export type Chaves = Partial<Record<string, unknown>>

/** Como os dados ficam guardados na conta (coluna `dados` da tabela `progresso`). */
export interface DadosNuvem {
  versao: 1
  chaves: Chaves
}

const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

/** Une duas listas sem repetir, na ordem: primeiro a de `a`, depois o que só existe em `b`. */
function unir(a: string[], b: string[]): string[] {
  const vistos = new Set(a)
  return [...a, ...b.filter((x) => !vistos.has(x))]
}

/** A data mais recente (texto ISO), ou undefined. */
function maisRecente(a?: string, b?: string): string | undefined {
  if (!a) return b
  if (!b) return a
  return a >= b ? a : b
}

function progressoValido(v: unknown): Progresso | undefined {
  if (!objeto(v) || v.versao !== 1 || !objeto(v.modulos)) return undefined
  return v as unknown as Progresso
}

function mesclarModulo(a: ProgressoModulo | undefined, b: ProgressoModulo | undefined): ProgressoModulo {
  const quizzes: Record<string, number> = {}
  for (const fonte of [a?.quizzes, b?.quizzes]) {
    if (!objeto(fonte)) continue
    for (const [id, nota] of Object.entries(fonte)) {
      if (typeof nota === 'number') quizzes[id] = Math.max(quizzes[id] ?? 0, nota)
    }
  }
  const m: ProgressoModulo = {
    licoesConcluidas: unir(textos(a?.licoesConcluidas), textos(b?.licoesConcluidas)),
    quizzes,
  }
  const visitadoEm = maisRecente(a?.visitadoEm, b?.visitadoEm)
  if (visitadoEm) m.visitadoEm = visitadoEm
  return m
}

export function mesclarProgresso(local: unknown, remoto: unknown): Progresso | undefined {
  const a = progressoValido(local)
  const b = progressoValido(remoto)
  if (!a || !b) return a ?? b
  const modulos: Record<string, ProgressoModulo> = {}
  for (const id of unir(Object.keys(a.modulos), Object.keys(b.modulos))) {
    modulos[id] = mesclarModulo(a.modulos[id], b.modulos[id])
  }
  const abas: Progresso['abas'] = {}
  for (const aba of unir(Object.keys(a.abas ?? {}), Object.keys(b.abas ?? {})) as (keyof Progresso['abas'])[]) {
    abas[aba] = unir(textos(a.abas?.[aba]), textos(b.abas?.[aba]))
  }
  // Último módulo e última página: os do aparelho que estudou por último.
  const ultimoModulo = [a.ultimoModulo, b.ultimoModulo]
    .filter((id): id is string => !!id)
    .sort((x, y) => (modulos[y]?.visitadoEm ?? '').localeCompare(modulos[x]?.visitadoEm ?? ''))[0]
  const pa = a.ultimaPagina
  const pb = b.ultimaPagina
  const ultimaPagina = !pa ? pb : !pb ? pa : (pb.em ?? '') > (pa.em ?? '') ? pb : pa
  const final: Progresso = {
    versao: 1,
    modulos,
    diasEstudados: unir(textos(a.diasEstudados), textos(b.diasEstudados)).sort(),
    abas,
  }
  if (ultimoModulo) final.ultimoModulo = ultimoModulo
  if (ultimaPagina) final.ultimaPagina = ultimaPagina
  return final
}

interface Simulacoes {
  livre?: unknown
  desafios: Record<string, unknown>
  concluidos: string[]
}

/** Desafios vencidos se somam; um diagrama salvo nos dois lados fica com a versão deste aparelho. */
export function mesclarSimulacoes(local: unknown, remoto: unknown): Simulacoes | undefined {
  const a = objeto(local) ? local : undefined
  const b = objeto(remoto) ? remoto : undefined
  if (!a && !b) return undefined
  const final: Simulacoes = {
    desafios: { ...(objeto(b?.desafios) ? b.desafios : {}), ...(objeto(a?.desafios) ? a.desafios : {}) },
    concluidos: unir(textos(a?.concluidos), textos(b?.concluidos)),
  }
  const livre = a?.livre ?? b?.livre
  if (livre !== undefined) final.livre = livre
  return final
}

/** Mesmo limite de historico.ts: o suficiente para dar a volta no banco de perguntas de qualquer módulo. */
const LIMITE_PERGUNTAS = 300

/** Perguntas vistas: o que só a conta tem entra antes (mais antigo), o deste aparelho depois (mais recente). */
export function mesclarPerguntas(local: unknown, remoto: unknown): Record<string, string[]> | undefined {
  const a = objeto(local) ? local : undefined
  const b = objeto(remoto) ? remoto : undefined
  if (!a && !b) return undefined
  const final: Record<string, string[]> = {}
  for (const grupo of unir(Object.keys(a ?? {}), Object.keys(b ?? {}))) {
    const daqui = textos(a?.[grupo])
    const deLa = textos(b?.[grupo]).filter((x) => !daqui.includes(x))
    final[grupo] = [...deLa, ...daqui].slice(-LIMITE_PERGUNTAS)
  }
  return final
}

const MESCLAS: Record<(typeof CHAVES_SINCRONIZADAS)[number], (l: unknown, r: unknown) => unknown> = {
  [CHAVE_PROGRESSO]: mesclarProgresso,
  [CHAVE_SIMULACOES]: mesclarSimulacoes,
  [CHAVE_PERGUNTAS]: mesclarPerguntas,
}

/** Junta todas as chaves sincronizadas. Chave sem dado nos dois lados fica de fora. */
export function mesclarTudo(local: Chaves, remoto: Chaves): Chaves {
  const final: Chaves = {}
  for (const chave of CHAVES_SINCRONIZADAS) {
    const v = MESCLAS[chave](local[chave], remoto[chave])
    if (v !== undefined) final[chave] = v
  }
  return final
}

/** As chaves guardadas na conta, aceitando só o formato conhecido (dado estranho vira "nada na conta"). */
export function chavesDaNuvem(dados: unknown): Chaves {
  if (!objeto(dados) || dados.versao !== 1 || !objeto(dados.chaves)) return {}
  return dados.chaves
}
