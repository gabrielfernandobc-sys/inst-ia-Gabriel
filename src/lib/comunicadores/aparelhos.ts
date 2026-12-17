// Raízes dos dois comunicadores: menu principal do 475 e tela inicial do Trex, com a conexão
// (polling HART, lista de equipamentos FF) e o assistente de ligação do Trex.
import { statusHart } from './hart'
import { NOME_BORNE } from './ligacao'
import { menu, metodo, painel, t, valor, type Gen, type No, type NoMenu, type NoPainel } from './menus'
import { abasEquipTrex, listaVivos, raizEquip475 } from './menus-ff'
import { online475, trexConfigurar, trexServico, trexVisao } from './menus-hart'
import type { Simulacao } from './simulacao.svelte'

const idioma = valor('language', t('Language', 'Idioma'), (s) => (s.idioma === 'en' ? 'English' : 'Português'), {
  ajuda: 'Idioma das telas do aparelho simulado. No campo os menus das DDs costumam vir em inglês; o painel de explicação fica sempre em português.',
  editar: {
    tipo: 'lista',
    imediato: true,
    opcoes: () => [t('English'), t('Português')],
    get: (s) => (s.idioma === 'en' ? 0 : 1),
    set: (s, i) => void (s.idioma = i === 0 ? 'en' : 'pt'),
  },
})

const naoDisponivel = (id: string, en: string, pt: string, ajuda: string) =>
  valor(id, t(en, pt), (s) => (s.idioma === 'en' ? 'Not in this simulation' : 'Fora desta simulação'), { ajuda })

/** Mensagem curta que o aparelho mostra quando não acha o equipamento */
function falhaCurta(s: Simulacao, protocolo: 'hart' | 'ff') {
  const r = s.resultado
  if (r.perigo) return t('Check connection!', `ATENÇÃO: ${r.titulo}`)
  if (protocolo === 'ff' && r.titulo === 'Polaridade invertida') return t('Lead set connected incorrectly', 'Garras ligadas ao contrário (polaridade)')
  return protocolo === 'hart'
    ? t('No device found at address 0', `Nenhum equipamento no endereço 0. ${r.titulo}.`)
    : t('No devices found on the segment', `Nenhum equipamento no segmento. ${r.titulo}.`)
}

// ---------- 475 ----------

const conectarHart475 = metodo(
  'hart-app',
  t('HART Application', 'Aplicação HART'),
  function* (s): Gen {
    yield { tipo: 'espera', texto: t('Polling for device at address 0...', 'Procurando equipamento no endereço 0...'), ms: 1400 }
    const r = s.resultado
    if (r.ok && r.protocolo === 'hart') {
      s.conexao = 'hart'
      s.evento('online')
      s.evento(`online-${s.cenario}`)
      // Como o 475 de verdade: ao conectar, avisa o que o equipamento informa de errado
      for (const a of statusHart(s.hart))
        if (a.falha || a.en === 'Analog output fixed') yield { tipo: 'info', texto: t(a.en, a.pt), alerta: true }
      return { abrir: online475 }
    }
    s.conexao = null
    yield { tipo: 'info', texto: falhaCurta(s, 'hart'), alerta: true }
    return { abrir: hartOffline475 }
  },
  {
    ajuda:
      'Abre a aplicação HART: o 475 procura o equipamento no endereço 0 (polling). Se achar, entra no menu Online; se não, avisa e mostra o menu offline. Veja na bancada ao lado se as garras estão no lugar certo.',
  },
)

const hartOffline475: NoMenu = menu('hart-offline', t('HART Application', 'Aplicação HART'), [
  naoDisponivel('offline', 'Offline', 'Offline', 'Configurações salvas no comunicador para enviar depois. Fora do escopo desta simulação.'),
  conectarHart475,
  menu('utility', t('Utility', 'Utilitários'), [
    valor('polling', t('Polling', 'Polling'), () => 'Address 0 only', {
      ajuda: 'Como o comunicador procura o equipamento. Em malha 4–20 mA comum, o transmissor fica no endereço 0.',
    }),
  ]),
  naoDisponivel('hart-diag', 'HART Diagnostics', 'Diagnóstico HART', 'Ferramentas de diagnóstico da comunicação. Fora do escopo desta simulação.'),
], { ajuda: 'Menu da aplicação HART sem equipamento conectado. Corrija a ligação na bancada e escolha Online para tentar de novo.' })

