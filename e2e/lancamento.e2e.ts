// Itens de lançamento: termo de aceite da primeira visita, páginas legais, rodapé, dados do aparelho (baixar e apagar),
// etiquetas de SEO e segurança no index.html e título da aba por página.
import { expect, test } from '@playwright/test'
import { readFileSync, readdirSync } from 'node:fs'
import { SITE } from '../src/lib/site.ts'
import { aceitarTermosAntes } from './apoio.ts'

const CHAVE_ACEITE = 'instrumentacao:aceite:v1'

test('o termo de aceite aparece na primeira visita, deixa ler os termos e some depois de aceito', async ({ page }) => {
  await page.goto('./')
  const janela = page.getByRole('dialog', { name: 'Antes de começar' })
  await expect(janela).toBeVisible()
  await expect(janela.getByRole('button', { name: 'Começar' })).toBeDisabled()

  // Ler os termos antes de aceitar: a janela vira uma barra no pé da página legal.
  await janela.getByRole('link', { name: 'Termos de uso' }).click()
  await expect(page.locator('h1')).toHaveText('Termos de uso')
  await expect(janela).toBeHidden()
  const barra = page.getByRole('region', { name: 'Para usar o app, aceite os termos' })
  await expect(barra).toBeVisible()
  await barra.getByRole('checkbox').check()
  await barra.getByRole('button', { name: 'Aceitar' }).click()
  await expect(barra).toBeHidden()

  const aceite = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), CHAVE_ACEITE)
  expect(aceite?.versao).toBeTruthy()
  await page.goto('./#/modulos')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('aceite direto pela janela', async ({ page }) => {
  await page.goto('./')
  const janela = page.getByRole('dialog', { name: 'Antes de começar' })
  await janela.getByRole('checkbox').check()
  await janela.getByRole('button', { name: 'Começar' }).click()
  await expect(janela).toBeHidden()
  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('rodapé leva às páginas legais e o título da aba acompanha a página', async ({ page }) => {
  await aceitarTermosAntes(page)
  await page.goto('./')
  await expect(page).toHaveTitle(/^Instrumentação Industrial: aprenda/)
  const rodape = page.getByRole('contentinfo')
  await expect(rodape).toContainText('Todos os direitos reservados')
  for (const [link, titulo] of [
    ['Termos de uso', 'Termos de uso'],
    ['Privacidade', 'Política de privacidade'],
    ['Direitos, normas e marcas', 'Direitos, normas e marcas'],
    ['Contato', 'Contato'],
  ]) {
    await rodape.getByRole('link', { name: link, exact: true }).click()
    await expect(page.locator('h1')).toHaveText(titulo)
    await expect(page).toHaveTitle(`${titulo} · Instrumentação Industrial`)
  }
})

test('privacidade: baixar e apagar os dados deste aparelho', async ({ page }) => {
  // Aceite gravado uma vez só (e não a cada carregamento), para ver o termo voltar depois de apagar tudo.
  await page.goto('./')
  await page.getByRole('dialog').getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Começar' }).click()
  await page.goto('./#/fieldbus/barreiras')
  await page.waitForFunction(() => !document.querySelector('.carregando'))
  await page.goto('./#/privacidade')
  await page.waitForFunction(() => !document.querySelector('.carregando'))
  await expect(page.getByRole('row', { name: /Progresso.*Guardado/ })).toBeVisible()

  const [arquivo] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Baixar meus dados (.json)' }).click()])
  const dados = JSON.parse(readFileSync(await arquivo.path(), 'utf8'))
  expect(Object.keys(dados.dados)).toContain('instrumentacao:progresso:v1')

  await page.getByRole('button', { name: 'Apagar tudo deste aparelho' }).click()
  await page.getByRole('button', { name: 'Sim, apagar tudo' }).click()
  // Depois de apagar, o app recomeça do zero: pede o aceite de novo e não guarda mais nada antigo.
  await expect(page.getByRole('region', { name: 'Para usar o app, aceite os termos' })).toBeVisible()
  const chaves = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('instrumentacao:')))
  expect(chaves.filter((k) => k !== 'instrumentacao:progresso:v1')).toEqual([])
})

test('index.html publicado tem SEO, prévia de compartilhamento e política de segurança', async () => {
  const html = readFileSync('dist/index.html', 'utf8')
  expect(html).not.toContain('__SITE_')
  expect(html).not.toContain('__JSON_LD__')
  expect(html).toMatch(/<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';/)
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/[^"]+\/" \/>/)
  expect(html).toMatch(/<meta property="og:image" content="https:\/\/[^"]+\/og-imagem\.png" \/>/)
  const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])
  expect(jsonLd['@type']).toBe('WebApplication')
  expect(jsonLd.isAccessibleForFree).toBe(true)
  // Nenhum script embutido na página: a CSP bloquearia, e é por isso que ela pode ser tão restrita.
  expect(html.match(/<script(?![^>]*(src=|type="application\/ld\+json"))[^>]*>/g)).toBeNull()
  const licencas = readFileSync('dist/licencas-terceiros.txt', 'utf8')
  expect(licencas).toContain('svelte')
  expect(licencas).toContain('MIT')
})

test('build traz robots.txt contra robôs de treinamento de IA e cabeçalhos de segurança para a Cloudflare', async () => {
  const robots = readFileSync('dist/robots.txt', 'utf8')
  // Um grupo com os robôs de treinamento, bloqueados; o resto (buscadores) liberado.
  const [treino, resto] = robots.split(/\n\s*\n(?=User-agent: \*)/)
  for (const robo of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot']) expect(treino).toContain(`User-agent: ${robo}`)
  expect(treino).toMatch(/Disallow: \/\s*$/)
  expect(resto).toMatch(/User-agent: \*\s+Allow: \//)
  const html = readFileSync('dist/index.html', 'utf8')
  const cspMeta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)![1]
  const cabecalhos = readFileSync('dist/_headers', 'utf8')
  // A mesma CSP da página, mais o bloqueio de quadros, que só funciona por cabeçalho.
  expect(cabecalhos).toContain(`Content-Security-Policy: ${cspMeta}; frame-ancestors 'none'`)
  expect(cabecalhos).toContain('X-Frame-Options: DENY')
  expect(cabecalhos).toMatch(/assets\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/)
})

test('código publicado leva o aviso de autoria e não traz mapas do código-fonte', async () => {
  const arquivos = readdirSync('dist/assets')
  expect(arquivos.filter((f) => f.endsWith('.map'))).toEqual([])
  const codigo = arquivos.filter((f) => f.endsWith('.js'))
  expect(codigo.length).toBeGreaterThan(5)
  for (const f of codigo) {
    // No topo do arquivo (no principal, logo depois da lista de arquivos que o Vite põe na primeira linha).
    const inicio = readFileSync(`dist/assets/${f}`, 'utf8').slice(0, 6000)
    expect(inicio, f).toContain(`/*! ${SITE.nome} (${SITE.url}). © ${SITE.anoInicio} ${SITE.titular}. Todos os direitos reservados`)
  }
})
