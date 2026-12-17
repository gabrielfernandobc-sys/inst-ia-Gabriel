// Motor de busca do tira-dúvidas: roda no aparelho, sem servidor e sem chave de API.
// Procura em três lugares: perguntas frequentes, glossário e as páginas do app (módulos, lições, práticas, cálculos,
// Fieldbus, Comunicadores e Simulações; ver paginas.ts).
import { normalizar, palavras } from '../../lib/texto'
import { TERMOS, type Termo } from '../glossario/termos'
import { paginasDoApp, type PaginaApp } from './paginas'
import { FAQ, type Faq } from './perguntas'

export interface Resultado {
  faqs: Faq[]
  termos: Termo[]
  paginas: PaginaApp[]
}

/** Quantas páginas do app mostrar no máximo. */
const MAX_PAGINAS = 6

/** Uma palavra da pergunta "bate" com uma palavra-chave se uma começa pela outra (mín. 3 letras). */
function bate(p: string, alvo: string): boolean {
  if (p === alvo) return true
  if (p.length < 3 || alvo.length < 3) return false
  return alvo.startsWith(p) || p.startsWith(alvo)
}

/** Quantas palavras da pergunta precisam aparecer: todas com uma ou duas, pelo menos metade numa pergunta longa. */
function minimoAchadas(ps: string[]): number {
  return ps.length <= 2 ? ps.length : Math.ceil(ps.length / 2)
}

function pontosFaq(f: Faq, ps: string[]): number {
  const chaves = f.chaves.flatMap(palavras)
  const perg = palavras(f.pergunta)
  const resp = palavras(f.resposta)
  let s = 0
  let achadas = 0
  for (const p of ps) {
    if (chaves.some((c) => bate(p, c))) s += 3
    else if (perg.some((c) => bate(p, c))) s += 2
    else if (resp.some((c) => bate(p, c))) s += 0.5
    else continue
    achadas++
  }
  // Uma palavra solta ("campo") não basta para trazer uma resposta sobre outro assunto.
  return achadas >= minimoAchadas(ps) ? s : 0
}

function pontosTermo(t: Termo, ps: string[], qNorm: string): number {
  // "RTD / Pt100" vale como dois nomes: basta um deles aparecer inteiro na pergunta.
  let parcial = 0
  for (const alt of t.termo.split('/')) {
    const nome = palavras(alt)
    if (nome.length && nome.every((n) => ps.some((p) => bate(p, n)))) return 10 + nome.length
    // Parte do nome ("barreira" acha "Barreira de campo"): só palavras com 4+ letras, para não pegar siglas soltas.
    parcial = Math.max(parcial, nome.filter((n) => n.length >= 4 && ps.some((p) => bate(p, n))).length)
  }
  const sigla = normalizar(t.termo).replace(/[^a-z0-9]/g, '')
  if (sigla.length >= 2 && qNorm.split(/[^a-z0-9]+/).includes(sigla)) return 9
  const ext = palavras(t.extenso ?? '')
  const extHits = ext.filter((e) => ps.some((p) => bate(p, e))).length
  if (ext.length && extHits === ext.length) return 6
  // Numa pergunta longa, uma palavra solta do nome é pouco: exige duas.
  return parcial >= (ps.length <= 2 ? 1 : 2) ? 3 + parcial : 0
}

interface PaginaIndexada {
  p: PaginaApp
  titulo: string[]
  tituloNorm: string
  chaves: string[]
  resumo: string[]
}

let indexadas: PaginaIndexada[] | undefined

function paginasIndexadas(): PaginaIndexada[] {
  return (indexadas ??= paginasDoApp().map((p) => ({
    p,
    titulo: palavras(p.titulo),
    tituloNorm: normalizar(p.titulo),
    chaves: palavras(`${p.onde} ${p.chaves}`),
    resumo: palavras(p.resumo),
  })))
}

/**
 * Como `bate`, mais exigente, porque as páginas têm muito texto: palavra de até 3 letras só vale inteira
 * ("SIL" não acha "silicone", "LAS" não acha "laser") e a palavra da pergunta só pode passar a da página por
 * um final curto ("transmissores" acha "transmissor"; "selante" não acha "sel").
 */
function batePagina(p: string, alvo: string): boolean {
  if (p === alvo) return true
  if (p.length <= 3 || alvo.length <= 3) return false
  if (alvo.startsWith(p)) return true
  return p.startsWith(alvo) && p.length - alvo.length <= 3
}

function pontosPagina(x: PaginaIndexada, ps: string[], qNorm: string): number {
  let s = 0
  let achadas = 0
  for (const p of ps) {
    if (x.titulo.some((c) => batePagina(p, c))) s += 3
    else if (x.chaves.some((c) => batePagina(p, c)) || x.resumo.some((c) => batePagina(p, c))) s += 1.5
    else continue
    achadas++
  }
  if (achadas < minimoAchadas(ps)) return 0
  // A frase inteira no título ("placa de orifício") vale mais.
  if (qNorm.length >= 4 && x.tituloNorm.includes(qNorm)) s += 2
  return s
}

export function buscar(pergunta: string): Resultado {
  const ps = palavras(pergunta)
  if (!ps.length) return { faqs: [], termos: [], paginas: [] }
  const qNorm = normalizar(pergunta).trim()

  const faqs = FAQ.map((f) => ({ f, s: pontosFaq(f, ps) }))
    .filter((x) => x.s >= Math.min(3, ps.length * 2))
    .sort((a, b) => b.s - a.s)
  const melhor = faqs[0]?.s ?? 0
  const faqsOk = faqs.filter((x) => x.s >= melhor * 0.6).slice(0, 3).map((x) => x.f)

  const termos = TERMOS.map((t) => ({ t, s: pontosTermo(t, ps, qNorm) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((x) => x.t)

  // sort é estável: no empate vale a ordem do índice (módulos e abas antes das lições e cálculos).
  const paginas = paginasIndexadas()
    .map((x) => ({ p: x.p, s: pontosPagina(x, ps, qNorm) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
  const topo = paginas[0]?.s ?? 0
  const paginasOk = paginas
    .filter((x) => x.s >= topo * 0.6)
    .slice(0, MAX_PAGINAS)
    .map((x) => x.p)

  return { faqs: faqsOk, termos, paginas: paginasOk }
}

/** Texto pronto para colar num assistente de IA, com contexto de instrumentação de refinaria. */
export function promptIa(pergunta: string): string {
  return [
    'Sou da área de instrumentação industrial em refinaria de petróleo (nível técnico).',
    'Responda em português do Brasil, de forma didática e objetiva, com um exemplo de campo.',
    'Quando citar normas (ISA, IEC 61511, API, NR-10, NR-13, Petrobras N-), explique com suas palavras e indique que devo conferir a edição vigente.',
    '',
    `Minha dúvida: ${pergunta.trim()}`,
  ].join('\n')
}
