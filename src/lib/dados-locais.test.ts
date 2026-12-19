// A política de privacidade lista o que o app guarda no aparelho (DADOS_LOCAIS). Este teste procura no código todas
// as chaves do localStorage e falha se alguma não estiver na lista, para a política não ficar desatualizada.
import { describe, expect, test } from 'vitest'
import { DADOS_LOCAIS, PREFIXO, apagarDados, chavesGuardadas, dadoDaChave, exportarDados } from './dados-locais'

/** Todo o código do app (src), como texto. */
const CODIGO = import.meta.glob(['../**/*.ts', '../**/*.svelte', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

class Memoria implements Storage {
  private m = new Map<string, string>()
  get length() {
    return this.m.size
  }
  clear() {
    this.m.clear()
  }
  getItem(k: string) {
    return this.m.get(k) ?? null
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null
  }
  removeItem(k: string) {
    this.m.delete(k)
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v))
  }
}

describe('dados guardados no aparelho', () => {
  test('toda chave do app usada no código está na política de privacidade', () => {
    const usadas = new Set<string>()
    for (const texto of Object.values(CODIGO)) {
      for (const m of texto.matchAll(/['"`](instrumentacao:[a-z0-9-]+:v\d+)['"`]/g)) usadas.add(m[1])
    }
    const listadas = new Set(DADOS_LOCAIS.map((d) => d.chave))
    expect([...usadas].filter((k) => !listadas.has(k))).toEqual([])
    expect(usadas.size).toBeGreaterThanOrEqual(5)
  })

  test('exporta e apaga só o que é do app', () => {
    const s = new Memoria()
    s.setItem('instrumentacao:progresso:v1', '{"versao":1}')
    s.setItem('instrumentacao:calculos:v1', 'texto solto')
    s.setItem('outro-site', 'x')
    expect(chavesGuardadas(s)).toEqual(['instrumentacao:calculos:v1', 'instrumentacao:progresso:v1'])
    const e = exportarDados(s, new Date('2026-12-17T12:00:00Z'))
    expect(e.dados).toEqual({ 'instrumentacao:calculos:v1': 'texto solto', 'instrumentacao:progresso:v1': { versao: 1 } })
    expect(apagarDados(s)).toBe(2)
    expect(s.length).toBe(1)
    expect(s.getItem('outro-site')).toBe('x')
    expect(PREFIXO).toBe('instrumentacao:')
  })

  test('o código de acesso da conta não vai no arquivo baixado, mas é apagado com o resto', () => {
    const s = new Memoria()
    s.setItem('instrumentacao:progresso:v1', '{"versao":1}')
    s.setItem('instrumentacao:sessao:v1', '{"access_token":"segredo"}')
    s.setItem('instrumentacao:sessao:v1-code-verifier', '"segredo"')
    expect(dadoDaChave('instrumentacao:sessao:v1-code-verifier')?.chave).toBe('instrumentacao:sessao:v1')
    expect(dadoDaChave('instrumentacao:sessaoextra:v1')).toBeUndefined()
    expect(Object.keys(exportarDados(s).dados)).toEqual(['instrumentacao:progresso:v1'])
    expect(apagarDados(s)).toBe(3)
  })
})
