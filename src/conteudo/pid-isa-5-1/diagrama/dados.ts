// Dados do P&ID didático da unidade de destilação atmosférica.
// Coordenadas no sistema do SVG (viewBox 0 0 1200 760). O desenho é simplificado
// para ensino: não representa uma unidade real nem substitui o P&ID do projeto.

import type { LocalInstrumento, TipoFuncao, TipoSinal } from '../../../components/isa/tipos'

export type Ponto = [number, number]

export interface InstrumentoPid {
  tag: string
  letras: string
  numero: string
  /** Quantas letras depois da primeira modificam a variável (PDT = 1). */
  modificadores?: number
  simbolo: 'balao' | 'valvula' | 'valvula-onoff' | 'psv'
  local?: LocalInstrumento
  funcao?: TipoFuncao
  x: number
  y: number
  malha: string
  nome: string
  descricao: string
  campo?: string
  falha?: 'FC' | 'FO'
  /** Onde escrever o tag de uma válvula. Padrão: abaixo. */
  rotulo?: 'abaixo' | 'direita'
  /** Linha fina do balão até o processo (tomada de impulso). */
  tomada?: Ponto[][]
  /** Placa de orifício desenhada neste ponto da tubulação. */
  orificio?: Ponto
}

export interface SinalPid {
  malha: string
  tipo: TipoSinal
  pontos: Ponto[]
}

export type TipoMalha =
  | 'Controle simples'
  | 'Cascata'
  | 'Segurança (SIS)'
  | 'Indicação e alarme'
  | 'Análise'
  | 'Proteção mecânica'

export interface MalhaPid {
  id: string
  nome: string
  tipo: TipoMalha
  /** Texto do tour guiado: o que a malha faz e por que existe. */
  explicacao: string
}

export type Produto = 'cru' | 'quente' | 'combustivel' | 'vapor' | 'topo' | 'gas' | 'nafta' | 'querosene' | 'diesel' | 'residuo' | 'alivio'

export interface LinhaProcesso {
  produto: Produto
  pontos: Ponto[]
}

export const PRODUTOS: Record<Produto, string> = {
  cru: 'Petróleo cru',
  quente: 'Carga aquecida (parcialmente vaporizada)',
  combustivel: 'Gás combustível',
  vapor: 'Vapor de retificação',
  topo: 'Vapores de topo',
  gas: 'Gás incondensável',
  nafta: 'Nafta',
  querosene: 'Querosene',
  diesel: 'Diesel',
  residuo: 'Resíduo atmosférico',
  alivio: 'Alívio para tocha',
}

export const LINHAS: LinhaProcesso[] = [
  { produto: 'cru', pontos: [[10, 500], [300, 500]] },
  { produto: 'quente', pontos: [[420, 520], [600, 520]] },
  { produto: 'combustivel', pontos: [[10, 710], [360, 710], [360, 668]] },
  { produto: 'vapor', pontos: [[440, 640], [600, 640]] },
  { produto: 'topo', pontos: [[650, 82], [650, 50], [890, 50], [890, 160]] },
  { produto: 'gas', pontos: [[1030, 160], [1030, 110], [1190, 110]] },
  { produto: 'nafta', pontos: [[930, 220], [930, 247]] },
  { produto: 'nafta', pontos: [[917, 260], [760, 260], [760, 140], [700, 140]] },
  { produto: 'nafta', pontos: [[943, 260], [1190, 260]] },
  { produto: 'querosene', pontos: [[700, 340], [1190, 340]] },
  { produto: 'diesel', pontos: [[700, 450], [1190, 450]] },
  { produto: 'residuo', pontos: [[650, 700], [650, 725], [777, 725]] },
  { produto: 'residuo', pontos: [[803, 725], [1190, 725]] },
  { produto: 'alivio', pontos: [[620, 86], [620, 72]] },
  { produto: 'alivio', pontos: [[610, 64], [540, 64]] },
]

/** Rótulos das correntes nas bordas do desenho. */
export const ROTULOS_CORRENTE: { texto: string; x: number; y: number; fim?: boolean }[] = [
  { texto: 'Petróleo cru', x: 122, y: 491 },
  { texto: 'Gás comb.', x: 12, y: 700 },
  { texto: 'Vapor', x: 444, y: 632 },
  { texto: 'Gás → tocha', x: 1190, y: 126, fim: true },
  { texto: 'Nafta', x: 1190, y: 252, fim: true },
  { texto: 'Querosene', x: 1190, y: 332, fim: true },
  { texto: 'Diesel', x: 1190, y: 442, fim: true },
  { texto: 'Resíduo → vácuo', x: 1190, y: 717, fim: true },
  { texto: 'Tocha', x: 542, y: 56 },
]

