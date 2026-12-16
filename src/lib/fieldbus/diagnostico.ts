// Diagnóstico de segmento FF H1: faixas de leitura e casos de defeito para a bancada de diagnóstico.
// Faixas de sinal e ruído conforme guias de comissionamento (sinal medido pico a pico no barramento).
import { analisarSaida, classificarTensaoEx, classificarTronco, correnteTronco_mA } from './barreira'

export type Faixa = 'bom' | 'atencao' | 'ruim'

export interface Classificacao {
  faixa: Faixa
  texto: string
}

export function classificarSinal(mV: number): Classificacao {
  if (mV < 150) return { faixa: 'ruim', texto: 'Insuficiente: abaixo do mínimo que o receptor enxerga (150 mV).' }
  if (mV < 350) return { faixa: 'atencao', texto: 'Baixo (marginal): terminador a mais, curto parcial ou equipamento fraco.' }
  if (mV < 800) return { faixa: 'bom', texto: 'Bom: entre 350 e 700 mV é o esperado.' }
  return { faixa: 'atencao', texto: 'Alto: 800 mV ou mais indica terminador faltando.' }
}

export function classificarRuido(mV: number): Classificacao {
  if (mV <= 25) return { faixa: 'bom', texto: 'Excelente (até 25 mV).' }
  if (mV <= 50) return { faixa: 'bom', texto: 'Aceitável (25 a 50 mV).' }
  if (mV < 100) return { faixa: 'atencao', texto: 'Marginal (50 a 100 mV): investigue blindagem e cabos próximos.' }
  return { faixa: 'ruim', texto: 'Ruim (100 mV ou mais): mensagens corrompidas e retransmissões.' }
}

export function classificarTensao(v: number): Classificacao {
  if (v < 9) return { faixa: 'ruim', texto: 'Abaixo de 9 V: o equipamento não opera.' }
  if (v < 11) return { faixa: 'atencao', texto: 'Entre 9 e 11 V: funciona, mas sem folga.' }
  if (v <= 32) return { faixa: 'bom', texto: 'Dentro de 9 a 32 V.' }
  return { faixa: 'ruim', texto: 'Acima de 32 V: fora da norma.' }
}

/** Jitter: desvio do cruzamento por zero. Meio bit = 16 µs; acima de alguns µs o receptor começa a errar. */
export function classificarJitter(us: number): Classificacao {
  if (us < 1) return { faixa: 'bom', texto: 'Baixo: as transições caem no lugar certo.' }
  if (us < 2.5) return { faixa: 'atencao', texto: 'Subindo: reflexões ou ruído deslocam as transições.' }
  return { faixa: 'ruim', texto: 'Alto: transições fora do lugar, risco de erro de bit.' }
}

export function classificarRetransmissoes(porMin: number): Classificacao {
  if (porMin === 0) return { faixa: 'bom', texto: 'Nenhuma.' }
  if (porMin <= 3) return { faixa: 'atencao', texto: 'Algumas: acompanhe se aumentam.' }
  return { faixa: 'ruim', texto: 'Muitas: mensagens sendo corrompidas.' }
}

export const EQUIPAMENTOS = [
  { tag: 'PT-101', endereco: 0x14, tipo: 'Transmissor de pressão' },
  { tag: 'TT-102', endereco: 0x15, tipo: 'Transmissor de temperatura' },
  { tag: 'FT-103', endereco: 0x16, tipo: 'Transmissor de vazão' },
  { tag: 'FV-104', endereco: 0x17, tipo: 'Posicionador da válvula' },
] as const

export type Tag = (typeof EQUIPAMENTOS)[number]['tag']

/** Sinal de cada equipamento no comissionamento (linha de base), em mV p-p. */
export const BASE_SINAL: Record<Tag, number> = { 'PT-101': 620, 'TT-102': 590, 'FT-103': 640, 'FV-104': 570 }

