// Aceite dos termos de uso e da política de privacidade, guardado só no aparelho. Guarda a versão aceita e quando:
// se os termos mudarem de versão (TERMOS.versao em site.ts), o termo aparece de novo.
import { TERMOS } from './site'

export const CHAVE_ACEITE = 'instrumentacao:aceite:v1'

export interface Aceite {
  versao: string
  /** Data e hora do aceite (ISO). */
  em: string
}

function ler(): Aceite | null {
  try {
    const bruto = localStorage.getItem(CHAVE_ACEITE)
    if (!bruto) return null
    const a = JSON.parse(bruto) as Aceite
    return typeof a?.versao === 'string' && typeof a.em === 'string' ? a : null
  } catch {
    return null
  }
}

export const aceite = $state<{ atual: Aceite | null }>({ atual: ler() })

/** Os termos em vigor já foram aceitos neste aparelho? */
export function aceitouTermos(): boolean {
  return aceite.atual?.versao === TERMOS.versao
}

export function aceitarTermos() {
  aceite.atual = { versao: TERMOS.versao, em: new Date().toISOString() }
  try {
    localStorage.setItem(CHAVE_ACEITE, JSON.stringify(aceite.atual))
  } catch {
    // Armazenamento bloqueado (modo privado): vale só nesta visita.
  }
}
