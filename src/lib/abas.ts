// Abas do app: menu do topo (desktop), barra de baixo (celular), ícones do canto e atalhos do Início.

export interface Aba {
  nome: string
  rotulo: string
  /** Rótulo reduzido para a barra do celular. */
  curto?: string
  caminho: string
  /** Desenho do ícone (path SVG num quadro de 32×32). */
  d: string
  /** Frase do cartão de atalho no Início (só nas abas práticas). */
  descricao?: string
}

export const ABAS: Aba[] = [
  { nome: 'inicio', rotulo: 'Início', caminho: '', d: 'M4 13 16 4l12 9v14a1 1 0 0 1-1 1h-7v-8h-8v8H5a1 1 0 0 1-1-1Z' },
  { nome: 'modulos', rotulo: 'Módulos', caminho: 'modulos', d: 'M4 4h10v10H4Zm14 0h10v10H18ZM4 18h10v10H4Zm14 0h10v10H18Z' },
  { nome: 'simulacoes', rotulo: 'Simulações', caminho: 'simulacoes', d: 'M3 5h9v7H3Zm17 15h9v7h-9ZM12 8.5h4.5v15H20', descricao: 'Monte o P&ID, ligue as linhas e veja a malha rodando. Desafios e comunicador na malha.' },
  { nome: 'calculos', rotulo: 'Cálculos', caminho: 'calculos', d: 'M8 3h16a1 1 0 0 1 1 1v24a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 4h10v5H11Zm0 10h2m3 0h0.5m3.5 0h1M11 22h2m3 0h0.5m3.5 0h1', descricao: 'Range de transmissor, placa de orifício, selo remoto, termopar e Pt100, com a conta animada.' },
  { nome: 'fieldbus', rotulo: 'Fieldbus', caminho: 'fieldbus', d: 'M2 8h28M7.5 8v10m8.5-10v10m8.5-10v10M5 18h5v6H5Zm8.5 0h5v6h-5Zm8.5 0h5v6h-5Z', descricao: 'Camada física, barreira de 13 V, LAS, blocos e a bancada para achar defeitos.' },
  { nome: 'comunicadores', rotulo: 'Comunicadores', curto: 'Comunic.', caminho: 'comunicadores', d: 'M10 4h12a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm1.5 3.5h9v8h-9ZM13 20h.5m2.5 0h.5m2.5 0h.5M13 24h.5m2.5 0h.5m2.5 0h.5M12 4V1.5m8 2.5V1.5', descricao: 'Onde prender as garras, resistor de 250 Ω e simuladores tipo 475 e tipo Trex.' },
  { nome: 'duvidas', rotulo: 'Buscar no app', caminho: 'duvidas', d: 'M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm7.2-2.8L28 28' },
  { nome: 'progresso', rotulo: 'Progresso', caminho: 'progresso', d: 'M4 28V18m8 10V10m8 18v-14m8 14V4' },
  { nome: 'sobre', rotulo: 'Sobre', caminho: 'sobre', d: 'M16 29a13 13 0 1 0 0-26 13 13 0 0 0 0 26Zm0-15v8m0-12.5v.5' },
]
