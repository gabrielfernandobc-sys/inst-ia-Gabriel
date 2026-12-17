// Seções da aba Fieldbus. A página usa esta lista para os chips e a busca do app (tira-dúvidas) para achar cada seção.
// `chaves`: palavras que aparecem no texto da seção e ajudam a busca; não são mostradas.

export interface SecaoFieldbus {
  id: string
  nome: string
  titulo: string
  sub: string
  /** Uma frase sobre a seção, mostrada nos resultados da busca. */
  resumo: string
  chaves: string
}

export const SECOES_FIELDBUS: SecaoFieldbus[] = [
  {
    id: '',
    nome: 'Visão geral',
    titulo: 'Um par de fios, vários instrumentos, tudo digital',
    sub: 'Foundation Fieldbus H1',
    resumo: 'Como a rede H1 leva energia e dados de vários instrumentos num par de fios, comparada ao 4–20 mA e ao HART.',
    chaves: 'FF H1 rede digital 4-20 mA HART comparação status host SDCD controle no campo posicionador',
  },
  {
    id: 'fisica',
    nome: 'Camada física',
    titulo: 'Cabo, alimentação, terminadores e sinal',
    sub: 'Camada física e segmento',
    resumo: 'Sinal Manchester, condicionador, terminadores, tronco e spurs, e as contas de tensão e comprimento do segmento.',
    chaves: 'Manchester 31,25 kbit/s condicionador de energia fonte terminador 100 ohm tronco trunk spur coupler caixa de junção topologia cabo tipo A comprimento tensão segmento',
  },
  {
    id: 'barreiras',
    nome: 'Barreiras Ex',
    titulo: 'Área classificada: barreira de campo e a saída de 13 V',
    sub: 'Barreiras Ex',
    resumo: 'Barreira de campo Ex ia, FISCO e High Power Trunk, por que a saída tem uns 13 V e as regras de ouro.',
    chaves: 'barreira de campo FieldBarrier Pepperl+Fuchs 13 V Ex ia Ex ic FISCO High Power Trunk área classificada segurança intrínseca saída spur 43 mA',
  },
  {
    id: 'aterramento',
    nome: 'Aterramento',
    titulo: 'Aterramento e blindagem: por que um ponto só',
    sub: 'Aterramento',
    resumo: 'Blindagem aterrada num ponto só, laço de terra, aterramento capacitivo e como testar.',
    chaves: 'blindagem malha terra laço de terra aterramento capacitivo ponto único ruído inversor equipotencial',
  },
  {
    id: 'las',
    nome: 'Comunicação',
    titulo: 'Quem fala quando: LAS, live list e macrociclo',
    sub: 'Comunicação e LAS',
    resumo: 'LAS, live list, endereços, Link Master e o macrociclo da comunicação.',
    chaves: 'LAS Link Active Scheduler Link Master live list endereço CD compel data PT pass token macrociclo escalonado publicação',
  },
  {
    id: 'blocos',
    nome: 'Blocos',
    titulo: 'Blocos de função, modos e status',
    sub: 'Blocos FF',
    resumo: 'RB, TB, AI, PID, AO e outros: ligações, modos (Target e Actual) e status do valor.',
    chaves: 'bloco de função RB TB AI AO PID DI DO modo OOS Auto Man Cas Target Actual Permitted status Good Bad Uncertain BKCAL MODE_BLK',
  },
  {
    id: 'diagnostico',
    nome: 'Diagnóstico',
    titulo: 'Como achar o defeito no segmento e nos blocos',
    sub: 'Diagnóstico',
    resumo: 'Roteiro de diagnóstico, valores de referência e a bancada com osciloscópio e defeitos para achar.',
    chaves: 'bancada osciloscópio sinal mV ruído jitter retransmissões tensão testador módulo de diagnóstico BLOCK_ERR defeito curto',
  },
  {
    id: 'problemas',
    nome: 'Problemas típicos',
    titulo: 'Problemas típicos e como resolver',
    sub: 'Problemas típicos',
    resumo: 'Assistente e cartões com o que medir para confirmar e como resolver cada defeito típico.',
    chaves: 'segmento caiu live list intermitente curto spur terminador faltando sobrando chuva água ruído barreira LED endereço 0xF8 malha não controla assistente',
  },
]
