// Dados do app usados no rodapé, nas páginas legais, no termo de aceite, no aviso de cópia não oficial e nas
// etiquetas de SEO do index.html (o vite.config.ts lê este arquivo). Mudou o endereço, o responsável ou o contato?
// Mude só aqui.

export const SITE = {
  nome: 'Instrumentação Industrial',
  descricao:
    'Aprenda, teste e tire dúvidas de instrumentação industrial e analítica, com foco em refinaria: P&ID e simbologia ISA, malhas de controle, medição, Fieldbus, comunicadores HART e as normas mais usadas.',
  /** Endereço oficial do app, com barra no fim. */
  url: 'https://gabrielfernandobc-sys.github.io/inst-ia-Gabriel/',
  /**
   * Endereços (hostname) onde o app é oficial. Fora deles, e fora de localhost, o app avisa que é uma cópia não
   * oficial e aponta para o endereço acima. Domínio próprio ou outra hospedagem: acrescente aqui.
   */
  hostsOficiais: ['gabrielfernandobc-sys.github.io'],
  /** Titular dos direitos autorais e responsável pelo app (controlador, na LGPD). */
  titular: 'Gabriel',
  /** E-mail público de contato. Vazio: as páginas mostram que o canal ainda vai ser divulgado. */
  contato: '',
  anoInicio: 2026,
  /** Onde o site fica hospedado (a política de privacidade explica o que a hospedagem registra). */
  hospedagem: {
    servico: 'GitHub Pages',
    empresa: 'GitHub, Inc.',
    pais: 'Estados Unidos',
    politica: 'https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement',
  },
} as const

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
