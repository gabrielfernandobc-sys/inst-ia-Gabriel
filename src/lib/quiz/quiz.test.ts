// Testes das perguntas geradas: cada modelo é rodado centenas de vezes com sementes diferentes
// e precisa sempre sair com enunciado, alternativas distintas, resposta válida e explicação.
import { describe, expect, it } from 'vitest'
import type { GeradorPergunta, Pergunta } from '../../conteudo/tipos'
import { alternativasNumero, cientifico, n, sig } from './formato'
import { gerarVarias, montarRodada, priorizar } from './montar'
import { criarSorteio } from './sorteio'
import { geradorMaParaValor, geradorValorParaMa, TRANSMISSORES } from './sinais'

const modulos = import.meta.glob<{ geradores: GeradorPergunta[] }>('../../conteudo/*/geradores.ts', { eager: true })
const abas = import.meta.glob<{ GERADORES: Record<string, GeradorPergunta[]> }>('../*/geradores.ts', { eager: true })

const grupos: [string, GeradorPergunta[]][] = [
  ...Object.entries(modulos).map(([caminho, m]): [string, GeradorPergunta[]] => [caminho.split('/')[3], m.geradores]),
  ...Object.entries(abas).map(([caminho, m]): [string, GeradorPergunta[]] => [caminho.split('/')[1], Object.values(m.GERADORES).flat()]),
]

