// Confere se indice-licoes.ts (títulos das lições e práticas para a busca) está em dia com os módulos.
// Se falhar depois de criar ou renomear uma lição: rode `npm run indice` e faça commit do arquivo gerado.
import { expect, test } from 'vitest'
import { carregarConteudo } from '..'
import { MODULOS } from '../../lib/modulos'
import type { EntradaLicao } from './paginas'

async function gerar(): Promise<string> {
  const itens: EntradaLicao[] = []
  for (const m of MODULOS) {
    const c = await carregarConteudo(m.id)
    if (!c) continue
    for (const l of c.licoes) {
      itens.push({ modulo: m.id, secao: 'licao', id: l.id, titulo: l.titulo, resumo: l.resumo, chaves: l.pontosChave.join(' ') })
    }
    for (const p of c.praticas) itens.push({ modulo: m.id, secao: 'pratica', id: p.id, titulo: p.titulo, resumo: p.resumo })
  }
  const linhas = itens.map((i) => `  ${JSON.stringify(i)},`)
  return [
    '// Gerado por `npm run indice` a partir das lições e práticas de src/conteudo/<módulo>. Não edite à mão.',
    "import type { EntradaLicao } from './paginas'",
    '',
    'export const LICOES_INDICE: EntradaLicao[] = [',
    ...linhas,
    ']',
    '',
  ].join('\n')
}

test('índice de lições e práticas da busca está em dia (se falhar, rode npm run indice)', async () => {
  await expect(await gerar()).toMatchFileSnapshot('./indice-licoes.ts')
})