export interface Leitura {
  /** Tensão DC nos bornes do equipamento mais distante (V). */
  vdc: number
  /** Só com barreira de campo: tensão na entrada da barreira, lado do tronco (V). */
  vTronco?: number
  /** Só com barreira de campo: tensão nos bornes de cada instrumento, atrás da barreira (V). */
  vEquip?: Partial<Record<Tag, number>>
  /** Sinal de cada equipamento (mV p-p); null = não transmite. */
  sinal: Record<Tag, number | null>
  ruido: number
  jitter: number
  retransmissoesMin: number
  /** Equipamentos na live list (além do host). */
  vivos: Tag[]
  /** Equipamentos que entram e saem da live list. */
  intermitentes?: Tag[]
  /** Desbalanço em relação à terra (%); acima de ~10 % já é suspeito. */
  desbalanco: number
  /** LED de curto do device coupler (ou da saída da barreira). */
  couplerCurto?: Tag
  /** LED PWR da barreira piscando (entrada abaixo da faixa). */
  pwrPisca?: boolean
  /** Teste a frio (segmento desligado, equipamentos desconectados). */
  frio: { maisMenos: string; sinalBlindagem: string; blindagemTerra: string }
  /** Forma de onda no osciloscópio. */
  onda: { amplitude: number; reflexao: number; ruido: number; jitter: number; inversao?: boolean }
}

export interface CasoDiagnostico {
  id: string
  /** Nome curto do defeito (botões do modo livre e alternativas). */
  nome: string
  /** O que a operação ou o técnico relata. */
  relato: string
  leitura: Leitura
  /** Causa explicada. */
  explicacao: string
  /** Como corrigir. */
  correcao: string
}

const FRIO_OK = { maisMenos: '> 50 kΩ, subindo (carga do capacitor do terminador)', sinalBlindagem: '> 20 MΩ', blindagemTerra: '> 20 MΩ (aterramento do painel solto para o teste)' }
const todos: Tag[] = ['PT-101', 'TT-102', 'FT-103', 'FV-104']
const escala = (f: number): Record<Tag, number> =>
  Object.fromEntries(todos.map((t) => [t, Math.round(BASE_SINAL[t] * f)])) as Record<Tag, number>