const RUIM = /NaN|undefined|Infinity|null|\[object|—/

describe('modelos de pergunta', () => {
  it('existem geradores em todos os módulos e abas', () => {
    expect(grupos.length).toBeGreaterThanOrEqual(14)
  })

  for (const [grupo, geradores] of grupos) {
    describe(grupo, () => {
      it('ids únicos', () => {
        const ids = geradores.map((g) => g.id)
        expect(new Set(ids).size).toBe(ids.length)
      })
      for (const g of geradores) {
        it(`${g.id} gera perguntas válidas`, () => {
          const enunciados = new Set<string>()
          for (let semente = 1; semente <= 300; semente++) {
            const p = g.gerar(criarSorteio(semente))
            const onde = `${g.id} (semente ${semente}): ${p.enunciado}`
            expect(p.enunciado.length, onde).toBeGreaterThan(10)
            expect(p.enunciado, onde).not.toMatch(RUIM)
            expect(p.explicacao.length, onde).toBeGreaterThan(10)
            expect(p.explicacao, onde).not.toMatch(RUIM)
            expect(p.alternativas.length, onde).toBeGreaterThanOrEqual(3)
            expect(new Set(p.alternativas).size, `${onde} → ${p.alternativas.join(' | ')}`).toBe(p.alternativas.length)
            for (const a of p.alternativas) {
              expect(a.trim().length, onde).toBeGreaterThan(0)
              expect(a, onde).not.toMatch(RUIM)
            }
            expect(p.correta, onde).toBeGreaterThanOrEqual(0)
            expect(p.correta, onde).toBeLessThan(p.alternativas.length)
            enunciados.add(`${p.enunciado}|${p.alternativas[p.correta]}|${JSON.stringify(p.figura?.props ?? {})}`)
          }
          // o objetivo é variar: o mesmo modelo precisa produzir perguntas diferentes (enunciado, figura ou resposta)
          expect(enunciados.size, g.id).toBeGreaterThanOrEqual(3)
        })
      }
    })
  }
})

describe('seções das abas têm modelos', async () => {
  const { PERGUNTAS } = await import('../fieldbus/perguntas')
  const { VERIFICACAO } = await import('../comunicadores/verificacao')
  const fb = abas['../fieldbus/geradores.ts'].GERADORES
  const com = abas['../comunicadores/geradores.ts'].GERADORES
  it('cada seção do Fieldbus com perguntas fixas tem modelos', () => {
    for (const k of Object.keys(PERGUNTAS)) expect(fb[k]?.length ?? 0, k).toBeGreaterThan(0)
  })
  it('cada lição dos Comunicadores com perguntas fixas tem modelos', () => {
    for (const k of Object.keys(VERIFICACAO)) expect(com[k]?.length ?? 0, k).toBeGreaterThan(0)
  })
})

describe('lições dos geradores existem', async () => {
  const { carregarConteudo } = await import('../../conteudo')
  for (const [caminho, m] of Object.entries(modulos)) {
    const id = caminho.split('/')[3]
    it(id, async () => {
      const c = await carregarConteudo(id)
      expect(c, id).toBeDefined()
      const licoes = new Set(c!.licoes.map((l) => l.id))
      for (const g of m.geradores) expect(licoes.has(g.licao ?? ''), `${g.id} → ${g.licao}`).toBe(true)
      // toda lição ganha pelo menos um modelo para o "Verifique o que entendeu" ter perguntas novas
      for (const l of licoes) expect(m.geradores.some((g) => g.licao === l), `lição ${l} sem gerador`).toBe(true)
      // e o quiz do módulo usa esses modelos
      expect(c!.quiz?.geradores?.length, id).toBe(m.geradores.length)
    })
  }
})

describe('formato', () => {
  it('números no padrão brasileiro', () => {
    expect(n(12.5, 2)).toBe('12,50')
    expect(n(1234.5, 1)).toBe('1.234,5')
    expect(n(-0.001, 1)).toBe('0,0')
    expect(sig(0.012345)).toBe('0,0123')
    expect(sig(138.506)).toBe('139')
    expect(cientifico(0.0004)).toBe('4 × 10⁻⁴')
    expect(cientifico(0.001)).toBe('10⁻³')
  })
  it('alternativas numéricas nunca repetem', () => {
    const a = alternativasNumero(50, [50, 50, 50], (v) => `${n(v)} %`)
    expect(a.alternativas).toHaveLength(4)
    expect(new Set(a.alternativas).size).toBe(4)
    expect(a.alternativas[a.correta]).toBe('50 %')
    const z = alternativasNumero(0, [0, 0], (v) => n(v, 1))
    expect(new Set(z.alternativas).size).toBe(4)
  })
})

describe('sinal 4–20 mA', () => {
  const num = (t: string) => Number(t.split(' ')[0].replace(/\./g, '').replace(',', '.'))
  it('corrente para valor confere com a conta', () => {
    const g = geradorMaParaValor('t', undefined, [TRANSMISSORES.pressao])
    for (let semente = 1; semente <= 200; semente++) {
      const p = g.gerar(criarSorteio(semente))
      const [, lrv, urv, ma] = p.enunciado.match(/de (-?[\d.,]+) a (-?[\d.,]+) bar .* é ([\d,]+) mA/)!
      const esperado = num(lrv) + ((num(ma) - 4) / 16) * (num(urv) - num(lrv))
      expect(num(p.alternativas[p.correta]), p.enunciado).toBeCloseTo(esperado, 2)
    }
  })
  it('valor para corrente confere com a conta', () => {
    const g = geradorValorParaMa('t', undefined, [TRANSMISSORES.temperatura])
    for (let semente = 1; semente <= 200; semente++) {
      const p = g.gerar(criarSorteio(semente))
      const [, lrv, urv, pv] = p.enunciado.match(/de (-?[\d.,]+) a (-?[\d.,]+) °C\. Com a temperatura em (-?[\d.,]+) °C/)!
      const esperado = 4 + (16 * (num(pv) - num(lrv))) / (num(urv) - num(lrv))
      expect(num(p.alternativas[p.correta]), p.enunciado).toBeCloseTo(esperado, 2)
    }
  })
})

describe('montagem da rodada', () => {
  const fixa = (id: string): Pergunta => ({ id, enunciado: id, alternativas: ['a', 'b'], correta: 0, explicacao: '' })
  const gerador = (id: string): GeradorPergunta => ({
    id,
    gerar: (s) => ({ enunciado: `${id} ${s.inteiro(1, 1e6)}`, alternativas: ['a', 'b'], correta: 0, explicacao: '' }),
  })
  const banco = Array.from({ length: 12 }, (_, i) => fixa(`f${i}`))
  const modelos = Array.from({ length: 6 }, (_, i) => gerador(`g${i}`))

  it('mistura metade gerada e metade do banco', () => {
    const r = montarRodada({ fixas: banco, geradores: modelos, total: 10, geradas: 5, vistas: [], sorteio: criarSorteio(1) })
    expect(r).toHaveLength(10)
    expect(r.filter((p) => p.gerada)).toHaveLength(5)
    expect(new Set(r.map((p) => p.id)).size).toBe(10)
  })

  it('prefere o que não foi visto e dá a volta no banco antes de repetir', () => {
    const vistas: string[] = []
    const contagem = new Map<string, number>()
    for (let rodada = 0; rodada < 4; rodada++) {
      const r = montarRodada({ fixas: banco, geradores: modelos, total: 10, geradas: 5, vistas, sorteio: criarSorteio(rodada + 7) })
      for (const p of r) {
        const m = p.modelo ?? p.id
        const i = vistas.indexOf(m)
        if (i >= 0) vistas.splice(i, 1)
        vistas.push(m)
        contagem.set(m, (contagem.get(m) ?? 0) + 1)
      }
      if (rodada === 1) {
        // depois de duas rodadas (10 fixas), as 12 fixas apareceram no máximo uma vez, exceto se o banco acabou
        const fixasVistas = banco.filter((f) => contagem.has(f.id))
        expect(fixasVistas.length).toBe(10)
      }
    }
    const usos = banco.map((f) => contagem.get(f.id) ?? 0)
    expect(Math.max(...usos) - Math.min(...usos)).toBeLessThanOrEqual(1)
  })

  it('sem geradores, a rodada vem só do banco (como antes)', () => {
    const r = montarRodada({ fixas: banco, total: 10, geradas: 5, vistas: [], sorteio: criarSorteio(3) })
    expect(r).toHaveLength(10)
    expect(r.every((p) => !p.gerada)).toBe(true)
  })

  it('banco curto é completado com geradas', () => {
    const r = montarRodada({ fixas: banco.slice(0, 2), geradores: modelos, total: 6, geradas: 2, vistas: [], sorteio: criarSorteio(4) })
    expect(r).toHaveLength(6)
    expect(r.filter((p) => p.gerada)).toHaveLength(4)
  })

  it('priorizar põe os nunca vistos na frente', () => {
    const r = priorizar(['a', 'b', 'c', 'd'], (x) => x, ['c', 'a'], criarSorteio(5))
    expect(r.slice(0, 2).sort()).toEqual(['b', 'd'])
    expect(r.slice(2)).toEqual(['c', 'a'])
  })

  it('gerarVarias repete modelo quando há poucos, sem repetir enunciado', () => {
    const r = gerarVarias([modelos[0]], 3, [], criarSorteio(6))
    expect(r).toHaveLength(3)
    expect(new Set(r.map((p) => p.enunciado)).size).toBe(3)
  })
})
