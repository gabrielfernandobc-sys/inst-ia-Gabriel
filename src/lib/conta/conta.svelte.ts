// Conta opcional: entrar com o Google para guardar o progresso na nuvem e continuar em outro aparelho. Este arquivo é
// leve e sempre carrega; o cliente do Supabase (nuvem.ts) só é baixado quando a pessoa entra ou já tem sessão. Sem
// SITE.conta preenchido, nada disto aparece.

import { contaConfigurada } from '../site'

/** Sessão da conta no aparelho (o Supabase guarda aqui o código de acesso, renovado sozinho). */
export const CHAVE_SESSAO = 'instrumentacao:sessao:v1'

export interface Usuario {
  nome: string
  email: string
}

export const conta = $state({
  /** A conta existe neste app (SITE.conta preenchido). */
  disponivel: contaConfigurada(),
  /** Já se sabe se há alguém conectado. */
  pronta: false,
  usuario: null as Usuario | null,
  sincronizando: false,
  /** Fim da última sincronização que deu certo (ISO). */
  ultimaSincronia: null as string | null,
  erro: null as string | null,
  /** Recado de uma ação (login cancelado, conta excluída...). */
  aviso: null as string | null,
})

type Nuvem = typeof import('./nuvem')
let nuvem: Promise<Nuvem> | null = null
const carregarNuvem = () => (nuvem ??= import('./nuvem'))

function voltandoDoLogin(): boolean {
  const p = new URLSearchParams(location.search)
  return p.has('code') || p.has('error')
}

/** Na abertura do app: só carrega a conta se a pessoa já entrou antes ou está voltando da tela do Google. */
export async function iniciarConta() {
  if (!conta.disponivel) return
  let temSessao = false
  try {
    temSessao = localStorage.getItem(CHAVE_SESSAO) !== null
  } catch {
    // armazenamento bloqueado: sem sessão
  }
  if (!temSessao && !voltandoDoLogin()) {
    conta.pronta = true
    return
  }
  try {
    await (await carregarNuvem()).iniciar()
  } catch {
    // Sem internet e sem o código da conta no aparelho: o app segue com o progresso local.
    nuvem = null
    conta.pronta = true
    conta.erro = 'Não deu para abrir a conta agora. O progresso continua salvo neste aparelho.'
  }
}

async function acao(f: (n: Nuvem) => Promise<void>) {
  conta.erro = null
  conta.aviso = null
  try {
    await f(await carregarNuvem())
  } catch (e) {
    conta.erro = e instanceof Error && e.message ? e.message : 'Não deu certo. Confira a internet e tente de novo.'
  }
}

export const entrarComGoogle = () => acao((n) => n.entrar())
export const sairDaConta = () => acao((n) => n.sair())
export const excluirConta = () => acao((n) => n.excluir())
export const sincronizarAgora = () => acao((n) => n.sincronizarJa())