export const CASOS: CasoDiagnostico[] = [
  {
    id: 'normal',
    nome: 'Segmento saudável',
    relato: 'Inspeção de rotina. Ninguém reclamou de nada.',
    leitura: {
      vdc: 18.6,
      sinal: escala(1),
      ruido: 14,
      jitter: 0.3,
      retransmissoesMin: 0,
      vivos: todos,
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 600, reflexao: 0, ruido: 14, jitter: 0.3 },
    },
    explicacao: 'Tensão com folga, sinal entre 350 e 700 mV parecido com o comissionamento, ruído baixo, nenhuma retransmissão e todos na live list.',
    correcao: 'Nada a corrigir. Guarde estas leituras como referência para comparar no futuro.',
  },
  {
    id: 'sem-terminador',
    nome: 'Terminador faltando',
    relato: 'Depois de uma manutenção na caixa de junção, a comunicação ficou intermitente.',
    leitura: {
      vdc: 18.7,
      sinal: escala(2),
      ruido: 32,
      jitter: 1.6,
      retransmissoesMin: 7,
      vivos: todos,
      intermitentes: ['FV-104'],
      desbalanco: 3,
      frio: { ...FRIO_OK, maisMenos: '> 50 kΩ, subindo' },
      onda: { amplitude: 1200, reflexao: 0.55, ruido: 32, jitter: 1.6 },
    },
    explicacao:
      'Com um terminador só, a impedância do barramento dobra (100 Ω em vez de 50 Ω) e o sinal de todos dobra. Sem casamento de impedância, a onda reflete na ponta do cabo: aparecem degraus e “orelhas” depois de cada transição, o jitter sobe e há retransmissões.',
    correcao: 'Recoloque o terminador (100 Ω + 1 µF) na ponta do tronco. Confira se o terminador interno do coupler ou do condicionador está ligado onde deve.',
  },
  {
    id: 'terminador-a-mais',
    nome: 'Terminador a mais',
    relato: 'Trocaram um device coupler. Tudo funciona, mas o host mostra sinal menor em todos os equipamentos.',
    leitura: {
      vdc: 18.5,
      sinal: escala(2 / 3),
      ruido: 15,
      jitter: 0.5,
      retransmissoesMin: 1,
      vivos: todos,
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 400, reflexao: 0.12, ruido: 15, jitter: 0.5 },
    },
    explicacao:
      'Três terminadores em paralelo dão cerca de 33 Ω: o sinal de todos cai para 2/3 do comissionamento ao mesmo tempo. Ainda pode ficar acima de 350 mV, por isso é preciso comparar com a linha de base. Com ruído, a folga acaba.',
    correcao: 'Desligue o terminador do coupler novo (chave ou jumper “T”) ou retire o terminador extra. Só dois por segmento: um em cada ponta do tronco.',
  },
  {
    id: 'blindagem-dois-pontos',
    nome: 'Blindagem aterrada em dois pontos',
    relato: 'Alarmes de comunicação aleatórios, piores quando a bomba grande parte.',
    leitura: {
      vdc: 18.6,
      sinal: escala(1),
      ruido: 140,
      jitter: 2.9,
      retransmissoesMin: 26,
      vivos: todos,
      intermitentes: ['FT-103'],
      desbalanco: 4,
      frio: { ...FRIO_OK, blindagemTerra: '0,3 Ω mesmo com o aterramento do painel solto' },
      onda: { amplitude: 600, reflexao: 0, ruido: 140, jitter: 2.9 },
    },
    explicacao:
      'A blindagem encostou no terra também no campo (prensa-cabo metálico, caixa de junção). Entre os dois terras circula corrente quando cargas grandes ligam, e ela induz ruído no par. Sinal normal, mas ruído alto, jitter alto e retransmissões.',
    correcao: 'Aterre a blindagem em um ponto só, normalmente no painel do condicionador. No campo, isole a malha (fita, terminal isolado) e mantenha a continuidade da blindagem nas caixas.',
  },
  {
    id: 'agua-caixa',
    nome: 'Água na caixa de junção',
    relato: 'Começou depois da chuva forte. O diagnóstico do host acusa desbalanço.',
    leitura: {
      vdc: 18.2,
      sinal: escala(0.82),
      ruido: 75,
      jitter: 1.4,
      retransmissoesMin: 11,
      vivos: todos,
      intermitentes: ['TT-102'],
      desbalanco: 38,
      frio: { ...FRIO_OK, sinalBlindagem: '80 kΩ do (−) para a blindagem' },
      onda: { amplitude: 490, reflexao: 0.08, ruido: 75, jitter: 1.4 },
    },
    explicacao:
      'A umidade cria um caminho de fuga de um dos fios para a blindagem ou para a carcaça. O par deixa de ser balanceado: o ruído de modo comum vira ruído no sinal, e o sinal cai um pouco. O teste a frio entre condutor e blindagem mostra a fuga.',
    correcao: 'Abra a caixa, seque e limpe os bornes, troque prensa-cabos e vedação. Refaça o teste de isolação antes de energizar.',
  },
  {
    id: 'curto-spur',
    nome: 'Curto em um spur (coupler protegido)',
    relato: 'Só a FV-104 sumiu do host. O resto do segmento funciona.',
    leitura: {
      vdc: 18.4,
      sinal: { ...escala(1), 'FV-104': null },
      ruido: 16,
      jitter: 0.4,
      retransmissoesMin: 0,
      vivos: ['PT-101', 'TT-102', 'FT-103'],
      desbalanco: 2,
      couplerCurto: 'FV-104',
      frio: { ...FRIO_OK, maisMenos: '0,5 Ω no spur da FV-104 (curto)' },
      onda: { amplitude: 600, reflexao: 0, ruido: 16, jitter: 0.4 },
    },
    explicacao:
      'O spur da FV-104 está em curto (cabo esmagado ou equipamento em falha). O device coupler limita a corrente daquele spur e acende o LED de curto, então o resto do segmento continua vivo.',
    correcao: 'Desconecte o spur no coupler, meça o cabo e o equipamento separadamente, corrija e reconecte. O LED apaga sozinho.',
  },
  {
    id: 'curto-tronco',
    nome: 'Curto no tronco',
    relato: 'O segmento inteiro caiu de uma vez.',
    leitura: {
      vdc: 0.4,
      sinal: { 'PT-101': null, 'TT-102': null, 'FT-103': null, 'FV-104': null },
      ruido: 5,
      jitter: 0,
      retransmissoesMin: 0,
      vivos: [],
      desbalanco: 0,
      frio: { ...FRIO_OK, maisMenos: '0,8 Ω entre (+) e (−) no tronco' },
      onda: { amplitude: 0, reflexao: 0, ruido: 5, jitter: 0 },
    },
    explicacao:
      'Um curto no tronco (ou num spur sem proteção) derruba a alimentação de todos: a tensão vai a quase zero e ninguém comunica. É por isso que se usam couplers com proteção de curto nos spurs.',
    correcao: 'Isole por partes: solte o tronco na caixa de junção e meça cada trecho até achar o curto. Depois, prefira couplers com proteção de spur.',
  },
  {
    id: 'tensao-baixa',
    nome: 'Tensão baixa no fim do segmento',
    relato: 'A válvula mais distante aparece e some da live list, principalmente quando se movimenta.',
    leitura: {
      vdc: 8.7,
      sinal: { ...escala(1), 'FV-104': 560 },
      ruido: 18,
      jitter: 0.6,
      retransmissoesMin: 4,
      vivos: ['PT-101', 'TT-102', 'FT-103', 'FV-104'],
      intermitentes: ['FV-104'],
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 590, reflexao: 0, ruido: 18, jitter: 0.6 },
    },
    explicacao:
      'Cabo longo, muitos equipamentos ou equipamento que consome mais do que o previsto: a queda no tronco deixa o último equipamento abaixo de 9 V. Ele reinicia e cai da live list. Sinal e ruído podem estar normais.',
    correcao: 'Meça a tensão nos bornes do equipamento com o segmento em carga. Reduza equipamentos, encurte o cabo, use condicionador com tensão maior ou divida o segmento.',
  },
  {
    id: 'fonte-comum',
    nome: 'Fonte comum sem condicionador',
    relato: 'Segmento novo: tensão certa nos bornes, mas nenhum equipamento aparece.',
    leitura: {
      vdc: 23.8,
      sinal: { 'PT-101': 45, 'TT-102': 42, 'FT-103': 48, 'FV-104': 40 },
      ruido: 12,
      jitter: 0,
      retransmissoesMin: 0,
      vivos: [],
      desbalanco: 1,
      frio: FRIO_OK,
      onda: { amplitude: 45, reflexao: 0, ruido: 12, jitter: 0 },
    },
    explicacao:
      'Uma fonte comum de 24 V tem impedância muito baixa e funciona como um curto para o sinal de comunicação: a corrente que o equipamento modula vai toda para a fonte e quase nada vira tensão no barramento. O condicionador de energia separa a alimentação DC do sinal.',
    correcao: 'Alimente o segmento por um condicionador de energia FF (power conditioner) com terminador, nunca direto de uma fonte de 24 V.',
  },
  {
    id: 'polaridade',
    nome: 'Polaridade invertida em um equipamento',
    relato: 'O TT-102 foi trocado ontem e não aparece na live list. Os outros estão normais.',
    leitura: {
      vdc: 18.6,
      sinal: { ...escala(1), 'TT-102': null },
      ruido: 15,
      jitter: 0.3,
      retransmissoesMin: 0,
      vivos: ['PT-101', 'FT-103', 'FV-104'],
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 600, reflexao: 0, ruido: 15, jitter: 0.3 },
    },
    explicacao:
      'Muitos equipamentos FF são sensíveis à polaridade. Com (+) e (−) trocados nos bornes, o multímetro mostra −18,6 V no TT-102 e ele não liga. O resto do segmento não percebe.',
    correcao: 'Inverta os fios nos bornes do equipamento. Padronize as cores (ex.: + marrom/laranja, − azul) em todas as caixas.',
  },
  {
    id: 'ruido-inversor',
    nome: 'Cabo junto de cabo de motor com inversor',
    relato: 'Retransmissões altas desde que instalaram um inversor de frequência na bomba ao lado.',
    leitura: {
      vdc: 18.6,
      sinal: escala(1),
      ruido: 110,
      jitter: 2.3,
      retransmissoesMin: 18,
      vivos: todos,
      desbalanco: 5,
      frio: FRIO_OK,
      onda: { amplitude: 600, reflexao: 0, ruido: 110, jitter: 2.3 },
    },
    explicacao:
      'O cabo do motor com inversor carrega pulsos de alta frequência. Na mesma bandeja, eles se acoplam ao par FF. O isolamento e o aterramento estão bons no teste a frio, mas o ruído é alto com o motor rodando.',
    correcao: 'Separe o cabo FF do cabo de força (bandeja própria ou distância mínima), use cabo de motor blindado com aterramento correto e filtro no inversor.',
  },
]

