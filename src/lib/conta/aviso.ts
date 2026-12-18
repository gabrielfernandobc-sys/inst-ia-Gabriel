// Avisa a sincronização com a conta (se a pessoa entrou com o Google) que algo guardado no aparelho mudou. Fica fora
// do código da conta para quem não entra não carregar nada a mais: sem ninguém ouvindo, o aviso não faz nada.

export interface Mudanca {
  /** A pessoa zerou algo de propósito: a nuvem recebe a versão do aparelho como está, sem juntar com a antiga. */
  substituir?: boolean
}

type Ouvinte = (m: Mudanca) => void
const ouvintes = new Set<Ouvinte>()

export function avisarMudanca(m: Mudanca = {}) {
  for (const f of ouvintes) f(m)
}

export function ouvirMudancas(f: Ouvinte): () => void {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}
