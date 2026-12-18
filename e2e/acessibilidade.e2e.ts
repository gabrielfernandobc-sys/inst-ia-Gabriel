// Acessibilidade (WCAG 2.1 A e AA) com o axe: contraste, nomes de botões e links, rótulos, estrutura. Passa por uma
// amostra de cada tipo de página, no tema claro e no escuro, e pelo termo de aceite aberto. Falha com a lista do que
// corrigir.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { aceitarTermosAntes } from './apoio.ts'

const AMOSTRA = [
  '',
  'modulos',
  'modulo/pid-isa-5-1',
  'modulo/pressao/licao/transmissores',
  'modulo/pid-isa-5-1/pratica/destilacao',
  'modulo/pid-isa-5-1/quiz/final',
  'simulacoes',
  'simulacoes/exemplo/vazao',
  'calculos',
  'calculos/pressao-coluna',
  'fieldbus',
  'fieldbus/barreiras',
  'comunicadores',
  'comunicadores/475',
  'comunicadores/trex',
  'duvidas/selo remoto',
  'glossario',
  'progresso',
  'sobre',
  'termos',
  'privacidade',
  'direitos',
  'contato',
]

/**
 * Peças clicáveis dos diagramas (balões, válvulas, saídas) são grupos SVG com o tag escrito em textos separados ("FT" e
 * "101"). O axe junta esses textos sem espaço ("FT101") e acusa que o nome acessível ("FT-101, transmissor de vazão")
 * não contém o texto visível. Para quem usa leitor de tela ou comando de voz o nome está certo; por isso esta regra
 * não vale para grupos SVG.
 */
function falsoPositivo(regra: string, html: string): boolean {
  return regra === 'label-content-name-mismatch' && /^<g\b/.test(html)
}

async function analisar(page: Page, onde: string): Promise<string[]> {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  return r.violations.flatMap((v) => {
    const nos = v.nodes.filter((n) => !falsoPositivo(v.id, n.html))
    return nos.length ? [`${onde}: ${v.id} [${v.impact}] em ${nos.length} lugar(es), ex.: ${nos[0].target.join(' ')} (${v.help})`] : []
  })
}

test('páginas sem problemas de acessibilidade (WCAG 2.1 AA)', async ({ page }) => {
  test.setTimeout(5 * 60_000)
  await aceitarTermosAntes(page)
  await page.goto('./')
  const problemas: string[] = []
  for (const tema of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: tema })
    for (const rota of AMOSTRA) {
      await page.evaluate((h) => (location.hash = `#/${h}`), rota)
      await page.waitForFunction(() => !document.querySelector('.carregando'))
      await page.waitForTimeout(300)
      problemas.push(...(await analisar(page, `${tema} #/${rota}`)))
    }
  }
  expect(problemas, problemas.join('\n')).toEqual([])
})

test('termo de aceite acessível', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('dialog', { name: 'Antes de começar' })).toBeVisible()
  const problemas = await analisar(page, 'termo de aceite')
  expect(problemas, problemas.join('\n')).toEqual([])
})
