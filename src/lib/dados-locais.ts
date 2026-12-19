// O que o app guarda no aparelho (localStorage). A política de privacidade mostra esta lista, e a pessoa pode baixar
// ou apagar tudo. Guardou algo novo no aparelho? Acrescente aqui: dados-locais.test.ts falha se faltar alguma chave.

export const PREFIXO = 'instrumentacao:'

export interface DadoLocal {
  /** Chave no localStorage. Chaves que começam com ela (como o código temporário do login) contam como a mesma. */
  chave: string
  nome: string
  oQue: string
  /** Só existe com a conta opcional ligada (SITE.conta preenchido). */
  soComConta?: boolean
  /** Fica fora do arquivo baixado: é um código de acesso, que daria entrada na conta a quem tivesse o arquivo. */
  secreto?: boolean
}

export const DADOS_LOCAIS: DadoLocal[] = [
  {
    chave: 'instrumentacao:progresso:v1',
    nome: 'Progresso',
    oQue: 'Módulos visitados, lições concluídas, notas dos quizzes, o que foi visto nas abas práticas, dias de estudo e a última página aberta.',
  },
  {
    chave: 'instrumentacao:perguntas-vistas:v1',
    nome: 'Perguntas já vistas',
    oQue: 'Quais perguntas dos quizzes já apareceram, para as próximas rodadas trazerem perguntas novas.',
  },
  {
    chave: 'instrumentacao:simulacoes:v1',
    nome: 'Simulações',
    oQue: 'Diagramas que você montou no editor e desafios que você venceu.',
  },
  {
    chave: 'instrumentacao:calculos:v1',
    nome: 'Cálculos',
    oQue: 'Os últimos valores digitados em cada calculadora.',
  },
  {
    chave: 'instrumentacao:aceite:v1',
    nome: 'Aceite dos termos',
    oQue: 'A versão dos termos de uso e da política de privacidade que você aceitou, e quando.',
  },
  {
    chave: 'instrumentacao:sessao:v1',
    nome: 'Sessão da conta',
    oQue:
      'Só se você entrou com a conta Google: o código que mantém você conectado neste aparelho. Não vai no arquivo baixado e some ao sair da conta.',
    soComConta: true,
    secreto: true,
  },
]

/** O dado da lista a que uma chave guardada pertence. */
export function dadoDaChave(chave: string): DadoLocal | undefined {
  return DADOS_LOCAIS.find((d) => chave === d.chave || chave.startsWith(`${d.chave}-`))
}

/** Chaves do app presentes neste aparelho (as conhecidas e qualquer outra com o prefixo do app). */
export function chavesGuardadas(armazenamento: Storage = localStorage): string[] {
  const chaves: string[] = []
  for (let i = 0; i < armazenamento.length; i++) {
    const k = armazenamento.key(i)
    if (k?.startsWith(PREFIXO)) chaves.push(k)
  }
  return chaves.sort()
}

/** Tamanho aproximado do que está guardado, em bytes (UTF-16, como o navegador conta). */
export function tamanhoGuardado(armazenamento: Storage = localStorage): number {
  return chavesGuardadas(armazenamento).reduce((t, k) => t + (k.length + (armazenamento.getItem(k)?.length ?? 0)) * 2, 0)
}

/** Tudo o que o app guardou (menos o código de acesso da conta), num objeto pronto para virar arquivo JSON. */
export function exportarDados(armazenamento: Storage = localStorage, agora = new Date()) {
  const dados: Record<string, unknown> = {}
  for (const k of chavesGuardadas(armazenamento)) {
    if (dadoDaChave(k)?.secreto) continue
    const bruto = armazenamento.getItem(k)
    try {
      dados[k] = bruto === null ? null : JSON.parse(bruto)
    } catch {
      dados[k] = bruto
    }
  }
  return { app: 'Instrumentação Industrial', exportadoEm: agora.toISOString(), dados }
}

/** Apaga tudo o que o app guardou neste aparelho. Devolve quantas chaves foram apagadas. */
export function apagarDados(armazenamento: Storage = localStorage): number {
  const chaves = chavesGuardadas(armazenamento)
  for (const k of chaves) armazenamento.removeItem(k)
  return chaves.length
}
