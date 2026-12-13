// Glossário do app: termos e siglas com definição curta em palavras próprias.
// `modulo` aponta para onde o assunto é explicado; `ver` lista termos relacionados.

export type CategoriaTermo = 'pid' | 'controle' | 'seguranca' | 'medicao' | 'analitica' | 'eletrica' | 'normas'

export const CATEGORIAS: Record<CategoriaTermo, string> = {
  pid: 'P&ID e simbologia',
  controle: 'Controle',
  seguranca: 'Segurança',
  medicao: 'Medição',
  analitica: 'Analítica',
  eletrica: 'Elétrica e áreas classificadas',
  normas: 'Normas e documentos',
}

export interface Termo {
  termo: string
  /** Por extenso, quando o termo é uma sigla. */
  extenso?: string
  definicao: string
  categoria: CategoriaTermo
  modulo?: string
  ver?: string[]
}

export const TERMOS: Termo[] = [
  // P&ID e simbologia
  { termo: 'P&ID', extenso: 'Piping and Instrumentation Diagram', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Fluxograma de engenharia que mostra equipamentos, tubulações, instrumentos e malhas de controle de uma unidade. No Brasil também é chamado de fluxograma de engenharia.', ver: ['PFD', 'ISA 5.1'] },
  { termo: 'PFD', extenso: 'Process Flow Diagram', categoria: 'pid', definicao: 'Fluxograma de processo: mostra os equipamentos principais e os balanços de massa e energia, sem o detalhe de instrumentação do P&ID. Cuidado: em segurança funcional, PFD também é a probabilidade de falha sob demanda.', ver: ['P&ID', 'PFDavg'] },
  { termo: 'Tag', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Identificação de um instrumento, formada por letras (variável e funções) e número da malha, como FIC-101.', ver: ['Malha', 'ISA 5.1'] },
  { termo: 'Malha', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Conjunto de instrumentos que trabalham juntos numa medição ou controle e compartilham o mesmo número de tag: elemento primário, transmissor, controlador e elemento final.' },
  { termo: 'Balão', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Símbolo circular (ou em outras formas) que representa um instrumento no P&ID. A linha no meio indica a localização e a forma indica o tipo de equipamento.' },
  { termo: 'Elemento primário', categoria: 'pid', definicao: 'Parte do instrumento em contato com o processo que sente a variável: placa de orifício, termopar, diafragma.' },
  { termo: 'Elemento final de controle', categoria: 'pid', definicao: 'Dispositivo que age sobre o processo, normalmente uma válvula de controle; também pode ser um inversor de frequência ou um damper.' },
  { termo: 'Linha de sinal', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Linha do P&ID que representa o caminho da informação: elétrica (tracejada), pneumática, link de dados, capilar.' },
  { termo: 'FC / FO', extenso: 'Fail Closed / Fail Open', categoria: 'pid', modulo: 'pid-isa-5-1', definicao: 'Posição que a válvula assume na falta de sinal ou de ar: falha fecha ou falha abre. Definida pela análise de risco.' },
  { termo: 'Tomada de impulso', categoria: 'medicao', modulo: 'api-rp', definicao: 'Conexão e tubulação fina que ligam o processo ao instrumento de pressão ou de pressão diferencial.', ver: ['Manifold', 'Pote de condensado'] },

  // Controle
  { termo: 'SDCD', extenso: 'Sistema Digital de Controle Distribuído', categoria: 'controle', definicao: 'Sistema de controle da unidade, com controladores distribuídos, telas de operação e histórico. Em inglês, DCS. Também chamado de BPCS no contexto de segurança.', ver: ['BPCS', 'CLP'] },
  { termo: 'BPCS', extenso: 'Basic Process Control System', categoria: 'controle', modulo: 'sis-iec-61511', definicao: 'Sistema básico de controle de processo, separado do SIS. Na refinaria é normalmente o SDCD.' },
  { termo: 'CLP', extenso: 'Controlador Lógico Programável', categoria: 'controle', definicao: 'Controlador para lógicas discretas e sequenciais. Versões certificadas são usadas como lógica de SIS.' },
  { termo: 'Setpoint', categoria: 'controle', definicao: 'Valor desejado para a variável controlada. O controlador compara a medição com o setpoint e corrige a saída.' },
  { termo: 'PV', extenso: 'Process Variable', categoria: 'controle', definicao: 'Variável de processo: o valor medido que o controlador está controlando.' },
  { termo: 'MV', extenso: 'Manipulated Variable', categoria: 'controle', definicao: 'Variável manipulada: a saída do controlador, normalmente a abertura da válvula.' },
  { termo: 'PID (controle)', extenso: 'Proporcional, Integral e Derivativo', categoria: 'controle', definicao: 'Algoritmo de controle mais usado: a ação proporcional reage ao erro atual, a integral elimina o erro residual e a derivativa antecipa a tendência.' },
  { termo: 'Cascata', categoria: 'controle', modulo: 'pid-isa-5-1', definicao: 'Estratégia em que um controlador mestre define o setpoint de um controlador escravo, que corrige perturbações rápidas antes que afetem a variável principal.' },
  { termo: 'Controle de razão', categoria: 'controle', definicao: 'Mantém uma vazão proporcional a outra, como ar e combustível num forno.' },
  { termo: 'Feedforward', categoria: 'controle', definicao: 'Controle antecipatório: mede a perturbação e corrige antes que ela afete a variável controlada.' },
  { termo: 'Split range', categoria: 'controle', definicao: 'Uma saída de controlador comandando duas válvulas em faixas diferentes do sinal, por exemplo 0–50% e 50–100%.' },
  { termo: '4–20 mA', categoria: 'controle', definicao: 'Sinal analógico padrão de instrumentação. 4 mA representa 0% da faixa e 20 mA, 100%. O zero vivo permite detectar fio rompido (0 mA).', ver: ['HART'] },
  { termo: 'HART', extenso: 'Highway Addressable Remote Transducer', categoria: 'controle', definicao: 'Protocolo digital que viaja sobre o sinal 4–20 mA, permitindo configurar e diagnosticar o instrumento sem interromper a medição.' },
  { termo: 'Foundation Fieldbus', categoria: 'controle', definicao: 'Rede digital de campo em que vários instrumentos compartilham o mesmo par de fios e podem até executar blocos de controle.' },
  { termo: 'Posicionador', categoria: 'controle', definicao: 'Acessório da válvula de controle que garante que a haste chegue à posição pedida pelo sinal, compensando atrito e pressão do processo.' },
  { termo: 'Conversor I/P', categoria: 'controle', definicao: 'Converte sinal de corrente (4–20 mA) em sinal pneumático (normalmente 0,2–1,0 kgf/cm² ou 3–15 psi).' },
  { termo: 'Cv', categoria: 'controle', definicao: 'Coeficiente de vazão de uma válvula: quanto ela deixa passar com uma queda de pressão de referência. Base do dimensionamento.' },
  { termo: 'Gerenciamento de alarmes', categoria: 'controle', modulo: 'petrobras-n', definicao: 'Ciclo de vida dos alarmes (filosofia, racionalização, monitoramento) para que cada alarme exija uma ação do operador. Referências: ISA-18.2, IEC 62682, EEMUA 191, N-2900.' },

  // Segurança
  { termo: 'SIS', extenso: 'Sistema Instrumentado de Segurança', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Sistema de sensores, lógica e elementos finais dedicado a levar o processo a um estado seguro quando há perigo, independente do controle.', ver: ['SIF', 'SIL'] },
  { termo: 'SIF', extenso: 'Função Instrumentada de Segurança', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Cada função de proteção do SIS, com seu sensor, lógica, elemento final, setpoint de trip e SIL.' },
  { termo: 'SIL', extenso: 'Safety Integrity Level', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Nível de integridade de segurança de 1 a 4. Quanto maior, menor a probabilidade de a SIF falhar quando chamada.', ver: ['PFDavg', 'RRF'] },
  { termo: 'PFDavg', extenso: 'Probabilidade média de falha sob demanda', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Probabilidade média de uma SIF não atuar quando necessária. Para SIL 2, entre 0,001 e 0,01.' },
  { termo: 'RRF', extenso: 'Fator de redução de risco', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Quantas vezes uma proteção reduz a frequência do acidente. É o inverso da PFDavg.' },
  { termo: 'LOPA', extenso: 'Layer of Protection Analysis', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Análise de camadas de proteção: multiplica a frequência do evento iniciador pelas PFDs das camadas independentes e compara com a frequência tolerável.' },
  { termo: 'HAZOP', extenso: 'Hazard and Operability Study', categoria: 'seguranca', definicao: 'Estudo de perigos e operabilidade: equipe multidisciplinar percorre o P&ID aplicando palavras-guia (mais, menos, nenhum, reverso) para achar desvios perigosos.' },
  { termo: 'SRS', extenso: 'Safety Requirements Specification', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Especificação de requisitos de segurança: documento que descreve cada SIF (o que mede, trip, estado seguro, SIL, teste).' },
  { termo: 'Teste de prova', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Teste periódico que revela falhas perigosas não detectadas de uma SIF, idealmente de ponta a ponta.' },
  { termo: '1oo2 / 2oo3', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Arquiteturas de votação "M de N": 1oo2 atua com um de dois sensores; 2oo3 atua com dois de três.' },
  { termo: 'Trip espúrio', categoria: 'seguranca', definicao: 'Atuação do SIS sem que exista perigo real, causada por falha segura. Não é perigoso, mas custa produção.' },
  { termo: 'Bypass', categoria: 'seguranca', modulo: 'sis-iec-61511', definicao: 'Inibição temporária de uma função de segurança. Exige autorização, registro, prazo e medida compensatória.' },
  { termo: 'Intertravamento', categoria: 'seguranca', definicao: 'Lógica que impede ou interrompe uma operação quando uma condição não é atendida, como cortar o combustível de um forno com vazão baixa de carga.' },
  { termo: 'Matriz de causa e efeito', categoria: 'seguranca', definicao: 'Tabela que mostra quais causas (alarmes e trips) disparam quais efeitos (válvulas, motores) no SIS.' },
  { termo: 'BMS', extenso: 'Burner Management System', categoria: 'seguranca', modulo: 'api-rp', definicao: 'Sistema de gerenciamento de queimadores: purga, acendimento e intertravamentos de segurança de fornos e caldeiras.' },
  { termo: 'F&G', extenso: 'Fire and Gas', categoria: 'seguranca', modulo: 'petrobras-n', definicao: 'Sistema de detecção de fogo e gás (inflamável e tóxico) com alarmes e ações automáticas.' },
  { termo: 'PSV', extenso: 'Pressure Safety Valve', categoria: 'seguranca', modulo: 'api-rp', definicao: 'Válvula de segurança que abre automaticamente por mola (ou piloto) quando a pressão atinge o valor de ajuste.', ver: ['PMTA', 'Blowdown'] },
  { termo: 'PMTA', extenso: 'Pressão Máxima de Trabalho Admissível', categoria: 'seguranca', modulo: 'nrs', definicao: 'Maior pressão admissível no topo de um vaso ou caldeira. Em inglês, MAWP. A PSV não pode ser ajustada acima dela.' },
  { termo: 'Blowdown', categoria: 'seguranca', modulo: 'api-rp', definicao: 'Diferença entre a pressão de abertura e a de fechamento de uma PSV. Também é usado para o sistema de despressurização de emergência.' },
  { termo: 'Disco de ruptura', categoria: 'seguranca', definicao: 'Dispositivo de alívio que se rompe numa pressão definida. Não fecha depois de atuar.' },
  { termo: 'Tocha', categoria: 'seguranca', definicao: 'Sistema que queima com segurança os gases aliviados pelas PSVs e despressurizações. Em inglês, flare.' },
  { termo: 'SDV / XV', categoria: 'seguranca', definicao: 'Válvulas de bloqueio on/off acionadas pelo SIS ou por intertravamento (shutdown valve).' },
  { termo: 'DCBI', extenso: 'Dispositivo Contra Bloqueio Inadvertido', categoria: 'seguranca', modulo: 'nrs', definicao: 'Meio exigido pela NR-13 para evitar que o dispositivo de segurança de um vaso seja bloqueado por engano.' },

  // Medição
  { termo: 'Transmissor', categoria: 'medicao', definicao: 'Instrumento que converte a medição num sinal padrão (4–20 mA, digital) enviado ao sistema de controle.' },
  { termo: 'Range e span', categoria: 'medicao', definicao: 'Range (faixa) é de onde a onde o instrumento mede, por exemplo 0 a 10 bar. Span é a largura dessa faixa (10 bar).' },
  { termo: 'Rangeabilidade', categoria: 'medicao', modulo: 'vazao', definicao: 'Relação entre a maior e a menor vazão medidas com exatidão aceitável. A placa de orifício tem cerca de 3:1 a 4:1; um Coriolis pode passar de 20:1.' },
  { termo: 'Calibração', categoria: 'medicao', definicao: 'Comparação do instrumento com um padrão rastreável, registrando os erros e, se necessário, ajustando.' },
  { termo: 'Exatidão e precisão', categoria: 'medicao', definicao: 'Exatidão é estar perto do valor verdadeiro; precisão (repetibilidade) é dar sempre o mesmo resultado. Um instrumento pode ser preciso e inexato.' },
  { termo: 'Manifold', categoria: 'medicao', modulo: 'api-rp', definicao: 'Conjunto de válvulas (3 ou 5 vias) instalado no transmissor de pressão diferencial para isolar, equalizar e drenar.' },
  { termo: 'Selo diafragma', categoria: 'medicao', definicao: 'Diafragma com capilar cheio de fluido que isola o transmissor de produtos corrosivos, viscosos ou quentes.' },
  { termo: 'Pote de condensado', categoria: 'medicao', modulo: 'api-rp', definicao: 'Câmara instalada nas tomadas de vapor para formar e manter colunas de água iguais nas linhas de impulso.' },
  { termo: 'Placa de orifício', categoria: 'medicao', modulo: 'vazao', definicao: 'Disco com furo calibrado que cria uma pressão diferencial proporcional ao quadrado da vazão.' },
  { termo: 'Extração de raiz quadrada', categoria: 'medicao', modulo: 'vazao', definicao: 'Cálculo que transforma a pressão diferencial de um medidor deprimogênio em vazão, já que Q é proporcional a √ΔP.' },
  { termo: 'Coriolis', categoria: 'medicao', modulo: 'vazao', definicao: 'Medidor de vazão mássica que usa tubos vibrando: o escoamento causa uma torção proporcional à vazão. Mede também densidade.' },
  { termo: 'Medidor magnético', categoria: 'medicao', modulo: 'vazao', definicao: 'Mede vazão de líquidos condutivos pela tensão induzida num campo magnético. Não serve para hidrocarbonetos.' },
  { termo: 'Vórtex', categoria: 'medicao', modulo: 'vazao', definicao: 'Medidor que conta os vórtices formados atrás de um corpo no escoamento; a frequência é proporcional à velocidade.' },
  { termo: 'Ultrassônico (vazão)', categoria: 'medicao', modulo: 'vazao', definicao: 'Mede a diferença de tempo de trânsito de pulsos sonoros a favor e contra o escoamento.' },
  { termo: 'Número de Reynolds', categoria: 'medicao', modulo: 'vazao', definicao: 'Número que indica se o escoamento é laminar ou turbulento. Muitos medidores exigem escoamento turbulento e perfil desenvolvido.' },
  { termo: 'Trecho reto', categoria: 'medicao', modulo: 'vazao', definicao: 'Comprimento de tubo sem acidentes antes e depois de um medidor de vazão, para o perfil de velocidade se estabilizar.' },
  { termo: 'Medição fiscal', categoria: 'medicao', modulo: 'vazao', definicao: 'Medição de vazão usada para pagamento de tributos e royalties, com requisitos regulatórios (ANP e Inmetro) de exatidão e verificação.' },
  { termo: 'Nível por pressão diferencial', categoria: 'medicao', modulo: 'nivel', definicao: 'Calcula o nível pela pressão da coluna de líquido: h = ΔP / (ρ·g). Depende da densidade.' },
  { termo: 'Perna molhada / perna seca', categoria: 'medicao', modulo: 'nivel', definicao: 'Linha de referência do transmissor de nível em vaso pressurizado: cheia de líquido (molhada) ou de gás (seca).' },
  { termo: 'Supressão e elevação de zero', categoria: 'medicao', modulo: 'nivel', definicao: 'Ajuste da faixa do transmissor para compensar colunas de líquido fixas nas linhas (por montagem abaixo da tomada ou perna molhada).' },
  { termo: 'Radar (nível)', categoria: 'medicao', modulo: 'nivel', definicao: 'Mede nível pelo tempo de ida e volta de micro-ondas, no espaço livre ou guiadas por uma haste ou cabo.' },
  { termo: 'Deslocador', categoria: 'medicao', modulo: 'nivel', definicao: 'Medidor de nível ou interface que mede o empuxo sobre um corpo submerso (princípio de Arquimedes).' },
  { termo: 'Interface', categoria: 'medicao', modulo: 'nivel', definicao: 'Nível da fronteira entre dois líquidos que não se misturam, como água e hidrocarboneto num vaso separador.' },
  { termo: 'Termopar', categoria: 'medicao', modulo: 'temperatura', definicao: 'Sensor formado por dois metais diferentes que geram uma tensão (efeito Seebeck) dependente da diferença de temperatura entre as juntas.' },
  { termo: 'Junta de referência', categoria: 'medicao', modulo: 'temperatura', definicao: 'Ponta fria do termopar, onde ele se liga ao instrumento. O transmissor mede a temperatura ali e compensa.' },
  { termo: 'Cabo de extensão / compensação', categoria: 'medicao', modulo: 'temperatura', definicao: 'Cabo com ligas compatíveis com o termopar, usado para levar o sinal sem criar novas junções que gerem erro.' },
  { termo: 'RTD / Pt100', categoria: 'medicao', modulo: 'temperatura', definicao: 'Termorresistência de platina com 100 Ω a 0 °C. A resistência aumenta com a temperatura (cerca de 0,385 Ω/°C).' },
  { termo: 'Ligação a 3 e 4 fios', categoria: 'medicao', modulo: 'temperatura', definicao: 'Formas de ligar uma RTD que compensam (3 fios) ou eliminam (4 fios) o erro causado pela resistência dos cabos.' },
  { termo: 'Poço termométrico', categoria: 'medicao', modulo: 'temperatura', definicao: 'Tubo fechado que protege o sensor de temperatura e permite trocá-lo sem abrir o processo. Precisa ser verificado quanto à vibração induzida pelo escoamento.' },
  { termo: 'Pirômetro', categoria: 'medicao', modulo: 'temperatura', definicao: 'Medidor de temperatura sem contato, pela radiação infravermelha emitida. Depende da emissividade da superfície.' },

  // Analítica
  { termo: 'Sistema de amostragem', categoria: 'analitica', modulo: 'analisadores', definicao: 'Conjunto que retira, transporta, condiciona e devolve a amostra para o analisador. Responsável pela maioria das falhas de analisadores.' },
  { termo: 'Tempo de atraso (analisador)', categoria: 'analitica', modulo: 'analisadores', definicao: 'Tempo entre a amostra sair do processo e o resultado aparecer: transporte + condicionamento + análise.' },
  { termo: 'Fast loop', categoria: 'analitica', modulo: 'analisadores', definicao: 'Circuito de alta vazão que leva a amostra rapidamente até perto do analisador, de onde só uma pequena parte é analisada.' },
  { termo: 'Cromatógrafo', categoria: 'analitica', modulo: 'analisadores', definicao: 'Analisador que separa os componentes da amostra numa coluna e mede cada um num detector, gerando um cromatograma.' },
  { termo: 'Gás de arraste', categoria: 'analitica', modulo: 'analisadores', definicao: 'Gás inerte (hélio, hidrogênio, nitrogênio) que carrega a amostra pela coluna do cromatógrafo.' },
  { termo: 'TCD / FID', categoria: 'analitica', modulo: 'analisadores', definicao: 'Detectores de cromatografia: condutividade térmica (TCD, universal) e ionização de chama (FID, sensível a hidrocarbonetos).' },
  { termo: 'Analisador de O₂ por zircônia', categoria: 'analitica', modulo: 'analisadores', definicao: 'Célula de óxido de zircônio aquecida que gera tensão conforme o oxigênio. Usada nos gases de combustão de fornos e caldeiras.' },
  { termo: 'Analisador paramagnético', categoria: 'analitica', modulo: 'analisadores', definicao: 'Mede oxigênio aproveitando sua forte atração por campos magnéticos.' },
  { termo: 'Analisador de H₂S', categoria: 'analitica', modulo: 'analisadores', definicao: 'Mede sulfeto de hidrogênio, por exemplo por fita de acetato de chumbo ou absorção ultravioleta. Importante em gás combustível e unidades de enxofre.' },
  { termo: 'pH', categoria: 'analitica', modulo: 'analisadores', definicao: 'Medida da acidez de uma solução aquosa, feita com eletrodo de vidro e referência. Usado em águas ácidas e efluentes.' },
  { termo: 'Condutividade', categoria: 'analitica', modulo: 'analisadores', definicao: 'Capacidade da solução de conduzir corrente, ligada à quantidade de íons. Usada em água de caldeira e condensado.' },
  { termo: 'Abrigo de analisadores', categoria: 'analitica', modulo: 'api-rp', definicao: 'Casa ou cabine que protege os analisadores, com ventilação, detecção de gás e classificação de área adequada.' },

  // Elétrica e áreas classificadas
  { termo: 'Área classificada', categoria: 'eletrica', modulo: 'nrs', definicao: 'Local onde pode existir atmosfera explosiva. Exige equipamentos elétricos certificados para o tipo de proteção adequado.' },
  { termo: 'Zona 0, 1 e 2', categoria: 'eletrica', definicao: 'Classificação de áreas com gás pela frequência da atmosfera explosiva: contínua (0), provável em operação normal (1) ou só em condição anormal (2).' },
  { termo: 'Ex d', categoria: 'eletrica', definicao: 'Proteção à prova de explosão: o invólucro aguenta uma explosão interna sem propagá-la para fora.' },
  { termo: 'Ex i', categoria: 'eletrica', definicao: 'Segurança intrínseca: limita a energia do circuito para que nenhuma faísca ou aquecimento seja capaz de causar ignição. Muito usada em instrumentação.' },
  { termo: 'Ex e', categoria: 'eletrica', definicao: 'Segurança aumentada: medidas construtivas evitam faíscas e superaquecimento em operação normal.' },
  { termo: 'Barreira de segurança intrínseca', categoria: 'eletrica', definicao: 'Dispositivo na área segura que limita tensão e corrente enviadas ao instrumento Ex i no campo.' },
  { termo: 'Desenergização', categoria: 'eletrica', modulo: 'nrs', definicao: 'Sequência da NR-10 para considerar um circuito sem tensão: seccionar, impedir reenergização, constatar ausência de tensão, aterrar, proteger e sinalizar.' },
  { termo: 'Extra-baixa tensão', categoria: 'eletrica', modulo: 'nrs', definicao: 'Pela redação atual da NR-10, até 50 V em corrente alternada ou 120 V em corrente contínua.' },
  { termo: 'Permissão de Trabalho', categoria: 'eletrica', modulo: 'nrs', definicao: 'Autorização escrita para um trabalho com riscos, com as medidas de controle combinadas. A nova NR-10 a torna obrigatória para atividades elétricas não rotineiras.' },

  // Normas
  { termo: 'ISA 5.1', categoria: 'normas', modulo: 'pid-isa-5-1', definicao: 'Norma da ISA sobre símbolos e identificação de instrumentos em diagramas. Base da leitura de P&ID.' },
  { termo: 'IEC 61511', categoria: 'normas', modulo: 'sis-iec-61511', definicao: 'Norma de segurança funcional para SIS na indústria de processo. Adotada nos EUA como ANSI/ISA-61511 (ISA-84).' },
  { termo: 'IEC 61508', categoria: 'normas', modulo: 'sis-iec-61511', definicao: 'Norma base de segurança funcional, usada por fabricantes para certificar equipamentos (SIL capability).' },
  { termo: 'API RP 551', categoria: 'normas', modulo: 'api-rp', definicao: 'Prática recomendada da API para medição de processo: instalação de medidores de vazão, nível, pressão e temperatura.' },
  { termo: 'API RP 554', categoria: 'normas', modulo: 'api-rp', definicao: 'Prática recomendada da API para sistemas de controle de processo, do levantamento de requisitos à manutenção.' },
  { termo: 'API RP 555', categoria: 'normas', modulo: 'api-rp', definicao: 'Prática recomendada da API para analisadores de processo e sistemas de amostragem.' },
  { termo: 'API RP 556', categoria: 'normas', modulo: 'api-rp', definicao: 'Prática recomendada da API para instrumentação, controle e proteção de fornos e aquecedores a gás.' },
  { termo: 'API Std 520 / 521', categoria: 'normas', modulo: 'api-rp', definicao: 'Normas da API para dimensionamento e instalação de dispositivos de alívio (520) e para sistemas de alívio e despressurização (521).' },
  { termo: 'NR-10', categoria: 'normas', modulo: 'nrs', definicao: 'Norma regulamentadora de segurança em instalações e serviços em eletricidade. Nova redação (Portaria MTE 737/2026) vigente a partir de junho de 2027.' },
  { termo: 'NR-13', categoria: 'normas', modulo: 'nrs', definicao: 'Norma regulamentadora de caldeiras, vasos de pressão, tubulações e tanques metálicos de armazenamento.' },
  { termo: 'N-2595', categoria: 'normas', modulo: 'petrobras-n', definicao: 'Norma Petrobras de critérios de projeto, operação e manutenção de sistemas instrumentados de segurança.' },
  { termo: 'N-1882', categoria: 'normas', modulo: 'petrobras-n', definicao: 'Norma Petrobras de critérios para elaboração de projetos de instrumentação.' },
  { termo: 'N-58', categoria: 'normas', modulo: 'petrobras-n', definicao: 'Norma Petrobras de símbolos gráficos para fluxogramas de processo e de engenharia.' },
  { termo: 'Folha de dados', categoria: 'normas', modulo: 'petrobras-n', definicao: 'Documento de especificação de compra de um instrumento: fluido, condições, materiais, sinal, certificação. Em inglês, data sheet.' },
  { termo: 'Lista de instrumentos', categoria: 'normas', modulo: 'petrobras-n', definicao: 'Documento com todos os tags do projeto, seus serviços, faixas, tipos e documentos de referência.' },
  { termo: 'TAF / TAC', extenso: 'Teste de Aceitação em Fábrica / no Campo', categoria: 'normas', definicao: 'Testes formais de um sistema (SDCD, SIS, painel) na fábrica do fornecedor e depois de instalado. Em inglês, FAT e SAT.' },
  { termo: 'MOC', extenso: 'Management of Change', categoria: 'normas', definicao: 'Gestão de mudança: análise e aprovação formal de qualquer alteração em processo, equipamento ou procedimento.' },
]
