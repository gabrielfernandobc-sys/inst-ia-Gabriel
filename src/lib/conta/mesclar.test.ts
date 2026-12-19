import { describe, expect, test } from 'vitest'
import type { Progresso } from '../progresso.svelte'
import {
  CHAVE_PERGUNTAS,
  CHAVE_PROGRESSO,
  CHAVE_SIMULACOES,
  chavesDaNuvem,
  mesclarPerguntas,
  mesclarProgresso,
  mesclarSimulacoes,
  mesclarTudo,
} from './mesclar'
import { sincronizarCom, type Nuvem } from './sincronia'
import type { DadosNuvem } from './mesclar'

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

const celular: Progresso = {
  versao: 1,
  modulos: {
    pressao: { visitadoEm: '2026-12-10T10:00:00.000Z', licoesConcluidas: ['principios'], quizzes: { final: 60 } },
    vazao: { visitadoEm: '2026-12-12T10:00:00.000Z', licoesConcluidas: [], quizzes: {} },
  },
  ultimoModulo: 'vazao',
  diasEstudados: ['2026-12-10', '2026-12-12'],
  abas: { fieldbus: [''], calculos: ['pressao-coluna'] },
  ultimaPagina: { caminho: 'modulo/vazao', titulo: 'Vazão', onde: 'Módulo', em: '2026-12-12T10:00:00.000Z' },
}

const computador: Progresso = {
  versao: 1,
  modulos: {
    pressao: { visitadoEm: '2026-12-11T10:00:00.000Z', licoesConcluidas: ['transmissores'], quizzes: { final: 90, rapido: 40 } },
    nivel: { visitadoEm: '2026-12-13T10:00:00.000Z', licoesConcluidas: ['radar'], quizzes: {} },
  },
  ultimoModulo: 'nivel',
  diasEstudados: ['2026-12-11', '2026-12-13', '2026-12-10'],
  abas: { fieldbus: ['blocos'], simulacoes: ['exemplo:vazao'] },
  ultimaPagina: { caminho: 'fieldbus/blocos', titulo: 'Blocos', onde: 'Fieldbus', em: '2026-12-13T10:00:00.000Z' },
}

describe('juntar o progresso de dois aparelhos', () => {
  test('nada se perde: lições, notas, dias e abas dos dois lados', () => {
    const p = mesclarProgresso(celular, computador)!
    expect(p.modulos.pressao.licoesConcluidas.sort()).toEqual(['principios', 'transmissores'])
    expect(p.modulos.pressao.quizzes).toEqual({ final: 90, rapido: 40 })
    expect(p.modulos.pressao.visitadoEm).toBe('2026-12-11T10:00:00.000Z')
    expect(Object.keys(p.modulos).sort()).toEqual(['nivel', 'pressao', 'vazao'])
    expect(p.diasEstudados).toEqual(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'])
    expect(p.abas.fieldbus!.sort()).toEqual(['', 'blocos'])
    expect(p.abas.calculos).toEqual(['pressao-coluna'])
    expect(p.abas.simulacoes).toEqual(['exemplo:vazao'])
  })

  test('"continuar de onde parou" vem do aparelho que estudou por último', () => {
    const p = mesclarProgresso(celular, computador)!
    expect(p.ultimoModulo).toBe('nivel')
    expect(p.ultimaPagina?.caminho).toBe('fieldbus/blocos')
    expect(mesclarProgresso(computador, celular)!.ultimaPagina?.caminho).toBe('fieldbus/blocos')
  })

  test('é a mesma junção nos dois sentidos e repetir não muda nada', () => {
    const ab = mesclarProgresso(celular, computador)!
    const ba = mesclarProgresso(computador, celular)!
    // Compara sem depender da ordem das listas nem das chaves dos objetos.
    const ordenar = (p: Progresso) =>
      JSON.stringify(p, (_k, v) =>
        Array.isArray(v)
          ? [...v].sort()
          : v && typeof v === 'object'
            ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x.localeCompare(y)))
            : v,
      )
    expect(ordenar(ab)).toBe(ordenar(ba))
    expect(mesclarProgresso(ab, ab)).toEqual(ab)
  })

  test('um lado vazio ou corrompido fica com o outro', () => {
    expect(mesclarProgresso(celular, undefined)).toBe(celular)
    expect(mesclarProgresso(undefined, computador)).toBe(computador)
    expect(mesclarProgresso({ versao: 7 }, computador)).toBe(computador)
    expect(mesclarProgresso('lixo', null)).toBeUndefined()
  })
})

describe('simulações e perguntas vistas', () => {
  test('desafios vencidos se somam; diagrama dos dois lados fica com o deste aparelho', () => {
    const s = mesclarSimulacoes(
      { livre: { pecas: ['daqui'] }, desafios: { d1: 'daqui' }, concluidos: ['d1'] },
      { livre: { pecas: ['de-la'] }, desafios: { d1: 'de-la', d2: 'de-la' }, concluidos: ['d2'] },
    )!
    expect(s.livre).toEqual({ pecas: ['daqui'] })
    expect(s.desafios).toEqual({ d1: 'daqui', d2: 'de-la' })
    expect(s.concluidos.sort()).toEqual(['d1', 'd2'])
    expect(mesclarSimulacoes(undefined, { desafios: {}, concluidos: ['d3'], livre: 'x' })).toEqual({ desafios: {}, concluidos: ['d3'], livre: 'x' })
  })

  test('perguntas: o que só a conta tem vem antes, o deste aparelho depois, sem repetir', () => {
    const p = mesclarPerguntas({ pressao: ['a', 'b'] }, { pressao: ['c', 'a'], vazao: ['x'] })!
    expect(p.pressao).toEqual(['c', 'a', 'b'])
    expect(p.vazao).toEqual(['x'])
    const muitas = Array.from({ length: 400 }, (_, i) => `q${i}`)
    expect(mesclarPerguntas({ g: muitas }, {})!.g).toHaveLength(300)
  })
})

