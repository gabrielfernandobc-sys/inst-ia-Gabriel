// Percorre o app inteiro seguindo os links internos (#/...) a partir do Início, no desktop e no celular, e falha se
// alguma página der erro no console, sair da tela na horizontal, abrir vazia ou mostrar NaN/undefined.
// Página nova entra sozinha: basta haver um link para ela em alguma página.
import { expect, test, type Page } from '@playwright/test'
import { aceitarTermosAntes } from './apoio.ts'

// O termo de aceite da primeira visita tem teste próprio (lancamento.e2e.ts); aqui ele já vem aceito.
test.beforeEach(({ page }) => aceitarTermosAntes(page))

/** Busca e glossário com termo aceitam qualquer texto: um exemplo de cada já basta. */
function chave(rota: string): string | undefined {
  if (/^duvidas\/./.test(rota)) return 'duvidas/<pergunta>'
  if (/^glossario\/./.test(rota)) return 'glossario/<termo>'
  return undefined
}

async function linksInternos(page: Page): Promise<string[]> {
  return page.$$eval('a[href^="#/"]', (as) => as.map((a) => decodeURI((a as HTMLAnchorElement).getAttribute('href')!.slice(2))))
}

async function irPara(page: Page, rota: string) {
  await page.evaluate((h) => (location.hash = `#/${h}`), rota)
  // As abas práticas carregam sob demanda: espera o "Carregando…" sumir e a página assentar.
  await page.waitForFunction(() => !document.querySelector('.carregando'), null, { timeout: 15_000 })
  await page.waitForTimeout(250)
}

test('todas as páginas abrem sem erro', async ({ page }, info) => {
  const problemas: string[] = []
  let erros: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text().slice(0, 200))
  })
  page.on('pageerror', (e) => erros.push(String(e).slice(0, 200)))
  page.on('dialog', (d) => d.dismiss())

  await page.goto('./')
  const vistas = new Set<string>()
  const vistasChave = new Set<string>()
  const fila = ['']
  while (fila.length) {
    const rota = fila.shift()!
    if (vistas.has(rota)) continue
    const k = chave(rota)
    if (k && vistasChave.has(k)) continue
    vistas.add(rota)
    if (k) vistasChave.add(k)

    erros = []
    await irPara(page, rota)
    const info = await page.evaluate(() => {
      const main = document.querySelector('main')
      const texto = main?.innerText ?? ''
      const ruim = texto.match(/.{0,30}\b(NaN|undefined|Infinity)\b.{0,30}/)
      return {
        larguraDoc: document.documentElement.scrollWidth,
        larguraTela: window.innerWidth,
        tamanho: texto.length,
        ruim: ruim?.[0],
        naoEncontrada: /Etapa não encontrada|Página não encontrada/.test(texto),
      }
    })
    const onde = `#/${rota}`
    for (const e of erros) problemas.push(`${onde}: erro no console: ${e}`)
    if (info.larguraDoc > info.larguraTela + 1) problemas.push(`${onde}: sai da tela na horizontal (${info.larguraDoc} > ${info.larguraTela} px)`)
    if (info.tamanho < 80) problemas.push(`${onde}: página quase vazia`)
    if (info.ruim) problemas.push(`${onde}: texto com "${info.ruim}"`)
    if (info.naoEncontrada) problemas.push(`${onde}: "não encontrada"`)

    for (const l of await linksInternos(page)) if (!vistas.has(l)) fila.push(l)
  }

  console.log(`[${info.project.name}] ${vistas.size} páginas visitadas`)
  expect(vistas.size, 'o app deveria ter mais de 100 páginas ligadas a partir do Início').toBeGreaterThan(100)
  expect(problemas, problemas.join('\n')).toEqual([])
})

test('a busca do Início leva à página certa', async ({ page }) => {
  await page.goto('./')
  await page.locator('#busca-inicio').fill('barreira de campo 13 V')
  await page.getByRole('button', { name: 'Buscar', exact: true }).click()
  const primeiro = page.locator('a.pagina').first()
  await expect(primeiro).toHaveAttribute('href', '#/fieldbus/barreiras')
  await primeiro.click()
  await expect(page.locator('h1')).toContainText('barreira de campo')
})

test('o progresso conta as abas práticas', async ({ page }) => {
  await page.goto('./#/fieldbus/barreiras')
  await page.waitForFunction(() => !document.querySelector('.carregando'))
  await page.goto('./#/comunicadores/resistor')
  await page.waitForFunction(() => !document.querySelector('.carregando'))
  await page.goto('./#/progresso')
  await expect(page.getByText(/1 de \d+ seções lidas/)).toBeVisible()
  await expect(page.getByText(/1 de \d+ lições lidas/)).toBeVisible()
  await page.goto('./')
  await expect(page.locator('a.continuar')).toContainText('Quando o resistor de 250 Ω é necessário')
})
