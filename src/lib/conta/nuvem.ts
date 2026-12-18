// A parte pesada da conta: o cliente do Supabase, o login com o Google e a sincronização automática. Só é baixada
// quando a pessoa entra ou já tem sessão (conta.svelte.ts decide).

import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js'
import { aplicarProgresso, type Progresso } from '../progresso.svelte'
import { SITE } from '../site'
import { ouvirMudancas, type Mudanca } from './aviso'
import { CHAVE_SESSAO, conta } from './conta.svelte'
import { CHAVE_PROGRESSO, type DadosNuvem } from './mesclar'
import { sincronizarCom, type Nuvem } from './sincronia'

/** Página em que a pessoa estava ao tocar em "Entrar", para voltar a ela depois do Google (dura só esta aba). */
const VOLTAR = 'instrumentacao:voltar-apos-login'
/** Espera depois da última mudança antes de enviar, para juntar várias numa só gravação. */
const ESPERA_MS = 4000

let cliente: SupabaseClient | null = null
let usuarioId: string | null = null
let pararDeOuvir: (() => void) | null = null
let temporizador: ReturnType<typeof setTimeout> | undefined
let pendenteSubstituir = false
/** Rodada em andamento: uma de cada vez. */
let rodada: Promise<void> = Promise.resolve()

