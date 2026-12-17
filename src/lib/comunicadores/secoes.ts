// Lições e simuladores da aba Comunicadores. A página junta cada lição ao seu componente; a busca do app
// (tira-dúvidas) usa esta lista para achar a lição certa. `chaves` ajudam a busca e não são mostradas.

export interface LicaoComunicador {
  id: string
  titulo: string
  resumo: string
  chaves: string
}

export const LICOES_COMUNICADORES: LicaoComunicador[] = [
  {
    id: 'sinal',
    titulo: 'Como o HART conversa no 4–20 mA',
    resumo: 'FSK de 1200/2200 Hz por cima da corrente, sem mudar a leitura.',
    chaves: 'HART FSK 1200 Hz 2200 Hz sinal digital corrente analógica mestre primário secundário burst',
  },
  {
    id: 'ligacao',
    titulo: 'Onde ligar o comunicador',
    resumo: 'Nos bornes do transmissor ou sobre o resistor. Toque nos pontos e veja o resultado.',
    chaves: 'garras bornes paralelo série resistor cartão de entrada fonte comunicador 475 Trex malha aberta',
  },
  {
    id: 'resistor',
    titulo: 'Quando o resistor de 250 Ω é necessário',
    resumo: 'Mínimo de 230 Ω para o HART e máximo pela tensão da fonte.',
    chaves: 'resistor 250 ohm 230 ohm carga máxima tensão da fonte queda de tensão bancada calibração',
  },
  {
    id: 'erros',
    titulo: 'Erros comuns',
    resumo: 'Fonte, série, bornes de mA, malha em automático, zero com pressão, bloco em OOS…',
    chaves: 'erro comunicador sem resposta no device found queimar fusível malha em automático manual zero trim damping range bloco OOS',
  },
  {
    id: 'fieldbus',
    titulo: 'Comunicador no Fieldbus e os blocos',
    resumo: 'Ligação no segmento H1 e a função de RB, TB, AI, PID e AO.',
    chaves: 'Foundation Fieldbus FF H1 segmento blocos RB TB AI PID AO modo OOS Auto DD',
  },
]

export interface AparelhoComunicador {
  id: '475' | 'trex'
  titulo: string
  resumo: string
  chaves: string
}

export const APARELHOS: AparelhoComunicador[] = [
  {
    id: '475',
    titulo: 'Comunicador tipo 475',
    resumo: 'Menu clássico numerado (Online › Device setup…), teclas rápidas, valores pendentes e SEND. HART e FF.',
    chaves: 'simulador 475 Field Communicator HART FF menu online device setup range LRV URV damping unidade PV SEND trim loop test',
  },
  {
    id: 'trex',
    titulo: 'Comunicador tipo Trex',
    resumo: 'Tela de toque com Overview, Configure e Service Tools, assistente de ligação, resistor interno e alimentação da malha. HART e FF.',
    chaves: 'simulador Trex AMS tela de toque overview configure service tools resistor interno alimentação da malha HART FF range damping loop test',
  },
]