const conectarFF475 = metodo(
  'ff-app',
  t('FOUNDATION Fieldbus Application', 'Aplicação Fieldbus'),
  function* (s): Gen {
    yield { tipo: 'espera', texto: t('Searching for live devices...', 'Procurando equipamentos no segmento...'), ms: 1600 }
    const r = s.resultado
    if (r.ok && r.protocolo === 'ff') {
      s.conexao = 'ff'
      s.evento('ff-online')
      return { abrir: listaVivos((tag) => ({ ...raizEquip475(tag), aoAbrir: (s2: Simulacao) => void (s2.equipamentoFF = tag) })) }
    }
    s.conexao = null
    yield { tipo: 'info', texto: falhaCurta(s, 'ff'), alerta: true }
  },
  {
    ajuda:
      'Abre a aplicação Fieldbus: o 475 entra no segmento como visitante e lista os equipamentos vivos (Live Device List). Precisa estar nos bornes FF, com o segmento energizado.',
  },
)

export const principal475: NoMenu = menu('main', t('Main Menu', 'Menu principal'), [
  conectarHart475,
  conectarFF475,
  menu('settings', t('Settings', 'Configurações'), [idioma], { ajuda: 'Ajustes do comunicador. Aqui dá para trocar o idioma das telas.' }),
  naoDisponivel('listen-pc', 'Listen For PC', 'Ligar ao PC', 'Modo para trocar dados com o computador. Fora do escopo desta simulação.'),
], { ajuda: 'Menu principal do comunicador: aplicações HART e Fieldbus e configurações.' })

// ---------- Trex ----------

/** Lista de equipamentos FF no Trex: abrir um equipamento leva ao painel dele */
export const vivosTrex = listaVivos((tag) => ({ ...(abasEquipTrex(tag).visao as NoPainel), aoAbrir: (s2: Simulacao) => void (s2.equipamentoFF = tag) }))

const NOMES_PROTOCOLO = [t('HART'), t('FOUNDATION Fieldbus')]

export const assistenteTrex = metodo(
  'field-communicator',
  t('Field Communicator', 'Comunicador de campo'),
  function* (s): Gen {
    const p = yield { tipo: 'escolha', texto: t('Select protocol', 'Escolha o protocolo'), opcoes: NOMES_PROTOCOLO }
    if (p === 'abort') return
    if (p === 0) {
      const al = yield {
        tipo: 'escolha',
        texto: t('Is the device already powered?', 'O equipamento já está alimentado?'),
        opcoes: [t('Yes - use HART terminals', 'Sim - usar os bornes HART'), t('No - Trex powers it (HART + pwr)', 'Não - o Trex alimenta (HART + pwr)')],
      }
      if (al === 'abort') return
      s.trexAlimenta = al === 1
      s.resistorInterno = false
      if (al === 0) {
        const rr = yield {
          tipo: 'escolha',
          texto: t(
            'Increase loop resistance? (enables the internal 250 Ω resistor; connect the Trex in series)',
            'Aumentar a resistência da malha? (liga o resistor interno de 250 Ω; ligue o Trex em série)',
          ),
          opcoes: [t('No', 'Não'), t('Yes', 'Sim')],
        }
        if (rr === 'abort') return
        s.resistorInterno = rr === 1
      }
      const esperado = al === 1 ? 'hart-pwr' : 'hart'
      const ok = yield {
        tipo: 'info',
        texto: t(`Connect the leads to the ${NOME_BORNE[esperado]} terminals${s.resistorInterno ? ', in series with the loop' : ''}`, `Ligue as garras nos bornes ${NOME_BORNE[esperado]}${s.resistorInterno ? ', em série com a malha' : ''}`),
        abortavel: true,
      }
      if (ok === 'abort') return
      yield { tipo: 'espera', texto: t('Connecting...', 'Conectando...'), ms: 1400 }
      if (s.borne !== esperado) {
        yield {
          tipo: 'info',
          texto: t(`Leads are on the ${NOME_BORNE[s.borne]} terminals`, `As garras estão nos bornes ${NOME_BORNE[s.borne]}, não em ${NOME_BORNE[esperado]}`),
          alerta: true,
        }
        return
      }
      const r = s.resultado
      if (!(r.ok && r.protocolo === 'hart')) {
        yield { tipo: 'info', texto: t(`Unable to connect: ${r.perigo ? 'check connection' : 'no device found'}`, `Não conectou: ${r.titulo}`), alerta: true }
        return
      }
      s.conexao = 'hart'
      s.evento('online')
      s.evento(`online-${s.cenario}`)
      return { abrir: trexVisao }
    }
    // Fieldbus
    const al = yield {
      tipo: 'escolha',
      texto: t('Is the segment powered?', 'O segmento já está energizado?'),
      opcoes: [t('Yes - use FF terminals', 'Sim - usar os bornes FF'), t('No - Trex powers one device (FF pwr)', 'Não - o Trex alimenta um equipamento (FF pwr)')],
    }
    if (al === 'abort') return
    const esperado = al === 1 ? 'ff-pwr' : 'ff'
    const ok = yield { tipo: 'info', texto: t(`Connect the leads to the ${NOME_BORNE[esperado]} terminals`, `Ligue as garras nos bornes ${NOME_BORNE[esperado]}`), abortavel: true }
    if (ok === 'abort') return
    yield { tipo: 'espera', texto: t('Searching for live devices...', 'Procurando equipamentos...'), ms: 1600 }
    if (s.borne !== esperado) {
      yield { tipo: 'info', texto: t(`Leads are on the ${NOME_BORNE[s.borne]} terminals`, `As garras estão nos bornes ${NOME_BORNE[s.borne]}, não em ${NOME_BORNE[esperado]}`), alerta: true }
      return
    }
    const r = s.resultado
    if (!(r.ok && r.protocolo === 'ff')) {
      yield { tipo: 'info', texto: t(`Unable to connect: ${r.perigo ? 'check connection' : 'no devices found'}`, `Não conectou: ${r.titulo}`), alerta: true }
      return
    }
    s.conexao = 'ff'
    s.evento('ff-online')
    return { abrir: vivosTrex }
  },
  {
    ajuda:
      'O Trex pergunta antes como você vai ligar: protocolo, se o equipamento já tem alimentação e se precisa do resistor interno. Depois confere a ligação e conecta.',
  },
)

