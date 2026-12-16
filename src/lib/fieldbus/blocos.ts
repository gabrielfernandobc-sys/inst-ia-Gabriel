// Blocos Foundation Fieldbus (H1): conteúdo canônico usado pela aba Fieldbus e pela aba Comunicadores.
// Nomes de parâmetros como aparecem no host e no comunicador (FF-890/891/892/893).
// Ids minúsculos, siglas maiúsculas. Não renomear ids: outras telas linkam #/fieldbus/blocos/<id>.

export type BlocoId =
  | 'rb'
  | 'tb'
  | 'ai'
  | 'ao'
  | 'di'
  | 'do'
  | 'pid'
  | 'ml'
  | 'bg'
  | 'ra'
  | 'cs'
  | 'is'
  | 'os'
  | 'ar'
  | 'int'
  | 'sc'
  | 'mai'

export type Modo = 'OOS' | 'IMan' | 'LO' | 'Man' | 'Auto' | 'Cas' | 'RCas' | 'ROut'

export type Categoria = 'recurso' | 'transdutor' | 'entrada' | 'saida' | 'controle' | 'calculo'

export interface Parametro {
  nome: string
  descricao: string
}

export interface BlocoFF {
  id: BlocoId
  sigla: string
  nome: string
  /** Nome em inglês, como aparece no host e no comunicador. */
  nomeIngles: string
  categoria: Categoria
  /** Documento da Fieldbus Foundation que define o bloco. */
  norma: string
  /** Uma frase: para que serve. */
  resumo: string
  /** Parágrafo com a função do bloco. */
  funcao: string
  /** Conectores de entrada e saída (para desenhar e ligar). RB e TB não têm. */
  entradas: string[]
  saidas: string[]
  /** Parâmetros que o técnico mais consulta ou ajusta. */
  parametros: Parametro[]
  /** Modos que o bloco aceita (MODE_BLK.Permitted típico). */
  modos: Modo[]
  /** Modo normal de operação (MODE_BLK.Normal). */
  modoNormal: Modo
  /** Uso típico em refinaria. */
  exemplo: string
  /** Erros comuns de configuração ou de campo. */
  cuidados: string[]
}

export const CATEGORIAS: Record<Categoria, { nome: string; cor: string }> = {
  recurso: { nome: 'Recurso do equipamento', cor: '#94a3b8' },
  transdutor: { nome: 'Transdutor (sensor / atuador)', cor: '#a78bfa' },
  entrada: { nome: 'Entrada', cor: '#38bdf8' },
  saida: { nome: 'Saída', cor: '#f97316' },
  controle: { nome: 'Controle', cor: '#f5a524' },
  calculo: { nome: 'Cálculo e seleção', cor: '#34d399' },
}

export const MODOS: Record<Modo, { nome: string; descricao: string }> = {
  OOS: {
    nome: 'Out of Service',
    descricao:
      'Fora de serviço. O bloco não executa e a saída fica com status Bad (Out of Service). É o modo para alterar configuração (escala, canal, tipo de sensor).',
  },
  IMan: {
    nome: 'Initialization Manual',
    descricao:
      'Inicialização. O bloco seguinte da cascata não está aceitando o sinal (por exemplo, AO fora de Cas). O PID acompanha o BKCAL_IN para voltar sem solavanco.',
  },
  LO: {
    nome: 'Local Override',
    descricao:
      'Sobreposição local: o bloco está em fault state (falha segura) ou em tracking (TRK_IN_D ativo). A saída é imposta e o operador não comanda.',
  },
  Man: {
    nome: 'Manual',
    descricao: 'Manual. O operador escreve a saída (OUT) diretamente.',
  },
  Auto: {
    nome: 'Automático',
    descricao: 'Automático. O bloco calcula a saída usando o setpoint local (SP) escrito pelo operador.',
  },
  Cas: {
    nome: 'Cascade',
    descricao:
      'Cascata. O setpoint vem de outro bloco pelo CAS_IN (por exemplo, PID.OUT → AO.CAS_IN). É o modo normal da AO numa malha.',
  },
  RCas: {
    nome: 'Remote Cascade',
    descricao: 'Cascata remota. O setpoint é escrito pelo host (aplicação de controle avançado) no RCAS_IN.',
  },
  ROut: {
    nome: 'Remote Output',
    descricao: 'Saída remota. O host escreve a saída diretamente no ROUT_IN, passando por cima do cálculo do bloco.',
  },
}

