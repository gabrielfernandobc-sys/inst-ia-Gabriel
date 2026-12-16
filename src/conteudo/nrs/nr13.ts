// Tabelas da NR-13 usadas na prática de classificação e nas perguntas geradas.

export type ClasseFluido = 'A' | 'B' | 'C' | 'D'

/** Categoria do vaso: classe do fluido × grupo de potencial de risco (1 a 5). */
export const TABELA_CATEGORIA: Record<ClasseFluido, string[]> = {
  A: ['I', 'I', 'II', 'III', 'III'],
  B: ['I', 'II', 'III', 'IV', 'IV'],
  C: ['I', 'II', 'III', 'IV', 'V'],
  D: ['II', 'III', 'IV', 'V', 'V'],
}

/** Grupo de potencial de risco pelo produto P·V (P em MPa, V em m³). */
export const grupoRisco = (pv: number) => (pv >= 100 ? 1 : pv >= 30 ? 2 : pv >= 2.5 ? 3 : pv >= 1 ? 4 : 5)

export const categoriaVaso = (classe: ClasseFluido, pMpa: number, vM3: number) => TABELA_CATEGORIA[classe][grupoRisco(pMpa * vM3) - 1]

/** Fronteiras de P·V entre os grupos (MPa·m³). */
export const FRONTEIRAS_PV = [1, 2.5, 30, 100]