// ---------------------------------------------------------------------------------------------
// Variante com barreira de campo (High Power Trunk), como as FieldBarrier Pepperl+Fuchs:
// tronco com 16 a 32 V, uma saída Ex ia isolada por instrumento, ~13 V em vazio caindo com o consumo.

export type Topologia = 'coupler' | 'barreira'

/** Consumo (mA) e spur (m) de cada instrumento ligado à barreira. */
export const CARGA_BARREIRA: Record<Tag, { consumo: number; spur: number }> = {
  'PT-101': { consumo: 16, spur: 40 },
  'TT-102': { consumo: 14, spur: 60 },
  'FT-103': { consumo: 20, spur: 80 },
  'FV-104': { consumo: 26, spur: 100 },
}
const r1 = (v: number) => Math.round(v * 10) / 10
const vEx = (tag: Tag, extra_mA = 0) =>
  r1(analisarSaida({ consumos_mA: [CARGA_BARREIRA[tag].consumo, ...(extra_mA ? [extra_mA] : [])], spur_m: CARGA_BARREIRA[tag].spur }).tensaoEquip)
const vExTodos = (): Record<Tag, number> => Object.fromEntries(todos.map((t) => [t, vEx(t)])) as Record<Tag, number>

export const CASOS_BARREIRA: CasoDiagnostico[] = [
  {
    id: 'b-normal',
    nome: 'Nada errado: 11 a 12 V atrás da barreira é normal',
    relato: `O técnico mediu ${vEx('FV-104').toLocaleString('pt-BR')} V nos bornes da FV-104 e abriu nota para trocar a barreira, porque no tronco tem 26 V.`,
    leitura: {
      vdc: vEx('FV-104'),
      vTronco: 26.4,
      vEquip: vExTodos(),
      sinal: escala(1),
      ruido: 14,
      jitter: 0.3,
      retransmissoesMin: 0,
      vivos: todos,
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 600, reflexao: 0, ruido: 14, jitter: 0.3 },
    },
    explicacao:
      'A saída da barreira é intrinsecamente segura: cerca de 13 V em vazio, caindo com o consumo (a FV-104 puxa 26 mA, mais que os transmissores). 11 V é normal e ainda sobra folga acima de 9 V. Não compare com o tronco: a barreira isola e limita a energia de propósito.',
    correcao:
      'Nada a trocar. Registre a tensão de cada saída com o instrumento ligado (em carga) como linha de base. Em área classificada, meça só com multímetro certificado e permissão de trabalho.',
  },
  {
    id: 'b-curto-spur',
    nome: 'Curto no spur de uma saída da barreira',
    relato: 'Só a FV-104 sumiu do host. Na barreira, o LED vermelho da saída 4 pisca.',
    leitura: {
      vdc: 0,
      vTronco: 26.2,
      vEquip: { ...vExTodos(), 'FV-104': 0 },
      sinal: { ...escala(1), 'FV-104': null },
      ruido: 15,
      jitter: 0.3,
      retransmissoesMin: 0,
      vivos: ['PT-101', 'TT-102', 'FT-103'],
      desbalanco: 2,
      couplerCurto: 'FV-104',
      frio: { ...FRIO_OK, maisMenos: '0,4 Ω no spur da FV-104 (curto)' },
      onda: { amplitude: 600, reflexao: 0, ruido: 15, jitter: 0.3 },
    },
    explicacao:
      'Cada saída da barreira limita a própria corrente (cerca de 50 mA em curto) e é isolada das outras. O curto derruba só a FV-104 e o LED daquela saída pisca. O tronco e os outros instrumentos nem percebem, a não ser por alguns mA a mais na entrada da barreira.',
    correcao:
      'Com permissão para área classificada, solte o spur na barreira: o LED deve parar de piscar. Meça o cabo e o instrumento separados, procure cabo esmagado, água no prensa-cabo ou borne frouxo. Corrija e reconecte.',
  },
  {
    id: 'b-sobrecarga',
    nome: 'Dois instrumentos na mesma saída (passa de 43 mA)',
    relato: 'Ligaram a nova válvula XV-105 (30 mA) na mesma saída do TT-102 para aproveitar o cabo. Desde então os dois reiniciam sem parar.',
    leitura: {
      vdc: vEx('FV-104'),
      vTronco: 26.3,
      vEquip: { ...vExTodos(), 'TT-102': r1(analisarSaida({ consumos_mA: [14, 30], spur_m: 60 }).tensaoEquip) },
      sinal: escala(1),
      ruido: 16,
      jitter: 0.4,
      retransmissoesMin: 3,
      vivos: todos,
      intermitentes: ['TT-102'],
      desbalanco: 2,
      couplerCurto: 'TT-102',
      frio: FRIO_OK,
      onda: { amplitude: 600, reflexao: 0, ruido: 16, jitter: 0.4 },
    },
    explicacao:
      '14 mA do TT-102 + 30 mA da válvula = 44 mA, acima dos 43 mA que a saída garante. A saída entra em limitação de corrente, a tensão desaba para uns 6 V e os dois instrumentos reiniciam em ciclo. Na barreira a regra é um instrumento por saída.',
    correcao:
      'Passe a XV-105 para uma saída livre (ou outra barreira). Antes de ligar algo novo, some o consumo da folha de dados do instrumento, incluindo a corrente de partida, e compare com os 43 mA da saída.',
  },
  {
    id: 'b-brownout',
    nome: 'Tronco fraco: barreira abaixo de 16 V (brown-out)',
    relato: 'Depois que ligaram mais uma barreira no mesmo tronco, todos os instrumentos da caixa caem e voltam quando as válvulas se movem.',
    leitura: {
      vdc: vEx('FV-104'),
      vTronco: 15.4,
      vEquip: vExTodos(),
      sinal: escala(0.95),
      ruido: 22,
      jitter: 0.8,
      retransmissoesMin: 9,
      vivos: todos,
      intermitentes: ['PT-101', 'TT-102', 'FT-103', 'FV-104'],
      desbalanco: 2,
      pwrPisca: true,
      frio: FRIO_OK,
      onda: { amplitude: 570, reflexao: 0, ruido: 22, jitter: 0.8 },
    },
    explicacao: `As saídas parecem normais, mas a entrada da barreira está com 15,4 V, abaixo dos 16 V da faixa. A barreira é um conversor: consome potência, não corrente. Quanto menor a tensão no tronco, mais corrente ela puxa (cerca de ${Math.round(correnteTronco_mA(16, [20, 20, 20, 20]))} mA a 16 V para 4 × 20 mA nas saídas), mais o cabo derruba a tensão e o ciclo se agrava a cada pico de consumo.`,
    correcao:
      'Meça a tensão na entrada da barreira com todas as saídas em carga. Suba a fonte do tronco (28 a 30 V é o usual em High Power Trunk), encurte ou engrosse o tronco, ou passe barreiras para outro tronco. Faça a conta com a corrente de entrada da folha de dados na tensão mínima, não com a soma dos mA dos instrumentos.',
  },
  {
    id: 'b-jumper-terra',
    nome: 'Blindagem do tronco aterrada no painel e na barreira',
    relato: 'Na troca da barreira, o técnico fez o jumper de aterramento rígido da blindagem, copiando a caixa vizinha. Desde então há alarmes de comunicação quando o compressor parte.',
    leitura: {
      vdc: vEx('FV-104'),
      vTronco: 26.4,
      vEquip: vExTodos(),
      sinal: escala(1),
      ruido: 130,
      jitter: 2.6,
      retransmissoesMin: 22,
      vivos: todos,
      intermitentes: ['FT-103'],
      desbalanco: 3,
      frio: { ...FRIO_OK, blindagemTerra: '0,2 Ω mesmo com o aterramento do painel solto' },
      onda: { amplitude: 600, reflexao: 0, ruido: 130, jitter: 2.6 },
    },
    explicacao:
      'A barreira sai de fábrica com a blindagem do tronco ligada à terra do campo por um capacitor (cerca de 5,7 nF): passa a interferência de alta frequência e bloqueia a corrente de 60 Hz. O jumper liga a blindagem direto à terra; com o painel também aterrado, forma-se um laço de terra e a corrente que circula quando o compressor parte vira ruído no par.',
    correcao:
      'Retire o jumper e volte ao aterramento capacitivo no campo, como manda o conceito de aterramento do projeto. Em área classificada, aterrar a blindagem em mais de um ponto só com equipotencialização garantida (IEC 60079-14). Refaça o teste blindagem–terra com o painel solto: deve dar mais de 20 MΩ.',
  },
  {
    id: 'b-terminador',
    nome: 'Terminador da barreira desligado no fim do tronco',
    relato: 'A barreira nova foi instalada no fim do tronco e veio com o terminador desligado. O host perde a comunicação de vez em quando.',
    leitura: {
      vdc: vEx('FV-104'),
      vTronco: 26.5,
      vEquip: vExTodos(),
      sinal: escala(2),
      ruido: 30,
      jitter: 1.7,
      retransmissoesMin: 8,
      vivos: todos,
      intermitentes: ['PT-101'],
      desbalanco: 2,
      frio: FRIO_OK,
      onda: { amplitude: 1200, reflexao: 0.55, ruido: 30, jitter: 1.7 },
    },
    explicacao:
      'O tronco precisa de um terminador em cada ponta. Se a barreira é o último equipamento do tronco, o terminador dela é a segunda ponta. Desligado, o tronco fica com um só: o sinal de todos dobra no tronco e aparecem reflexões, jitter e retransmissões.',
    correcao:
      'Ligue o terminador interno da barreira (chave ou jumper) se ela for a última do tronco; se não for, o terminador vai na última caixa. Nas saídas Ex não se coloca terminador no instrumento: siga o manual da barreira.',
  },
]

