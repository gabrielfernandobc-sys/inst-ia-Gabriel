// Gerador a partir de um catálogo (normas, tipos de medidor, fases do ciclo de vida...):
// sorteia um item para perguntar e usa as respostas de outros itens como alternativas erradas.
import type { FiguraPergunta, GeradorPergunta } from '../../conteudo/tipos'
import { alternativasTexto } from './formato'
import type { Sorteio } from './sorteio'

export interface ConfigCatalogo<T> {
  id: string
  licao?: string
  itens: readonly T[]
  /** Quais itens podem virar pergunta (padrão: todos). Os outros só aparecem como alternativa errada. */
  perguntar?: (x: T) => boolean
  enunciado: (x: T, s: Sorteio) => string
  resposta: (x: T) => string
  explicacao: (x: T) => string
  /** Verdadeiro se `outro` não pode ser alternativa errada para `x` (resposta que também valeria). */
  conflita?: (x: T, outro: T) => boolean
  /** Alternativas erradas preferidas (ex.: do mesmo grupo, para a pergunta não ficar fácil demais). */
  parecido?: (x: T, outro: T) => boolean
  figura?: (x: T) => FiguraPergunta | undefined
  total?: number
}

export function geradorCatalogo<T>(c: ConfigCatalogo<T>): GeradorPergunta {
  return {
    id: c.id,
    licao: c.licao,
    gerar(s) {
      const candidatos = c.perguntar ? c.itens.filter(c.perguntar) : c.itens
      const x = s.item(candidatos)
      const outros = s.embaralhar(c.itens.filter((o) => o !== x && !c.conflita?.(x, o)))
      const preferidos = c.parecido ? outros.filter((o) => c.parecido!(x, o)) : []
      const resto = outros.filter((o) => !preferidos.includes(o))
      const alt = alternativasTexto(c.resposta(x), [...preferidos, ...resto].map(c.resposta), c.total ?? 4)
      return { enunciado: c.enunciado(x, s), figura: c.figura?.(x), ...alt, explicacao: c.explicacao(x) }
    },
  }
}

/** Junta dois ou mais geradores sob um id só: a cada pergunta, sorteia um deles (ex.: as duas direções de um catálogo). */
export function geradorAlternado(id: string, licao: string | undefined, opcoes: GeradorPergunta[]): GeradorPergunta {
  return { id, licao, gerar: (s) => s.item(opcoes).gerar(s) }
}

/** Um fato com as suas próprias alternativas erradas (para conteúdos que não formam um catálogo). */
export interface Fato {
  pergunta: string
  certa: string
  erradas: string[]
  explicacao: string
}

/** Sorteia um dos fatos a cada pergunta. */
export function geradorFatos(id: string, licao: string | undefined, fatos: readonly Fato[]): GeradorPergunta {
  return {
    id,
    licao,
    gerar(s) {
      const f = s.item(fatos)
      return { enunciado: f.pergunta, ...alternativasTexto(f.certa, s.embaralhar(f.erradas)), explicacao: f.explicacao }
    },
  }
}