describe('dados da conta', () => {
  test('só aceita o formato conhecido', () => {
    expect(chavesDaNuvem(null)).toEqual({})
    expect(chavesDaNuvem({ versao: 2, chaves: { a: 1 } })).toEqual({})
    expect(chavesDaNuvem({ versao: 1, chaves: { [CHAVE_PROGRESSO]: celular } })).toEqual({ [CHAVE_PROGRESSO]: celular })
  })
  test('chave sem dado nos dois lados não aparece', () => {
    expect(mesclarTudo({}, {})).toEqual({})
    expect(Object.keys(mesclarTudo({ [CHAVE_PERGUNTAS]: { g: ['a'] } }, {}))).toEqual([CHAVE_PERGUNTAS])
  })
})

describe('rodada de sincronização', () => {
  function nuvemDeMentira(inicial: unknown) {
    const n = { dados: inicial as unknown, gravacoes: 0, leituras: 0 }
    const nuvem: Nuvem = {
      async ler() {
        n.leituras++
        return n.dados
      },
      async gravar(d: DadosNuvem) {
        n.gravacoes++
        n.dados = JSON.parse(JSON.stringify(d))
      },
    }
    return { n, nuvem }
  }

  test('primeiro login num aparelho novo traz tudo da conta', async () => {
    const aparelho = new Memoria()
    aparelho.setItem('instrumentacao:calculos:v1', '{"x":1}')
    const { n, nuvem } = nuvemDeMentira({ versao: 1, chaves: { [CHAVE_PROGRESSO]: computador, [CHAVE_SIMULACOES]: { desafios: {}, concluidos: ['d1'] } } })
    const r = await sincronizarCom(nuvem, aparelho)
    expect(JSON.parse(aparelho.getItem(CHAVE_PROGRESSO)!)).toEqual(computador)
    expect(r.mudaramAqui.sort()).toEqual([CHAVE_PROGRESSO, CHAVE_SIMULACOES])
    // As calculadoras ficam só no aparelho: não vão para a conta.
    expect(Object.keys((n.dados as DadosNuvem).chaves)).not.toContain('instrumentacao:calculos:v1')
  })

  test('aparelho e conta com progresso diferente terminam iguais, com a junção', async () => {
    const aparelho = new Memoria()
    aparelho.setItem(CHAVE_PROGRESSO, JSON.stringify(celular))
    const { n, nuvem } = nuvemDeMentira({ versao: 1, chaves: { [CHAVE_PROGRESSO]: computador } })
    await sincronizarCom(nuvem, aparelho)
    const naConta = (n.dados as DadosNuvem).chaves[CHAVE_PROGRESSO]
    expect(JSON.parse(aparelho.getItem(CHAVE_PROGRESSO)!)).toEqual(naConta)
    expect((naConta as Progresso).modulos.pressao.quizzes.final).toBe(90)
  })

  test('zerar o progresso substitui o da conta, sem trazer o antigo de volta', async () => {
    const aparelho = new Memoria()
    const zerado: Progresso = { versao: 1, modulos: {}, diasEstudados: [], abas: {} }
    aparelho.setItem(CHAVE_PROGRESSO, JSON.stringify(zerado))
    const { n, nuvem } = nuvemDeMentira({ versao: 1, chaves: { [CHAVE_PROGRESSO]: computador } })
    await sincronizarCom(nuvem, aparelho, true)
    expect(n.leituras).toBe(0)
    expect((n.dados as DadosNuvem).chaves[CHAVE_PROGRESSO]).toEqual(zerado)
    expect(JSON.parse(aparelho.getItem(CHAVE_PROGRESSO)!)).toEqual(zerado)
  })

  test('rodada sem nada novo não grava a conta de novo', async () => {
    const aparelho = new Memoria()
    aparelho.setItem(CHAVE_PROGRESSO, JSON.stringify(celular))
    const { n, nuvem } = nuvemDeMentira({ versao: 1, chaves: { [CHAVE_PROGRESSO]: computador } })
    expect((await sincronizarCom(nuvem, aparelho)).gravouNaConta).toBe(true)
    const r = await sincronizarCom(nuvem, aparelho)
    expect(r.gravouNaConta).toBe(false)
    expect(r.mudaramAqui).toEqual([])
    expect(n.gravacoes).toBe(1)
    // Nada no aparelho nem na conta: nada a gravar.
    const vazio = nuvemDeMentira(null)
    expect((await sincronizarCom(vazio.nuvem, new Memoria())).gravouNaConta).toBe(false)
    expect(vazio.n.gravacoes).toBe(0)
  })

  test('sem nada na conta, ela recebe o que está no aparelho', async () => {
    const aparelho = new Memoria()
    aparelho.setItem(CHAVE_PROGRESSO, JSON.stringify(celular))
    const { n, nuvem } = nuvemDeMentira(null)
    const r = await sincronizarCom(nuvem, aparelho)
    expect(r.mudaramAqui).toEqual([])
    expect((n.dados as DadosNuvem).chaves[CHAVE_PROGRESSO]).toEqual(celular)
  })
})
