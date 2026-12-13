// Utilitários de busca em português: ignora acentos, caixa e pontuação.

export const normalizar = (t: string) =>
  t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const PARADAS = new Set(
  'a o as os um uma uns umas de da do das dos em no na nos nas por para pra com sem e ou que qual quais quando como onde porque por que se ser e é eh sao são tem ter isso esse essa este esta meu minha voce você ao aos à às mais menos muito pouco vs x diferenca diferença entre o que significa serve pra'.split(' ').map(normalizar),
)

/** Palavras significativas de uma frase, sem acento e sem palavras vazias. */
export function palavras(t: string): string[] {
  return normalizar(t)
    .replace(/[^a-z0-9&/+.-]+/g, ' ')
    .split(/\s+/)
    .map((p) => p.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((p) => p.length > 1 && !PARADAS.has(p))
}
