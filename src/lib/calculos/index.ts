// Catálogo de todas as calculadoras da aba Cálculos.
import { CALC_ANALISADORES } from './analisadores'
import { CALC_NIVEL } from './nivel'
import { CALC_PRESSAO } from './pressao'
import { CALC_SINAIS } from './sinais'
import { CALC_TEMPERATURA } from './temperatura'
import type { Calculadora, Grandeza } from './tipos'
import { CALC_VAZAO } from './vazao'

export const CALCULADORAS: Calculadora[] = [
  ...CALC_NIVEL,
  ...CALC_VAZAO,
  ...CALC_PRESSAO,
  ...CALC_TEMPERATURA,
  ...CALC_ANALISADORES,
  ...CALC_SINAIS,
]

export function calculadora(id: string): Calculadora | undefined {
  return CALCULADORAS.find((c) => c.id === id)
}

/** Calculadoras de uma grandeza agrupadas por tecnologia, na ordem do catálogo */
export function porTecnologia(g: Grandeza): { tecnologia: string; itens: Calculadora[] }[] {
  const grupos: { tecnologia: string; itens: Calculadora[] }[] = []
  for (const c of CALCULADORAS.filter((x) => x.grandeza === g)) {
    let grupo = grupos.find((x) => x.tecnologia === c.tecnologia)
    if (!grupo) grupos.push((grupo = { tecnologia: c.tecnologia, itens: [] }))
    grupo.itens.push(c)
  }
  return grupos
}
