// Roteamento por hash (#/modulo/x): funciona no GitHub Pages sem configuração de servidor.

export type Rota =
  | { nome: 'inicio' }
  | { nome: 'modulos' }
  | { nome: 'modulo'; id: string; secao?: string; item?: string }
  | { nome: 'progresso' }
  | { nome: 'sobre' }
  | { nome: 'glossario'; termo?: string }
  | { nome: 'duvidas'; pergunta?: string }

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
    case 'glossario':
      return { nome: 'glossario', termo: partes[1] ? decodeURIComponent(partes[1]) : undefined }
    case 'duvidas':
      return { nome: 'duvidas', pergunta: partes[1] ? decodeURIComponent(partes[1]) : undefined }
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