/** Qualidade do status que acompanha todo valor publicado (byte de status FF). */
export const QUALIDADES = [
  {
    id: 'good-cascade',
    nome: 'Good (Cascade)',
    descricao: 'Valor bom, e a cascata está fechada: o bloco seguinte aceita comando.',
  },
  {
    id: 'good-noncascade',
    nome: 'Good (Non-Cascade)',
    descricao: 'Valor bom de um bloco de medição (AI, DI) ou de saída que não faz parte de cascata.',
  },
  {
    id: 'uncertain',
    nome: 'Uncertain',
    descricao: 'Valor duvidoso: sensor fora da faixa calibrada, último valor utilizável, valor de substituição.',
  },
  {
    id: 'bad',
    nome: 'Bad',
    descricao:
      'Valor inválido: sensor aberto, falha do equipamento, bloco em OOS, ligação sem comunicação ou erro de configuração. Quem recebe Bad para de controlar.',
  },
] as const

export const BLOCOS: BlocoFF[] = [
  {
    id: 'rb',
    sigla: 'RB',
    nome: 'Bloco de recurso',
    nomeIngles: 'Resource Block',
    categoria: 'recurso',
    norma: 'FF-891',
    resumo: 'Representa o equipamento inteiro: identificação, estado geral e reinício.',
    funcao:
      'Há um só por equipamento. Guarda fabricante, tipo e revisão do equipamento e da DD, mostra falhas de hardware e memória (BLOCK_ERR) e libera ou trava a execução de todos os outros blocos. Se o RB estiver em OOS, todos os blocos de função do equipamento também ficam em OOS, mesmo com o target em Auto.',
    entradas: [],
    saidas: [],
    parametros: [
      { nome: 'MODE_BLK', descricao: 'Precisa estar em Auto para os outros blocos executarem.' },
      { nome: 'BLOCK_ERR', descricao: 'Falhas do equipamento: memória, hardware, simulação ativa, fora de serviço.' },
      { nome: 'RS_STATE', descricao: 'Estado do recurso: Online, Standby, Failure.' },
      { nome: 'RESTART', descricao: 'Reinício: Run, Resource, Defaults (volta à fábrica), Processor.' },
      { nome: 'MANUFAC_ID / DEV_TYPE / DEV_REV / DD_REV', descricao: 'Identificam qual DD (arquivo de descrição) o host deve usar.' },
      { nome: 'WRITE_LOCK', descricao: 'Trava escrita em todos os blocos (proteção contra alteração).' },
      { nome: 'FEATURE_SEL', descricao: 'Liga recursos como relatórios, fault state e trava de escrita por hardware.' },
      { nome: 'SET_FSTATE / CLR_FSTATE', descricao: 'Força ou limpa o fault state de todas as saídas do equipamento.' },
    ],
    modos: ['OOS', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Primeira coisa a olhar quando todos os blocos de um transmissor aparecem em OOS no host.',
    cuidados: [
      'RB em OOS deixa o equipamento inteiro parado; o host mostra só “Out of Service” nos blocos.',
      'RESTART em Defaults apaga a configuração: tag, escalas e canais voltam ao padrão de fábrica.',
      'DEV_REV diferente da DD carregada no host impede a configuração (atualize a DD).',
    ],
  },
  {
    id: 'tb',
    sigla: 'TB',
    nome: 'Bloco transdutor',
    nomeIngles: 'Transducer Block',
    categoria: 'transdutor',
    norma: 'FF-902 / FF-903',
    resumo: 'Fala com o hardware: lê o sensor ou move o atuador e faz a calibração.',
    funcao:
      'Isola os blocos de função do hardware. No transmissor, converte o sinal do sensor em valor de engenharia (PRIMARY_VALUE) e guarda tipo de sensor, trim e diagnósticos. No posicionador, recebe o valor da AO e controla o curso da haste. A AI ou a AO se ligam ao TB pelo parâmetro CHANNEL, não por uma ligação de bloco.',
    entradas: [],
    saidas: [],
    parametros: [
      { nome: 'PRIMARY_VALUE', descricao: 'Valor medido, em unidade de engenharia, antes da escala da AI.' },
      { nome: 'PRIMARY_VALUE_RANGE', descricao: 'Faixa e unidade do valor primário (deve casar com XD_SCALE da AI).' },
      { nome: 'SENSOR_TYPE', descricao: 'Tipo de sensor (Pt100, termopar K, célula capacitiva…).' },
      { nome: 'CAL_POINT_LO / CAL_POINT_HI', descricao: 'Pontos de trim do sensor (calibração).' },
      { nome: 'XD_ERROR', descricao: 'Erro do transdutor: sensor aberto, fora de faixa, falha mecânica.' },
      { nome: 'FINAL_VALUE (posicionador)', descricao: 'Posição pedida pela AO, em %.' },
      { nome: 'TRAVEL / auto calibração', descricao: 'Curso real e rotina de calibração do posicionador.' },
    ],
    modos: ['OOS', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Trim de zero de um PT de pressão ou auto calibração de curso do posicionador da FV.',
    cuidados: [
      'Calibração (trim) e troca de tipo de sensor pedem o TB em OOS.',
      'Unidade do TB diferente da XD_SCALE da AI gera erro de configuração (Block Configuration Error).',
      'Um equipamento pode ter vários TBs (ex.: pressão, temperatura do sensor, display).',
    ],
  },
  {
    id: 'ai',
    sigla: 'AI',
    nome: 'Entrada analógica',
    nomeIngles: 'Analog Input',
    categoria: 'entrada',
    norma: 'FF-891',
    resumo: 'Pega a medição do transdutor, aplica escala, filtro e alarmes e publica OUT.',
    funcao:
      'Lê o canal do TB (CHANNEL), converte da escala do transdutor (XD_SCALE) para a escala de saída (OUT_SCALE) conforme L_TYPE (direta, indireta ou indireta com raiz quadrada), filtra (PV_FTIME), corta vazão baixa (LOW_CUT) e gera alarmes HI/LO. OUT sai com valor e status para o PID ou para o host.',
    entradas: [],
    saidas: ['OUT'],
    parametros: [
      { nome: 'CHANNEL', descricao: 'Qual medição do TB esta AI lê. Canal 0 ou errado = erro de configuração.' },
      { nome: 'XD_SCALE', descricao: 'Faixa e unidade vindas do transdutor (ex.: 0 a 2500 mmH2O).' },
      { nome: 'OUT_SCALE', descricao: 'Faixa e unidade da saída (ex.: 0 a 100 % ou 0 a 50 m³/h).' },
      { nome: 'L_TYPE', descricao: 'Direct (sem conversão), Indirect (linear XD→OUT) ou Ind Sqr Root (vazão por ΔP).' },
      { nome: 'LOW_CUT', descricao: 'Corte de vazão baixa: abaixo disso a saída vai a zero (útil com raiz quadrada).' },
      { nome: 'PV_FTIME', descricao: 'Constante de tempo do filtro, em segundos.' },
      { nome: 'HI_HI_LIM / HI_LIM / LO_LIM / LO_LO_LIM', descricao: 'Limites de alarme do processo.' },
      { nome: 'OUT', descricao: 'Valor publicado com status.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'FT-101 (ΔP em placa de orifício) com L_TYPE = Ind Sqr Root publicando vazão em m³/h para o FIC-101.',
    cuidados: [
      'L_TYPE = Direct exige XD_SCALE igual a OUT_SCALE (mesma faixa e unidade).',
      'Raiz quadrada no transmissor e de novo no host dobra a conversão: escolha um só lugar.',
      'AI em Man congela OUT: o controle continua usando um valor parado.',
    ],
  },
  {
    id: 'ao',
    sigla: 'AO',
    nome: 'Saída analógica',
    nomeIngles: 'Analog Output',
    categoria: 'saida',
    norma: 'FF-891',
    resumo: 'Recebe o sinal do controlador e manda a posição para o transdutor do atuador.',
    funcao:
      'Em Cas, recebe o setpoint pelo CAS_IN (normalmente PID.OUT), converte de PV_SCALE para XD_SCALE e escreve no TB do posicionador pelo CHANNEL. Devolve BKCAL_OUT ao PID para a cascata inicializar sem solavanco e informa a posição real em READBACK/PV. Se perder a comunicação, entra em fault state depois de FSTATE_TIME e vai para FSTATE_VAL ou segura a última posição, conforme IO_OPTS.',
    entradas: ['CAS_IN'],
    saidas: ['OUT', 'BKCAL_OUT'],
    parametros: [
      { nome: 'CAS_IN', descricao: 'Setpoint vindo do PID (modo Cas).' },
      { nome: 'SP', descricao: 'Setpoint de posição, em PV_SCALE.' },
      { nome: 'PV_SCALE / XD_SCALE', descricao: 'Escala do controlador e escala do atuador (normalmente 0–100 %).' },
      { nome: 'BKCAL_OUT', descricao: 'Valor devolvido ao PID: indica que a cascata está fechada ou não.' },
      { nome: 'READBACK', descricao: 'Posição real lida do TB.' },
      { nome: 'IO_OPTS', descricao: 'Inverter (Increase to close), fault state para valor, usar PV para BKCAL_OUT.' },
      { nome: 'FSTATE_TIME / FSTATE_VAL', descricao: 'Tempo sem comunicação boa até entrar em fault state e a posição de segurança.' },
      { nome: 'SHED_OPT', descricao: 'O que fazer se o host parar de escrever em RCas/ROut.' },
    ],
    modos: ['OOS', 'IMan', 'LO', 'Man', 'Auto', 'Cas', 'RCas'],
    modoNormal: 'Cas',
    exemplo: 'FV-101: AO no posicionador recebe PID.OUT pelo CAS_IN; se o segmento cair, vai para FSTATE_VAL em 5 s.',
    cuidados: [
      'Target em Auto em vez de Cas: a válvula não segue o PID e o PID fica em IMan.',
      'Esquecer a ligação BKCAL_OUT → PID.BKCAL_IN deixa a cascata sem inicialização.',
      'FSTATE_VAL e IO_OPTS mal definidos levam a válvula para a posição errada numa falha.',
    ],
  },
  {
    id: 'di',
    sigla: 'DI',
    nome: 'Entrada discreta',
    nomeIngles: 'Discrete Input',
    categoria: 'entrada',
    norma: 'FF-891',
    resumo: 'Lê um estado (chave, fim de curso) e publica OUT_D.',
    funcao:
      'Lê um valor discreto do TB pelo CHANNEL, pode inverter (IO_OPTS), filtrar (PV_FTIME) e gerar alarme de estado (DISC_LIM). Publica OUT_D com status.',
    entradas: [],
    saidas: ['OUT_D'],
    parametros: [
      { nome: 'CHANNEL', descricao: 'Qual entrada discreta do TB.' },
      { nome: 'PV_D / OUT_D', descricao: 'Estado lido e estado publicado.' },
      { nome: 'IO_OPTS', descricao: 'Inverter o sinal.' },
      { nome: 'PV_FTIME', descricao: 'Tempo que o estado precisa ficar estável (antirrepique).' },
      { nome: 'DISC_LIM / DISC_PRI', descricao: 'Estado que gera alarme e sua prioridade.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Fim de curso de válvula on/off (ZSO/ZSC) ou chave de nível LSH em equipamento FF.',
    cuidados: ['Inverter no campo e no host ao mesmo tempo anula a inversão.'],
  },
  {
    id: 'do',
    sigla: 'DO',
    nome: 'Saída discreta',
    nomeIngles: 'Discrete Output',
    categoria: 'saida',
    norma: 'FF-891',
    resumo: 'Recebe um comando liga/desliga e aciona o atuador discreto.',
    funcao:
      'Recebe o comando por CAS_IN_D ou SP_D e escreve no TB pelo CHANNEL. Devolve BKCAL_OUT_D e READBACK_D (estado real). Tem fault state como a AO.',
    entradas: ['CAS_IN_D'],
    saidas: ['OUT_D', 'BKCAL_OUT_D'],
    parametros: [
      { nome: 'CAS_IN_D / SP_D', descricao: 'Comando discreto (abrir/fechar).' },
      { nome: 'READBACK_D', descricao: 'Estado real confirmado pelo atuador.' },
      { nome: 'FSTATE_TIME / FSTATE_VAL_D', descricao: 'Estado seguro em falha de comunicação.' },
      { nome: 'IO_OPTS', descricao: 'Inversão e fault state.' },
    ],
    modos: ['OOS', 'LO', 'Man', 'Auto', 'Cas', 'RCas'],
    modoNormal: 'Cas',
    exemplo: 'Válvula on/off de dreno com atuador FF.',
    cuidados: ['Não use FF H1 comum para função de segurança (SIF): SIS usa barramento ou fiação certificada SIL.'],
  },
  {
    id: 'pid',
    sigla: 'PID',
    nome: 'Controlador PID',
    nomeIngles: 'PID Control',
    categoria: 'controle',
    norma: 'FF-891',
    resumo: 'Compara a medição (IN) com o setpoint e calcula a saída (OUT) para a AO.',
    funcao:
      'Executa o algoritmo PID com ganho (GAIN), integral em segundos por repetição (RESET) e derivativa (RATE). Pode receber o SP de outro bloco (CAS_IN, cascata), somar feedforward (FF_VAL) e ser forçado por tracking (TRK_IN_D/TRK_VAL). Usa BKCAL_IN, vindo da AO, para inicializar sem solavanco. Pode rodar no host ou no próprio equipamento de campo (controle no campo).',
    entradas: ['IN', 'CAS_IN', 'BKCAL_IN'],
    saidas: ['OUT', 'BKCAL_OUT'],
    parametros: [
      { nome: 'IN / PV', descricao: 'Variável de processo vinda da AI.' },
      { nome: 'SP / CAS_IN', descricao: 'Setpoint local (Auto) ou remoto de outro bloco (Cas).' },
      { nome: 'GAIN / RESET / RATE', descricao: 'Sintonia: ganho, integral (s/rep) e derivativa (s).' },
      { nome: 'CONTROL_OPTS', descricao: 'Ação direta ou reversa, limitar SP, usar PV para BKCAL_OUT.' },
      { nome: 'BKCAL_IN', descricao: 'Retorno da AO; sem ele o bloco não sai de IMan corretamente.' },
      { nome: 'OUT_HI_LIM / OUT_LO_LIM', descricao: 'Limites da saída.' },
      { nome: 'FF_VAL / FF_GAIN', descricao: 'Feedforward.' },
      { nome: 'TRK_IN_D / TRK_VAL', descricao: 'Tracking: força OUT = TRK_VAL (modo LO).' },
    ],
    modos: ['OOS', 'IMan', 'LO', 'Man', 'Auto', 'Cas', 'RCas', 'ROut'],
    modoNormal: 'Auto',
    exemplo: 'FIC-101 rodando no posicionador da FV-101: a malha fecha no campo mesmo se o host parar.',
    cuidados: [
      'Ação direta/reversa trocada em CONTROL_OPTS faz a malha fugir.',
      'IN com status Bad tira o PID de Auto (vai para Man ou segura a saída).',
      'RESET em FF é em segundos por repetição: valor maior = integral mais lenta.',
    ],
  },
  {
    id: 'ml',
    sigla: 'ML',
    nome: 'Carga manual',
    nomeIngles: 'Manual Loader',
    categoria: 'controle',
    norma: 'FF-891',
    resumo: 'Estação manual: o operador escreve a saída sem algoritmo de controle.',
    funcao:
      'Fornece uma saída escrita pelo operador (modo Man), com escala e limites, e acompanha o BKCAL_IN da AO para não dar solavanco. Equivale a um HIC.',
    entradas: ['BKCAL_IN'],
    saidas: ['OUT'],
    parametros: [
      { nome: 'OUT', descricao: 'Saída escrita pelo operador.' },
      { nome: 'OUT_SCALE', descricao: 'Escala da saída.' },
      { nome: 'BKCAL_IN', descricao: 'Retorno do bloco de saída.' },
    ],
    modos: ['OOS', 'IMan', 'LO', 'Man'],
    modoNormal: 'Man',
    exemplo: 'HIC-205 posicionando manualmente um damper de forno.',
    cuidados: ['Sem BKCAL_IN ligado, a primeira escrita pode dar degrau na válvula.'],
  },
  {
    id: 'bg',
    sigla: 'BG',
    nome: 'Bias/Ganho',
    nomeIngles: 'Bias/Gain',
    categoria: 'calculo',
    norma: 'FF-891',
    resumo: 'Multiplica a entrada por um ganho e soma um bias.',
    funcao: 'OUT = IN × GAIN + bias (SP). Usado para ajustar um sinal antes de outro bloco, por exemplo dividir carga entre equipamentos.',
    entradas: ['IN', 'CAS_IN', 'BKCAL_IN'],
    saidas: ['OUT', 'BKCAL_OUT'],
    parametros: [
      { nome: 'GAIN', descricao: 'Ganho aplicado à entrada.' },
      { nome: 'SP', descricao: 'Bias somado.' },
      { nome: 'OUT', descricao: 'Resultado.' },
    ],
    modos: ['OOS', 'IMan', 'LO', 'Man', 'Auto', 'Cas', 'RCas'],
    modoNormal: 'Cas',
    exemplo: 'Dividir a demanda de vapor entre duas caldeiras com bias ajustável pelo operador.',
    cuidados: ['Bias alto esquecido após teste desloca a operação.'],
  },
  {
    id: 'ra',
    sigla: 'RA',
    nome: 'Razão',
    nomeIngles: 'Ratio',
    categoria: 'controle',
    norma: 'FF-891',
    resumo: 'Mantém uma vazão proporcional a outra.',
    funcao: 'Multiplica a vazão “selvagem” (IN) pela razão (SP) e entrega o setpoint para o controlador da vazão controlada.',
    entradas: ['IN', 'CAS_IN', 'BKCAL_IN'],
    saidas: ['OUT', 'BKCAL_OUT'],
    parametros: [
      { nome: 'IN', descricao: 'Vazão de referência.' },
      { nome: 'SP', descricao: 'Razão desejada.' },
      { nome: 'OUT', descricao: 'Setpoint calculado para o outro controlador.' },
    ],
    modos: ['OOS', 'IMan', 'Man', 'Auto', 'Cas'],
    modoNormal: 'Auto',
    exemplo: 'Razão ar/combustível em forno ou injeção de inibidor proporcional à carga.',
    cuidados: ['Medição de referência em Bad deve levar a malha a uma ação segura definida.'],
  },
  {
    id: 'cs',
    sigla: 'CS',
    nome: 'Seletor de controle',
    nomeIngles: 'Control Selector',
    categoria: 'controle',
    norma: 'FF-891',
    resumo: 'Escolhe a maior, a menor ou a do meio entre saídas de controladores (override).',
    funcao:
      'Recebe até três saídas de PID (SEL_1, SEL_2, SEL_3) e passa adiante a selecionada conforme SEL_TYPE (High, Low, Mid). Devolve BKCAL_SEL_x para que os controladores não selecionados acompanhem e não saturem (anti-windup).',
    entradas: ['SEL_1', 'SEL_2', 'SEL_3', 'BKCAL_IN'],
    saidas: ['OUT', 'BKCAL_SEL_1', 'BKCAL_SEL_2', 'BKCAL_SEL_3'],
    parametros: [
      { nome: 'SEL_TYPE', descricao: 'High, Low ou Mid.' },
      { nome: 'SEL_1…SEL_3', descricao: 'Saídas dos controladores.' },
      { nome: 'BKCAL_SEL_1…3', descricao: 'Retornos para cada controlador.' },
    ],
    modos: ['OOS', 'IMan', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Controle de vazão de descarga do compressor com override por pressão de sucção baixa.',
    cuidados: ['Sem as ligações BKCAL_SEL, o controlador não selecionado satura (windup).'],
  },
  {
    id: 'is',
    sigla: 'IS',
    nome: 'Seletor de entrada',
    nomeIngles: 'Input Selector',
    categoria: 'calculo',
    norma: 'FF-892',
    resumo: 'Escolhe ou combina várias medições: primeira boa, mínima, máxima, mediana ou média.',
    funcao:
      'Recebe várias entradas (IN_1 a IN_4; versões novas aceitam mais) e entrega uma só conforme SELECT_TYPE, ignorando as que estão com status Bad. SELECTED mostra qual entrada foi usada.',
    entradas: ['IN_1', 'IN_2', 'IN_3', 'IN_4'],
    saidas: ['OUT', 'SELECTED'],
    parametros: [
      { nome: 'SELECT_TYPE', descricao: 'First Good, Minimum, Maximum, Middle, Average.' },
      { nome: 'MIN_GOOD', descricao: 'Mínimo de entradas boas para a saída continuar Good.' },
      { nome: 'SELECTED', descricao: 'Qual entrada foi escolhida.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Três termopares de reator com mediana (Middle) para o controle de temperatura.',
    cuidados: ['MIN_GOOD = 1 com mediana esconde a perda de dois sensores.'],
  },
  {
    id: 'os',
    sigla: 'OS',
    nome: 'Divisor de saída',
    nomeIngles: 'Output Splitter',
    categoria: 'calculo',
    norma: 'FF-892',
    resumo: 'Divide uma saída de PID em duas (split range).',
    funcao:
      'Recebe o sinal do controlador (CAS_IN) e gera OUT_1 e OUT_2 por tabelas de pontos (IN_ARRAY, OUT_ARRAY), cada uma para uma válvula. Usa BKCAL_IN_1 e BKCAL_IN_2 para devolver um BKCAL_OUT coerente ao PID.',
    entradas: ['CAS_IN', 'BKCAL_IN_1', 'BKCAL_IN_2'],
    saidas: ['OUT_1', 'OUT_2', 'BKCAL_OUT'],
    parametros: [
      { nome: 'IN_ARRAY / OUT_ARRAY', descricao: 'Pontos da divisão (ex.: 0–50 % abre A, 50–100 % abre B).' },
      { nome: 'LOCKVAL', descricao: 'O que a saída não ativa faz fora da sua faixa.' },
    ],
    modos: ['OOS', 'IMan', 'Auto', 'Cas'],
    modoNormal: 'Cas',
    exemplo: 'Pressão de vaso com split range: abaixo de 50 % injeta N2, acima de 50 % alivia para tocha.',
    cuidados: ['Sobreposição ou buraco entre as faixas cria zona morta ou briga entre válvulas.'],
  },
  {
    id: 'ar',
    sigla: 'AR',
    nome: 'Aritmético',
    nomeIngles: 'Arithmetic',
    categoria: 'calculo',
    norma: 'FF-892',
    resumo: 'Faz contas com até quatro entradas: compensação de vazão, soma, média, multiplicação.',
    funcao:
      'Calcula OUT a partir de IN, IN_1, IN_2 e IN_3 conforme ARITH_TYPE (compensação de vazão linear ou com raiz quadrada, média, soma, multiplicação, divisão, polinômio…), com GAIN e BIAS.',
    entradas: ['IN', 'IN_1', 'IN_2', 'IN_3'],
    saidas: ['OUT'],
    parametros: [
      { nome: 'ARITH_TYPE', descricao: 'Tipo de equação.' },
      { nome: 'GAIN / BIAS', descricao: 'Ajuste do resultado.' },
      { nome: 'GAIN_IN_1…3 / BIAS_IN_1…3', descricao: 'Ajuste de cada entrada.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Vazão de gás combustível compensada por pressão (PT) e temperatura (TT).',
    cuidados: ['Unidades das entradas precisam estar coerentes com a equação (pressão absoluta, temperatura em K).'],
  },
  {
    id: 'int',
    sigla: 'INT',
    nome: 'Integrador',
    nomeIngles: 'Integrator',
    categoria: 'calculo',
    norma: 'FF-892',
    resumo: 'Totaliza vazão e dispara ao atingir uma quantidade.',
    funcao: 'Integra IN_1 (e IN_2) no tempo, gerando o total em OUT. Compara com TOTAL_SP e PRE_TRIP para dar sinais discretos de fim de batelada.',
    entradas: ['IN_1', 'IN_2', 'RESET_IN'],
    saidas: ['OUT', 'OUT_TRIP', 'OUT_PTRIP'],
    parametros: [
      { nome: 'TOTAL_SP / PRE_TRIP', descricao: 'Quantidade alvo e pré-aviso.' },
      { nome: 'TIME_UNIT1', descricao: 'Unidade de tempo da entrada (s, min, h, dia).' },
      { nome: 'INTEG_TYPE', descricao: 'Sobe/desce, com ou sem reset automático.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Totalizar carga de caminhão ou batelada de aditivo.',
    cuidados: ['TIME_UNIT1 errado multiplica o total por 60 ou 3600.'],
  },
  {
    id: 'sc',
    sigla: 'SC',
    nome: 'Caracterizador de sinal',
    nomeIngles: 'Signal Characterizer',
    categoria: 'calculo',
    norma: 'FF-892',
    resumo: 'Aplica uma curva (tabela de pontos) ao sinal.',
    funcao: 'Converte IN_1 (e IN_2) por uma curva de até 21 pontos (CURVE_X, CURVE_Y). Serve para linearizar.',
    entradas: ['IN_1', 'IN_2'],
    saidas: ['OUT_1', 'OUT_2'],
    parametros: [
      { nome: 'CURVE_X / CURVE_Y', descricao: 'Pontos da curva.' },
      { nome: 'SWAP_2', descricao: 'Usa a curva invertida no segundo canal (para BKCAL).' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Nível → volume em tanque horizontal (cilindro deitado) ou característica de válvula.',
    cuidados: ['CURVE_X precisa ser crescente.'],
  },
  {
    id: 'mai',
    sigla: 'MAI',
    nome: 'Múltiplas entradas analógicas',
    nomeIngles: 'Multiple Analog Input',
    categoria: 'entrada',
    norma: 'FF-893',
    resumo: 'Publica até oito medições de uma vez.',
    funcao: 'Um só bloco entrega OUT_1 a OUT_8, cada um ligado a um canal do equipamento. Economiza tempo do macrociclo em transmissores multiponto.',
    entradas: [],
    saidas: ['OUT_1', 'OUT_2', 'OUT_3', 'OUT_4', 'OUT_5', 'OUT_6', 'OUT_7', 'OUT_8'],
    parametros: [
      { nome: 'CHANNEL', descricao: 'Grupo de canais do equipamento.' },
      { nome: 'OUT_1…OUT_8', descricao: 'Medições publicadas.' },
    ],
    modos: ['OOS', 'Man', 'Auto'],
    modoNormal: 'Auto',
    exemplo: 'Transmissor de temperatura de 8 pontos no perfil térmico de um reator.',
    cuidados: ['Sem alarmes por ponto como na AI: alarmes ficam no host.'],
  },
]

export function bloco(id: string): BlocoFF | undefined {
  return BLOCOS.find((b) => b.id === id)
}