function criar(): SupabaseClient {
  return createClient(SITE.conta.supabaseUrl, SITE.conta.chavePublica, {
    auth: {
      // PKCE: o Google devolve ?code= na URL, o que não briga com as rotas por # do app.
      flowType: 'pkce',
      storageKey: CHAVE_SESSAO,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

function nuvemDoUsuario(c: SupabaseClient, id: string): Nuvem {
  return {
    async ler() {
      const { data, error } = await c.from('progresso').select('dados').eq('usuario', id).maybeSingle()
      if (error) throw error
      return data?.dados ?? null
    },
    async gravar(dados: DadosNuvem) {
      const { error } = await c
        .from('progresso')
        .upsert({ usuario: id, dados, atualizado_em: new Date().toISOString() })
      if (error) throw error
    },
  }
}

/**
 * Depois da volta do Google: tira o ?code= (ou ?error=) da barra de endereço, se o Supabase ainda não tirou, e volta
 * para a página de antes do login.
 */
function limparEndereco() {
  let destino = location.hash
  try {
    destino = sessionStorage.getItem(VOLTAR) ?? destino
    sessionStorage.removeItem(VOLTAR)
  } catch {
    // sem sessionStorage: fica na página atual
  }
  history.replaceState(history.state, '', `${location.pathname}${destino}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

function usuarioDe(s: Session) {
  const meta = s.user.user_metadata ?? {}
  const email = s.user.email ?? ''
  return { nome: String(meta.full_name ?? meta.name ?? email.split('@')[0] ?? ''), email }
}

function aoMudarSessao(s: Session | null) {
  const id = s?.user.id ?? null
  if (id === usuarioId) {
    if (s) conta.usuario = usuarioDe(s)
    return
  }
  usuarioId = id
  pararDeOuvir?.()
  pararDeOuvir = null
  clearTimeout(temporizador)
  if (!s) {
    conta.usuario = null
    conta.ultimaSincronia = null
    return
  }
  conta.usuario = usuarioDe(s)
  pararDeOuvir = ouvirMudancas(agendar)
  // Fora do aviso do Supabase: chamar o cliente dentro dele pode travar.
  setTimeout(() => void sincronizar(false), 0)
}

function agendar(m: Mudanca) {
  pendenteSubstituir ||= !!m.substituir
  clearTimeout(temporizador)
  temporizador = setTimeout(() => void enviarPendente(), ESPERA_MS)
}

function enviarPendente() {
  clearTimeout(temporizador)
  const substituir = pendenteSubstituir
  pendenteSubstituir = false
  return sincronizar(substituir)
}

function sincronizar(substituir: boolean): Promise<void> {
  rodada = rodada.then(async () => {
    const c = cliente
    const id = usuarioId
    // Saiu da conta ou apagou os dados deste aparelho (a sessão some junto): não sincroniza.
    if (!c || !id || localStorage.getItem(CHAVE_SESSAO) === null) return
    conta.sincronizando = true
    conta.erro = null
    try {
      // O que veio da conta é gravado direto no aparelho (sem aviso de mudança, então não gera outra rodada); o
      // progresso também vai para a tela.
      await sincronizarCom(nuvemDoUsuario(c, id), localStorage, substituir, (r) => {
        if (r.mudaramAqui.includes(CHAVE_PROGRESSO)) aplicarProgresso(r.chaves[CHAVE_PROGRESSO] as Progresso)
      })
      conta.ultimaSincronia = new Date().toISOString()
    } catch {
      conta.erro = navigator.onLine
        ? 'Não deu para sincronizar com a conta agora. O progresso continua salvo neste aparelho.'
        : 'Sem internet: o progresso fica neste aparelho e vai para a conta quando a conexão voltar.'
      if (substituir) pendenteSubstituir = true
    } finally {
      conta.sincronizando = false
    }
  })
  return rodada
}

let inicio: Promise<void> | null = null

/** Prepara o cliente, conclui um login que voltou do Google e passa a acompanhar a sessão (uma vez só). */
export function iniciar(): Promise<void> {
  return (inicio ??= iniciarUmaVez().catch((e: unknown) => {
    inicio = null
    throw e
  }))
}

async function iniciarUmaVez() {
  // Lido antes de criar o cliente: ao trocar o ?code= pela sessão, o Supabase o apaga da barra de endereço.
  const p = new URLSearchParams(location.search)
  const voltando = p.has('code') || p.has('error')
  const cancelou = p.has('error')
  cliente ??= criar()
  // getSession espera o cliente terminar de iniciar, o que inclui trocar o ?code= pela sessão.
  const { data, error } = await cliente.auth.getSession()
  if (voltando) limparEndereco()
  if (cancelou) conta.aviso = 'O login com o Google não foi concluído.'
  else if (error) conta.erro = 'Não deu para concluir o login. Tente entrar de novo.'
  aoMudarSessao(data.session)
  cliente.auth.onAuthStateChange((_evento, s) => aoMudarSessao(s))
  // Ao sair do app (trocar de aba, fechar), envia o que estiver esperando.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && temporizador !== undefined && usuarioId) void enviarPendente()
  })
  window.addEventListener('online', () => {
    if (usuarioId && conta.erro) void enviarPendente()
  })
  conta.pronta = true
}

export async function entrar() {
  await iniciar()
  try {
    sessionStorage.setItem(VOLTAR, location.hash || '#/progresso')
  } catch {
    // sem sessionStorage: volta para o início
  }
  // Volta para o endereço do app, sem #: o Supabase acrescenta ?code= e limparEndereco devolve a página.
  const { error } = await cliente!.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${location.origin}${import.meta.env.BASE_URL}` },
  })
  if (error) throw new Error('Não deu para abrir o login do Google. Confira a internet e tente de novo.')
}

export async function sair() {
  if (!cliente) return
  if (temporizador !== undefined) await enviarPendente()
  // 'local': sai só deste aparelho. O progresso daqui continua no aparelho.
  await cliente.auth.signOut({ scope: 'local' })
  aoMudarSessao(null)
  conta.aviso = 'Você saiu da conta. O progresso deste aparelho continua aqui.'
}

export async function excluir() {
  if (!cliente) return
  const { error } = await cliente.rpc('excluir_minha_conta')
  if (error) throw new Error('Não deu para excluir a conta agora. Confira a internet e tente de novo.')
  await cliente.auth.signOut({ scope: 'local' })
  aoMudarSessao(null)
  conta.aviso =
    'Conta excluída, com tudo o que estava guardado nela. O progresso deste aparelho continua aqui; para apagá-lo, use a página de Privacidade.'
}

export async function sincronizarJa() {
  if (!usuarioId) return
  await enviarPendente()
}