export const inicioTrex: NoPainel = painel('home', t('Home', 'Início'), 'inicio-trex', {
  ajuda: 'Tela inicial com os aplicativos do comunicador. Toque em Field Communicator para conectar.',
  atalhos: () => [
    assistenteTrex,
    painel('loop-diag', t('Loop Diagnostics', 'Diagnóstico de malha'), 'medidor', {
      ajuda: 'Mede a corrente da malha pelos bornes de mA, sempre em série. Em paralelo com malha energizada vira curto.',
    }),
    menu('trex-settings', t('Settings', 'Configurações'), [idioma], { ajuda: 'Ajustes do comunicador, como o idioma das telas.' }),
    valor('trex-help', t('Trex Help', 'Ajuda'), (s) => (s.idioma === 'en' ? 'See the panel beside' : 'Veja o painel ao lado'), {
      ajuda: 'No aparelho real, a ajuda traz o manual e os desenhos de ligação. Aqui, a explicação aparece no painel ao lado da bancada.',
    }),
  ],
})

/** Abas do Trex depois de conectado (HART: PT-101; FF: equipamento aberto) */
export function abasTrex(s: Simulacao): { id: string; titulo: ReturnType<typeof t>; no: No }[] {
  if (s.conexao === 'hart') {
    return [
      { id: 'overview', titulo: t('Overview', 'Visão geral'), no: trexVisao },
      { id: 'configure', titulo: t('Configure', 'Configurar'), no: trexConfigurar },
      { id: 'service', titulo: t('Service Tools', 'Ferramentas'), no: trexServico },
    ]
  }
  if (s.conexao === 'ff') {
    const a = abasEquipTrex(s.equipamentoFF)
    return [
      { id: 'devices', titulo: t('Devices', 'Equipamentos'), no: vivosTrex },
      { id: 'overview', titulo: t('Overview', 'Visão geral'), no: a.visao },
      { id: 'configure', titulo: t('Configure', 'Configurar'), no: a.configurar },
      { id: 'service', titulo: t('Service Tools', 'Ferramentas'), no: a.servico },
    ]
  }
  return []
}
