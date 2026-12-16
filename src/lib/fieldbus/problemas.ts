// Problemas típicos de redes Foundation Fieldbus H1 e um assistente de diagnóstico passo a passo.
// Cada problema diz como confirmar (o que medir) e como resolver; quando existe, aponta o caso da bancada.

export type GrupoProblema = 'alimentacao' | 'sinal' | 'ruido' | 'barreira' | 'config'

export const GRUPOS: { id: GrupoProblema; nome: string }[] = [
  { id: 'alimentacao', nome: 'Alimentação e curto' },
  { id: 'sinal', nome: 'Sinal e terminação' },
  { id: 'ruido', nome: 'Ruído e aterramento' },
  { id: 'barreira', nome: 'Barreira Ex' },
  { id: 'config', nome: 'Configuração e blocos' },
]

export interface Problema {
  id: string
  grupo: GrupoProblema
  titulo: string
  sintoma: string
  confirmar: string[]
  resolver: string[]
  /** Caso da bancada de diagnóstico que mostra o defeito. */
  caso?: string
  /** Seção da aba Fieldbus para ler mais. */
  secao?: { caminho: string; nome: string }
}

export const PROBLEMAS: Problema[] = [
  {
    id: 'curto-tronco',
    grupo: 'alimentacao',
    titulo: 'Segmento inteiro caiu',
    sintoma: 'Todos os equipamentos sumiram da live list ao mesmo tempo.',
    confirmar: [
      'Meça a tensão na saída do condicionador e no tronco: perto de 0 V é curto; tensão normal aponta para condicionador, cartão H1 ou cabo do host.',
      'Veja os LEDs do condicionador (falha, sobrecorrente) e o alarme do módulo de diagnóstico.',
      'Com o segmento desligado, meça (+)–(−) no tronco: poucos ohms confirmam o curto.',
    ],
    resolver: [
      'Isole por partes: solte o tronco na caixa de junção e meça cada trecho até achar o curto.',
      'Use couplers com proteção de curto em cada spur para que um spur nunca derrube o segmento.',
    ],
    caso: 'curto-tronco',
  },
  {
    id: 'curto-spur',
    grupo: 'alimentacao',
    titulo: 'Um equipamento sumiu e o LED do coupler está vermelho',
    sintoma: 'Só um equipamento caiu; o resto do segmento funciona.',
    confirmar: [
      'LED de curto aceso no spur do equipamento.',
      'Solte o spur no coupler: o LED apaga. Meça o cabo e o equipamento separados.',
    ],
    resolver: ['Troque o trecho de cabo danificado, seque a caixa ou troque o equipamento em falha. Reconecte e confira na live list.'],
    caso: 'curto-spur',
  },
  {
    id: 'tensao-baixa',
    grupo: 'alimentacao',
    titulo: 'Equipamento distante entra e sai da live list',
    sintoma: 'Some quando a válvula se movimenta ou quando outro equipamento é ligado.',
    confirmar: [
      'Meça a tensão nos bornes do equipamento mais distante com o segmento em carga: abaixo de 9 V ele reinicia.',
      'Some o consumo real de todos os equipamentos (folha de dados) e refaça a queda no tronco.',
    ],
    resolver: ['Reduza equipamentos, encurte ou engrosse o cabo, suba a tensão do condicionador ou divida o segmento.'],
    caso: 'tensao-baixa',
    secao: { caminho: 'fieldbus/fisica', nome: 'Projeto do segmento' },
  },
  {
    id: 'polaridade',
    grupo: 'alimentacao',
    titulo: 'Equipamento recém-trocado não aparece',
    sintoma: 'Os outros estão normais; o novo não liga.',
    confirmar: ['Meça nos bornes do equipamento: tensão negativa = polaridade invertida.', 'Se a tensão está certa, veja se ele aparece em endereço padrão (0xF8–0xFB).'],
    resolver: ['Inverta os fios. Padronize as cores do (+) e do (−) em todas as caixas.', 'Se estiver em endereço padrão, comissione: PD tag e endereço permanente pelo host.'],
    caso: 'polaridade',
  },
  {
    id: 'fonte-comum',
    grupo: 'alimentacao',
    titulo: 'Tensão certa, mas ninguém comunica',
    sintoma: 'Segmento novo ou modificado; 24 V nos bornes e live list vazia.',
    confirmar: ['Sinal de todos muito baixo (dezenas de mV).', 'Procure uma fonte comum ligada direto ao tronco, sem condicionador FF.'],
    resolver: ['Alimente só por condicionador de energia FF. Fontes redundantes ficam antes do condicionador.'],
    caso: 'fonte-comum',
  },
  {
    id: 'sem-terminador',
    grupo: 'sinal',
    titulo: 'Sinal alto em todos e comunicação intermitente',
    sintoma: 'Começou depois de mexerem numa caixa, coupler ou barreira.',
    confirmar: [
      'Sinal de todos perto do dobro do comissionamento (800 mV ou mais).',
      'Reflexões no osciloscópio (degraus depois das transições), jitter e retransmissões subindo.',
      'Conte os terminadores: precisa haver um em cada ponta do tronco.',
    ],
    resolver: ['Recoloque ou ligue o terminador da ponta (chave ou jumper do coupler, da barreira ou do condicionador).'],
    caso: 'sem-terminador',
  },
  {
    id: 'terminador-a-mais',
    grupo: 'sinal',
    titulo: 'Sinal de todos caiu junto',
    sintoma: 'Tudo funciona, mas o host mostra sinal menor em todos os equipamentos.',
    confirmar: ['Sinal de todos em 2/3 (ou menos) do comissionamento ao mesmo tempo.', 'Procure terminador interno ligado num coupler ou caixa do meio do tronco.'],
    resolver: ['Desligue o terminador que não está na ponta. Só dois por segmento.'],
    caso: 'terminador-a-mais',
  },
  {
    id: 'blindagem-dois-pontos',
    grupo: 'ruido',
    titulo: 'Erros de comunicação quando cargas grandes partem',
    sintoma: 'Retransmissões e alarmes aleatórios, piores com bombas ou compressores partindo.',
    confirmar: [
      'Ruído alto com sinal normal.',
      'Solte o aterramento da blindagem no painel e meça blindagem–terra: se ainda der poucos ohms, existe um segundo ponto de terra no campo.',
      'Inspecione prensa-cabos metálicos e caixas onde a malha pode encostar na carcaça.',
    ],
    resolver: [
      'Aterre a blindagem num ponto só (ou direto num lado e capacitivo no outro, conforme o projeto). Isole a malha no campo e mantenha a continuidade nas caixas.',
    ],
    caso: 'blindagem-dois-pontos',
    secao: { caminho: 'fieldbus/aterramento', nome: 'Aterramento' },
  },
  {
    id: 'agua-caixa',
    grupo: 'ruido',
    titulo: 'Problemas depois da chuva',
    sintoma: 'Desbalanço no diagnóstico, ruído e equipamentos intermitentes.',
    confirmar: ['Desbalanço alto (fuga de um condutor para a blindagem ou terra).', 'Teste a frio condutor–blindagem bem abaixo de 20 MΩ.'],
    resolver: ['Seque e limpe a caixa, troque prensa-cabos e vedações, refaça o teste de isolação antes de energizar.'],
    caso: 'agua-caixa',
    secao: { caminho: 'fieldbus/aterramento', nome: 'Aterramento' },
  },
  {
    id: 'ruido-inversor',
    grupo: 'ruido',
    titulo: 'Ruído alto perto de motor com inversor',
    sintoma: 'Retransmissões desde que instalaram um inversor de frequência por perto.',
    confirmar: ['Ruído alto só com o motor rodando; teste a frio bom.', 'Cabo FF na mesma bandeja do cabo do motor.'],
    resolver: ['Separe as bandejas ou aumente a distância, use cabo de motor blindado bem aterrado e filtro no inversor.'],
    caso: 'ruido-inversor',
  },
  {
    id: 'b-normal',
    grupo: 'barreira',
    titulo: '"Só 11 V no instrumento" atrás da barreira',
    sintoma: 'Medição parece baixa comparada com os 24 a 30 V do tronco.',
    confirmar: ['Meça com o instrumento ligado: a saída Ex fica entre 10 e 13 V conforme o consumo, e o instrumento precisa de 9 V.'],
    resolver: ['Normal: não troque a barreira. Registre a tensão de cada saída como linha de base.'],
    caso: 'b-normal',
    secao: { caminho: 'fieldbus/barreiras', nome: 'Barreiras Ex' },
  },
  {
    id: 'b-sobrecarga',
    grupo: 'barreira',
    titulo: 'Instrumento reinicia em ciclo numa saída da barreira',
    sintoma: 'LED da saída pisca e o instrumento entra e sai, mas não há curto no cabo.',
    confirmar: ['Some o consumo do que está ligado na saída: passou de 43 mA?', 'Procure dois instrumentos na mesma saída ou um instrumento de consumo alto.'],
    resolver: ['Um instrumento por saída. Passe o excedente para uma saída livre ou outra barreira.'],
    caso: 'b-sobrecarga',
    secao: { caminho: 'fieldbus/barreiras', nome: 'Barreiras Ex' },
  },
  {
    id: 'b-brownout',
    grupo: 'barreira',
    titulo: 'Todos os instrumentos de uma barreira caem juntos',
    sintoma: 'Acontece quando as válvulas se movem ou depois de ampliar o tronco.',
    confirmar: ['Meça a entrada da barreira com tudo em carga: abaixo de 16 V é brown-out.', 'LED PWR piscando ou apagado.'],
    resolver: ['Suba a fonte do tronco, encurte ou engrosse o cabo, ou divida as barreiras em mais troncos. Calcule com a corrente de entrada na tensão mínima.'],
    caso: 'b-brownout',
    secao: { caminho: 'fieldbus/barreiras', nome: 'Barreiras Ex' },
  },
  {
    id: 'b-curto-spur',
    grupo: 'barreira',
    titulo: 'LED vermelho piscando numa saída da barreira',
    sintoma: 'Só o instrumento daquela saída sumiu.',
    confirmar: ['Solte o spur na barreira (com permissão Ex): o LED para de piscar. Meça o cabo e o instrumento.'],
    resolver: ['Corrija o cabo ou troque o instrumento. A barreira não precisa ser trocada.'],
    caso: 'b-curto-spur',
  },
  {
    id: 'b-jumper-terra',
    grupo: 'barreira',
    titulo: 'Ruído depois de trocar a barreira',
    sintoma: 'Alarmes de comunicação quando cargas grandes partem, desde a troca.',
    confirmar: ['Confira o jumper de aterramento da blindagem na barreira: de fábrica ela é capacitiva.', 'Blindagem–terra com o painel solto deve dar mais de 20 MΩ.'],
    resolver: ['Volte ao conceito de aterramento do projeto: direto num ponto, capacitivo no campo.'],
    caso: 'b-jumper-terra',
    secao: { caminho: 'fieldbus/aterramento', nome: 'Aterramento' },
  },
  {
    id: 'endereco-padrao',
    grupo: 'config',
    titulo: 'Equipamento novo aparece em 0xF8–0xFB',
    sintoma: 'Está na live list, mas o host não o associa ao tag do projeto.',
    confirmar: ['Endereço na faixa padrão (não comissionado) ou PD tag diferente do projeto.'],
    resolver: ['Comissione pelo host: PD tag e endereço permanente. Instale a DD da revisão certa (DEV_REV).'],
    secao: { caminho: 'fieldbus/las', nome: 'Comunicação e endereços' },
  },
  {
    id: 'modos',
    grupo: 'config',
    titulo: 'Comunica, mas a malha não controla',
    sintoma: 'Live list completa, porém PID em IMan ou Man, AO fora de Cas, blocos em OOS.',
    confirmar: ['Compare Target e Actual de cada bloco e leia BLOCK_ERR.', 'Status das entradas (Bad: No Communication indica publicação fora da agenda).'],
    resolver: ['Resource Block em Auto, ligações BKCAL e CAS_IN corretas, agenda baixada. Use o explorador de modos da seção Blocos.'],
    secao: { caminho: 'fieldbus/blocos', nome: 'Blocos, modos e status' },
  },
]

