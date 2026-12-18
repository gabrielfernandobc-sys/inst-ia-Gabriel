// Uma rodada de sincronização entre o aparelho (localStorage) e a conta. Não sabe nada do Supabase: recebe uma
// "nuvem" que lê e grava, o que deixa testar a rodada inteira com uma nuvem de mentira (sincronia.test.ts).

import { CHAVES_SINCRONIZADAS, chavesDaNuvem, mesclarTudo, type Chaves, type DadosNuvem } from './mesclar'

export interface Nuvem {
  /** O que está na conta (a coluna `dados`), ou null se a pessoa ainda não tem nada lá. */
  ler(): Promise<unknown>
  gravar(dados: DadosNuvem): Promise<void>
}

/** As chaves sincronizadas que existem no aparelho, já lidas do JSON. Valor corrompido é ignorado. */
export function lerDoAparelho(armazenamento: Storage): Chaves {
  const chaves: Chaves = {}
  for (const chave of CHAVES_SINCRONIZADAS) {
    const bruto = armazenamento.getItem(chave)
    if (bruto === null) continue
    try {
      chaves[chave] = JSON.parse(bruto)
    } catch {
      // ignora: a mescla segue com o que houver na conta
    }
  }
  return chaves
}

/** Grava no aparelho só o que mudou. Devolve as chaves gravadas. */
export function gravarNoAparelho(armazenamento: Storage, novas: Chaves, antigas: Chaves): string[] {
  const mudaram: string[] = []
  for (const [chave, valor] of Object.entries(novas)) {
    const texto = JSON.stringify(valor)
    if (texto === JSON.stringify(antigas[chave])) continue
    armazenamento.setItem(chave, texto)
    mudaram.push(chave)
  }
  return mudaram
}

export interface Rodada {
  /** O que ficou valendo nos dois lados. */
  chaves: Chaves
  /** Chaves que mudaram neste aparelho (vieram da conta). */
  mudaramAqui: string[]
  /** A conta foi gravada (não é, quando já tinha exatamente a junção). */
  gravouNaConta: boolean
}

/** JSON com as chaves dos objetos em ordem, para comparar conteúdo sem depender da ordem em que foram criadas. */
function canonico(v: unknown): string {
  return JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : x,
  )
}

/**
 * Lê a conta, junta com o aparelho, grava a junção nos dois lados. Com `substituir` (a pessoa zerou o progresso), não
 * lê a conta: ela recebe o aparelho como está. O aparelho é lido só depois da resposta da conta e gravado logo em
 * seguida, sem espera no meio, para não perder o que a pessoa fizer enquanto a internet responde; `aoAplicar` roda
 * nesse mesmo instante (o app atualiza a tela com o que veio da conta). Se a conta já tem exatamente a junção, não
 * grava de novo.
 */
export async function sincronizarCom(
  nuvem: Nuvem,
  armazenamento: Storage,
  substituir = false,
  aoAplicar?: (r: Rodada) => void,
): Promise<Rodada> {
  const remoto = substituir ? {} : chavesDaNuvem(await nuvem.ler())
  const daqui = lerDoAparelho(armazenamento)
  const chaves = substituir ? daqui : mesclarTudo(daqui, remoto)
  const gravouNaConta = substituir || canonico(chaves) !== canonico(remoto)
  const r: Rodada = { chaves, mudaramAqui: substituir ? [] : gravarNoAparelho(armazenamento, chaves, daqui), gravouNaConta }
  aoAplicar?.(r)
  if (gravouNaConta) await nuvem.gravar({ versao: 1, chaves })
  return r
}
