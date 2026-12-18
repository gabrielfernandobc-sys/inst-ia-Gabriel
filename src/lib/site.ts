// Dados do app usados no rodapé, nas páginas legais, no termo de aceite, no aviso de cópia não oficial e nas
// etiquetas de SEO do index.html (o vite.config.ts lê este arquivo). Mudou o endereço, o responsável ou o contato?
// Mude só aqui.

/**
 * Serviços de hospedagem já descritos na política de privacidade. Para trocar de hospedagem, aponte
 * SITE.hospedagem para outra entrada (e mude SITE.url e SITE.hostsOficiais).
 */
export const HOSPEDAGENS = {
  githubPages: {
    servico: 'GitHub Pages',
    empresa: 'GitHub, Inc.',
    pais: 'Estados Unidos',
    politica: 'https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement',
  },
  cloudflarePages: {
    servico: 'Cloudflare Pages',
    empresa: 'Cloudflare, Inc.',
    pais: 'Estados Unidos',
    politica: 'https://www.cloudflare.com/privacypolicy/',
  },
} as const

export const SITE = {
  nome: 'Instrumentação Industrial',
  descricao:
    'Aprenda, teste e tire dúvidas de instrumentação industrial e analítica, com foco em refinaria: P&ID e simbologia ISA, malhas de controle, medição, Fieldbus, comunicadores HART e as normas mais usadas.',
  /** Endereço oficial do app, com barra no fim. */
  url: 'https://gabrielfernandobc-sys.github.io/inst-ia-Gabriel/',
  /**
   * Endereços (hostname) onde o app é oficial. Fora deles, e fora de localhost, o app avisa que é uma cópia não
   * oficial e aponta para o endereço acima. Domínio próprio ou outra hospedagem: acrescente aqui. Um endereço
   * <projeto>.pages.dev vale também para as prévias da Cloudflare (<prévia>.<projeto>.pages.dev).
   */
  hostsOficiais: ['gabrielfernandobc-sys.github.io'],
  /** Titular dos direitos autorais e responsável pelo app (controlador, na LGPD). */
  titular: 'Gabriel Fernando Bernardes Caetano',
  /** E-mail público de contato. Vazio: as páginas mostram que o canal ainda vai ser divulgado. */
  contato: 'instrumentacao.facilitada@gmail.com',
  anoInicio: 2026,
  /** Onde o site fica hospedado (a política de privacidade explica o que a hospedagem registra). */
  hospedagem: HOSPEDAGENS.githubPages,
  /**
   * Conta opcional (entrar com o Google para guardar o progresso na nuvem), no Supabase. Vazio: o app não mostra
   * nada de conta e não carrega o código dela. Os dois valores ficam em Settings > API Keys do projeto no Supabase; a
   * chave publicável pode ficar no código (só acessa o que as regras do banco permitem). Ao preencher, suba
   * TERMOS.versao e TERMOS.vigencia: a política de privacidade passa a falar da conta. Passo a passo no README.
   */
  conta: {
    supabaseUrl: '',
    chavePublica: '',
    /** Região escolhida ao criar o projeto, como aparece na política de privacidade. */
    regiao: 'São Paulo (Brasil)',
    servico: 'Supabase',
    empresa: 'Supabase, Inc.',
    pais: 'Estados Unidos',
    politica: 'https://supabase.com/privacy',
  },
} as const

/** A conta opcional está ligada (SITE.conta preenchido)? */
export function contaConfigurada(conta: { supabaseUrl: string; chavePublica: string } = SITE.conta): boolean {
  return conta.supabaseUrl.startsWith('https://') && conta.chavePublica.length > 0
}

/**
 * Versão dos termos de uso e da política de privacidade. Mudou algo que a pessoa precisa saber (o que é coletado,
 * o que é permitido)? Suba a versão e a data: quem já aceitou vê o termo de novo na próxima visita.
 */
export const TERMOS = {
  versao: '1',
  vigencia: '2026-12-17',
} as const

/** "17 de dezembro de 2026". */
export function dataPorExtenso(iso: string): string {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** "2026" ou "2026–2027". */
export function anosDireitos(agora = new Date()): string {
  const ano = agora.getFullYear()
  return ano > SITE.anoInicio ? `${SITE.anoInicio}–${ano}` : String(SITE.anoInicio)
}
