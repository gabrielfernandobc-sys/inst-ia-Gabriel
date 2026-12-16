// Montagem de uma rodada de perguntas: parte vem do banco fixo (as vistas há mais tempo
// primeiro) e parte é gerada na hora pelos modelos com variáveis.
import type { GeradorPergunta, Pergunta } from '../../conteudo/tipos'
import type { Sorteio } from './sorteio'

/**
 * Ordena para não repetir: primeiro o que nunca foi visto, depois o visto há mais tempo.
 * Empates ficam em ordem sorteada.
 */
export function priorizar<T>(itens: readonly T[], chave: (x: T) => string, vistas: readonly string[], s: Sorteio): T[] {
  const ultima = new Map<string, number>()
  vistas.forEach((id, i) => ultima.set(id, i))
  // sort é estável: dentro do mesmo "há quanto tempo", vale a ordem embaralhada
  return s.embaralhar(itens).sort((a, b) => (ultima.get(chave(a)) ?? -1) - (ultima.get(chave(b)) ?? -1))
}

let contador = 0

/** Chama o gerador e devolve uma Pergunta completa (id único, lição, marca de gerada). */
export function gerarPergunta(g: GeradorPergunta, s: Sorteio): Pergunta | undefined {
  try {
    const p = g.gerar(s)
    return { ...p, id: `${g.id}#${++contador}`, licao: g.licao, gerada: true, modelo: g.id }
  } catch (erro) {
    // Um modelo com defeito não pode travar o quiz: pula e segue com os outros.
    console.error(`Gerador de pergunta "${g.id}" falhou`, erro)
    return undefined
  }
}

/** Identificador de uma pergunta no histórico de vistas. */
export const modeloDe = (p: Pergunta) => p.modelo ?? p.id

export interface OpcoesRodada {
  fixas: readonly Pergunta[]
  geradores?: readonly GeradorPergunta[]
  /** Tamanho da rodada. */
  total: number
  /** Quantas perguntas geradas incluir, se houver modelos (o resto vem do banco fixo). */
  geradas: number
  /** Modelos já vistos, do mais antigo para o mais recente. */
  vistas: readonly string[]
  sorteio: Sorteio
}

export function montarRodada(o: OpcoesRodada): Pergunta[] {
  const geradores = priorizar(o.geradores ?? [], (g) => g.id, o.vistas, o.sorteio)
  const fixas = priorizar(o.fixas, modeloDe, o.vistas, o.sorteio)
  const alvo = Math.min(o.geradas, geradores.length, o.total)
  const nFixas = Math.min(o.total - alvo, fixas.length)
  // Banco fixo curto: completa a rodada com mais modelos gerados, se houver.
  const nGeradas = Math.min(geradores.length, o.total - nFixas)
  const geradas = geradores
    .slice(0, nGeradas)
    .map((g) => gerarPergunta(g, o.sorteio))
    .filter((p): p is Pergunta => p !== undefined)
  return o.sorteio.embaralhar([...fixas.slice(0, nFixas), ...geradas])
}

/**
 * Só perguntas geradas: percorre os modelos (os vistos há mais tempo primeiro) e, se houver
 * poucos modelos, usa o mesmo mais de uma vez com outros valores. Não repete enunciado.
 */
export function gerarVarias(geradores: readonly GeradorPergunta[], quantidade: number, vistas: readonly string[], s: Sorteio): Pergunta[] {
  const ordem = priorizar(geradores, (g) => g.id, vistas, s)
  const saida: Pergunta[] = []
  for (let tentativa = 0; ordem.length && saida.length < quantidade && tentativa < quantidade * 4; tentativa++) {
    const p = gerarPergunta(ordem[tentativa % ordem.length], s)
    if (p && !saida.some((x) => x.enunciado === p.enunciado)) saida.push(p)
  }
  return saida
}
