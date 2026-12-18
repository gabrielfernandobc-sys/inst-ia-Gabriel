// Diagramas salvos no aparelho (localStorage), como o progresso das lições.
import { avisarMudanca } from '../conta/aviso'
import type { Diagrama } from './tipos'

const CHAVE = 'instrumentacao:simulacoes:v1'

interface Salvo {
  livre?: Diagrama
  desafios: Record<string, Diagrama>
  concluidos: string[]
}

function ler(): Salvo {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const s = JSON.parse(bruto) as Partial<Salvo>
      return { livre: s.livre, desafios: s.desafios ?? {}, concluidos: s.concluidos ?? [] }
    }
  } catch {
    // armazenamento indisponível ou corrompido: começa do zero
  }
  return { desafios: {}, concluidos: [] }
}

function gravar(s: Salvo) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(s))
    avisarMudanca()
  } catch {
    // sem espaço ou modo privado: segue sem salvar
  }
}

export function carregarDiagrama(chave: string): Diagrama | undefined {
  const s = ler()
  return chave === 'livre' ? s.livre : s.desafios[chave]
}

export function salvarDiagrama(chave: string, d: Diagrama) {
  const s = ler()
  if (chave === 'livre') s.livre = d
  else s.desafios[chave] = d
  gravar(s)
}

export function esquecerDiagrama(chave: string) {
  const s = ler()
  if (chave === 'livre') delete s.livre
  else delete s.desafios[chave]
  gravar(s)
}

export function desafiosConcluidos(): string[] {
  return ler().concluidos
}

/** "Zerar progresso": esquece os desafios vencidos, mas mantém os diagramas salvos. */
export function zerarConcluidos() {
  const s = ler()
  s.concluidos = []
  gravar(s)
}

export function marcarConcluido(id: string) {
  const s = ler()
  if (!s.concluidos.includes(id)) s.concluidos.push(id)
  gravar(s)
}