export const MALHAS: MalhaPid[] = [
  {
    id: 'carga',
    nome: 'Vazão de carga do forno',
    tipo: 'Controle simples',
    explicacao:
      'O petróleo pré-aquecido entra no forno com vazão controlada. O FT-101 mede pela placa de orifício, o FIC-101 compara com o setpoint definido pela operação e posiciona a FV-101. É a malha que define a carga da unidade.',
  },
  {
    id: 'temp-forno',
    nome: 'Temperatura de saída do forno (cascata)',
    tipo: 'Cascata',
    explicacao:
      'A temperatura de saída do forno decide quanto da carga vaporiza na torre. O TIC-102 (mestre) não mexe direto na válvula: ele diz ao FIC-103 (escravo) quanto gás combustível quer. O escravo corrige na hora variações de pressão do gás, antes que elas afetem a temperatura.',
  },
  {
    id: 'sis-forno',
    nome: 'Proteção do forno por vazão muito baixa',
    tipo: 'Segurança (SIS)',
    explicacao:
      'Se a carga parar, os tubos do forno superaquecem em minutos. Um transmissor dedicado (FT-114) alimenta a lógica do SIS (FSLL-114), que fecha a XV-114 e corta o gás combustível. Sensor, lógica e válvula são independentes da malha de controle.',
  },
  {
    id: 'dp-torre',
    nome: 'Perda de carga da torre',
    tipo: 'Indicação e alarme',
    explicacao:
      'O PDT-110 mede a diferença de pressão entre a zona de flash e o topo. O PDI-110 mostra esse valor ao operador. Subida rápida indica inundação dos pratos, quando o líquido não consegue descer e a separação piora.',
  },
  {
    id: 'temp-topo',
    nome: 'Temperatura de topo pelo refluxo',
    tipo: 'Controle simples',
    explicacao:
      'Parte da nafta condensada volta à torre como refluxo. O TIC-105 ajusta a TV-105: mais refluxo esfria o topo e torna a nafta mais leve; menos refluxo deixa passar componentes mais pesados.',
  },
  {
    id: 'pressao-topo',
    nome: 'Pressão do topo',
    tipo: 'Controle simples',
    explicacao:
      'A pressão da torre afeta todos os pontos de ebulição. O PT-104 mede no vaso de topo e o PIC-104 alivia gases incondensáveis pela PV-104 para manter a pressão estável.',
  },
  {
    id: 'nivel-topo',
    nome: 'Nível do vaso de topo',
    tipo: 'Controle simples',
    explicacao:
      'O vaso V-101 acumula a nafta condensada. O LT-106 mede o nível e o LIC-106 abre ou fecha a LV-106, mandando a nafta excedente para tratamento e tancagem.',
  },
  {
    id: 'alarme-topo',
    nome: 'Nível muito alto no vaso de topo',
    tipo: 'Indicação e alarme',
    explicacao:
      'Uma chave independente (LSHH-113) avisa o operador pelo LAHH-113 se o nível subir demais. Sem esse aviso, líquido pode ser arrastado para a linha de gás e chegar à tocha.',
  },
  {
    id: 'analise',
    nome: 'Analisador de nafta',
    tipo: 'Análise',
    explicacao:
      'O AT-111 analisa a nafta em linha (por exemplo, a curva de destilação). O resultado chega ao SDCD e orienta o ajuste da temperatura de topo, antes que o laboratório confirme.',
  },
  {
    id: 'querosene',
    nome: 'Retirada de querosene',
    tipo: 'Controle simples',
    explicacao:
      'A vazão de cada retirada lateral define a faixa de ebulição do corte. O FIC-109 controla a retirada de querosene pela FV-109, com medição no FT-109.',
  },
  {
    id: 'diesel',
    nome: 'Retirada de diesel',
    tipo: 'Controle simples',
    explicacao:
      'Mesma lógica da retirada de querosene, um pouco mais abaixo na torre: FT-108 mede, FIC-108 controla e FV-108 atua.',
  },
  {
    id: 'nivel-fundo',
    nome: 'Nível de fundo da torre',
    tipo: 'Controle simples',
    explicacao:
      'O resíduo atmosférico acumula no fundo. O LT-107 mede o nível (geralmente com selo diafragma e capilar, por causa da temperatura) e o LIC-107 ajusta a LV-107, que envia o resíduo à destilação a vácuo.',
  },
  {
    id: 'alivio',
    nome: 'Alívio de pressão da torre',
    tipo: 'Proteção mecânica',
    explicacao:
      'A PSV-112 é a última barreira: abre pela força da pressão contra a mola, sem precisar de energia ou sinal. Protege a torre mesmo que todos os instrumentos falhem.',
  },
]

