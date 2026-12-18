// Apoio aos testes de tela.
import type { Page } from '@playwright/test'
import { TERMOS } from '../src/lib/site.ts'

/** Grava o aceite dos termos em vigor antes de o app abrir, como se a pessoa já tivesse aceitado. */
export async function aceitarTermosAntes(page: Page) {
  await page.addInitScript((versao) => {
    localStorage.setItem('instrumentacao:aceite:v1', JSON.stringify({ versao, em: '2026-12-17T12:00:00.000Z' }))
  }, TERMOS.versao)
}
