// Conta opcional (login com o Google). Com SITE.conta vazio, nada dela aparece; ligada, aparece o cartão de login. Nos
// dois casos, quem não entra não baixa o código da conta, e ele fica fora do cache offline inicial. O login de ponta a
// ponta depende do Supabase e do Google de verdade: o passo a passo para testar está no README.
import { expect, test } from '@playwright/test'
import { readFileSync, readdirSync } from 'node:fs'
import { SITE, contaConfigurada } from '../src/lib/site.ts'
import { aceitarTermosAntes } from './apoio.ts'

const ligada = contaConfigurada()

test('quem não entra na conta não baixa o código dela', async ({ page }) => {
  await aceitarTermosAntes(page)
  const pedidos: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/assets/nuvem-')) pedidos.push(r.url())
  })

  await page.goto('./#/progresso')
  await expect(page.locator('h1')).toHaveText('Seu progresso')
  const cartao = page.getByRole('heading', { name: /Guarde seu progresso na nuvem/ })
  if (ligada) {
    await expect(cartao).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continuar com o Google' })).toBeEnabled()
  } else {
    await expect(cartao).toHaveCount(0)
  }
  await expect(page.locator('p.nota')).toContainText('Salvo só neste aparelho')

  // A política só fala da conta quando ela existe.
  await page.goto('./#/privacidade')
  await expect(page.locator('h1')).toHaveText('Política de privacidade')
  await expect(page.getByRole('heading', { name: /Conta Google \(opcional\)/ })).toHaveCount(ligada ? 1 : 0)
  await expect(page.getByRole('cell', { name: 'Sessão da conta' })).toHaveCount(ligada ? 1 : 0)

  expect(pedidos).toEqual([])
})

test('build: código da conta à parte, fora do cache offline inicial, e CSP de acordo com a configuração', async () => {
  const pedaco = readdirSync('dist/assets').find((f) => /^nuvem-[\w-]+\.js$/.test(f))
  expect(pedaco).toBeTruthy()
  const sw = readFileSync('dist/sw.js', 'utf8')
  expect(sw).not.toContain(`url:"assets/${pedaco}"`)
  expect(sw).toContain('instrumentacao-conta')

  const html = readFileSync('dist/index.html', 'utf8')
  const conexoes = html.match(/connect-src ([^;"]+)/)![1].trim()
  expect(conexoes).toBe(ligada ? `'self' ${new URL(SITE.conta.supabaseUrl).origin}` : "'self'")
})
