import { describe, expect, test } from 'vitest'
import { motivoAvisoCopia } from './oficial'
import { SITE, TERMOS, anosDireitos, contaConfigurada, dataPorExtenso } from './site'

describe('aviso de cópia não oficial', () => {
  test('endereço oficial e desenvolvimento não recebem aviso', () => {
    for (const host of [...SITE.hostsOficiais, 'localhost', '127.0.0.1', '[::1]', 'app.localhost']) {
      expect(motivoAvisoCopia(host, false), host).toBeNull()
    }
  })
  test('outro endereço recebe aviso, mesmo parecido com o oficial', () => {
    expect(motivoAvisoCopia('copia.example.com', false)).toBe('outro-endereco')
    expect(motivoAvisoCopia(`${SITE.hostsOficiais[0]}.example.com`, false)).toBe('outro-endereco')
    expect(motivoAvisoCopia('outro-usuario.github.io', false)).toBe('outro-endereco')
  })
  test('prévias de um projeto oficial da Cloudflare Pages valem como oficiais; outros projetos, não', () => {
    const hosts = ['instrumentacao.pages.dev']
    expect(motivoAvisoCopia('instrumentacao.pages.dev', false, hosts)).toBeNull()
    expect(motivoAvisoCopia('3f2a9c1e.instrumentacao.pages.dev', false, hosts)).toBeNull()
    expect(motivoAvisoCopia('copia-instrumentacao.pages.dev', false, hosts)).toBe('outro-endereco')
    expect(motivoAvisoCopia('instrumentacao.pages.dev.example.com', false, hosts)).toBe('outro-endereco')
    // Fora da Cloudflare Pages, subdomínio não conta.
    expect(motivoAvisoCopia('x.gabrielfernandobc-sys.github.io', false, ['gabrielfernandobc-sys.github.io'])).toBe('outro-endereco')
  })
  test('app dentro de um quadro (iframe) de outro site recebe aviso', () => {
    expect(motivoAvisoCopia(SITE.hostsOficiais[0], true)).toBe('dentro-de-outro-site')
  })
})

describe('dados do site', () => {
  test('endereço oficial termina com barra e é de um host oficial', () => {
    expect(SITE.url.endsWith('/')).toBe(true)
    expect((SITE.hostsOficiais as readonly string[]).includes(new URL(SITE.url).hostname)).toBe(true)
  })
  test('e-mail de contato, quando há, tem cara de e-mail', () => {
    if (SITE.contato) expect(SITE.contato).toMatch(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/)
  })
  test('vigência dos termos é uma data válida', () => {
    expect(TERMOS.vigencia).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(dataPorExtenso('2026-12-17')).toBe('17 de dezembro de 2026')
  })
  test('conta opcional: só liga com endereço https e chave, e então pede um novo aceite dos termos', () => {
    expect(contaConfigurada({ supabaseUrl: '', chavePublica: '' })).toBe(false)
    expect(contaConfigurada({ supabaseUrl: 'http://x.supabase.co', chavePublica: 'sb_publishable_x' })).toBe(false)
    expect(contaConfigurada({ supabaseUrl: 'https://x.supabase.co', chavePublica: '' })).toBe(false)
    expect(contaConfigurada({ supabaseUrl: 'https://x.supabase.co', chavePublica: 'sb_publishable_x' })).toBe(true)
    // A versão 1 dos termos é a sem conta: ligou a conta, suba TERMOS.versao para quem já aceitou ver a nova política.
    if (contaConfigurada()) expect(TERMOS.versao).not.toBe('1')
  })
  test('anos dos direitos autorais', () => {
    expect(anosDireitos(new Date(2026, 5, 1))).toBe('2026')
    expect(anosDireitos(new Date(2028, 0, 1))).toBe('2026–2028')
  })
})
