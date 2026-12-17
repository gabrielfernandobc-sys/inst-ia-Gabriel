// Aviso de cópia não oficial: se o app for publicado em outro endereço (alguém copiou os arquivos do site) ou aberto
// dentro de outro site (iframe), mostra de onde é a versão oficial. Não impede a cópia, que num site sempre é possível,
// mas deixa claro para quem usa a cópia onde está o original.
import { SITE } from './site'

/** Endereços de desenvolvimento e testes, que nunca recebem o aviso. */
function local(host: string): boolean {
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost') || host === ''
}

/** Host oficial, ou prévia de um projeto oficial da Cloudflare Pages (só o dono do projeto publica nesses subdomínios). */
function oficial(host: string, hosts: readonly string[]): boolean {
  return hosts.some(
    (h) => host === h || (h.endsWith('.pages.dev') && host.endsWith(`.${h}`)),
  )
}

export type MotivoAviso = 'outro-endereco' | 'dentro-de-outro-site'

export function motivoAvisoCopia(
  host: string,
  emQuadro: boolean,
  hosts: readonly string[] = SITE.hostsOficiais,
): MotivoAviso | null {
  if (!local(host) && !oficial(host, hosts)) return 'outro-endereco'
  if (emQuadro) return 'dentro-de-outro-site'
  return null
}

function dentroDeQuadro(): boolean {
  try {
    return window.self !== window.top
  } catch {
    // Quadro de outro domínio: o navegador nem deixa comparar.
    return true
  }
}

export function avisoCopiaAgora(): MotivoAviso | null {
  return motivoAvisoCopia(location.hostname, dentroDeQuadro())
}