export const INSTRUMENTOS: InstrumentoPid[] = [
  // --- Carga do forno
  {
    tag: 'FT-101', letras: 'FT', numero: '101', simbolo: 'balao', local: 'campo', x: 110, y: 455, malha: 'carga',
    nome: 'Transmissor de vazão de carga',
    descricao: 'Mede a vazão de petróleo que entra no forno pela diferença de pressão criada pela placa de orifício FE-101.',
    campo: 'É um transmissor de pressão diferencial com manifold. Antes de qualquer intervenção, equalize o manifold para não sobrecarregar a célula.',
    tomada: [[[110, 473], [110, 500]]], orificio: [110, 500],
  },
  {
    tag: 'FIC-101', letras: 'FIC', numero: '101', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 150, y: 410, malha: 'carga',
    nome: 'Controlador de vazão de carga',
    descricao: 'Bloco de controle no SDCD. O operador define o setpoint conforme a carga da unidade e o controlador posiciona a FV-101.',
  },
  {
    tag: 'FV-101', letras: 'FV', numero: '101', simbolo: 'valvula', x: 210, y: 500, malha: 'carga', falha: 'FO',
    nome: 'Válvula de controle de carga',
    descricao: 'Ajusta a vazão de petróleo para o forno. Falha aberta: sem sinal, mantém fluxo nos tubos e evita superaquecimento.',
  },
  // --- Temperatura do forno (cascata)
  {
    tag: 'TT-102', letras: 'TT', numero: '102', simbolo: 'balao', local: 'campo', x: 480, y: 475, malha: 'temp-forno',
    nome: 'Transmissor de temperatura de saída do forno',
    descricao: 'Termopar num poço termométrico na linha de saída do forno, ligado ao transmissor. É uma das temperaturas mais importantes da unidade.',
    campo: 'Nessa faixa (por volta de 350 a 370 °C) o termopar tipo K é comum. Na calibração, confira o tipo configurado e a compensação de junta fria.',
    tomada: [[[480, 493], [480, 520]]],
  },
  {
    tag: 'TIC-102', letras: 'TIC', numero: '102', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 480, y: 410, malha: 'temp-forno',
    nome: 'Controlador de temperatura (mestre)',
    descricao: 'Compara a temperatura de saída com o setpoint e envia ao FIC-103 a vazão de gás combustível necessária.',
  },
  {
    tag: 'FT-103', letras: 'FT', numero: '103', simbolo: 'balao', local: 'campo', x: 170, y: 660, malha: 'temp-forno',
    nome: 'Transmissor de vazão de gás combustível',
    descricao: 'Mede a vazão de gás para os queimadores do forno.',
    tomada: [[[170, 678], [170, 710]]], orificio: [170, 710],
  },
  {
    tag: 'FIC-103', letras: 'FIC', numero: '103', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 250, y: 620, malha: 'temp-forno',
    nome: 'Controlador de vazão de gás (escravo)',
    descricao: 'Recebe o setpoint remoto do TIC-102 e ajusta a FV-103. Corrige rápido as variações de pressão do gás.',
    campo: 'Na tela, o escravo de uma cascata fica em modo "cascata" ou "remoto". Se alguém passar para automático local, o TIC-102 deixa de comandar.',
  },
  {
    tag: 'FV-103', letras: 'FV', numero: '103', simbolo: 'valvula', x: 250, y: 710, malha: 'temp-forno', falha: 'FC',
    nome: 'Válvula de gás combustível',
    descricao: 'Recebe sinal do FIC-103, por isso é FV e não TV. Falha fechada: sem sinal, corta o combustível, que é a condição segura.',
  },
  // --- SIS do forno
  {
    tag: 'FT-114', letras: 'FT', numero: '114', simbolo: 'balao', local: 'campo', x: 50, y: 545, malha: 'sis-forno',
    nome: 'Transmissor de vazão do SIS',
    descricao: 'Transmissor dedicado à segurança, separado do FT-101. Assim, uma falha no instrumento de controle não derruba também a proteção.',
    tomada: [[[50, 527], [50, 500]]], orificio: [50, 500],
  },
  {
    tag: 'FSLL-114', letras: 'FSLL', numero: '114', simbolo: 'balao', local: 'central-oculto', funcao: 'logico', x: 50, y: 620, malha: 'sis-forno',
    nome: 'Lógica de vazão muito baixa (SIS)',
    descricao: 'Função executada no sistema instrumentado de segurança (losango no quadrado). Linha tracejada: fica no armário, sem acesso do operador.',
    campo: 'Alterar ponto de ajuste ou fazer bypass de uma função do SIS exige autorização formal, conforme o procedimento da unidade.',
  },
  {
    tag: 'XV-114', letras: 'XV', numero: '114', simbolo: 'valvula-onoff', x: 100, y: 710, malha: 'sis-forno', falha: 'FC',
    nome: 'Válvula de bloqueio de gás combustível',
    descricao: 'Válvula on/off de bloqueio (shutdown). A letra X é "não classificada"; muitas empresas a usam para válvulas de bloqueio e declaram isso na legenda.',
    campo: 'Válvulas de SIS passam por teste de prova periódico. Verifique tempo de fechamento e estanqueidade conforme o plano de testes.',
  },
  // --- Torre
  {
    tag: 'PDT-110', letras: 'PDT', numero: '110', modificadores: 1, simbolo: 'balao', local: 'campo', x: 560, y: 300, malha: 'dp-torre',
    nome: 'Transmissor de pressão diferencial da torre',
    descricao: 'Mede a diferença de pressão entre a região da zona de flash e o topo da torre.',
    tomada: [[[560, 282], [560, 160], [600, 160]], [[560, 318], [560, 470], [600, 470]]],
  },
  {
    tag: 'PDI-110', letras: 'PDI', numero: '110', modificadores: 1, simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 490, y: 300, malha: 'dp-torre',
    nome: 'Indicador de pressão diferencial',
    descricao: 'Mostra a perda de carga ao operador, normalmente com alarme de alta.',
  },
  {
    tag: 'TT-105', letras: 'TT', numero: '105', simbolo: 'balao', local: 'campo', x: 730, y: 100, malha: 'temp-topo',
    nome: 'Transmissor de temperatura de topo',
    descricao: 'Mede a temperatura no topo da torre, ligada à qualidade da nafta.',
    tomada: [[[712, 100], [700, 100]]],
  },
  {
    tag: 'TIC-105', letras: 'TIC', numero: '105', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 820, y: 180, malha: 'temp-topo',
    nome: 'Controlador de temperatura de topo',
    descricao: 'Controla a temperatura do topo manipulando a vazão de refluxo.',
  },
  {
    tag: 'TV-105', letras: 'TV', numero: '105', simbolo: 'valvula', x: 820, y: 260, malha: 'temp-topo', falha: 'FO', rotulo: 'direita',
    nome: 'Válvula de refluxo',
    descricao: 'Mexe numa vazão, mas é TV porque obedece ao controlador de temperatura. Falha aberta: na dúvida, manda mais refluxo e protege a qualidade da nafta.',
  },
  {
    tag: 'PT-104', letras: 'PT', numero: '104', simbolo: 'balao', local: 'campo', x: 950, y: 120, malha: 'pressao-topo',
    nome: 'Transmissor de pressão do vaso de topo',
    descricao: 'Mede a pressão no vaso de topo, que acompanha a pressão da torre.',
    tomada: [[[950, 138], [950, 160]]],
  },
  {
    tag: 'PIC-104', letras: 'PIC', numero: '104', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 1100, y: 50, malha: 'pressao-topo',
    nome: 'Controlador de pressão de topo',
    descricao: 'Mantém a pressão abrindo a PV-104 para aliviar os gases que não condensam.',
  },
  {
    tag: 'PV-104', letras: 'PV', numero: '104', simbolo: 'valvula', x: 1100, y: 110, malha: 'pressao-topo', falha: 'FO', rotulo: 'direita',
    nome: 'Válvula de gás de topo',
    descricao: 'Envia o gás incondensável para tocha ou compressão. Falha aberta, para não pressurizar o sistema.',
  },
  {
    tag: 'LT-106', letras: 'LT', numero: '106', simbolo: 'balao', local: 'campo', x: 1085, y: 190, malha: 'nivel-topo',
    nome: 'Transmissor de nível do vaso de topo',
    descricao: 'Mede o nível de nafta no vaso V-101 (por pressão diferencial ou radar, conforme o projeto).',
    tomada: [[[1067, 190], [1040, 190]]],
  },
  {
    tag: 'LIC-106', letras: 'LIC', numero: '106', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 1150, y: 190, malha: 'nivel-topo',
    nome: 'Controlador de nível do vaso de topo',
    descricao: 'Mantém o nível do vaso ajustando a saída de nafta.',
  },
  {
    tag: 'LV-106', letras: 'LV', numero: '106', simbolo: 'valvula', x: 1100, y: 260, malha: 'nivel-topo', falha: 'FC',
    nome: 'Válvula de saída de nafta',
    descricao: 'Manda a nafta produzida para tratamento e tancagem.',
  },
  {
    tag: 'LSHH-113', letras: 'LSHH', numero: '113', simbolo: 'balao', local: 'campo', x: 1000, y: 120, malha: 'alarme-topo',
    nome: 'Chave de nível muito alto',
    descricao: 'Chave independente do transmissor de nível. Muda de estado quando o líquido atinge o ponto ajustado.',
    tomada: [[[1000, 138], [1000, 160]]],
  },
  {
    tag: 'LAHH-113', letras: 'LAHH', numero: '113', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 1000, y: 70, malha: 'alarme-topo',
    nome: 'Alarme de nível muito alto',
    descricao: 'Alarme na tela do operador, acionado pela LSHH-113.',
  },
  {
    tag: 'AT-111', letras: 'AT', numero: '111', simbolo: 'balao', local: 'campo', x: 1040, y: 300, malha: 'analise',
    nome: 'Analisador de nafta',
    descricao: 'Analisador em linha instalado num abrigo, com sistema de amostragem. O resultado vai ao SDCD.',
    campo: 'A maioria dos problemas de analisador está na amostragem: filtro entupido, tempo de transporte longo ou retorno de amostra bloqueado.',
    tomada: [[[1040, 282], [1040, 260]]],
  },
  {
    tag: 'FT-109', letras: 'FT', numero: '109', simbolo: 'balao', local: 'campo', x: 790, y: 300, malha: 'querosene',
    nome: 'Transmissor de vazão de querosene',
    descricao: 'Mede a vazão da retirada lateral de querosene.',
    tomada: [[[790, 318], [790, 340]]], orificio: [790, 340],
  },
  {
    tag: 'FIC-109', letras: 'FIC', numero: '109', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 870, y: 300, malha: 'querosene',
    nome: 'Controlador de vazão de querosene',
    descricao: 'Controla a retirada, o que define a faixa de ebulição do corte.',
  },
  {
    tag: 'FV-109', letras: 'FV', numero: '109', simbolo: 'valvula', x: 950, y: 340, malha: 'querosene', falha: 'FC',
    nome: 'Válvula de querosene',
    descricao: 'Elemento final da retirada de querosene.',
  },
  {
    tag: 'FT-108', letras: 'FT', numero: '108', simbolo: 'balao', local: 'campo', x: 790, y: 410, malha: 'diesel',
    nome: 'Transmissor de vazão de diesel',
    descricao: 'Mede a vazão da retirada lateral de diesel.',
    tomada: [[[790, 428], [790, 450]]], orificio: [790, 450],
  },
  {
    tag: 'FIC-108', letras: 'FIC', numero: '108', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 870, y: 410, malha: 'diesel',
    nome: 'Controlador de vazão de diesel',
    descricao: 'Controla a retirada de diesel.',
  },
  {
    tag: 'FV-108', letras: 'FV', numero: '108', simbolo: 'valvula', x: 950, y: 450, malha: 'diesel', falha: 'FC',
    nome: 'Válvula de diesel',
    descricao: 'Elemento final da retirada de diesel.',
  },
  {
    tag: 'LT-107', letras: 'LT', numero: '107', simbolo: 'balao', local: 'campo', x: 745, y: 645, malha: 'nivel-fundo',
    nome: 'Transmissor de nível de fundo',
    descricao: 'Mede o nível de resíduo no fundo da torre por pressão diferencial, com duas tomadas.',
    campo: 'Em fundo de torre é comum usar selo diafragma com capilar, por causa da temperatura e da viscosidade do resíduo.',
    tomada: [[[745, 627], [745, 610], [700, 610]], [[745, 663], [745, 680], [700, 680]]],
  },
  {
    tag: 'LIC-107', letras: 'LIC', numero: '107', simbolo: 'balao', local: 'central', funcao: 'compartilhado', x: 830, y: 645, malha: 'nivel-fundo',
    nome: 'Controlador de nível de fundo',
    descricao: 'Mantém o nível de fundo ajustando a saída de resíduo.',
  },
  {
    tag: 'LV-107', letras: 'LV', numero: '107', simbolo: 'valvula', x: 920, y: 725, malha: 'nivel-fundo', falha: 'FC',
    nome: 'Válvula de resíduo atmosférico',
    descricao: 'Envia o resíduo para a destilação a vácuo.',
  },
  {
    tag: 'PSV-112', letras: 'PSV', numero: '112', modificadores: 1, simbolo: 'psv', x: 620, y: 64, malha: 'alivio',
    nome: 'Válvula de segurança e alívio',
    descricao: 'Abre pela força da pressão contra uma mola, sem energia nem sinal, quando a pressão passa do valor de ajuste.',
    campo: 'PSVs têm inspeção e calibração periódicas, com registro e lacre. Os prazos seguem a NR-13 e o plano de inspeção da unidade.',
  },
]

