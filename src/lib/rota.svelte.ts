// Roteamento por hash (#/modulo/x): funciona no GitHub Pages sem configuração de servidor.

export type Rota =
  | { nome: 'inicio' }
  | { nome: 'modulos' }
  | { nome: 'modulo'; id: string }
  | { nome: 'progresso' }
  | { nome: 'sobre' }

function ler(): Rota {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  switch (partes[0]) {
    case 'modulos':
      return { nome: 'modulos' }
    case 'modulo':
      return partes[1] ? { nome: 'modulo', id: decodeURIComponent(partes[1]) } : { nome: 'modulos' }
    case 'progresso':
      return { nome: 'progresso' }
    case 'sobre':
      return { nome: 'sobre' }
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
