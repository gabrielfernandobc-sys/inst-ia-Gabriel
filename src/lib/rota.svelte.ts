// Roteamento por hash (#/modulo/x): funciona no GitHub Pages sem configuração de servidor.

export type Rota =
  | { nome: 'inicio' }
  | { nome: 'modulos' }
  | { nome: 'modulo'; id: string; secao?: string; item?: string }
  | { nome: 'progresso' }
  | { nome: 'sobre' }
  | { nome: 'glossario'; termo?: string }
  | { nome: 'duvidas'; pergunta?: string }
  | { nome: 'simulacoes'; tela?: 'livre' | 'desafio' | 'exemplo'; id?: string }
  | { nome: 'calculos'; item?: string }
  | { nome: 'fieldbus'; secao?: string; item?: string }
  | { nome: 'comunicadores'; secao?: string }
  | { nome: 'termos' }
  | { nome: 'privacidade' }
  | { nome: 'direitos' }
  | { nome: 'contato' }

/** Páginas legais: nelas o termo de aceite vira uma barra no pé, para a pessoa ler antes de aceitar. */
export const ROTAS_LEGAIS = ['termos', 'privacidade', 'direitos', 'contato'] as const

function ler(): Rota {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  switch (partes[0]) {
    case 'modulos':
      return { nome: 'modulos' }
    case 'modulo':
      // #/modulo/<id>[/<secao>[/<item>]], ex.: #/modulo/pid-isa-5-1/licao/baloes
      return partes[1]
        ? {
            nome: 'modulo',
            id: decodeURIComponent(partes[1]),
            secao: partes[2] ? decodeURIComponent(partes[2]) : undefined,
            item: partes[3] ? decodeURIComponent(partes[3]) : undefined,
          }
        : { nome: 'modulos' }
    case 'progresso':
      return { nome: 'progresso' }
    case 'sobre':
      return { nome: 'sobre' }
    case 'termos':
    case 'privacidade':
    case 'direitos':
    case 'contato':
      return { nome: partes[0] }
    case 'glossario':
      return { nome: 'glossario', termo: partes[1] ? decodeURIComponent(partes[1]) : undefined }
    case 'duvidas':
      return { nome: 'duvidas', pergunta: partes[1] ? decodeURIComponent(partes[1]) : undefined }
    case 'simulacoes':
      // #/simulacoes, #/simulacoes/livre, #/simulacoes/desafio/<id>, #/simulacoes/exemplo/<id>
      if (partes[1] === 'livre') return { nome: 'simulacoes', tela: 'livre' }
      if ((partes[1] === 'desafio' || partes[1] === 'exemplo') && partes[2])
        return { nome: 'simulacoes', tela: partes[1], id: decodeURIComponent(partes[2]) }
      return { nome: 'simulacoes' }
    case 'calculos':
      // #/calculos, #/calculos/<grandeza> (lista filtrada) ou #/calculos/<id-da-calculadora>
      return { nome: 'calculos', item: partes[1] ? decodeURIComponent(partes[1]) : undefined }
    case 'fieldbus':
      // #/fieldbus, #/fieldbus/<secao> (fisica, las, blocos, diagnostico…), #/fieldbus/blocos/<id-do-bloco>
      return {
        nome: 'fieldbus',
        secao: partes[1] ? decodeURIComponent(partes[1]) : undefined,
        item: partes[2] ? decodeURIComponent(partes[2]) : undefined,
      }
    case 'comunicadores':
      // #/comunicadores, #/comunicadores/<475|trex> (simuladores) ou #/comunicadores/<lição>
      return { nome: 'comunicadores', secao: partes[1] ? decodeURIComponent(partes[1]) : undefined }
    default:
      return { nome: 'inicio' }
  }
}

export const rota = $state<{ atual: Rota }>({ atual: ler() })

window.addEventListener('hashchange', () => {
  rota.atual = ler()
  window.scrollTo({ top: 0 })
})

export function link(caminho: string): string {
  return `#/${caminho}`
}