export const SINAIS: SinalPid[] = [
  { malha: 'carga', tipo: 'eletrico', pontos: [[110, 437], [110, 410], [132, 410]] },
  { malha: 'carga', tipo: 'eletrico', pontos: [[168, 410], [210, 410], [210, 472]] },
  { malha: 'temp-forno', tipo: 'eletrico', pontos: [[480, 457], [480, 428]] },
  { malha: 'temp-forno', tipo: 'eletrico', pontos: [[462, 410], [250, 410], [250, 602]] },
  { malha: 'temp-forno', tipo: 'eletrico', pontos: [[188, 660], [210, 660], [210, 620], [232, 620]] },
  { malha: 'temp-forno', tipo: 'eletrico', pontos: [[250, 638], [250, 682]] },
  { malha: 'sis-forno', tipo: 'eletrico', pontos: [[50, 563], [50, 602]] },
  { malha: 'sis-forno', tipo: 'eletrico', pontos: [[68, 620], [100, 620], [100, 682]] },
  { malha: 'dp-torre', tipo: 'eletrico', pontos: [[542, 300], [508, 300]] },
  { malha: 'temp-topo', tipo: 'eletrico', pontos: [[748, 100], [820, 100], [820, 162]] },
  { malha: 'temp-topo', tipo: 'eletrico', pontos: [[820, 198], [820, 232]] },
  { malha: 'pressao-topo', tipo: 'eletrico', pontos: [[950, 102], [950, 30], [1100, 30], [1100, 32]] },
  { malha: 'pressao-topo', tipo: 'eletrico', pontos: [[1100, 68], [1100, 82]] },
  { malha: 'nivel-topo', tipo: 'eletrico', pontos: [[1103, 190], [1132, 190]] },
  { malha: 'nivel-topo', tipo: 'eletrico', pontos: [[1150, 208], [1150, 222], [1100, 222], [1100, 232]] },
  { malha: 'alarme-topo', tipo: 'eletrico', pontos: [[1000, 102], [1000, 88]] },
  { malha: 'querosene', tipo: 'eletrico', pontos: [[808, 300], [852, 300]] },
  { malha: 'querosene', tipo: 'eletrico', pontos: [[888, 300], [950, 300], [950, 312]] },
  { malha: 'diesel', tipo: 'eletrico', pontos: [[808, 410], [852, 410]] },
  { malha: 'diesel', tipo: 'eletrico', pontos: [[888, 410], [950, 410], [950, 422]] },
  { malha: 'nivel-fundo', tipo: 'eletrico', pontos: [[763, 645], [812, 645]] },
  { malha: 'nivel-fundo', tipo: 'eletrico', pontos: [[848, 645], [920, 645], [920, 697]] },
]

export function membrosDaMalha(malha: string): InstrumentoPid[] {
  return INSTRUMENTOS.filter((i) => i.malha === malha)
}