export function problema(id: string): Problema | undefined {
  return PROBLEMAS.find((p) => p.id === id)
}

// --- Assistente: cada opção leva a outra pergunta (id) ou a um problema ("p:<id>"). ---

export interface NoArvore {
  id: string
  pergunta: string
  dica?: string
  opcoes: { rotulo: string; vai: string }[]
}

export const ARVORE: NoArvore[] = [
  {
    id: 'inicio',
    pergunta: 'O que está acontecendo?',
    opcoes: [
      { rotulo: 'O segmento inteiro caiu', vai: 'todos' },
      { rotulo: 'Um equipamento caiu ou entra e sai', vai: 'um' },
      { rotulo: 'Todos comunicam, mas com erros ou retransmissões', vai: 'erros' },
      { rotulo: 'Comunica, mas a malha não funciona', vai: 'p:modos' },
    ],
  },
  {
    id: 'todos',
    pergunta: 'Quanto mede a tensão no tronco?',
    dica: 'Meça na saída do condicionador e na caixa de junção (ou na entrada da barreira).',
    opcoes: [
      { rotulo: 'Perto de 0 V', vai: 'p:curto-tronco' },
      { rotulo: 'Normal, mas o sinal de todos é quase zero', vai: 'p:fonte-comum' },
      { rotulo: 'Abaixo de 16 V na entrada da barreira', vai: 'p:b-brownout' },
    ],
  },
  {
    id: 'um',
    pergunta: 'Como está o LED do spur no coupler ou na barreira?',
    opcoes: [
      { rotulo: 'Vermelho no coupler', vai: 'p:curto-spur' },
      { rotulo: 'Vermelho piscando na barreira', vai: 'barreira-led' },
      { rotulo: 'Verde (normal)', vai: 'um-tensao' },
    ],
  },
  {
    id: 'barreira-led',
    pergunta: 'O que está ligado nessa saída da barreira?',
    opcoes: [
      { rotulo: 'Um instrumento só', vai: 'p:b-curto-spur' },
      { rotulo: 'Mais de um, ou um de consumo alto', vai: 'p:b-sobrecarga' },
    ],
  },
  {
    id: 'um-tensao',
    pergunta: 'Quanto mede a tensão nos bornes do equipamento (em carga)?',
    opcoes: [
      { rotulo: 'Negativa', vai: 'p:polaridade' },
      { rotulo: 'Abaixo de 9 V', vai: 'p:tensao-baixa' },
      { rotulo: '10 a 13 V atrás de barreira Ex', vai: 'p:b-normal' },
      { rotulo: 'Normal, mas ele está em 0xF8–0xFB', vai: 'p:endereco-padrao' },
      { rotulo: 'Normal, e piorou depois da chuva', vai: 'p:agua-caixa' },
    ],
  },
  {
    id: 'erros',
    pergunta: 'Como está o sinal de todos comparado ao comissionamento?',
    opcoes: [
      { rotulo: 'Alto: 800 mV ou mais', vai: 'p:sem-terminador' },
      { rotulo: 'Baixo, todos ao mesmo tempo', vai: 'p:terminador-a-mais' },
      { rotulo: 'Normal, mas o ruído está alto', vai: 'ruido' },
    ],
  },
  {
    id: 'ruido',
    pergunta: 'O que o diagnóstico mostra junto com o ruído?',
    opcoes: [
      { rotulo: 'Desbalanço alto (fuga para a terra)', vai: 'p:agua-caixa' },
      { rotulo: 'Piora quando motores grandes partem', vai: 'ruido-partida' },
      { rotulo: 'Começou com um inversor por perto', vai: 'p:ruido-inversor' },
    ],
  },
  {
    id: 'ruido-partida',
    pergunta: 'Mexeram recentemente em alguma barreira?',
    opcoes: [
      { rotulo: 'Sim, trocaram a barreira', vai: 'p:b-jumper-terra' },
      { rotulo: 'Não, ou não há barreira', vai: 'p:blindagem-dois-pontos' },
    ],
  },
]

export function no(id: string): NoArvore | undefined {
  return ARVORE.find((n) => n.id === id)
}
