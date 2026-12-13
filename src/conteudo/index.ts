// Registro dos módulos que já têm conteúdo. Cada um é carregado sob demanda
// (um arquivo JS separado), para o app abrir rápido no celular.

import type { ConteudoModulo } from './tipos'

const CONTEUDOS: Record<string, () => Promise<{ default: ConteudoModulo }>> = {
  'pid-isa-5-1': () => import('./pid-isa-5-1'),
}

export function temConteudo(moduloId: string): boolean {
  return moduloId in CONTEUDOS
}

export async function carregarConteudo(moduloId: string): Promise<ConteudoModulo | undefined> {
  const carregar = CONTEUDOS[moduloId]
  return carregar ? (await carregar()).default : undefined
}
