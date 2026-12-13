// Motor de busca do tira-dúvidas: roda no aparelho, sem servidor e sem chave de API.
import { MODULOS, type Modulo } from '../../lib/modulos'
import { normalizar, palavras } from '../../lib/texto'
import { TERMOS, type Termo } from '../glossario/termos'
import { FAQ, type Faq } from './perguntas'

export interface Resultado {
  faqs: Faq[]
  termos: Termo[]
  modulos: Modulo[]
}

/** Uma palavra da pergunta "bate" com uma palavra-chave se uma começa pela outra (mín. 3 letras). */
function bate(p: string, alvo: string): boolean {
  if (p === alvo) return true
  if (p.length < 3 || alvo.length < 3) return false
  return alvo.startsWith(p) || p.startsWith(alvo)
}

function pontosFaq(f: Faq, ps: string[]): number {
  const chaves = f.chaves.flatMap(palavras)
  const perg = palavras(f.pergunta)
  const resp = palavras(f.resposta)
  let s = 0
  for (const p of ps) {
    if (chaves.some((c) => bate(p, c))) s += 3
    else if (perg.some((c) => bate(p, c))) s += 2
    else if (resp.some((c) => bate(p, c))) s += 0.5
  }
  return s
}

function pontosTermo(t: Termo, ps: string[], qNorm: string): number {
  // "RTD / Pt100" vale como dois nomes: basta um deles aparecer inteiro na pergunta.
  for (const alt of t.termo.split('/')) {
    const nome = palavras(alt)
    if (nome.length && nome.every((n) => ps.some((p) => bate(p, n)))) return 10 + nome.length
  }
  const sigla = normalizar(t.termo).replace(/[^a-z0-9]/g, '')
  if (sigla.length >= 2 && qNorm.split(/[^a-z0-9]+/).includes(sigla)) return 9
  const ext = palavras(t.extenso ?? '')
  const extHits = ext.filter((e) => ps.some((p) => bate(p, e))).length
  return ext.length && extHits === ext.length ? 6 : 0
}

export function buscar(pergunta: string): Resultado {
  const ps = palavras(pergunta)
  if (!ps.length) return { faqs: [], termos: [], modulos: [] }
  const qNorm = normalizar(pergunta)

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

  const modulos = MODULOS.filter((m) => m.status === 'disponivel')
    .map((m) => {
      const alvo = palavras([m.titulo, m.resumo, ...m.topicos].join(' '))
      return { m, s: ps.filter((p) => alvo.some((a) => bate(p, a))).length }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.m)

  return { faqs: faqsOk, termos, modulos }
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