export function casosDa(t: Topologia): CasoDiagnostico[] {
  return t === 'barreira' ? CASOS_BARREIRA : CASOS
}

export function caso(id: string): CasoDiagnostico | undefined {
  return CASOS.find((c) => c.id === id) ?? CASOS_BARREIRA.find((c) => c.id === id)
}

export function topologiaDo(id: string): Topologia {
  return CASOS_BARREIRA.some((c) => c.id === id) ? 'barreira' : 'coupler'
}

/** Pior classificação de uma leitura (para o resumo da bancada). */
export function piorFaixa(l: Leitura): Faixa {
  const comBarreira = l.vTronco !== undefined
  const faixas: Faixa[] = [
    comBarreira ? classificarTensaoEx(l.vdc).faixa : classificarTensao(l.vdc).faixa,
    ...(comBarreira ? [classificarTronco(l.vTronco!).faixa] : []),
    ...(l.intermitentes?.length ? (['atencao'] as Faixa[]) : []),
    ...(l.couplerCurto ? (['ruim'] as Faixa[]) : []),
    classificarRuido(l.ruido).faixa,
    classificarJitter(l.jitter).faixa,
    classificarRetransmissoes(l.retransmissoesMin).faixa,
    l.vivos.length < EQUIPAMENTOS.length ? 'ruim' : 'bom',
    ...Object.values(l.sinal).map((s) => (s === null ? 'ruim' : classificarSinal(s).faixa)),
  ]
  return faixas.includes('ruim') ? 'ruim' : faixas.includes('atencao') ? 'atencao' : 'bom'
}
