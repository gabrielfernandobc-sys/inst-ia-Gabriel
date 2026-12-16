// Tipos da árvore de menus dos comunicadores simulados (475 e Trex).
// Os dois aparelhos usam os mesmos nós (variáveis, métodos); muda só a organização e o desenho da tela.
import type { BlocoId } from '../fieldbus/blocos'
import type { Simulacao } from './simulacao.svelte'

export type Idioma = 'en' | 'pt'
export interface Txt {
  en: string
  pt: string
}
/** Texto nos dois idiomas do aparelho (inglês como no campo; português opcional) */
export const t = (en: string, pt: string = en): Txt => ({ en, pt })
export const tx = (x: Txt | string, idioma: Idioma) => (typeof x === 'string' ? x : x[idioma])

interface Base {
  id: string
  titulo: Txt
  /** Explicação em português para o painel "O que é isto?" */
  ajuda?: string
  /** Bloco FF ligado a este item (destaca o bloco no diagrama) */
  bloco?: BlocoId
  visivel?: (s: Simulacao) => boolean
  /** Chamado quando o item é aberto (ex.: guardar qual equipamento FF está aberto) */
  aoAbrir?: (s: Simulacao) => void
}

export interface NoMenu extends Base {
  tipo: 'menu'
  itens: (s: Simulacao) => No[]
  /** Texto curto à direita do item na lista de cima (ex.: modo do bloco) */
  resumo?: (s: Simulacao) => string
}

export interface NoValor extends Base {
  tipo: 'valor'
  ler: (s: Simulacao) => string
  editar?: Edicao
}

export interface NoMetodo extends Base {
  tipo: 'metodo'
  rodar: (s: Simulacao) => Gen
}

export interface NoPainel extends Base {
  tipo: 'painel'
  painel: 'visao-geral' | 'tendencia' | 'alertas' | 'ff-visao' | 'inicio-trex' | 'medidor'
  /** Itens de atalho mostrados embaixo do painel */
  atalhos?: (s: Simulacao) => No[]
}

export type No = NoMenu | NoValor | NoMetodo | NoPainel

export type ErroTxt = Txt | undefined

export type Edicao =
  | {
      tipo: 'numero'
      get: (s: Simulacao) => number
      set: (s: Simulacao, v: number) => ErroTxt | void
      unidade?: (s: Simulacao) => string
      casas?: number
      min?: number
      max?: number
      /** Mexe na saída 4–20 mA: o 475 pede para tirar a malha de automático antes de enviar */
      avisoMalha?: boolean
      /** Aplica na hora (sem SEND), como a troca de modo de bloco FF */
      imediato?: boolean
    }
  | {
      tipo: 'texto'
      max: number
      get: (s: Simulacao) => string
      set: (s: Simulacao, v: string) => ErroTxt | void
      imediato?: boolean
      avisoMalha?: boolean
    }
  | {
      tipo: 'lista'
      opcoes: (s: Simulacao) => Txt[]
      get: (s: Simulacao) => number
      set: (s: Simulacao, i: number) => ErroTxt | void
      avisoMalha?: boolean
      imediato?: boolean
    }

/** Telas que um método (assistente) mostra, uma de cada vez */
export type TelaMetodo =
  | { tipo: 'info'; texto: Txt; abortavel?: boolean; alerta?: boolean }
  | { tipo: 'escolha'; texto: Txt; opcoes: Txt[] }
  | { tipo: 'numero'; texto: Txt; inicial: number; unidade?: string; casas?: number }
  | { tipo: 'espera'; texto: Txt; ms: number }

export type Resposta = 'ok' | 'abort' | number
/** O método pode terminar abrindo outro nó, ou trocando a raiz (ex.: ficou Online) */
export type FimMetodo = void | { abrir: No } | { raiz: No } | { voltarPara: string }
export type Gen = Generator<TelaMetodo, FimMetodo, Resposta>

export const menu = (id: string, titulo: Txt, itens: No[] | ((s: Simulacao) => No[]), extra: Partial<NoMenu> = {}): NoMenu => ({
  tipo: 'menu',
  id,
  titulo,
  itens: typeof itens === 'function' ? itens : () => itens,
  ...extra,
})

export const valor = (id: string, titulo: Txt, ler: (s: Simulacao) => string, extra: Partial<NoValor> = {}): NoValor => ({
  tipo: 'valor',
  id,
  titulo,
  ler,
  ...extra,
})

export const metodo = (id: string, titulo: Txt, rodar: (s: Simulacao) => Gen, extra: Partial<NoMetodo> = {}): NoMetodo => ({
  tipo: 'metodo',
  id,
  titulo,
  rodar,
  ...extra,
})

export const painel = (id: string, titulo: Txt, p: NoPainel['painel'], extra: Partial<NoPainel> = {}): NoPainel => ({
  tipo: 'painel',
  id,
  titulo,
  painel: p,
  ...extra,
})

/** Formata número no padrão do aparelho: ponto decimal em inglês, vírgula em português */
export function num(v: number, casas: number, idioma: Idioma): string {
  const s = v.toFixed(casas)
  return idioma === 'pt' ? s.replace('.', ',') : s
}

export function lerNumero(texto: string): number {
  const x = Number(texto.trim().replace(',', '.'))
  return texto.trim() === '' ? NaN : x
}
