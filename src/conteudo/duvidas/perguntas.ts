// Base do tira-dúvidas: perguntas frequentes de campo com resposta curta e link para a lição.
// `chaves` ajudam a busca a achar a pergunta mesmo quando o usuário escreve de outro jeito.

export interface Faq {
  id: string
  pergunta: string
  resposta: string
  chaves: string[]
  /** Caminho no app (sem #/), por exemplo 'modulo/nivel/licao/pressao-diferencial'. */
  link?: { caminho: string; rotulo: string }
}

export const FAQ: Faq[] = [
  {
    id: 'ler-tag',
    pergunta: 'Como leio um tag como FIC-101 ou LAHH-113?',
    resposta: 'A primeira letra é a variável medida (F vazão, L nível, P pressão, T temperatura, A análise). As seguintes são funções: I indica, C controla, T transmite, A alarme, S chave; H e L são alto e baixo (HH muito alto). O número é a malha. FIC-101: controlador indicador de vazão da malha 101. LAHH-113: alarme de nível muito alto da malha 113.',
    chaves: ['tag', 'letras', 'identificacao', 'isa', 'fic', 'lahh', 'significado'],
    link: { caminho: 'modulo/pid-isa-5-1/licao/identificacao', rotulo: 'Lição: tags e letras' },
  },
  {
    id: 'balao-linha',
    pergunta: 'O que significa a linha no meio do balão do P&ID?',
    resposta: 'Sem linha: instrumento no campo. Uma linha cheia: na sala de controle, acessível ao operador. Duas linhas: painel local. Linha tracejada: sem acesso do operador (atrás do painel). Círculo dentro de quadrado indica função no SDCD.',
    chaves: ['balao', 'linha', 'simbolo', 'campo', 'painel', 'sdcd', 'pid'],
    link: { caminho: 'modulo/pid-isa-5-1/licao/baloes', rotulo: 'Lição: balões' },
  },
  {
    id: 'fc-fo',
    pergunta: 'Como decidir se a válvula é falha fecha (FC) ou falha abre (FO)?',
    resposta: 'Pela análise de risco: qual posição deixa o processo seguro se faltar ar ou sinal. Gás combustível de forno é FC (apaga o forno). Carga do forno costuma ser FO (mantém fluxo nos tubos). Água de resfriamento costuma ser FO.',
    chaves: ['falha', 'fecha', 'abre', 'fc', 'fo', 'valvula', 'posicao', 'segura', 'ar'],
    link: { caminho: 'modulo/pid-isa-5-1/licao/malhas', rotulo: 'Lição: malhas de controle' },
  },
  {
    id: 'sis-sdcd',
    pergunta: 'Qual a diferença entre o SIS e o SDCD?',
    resposta: 'O SDCD controla o processo no dia a dia. O SIS só age quando o processo vai para uma condição perigosa, levando-o a um estado seguro. Eles devem ser independentes: sensores, lógica e válvulas próprios, para que uma falha no controle não impeça a proteção.',
    chaves: ['sis', 'sdcd', 'bpcs', 'controle', 'seguranca', 'diferenca', 'independente'],
    link: { caminho: 'modulo/sis-iec-61511/licao/o-que-e-sis', rotulo: 'Lição: SIS e SIF' },
  },
  {
    id: 'sil',
    pergunta: 'O que é SIL e como se define o SIL de uma função?',
    resposta: 'SIL é o nível de integridade de segurança (1 a 4) de uma SIF. SIL 1 reduz o risco de 10 a 100 vezes, SIL 2 de 100 a 1.000, SIL 3 de 1.000 a 10.000. Ele sai de uma análise como a LOPA: frequência do evento iniciador × camadas existentes, comparada com o risco tolerável.',
    chaves: ['sil', 'nivel', 'integridade', 'lopa', 'rrf', 'pfd', 'definir', 'calcular'],
    link: { caminho: 'modulo/sis-iec-61511/pratica/lopa', rotulo: 'Prática: calcule o SIL' },
  },
  {
    id: '2oo3',
    pergunta: 'Por que usar 2oo3 em vez de 1oo2?',
    resposta: '1oo2 atua com qualquer um dos dois sensores: muito seguro, mas qualquer falha segura derruba a unidade. 2oo3 precisa de dois de três: continua protegendo com um sensor falho e não dá trip com uma falha segura sozinha. Equilibra segurança e disponibilidade.',
    chaves: ['2oo3', '1oo2', 'votacao', 'redundancia', 'trip', 'espurio', 'arquitetura'],
    link: { caminho: 'modulo/sis-iec-61511/pratica/votacao', rotulo: 'Prática: simulador de votação' },
  },
  {
    id: 'teste-prova',
    pergunta: 'Para que serve o teste de prova de uma SIF?',
    resposta: 'Para achar falhas perigosas ocultas, que não geram alarme: o instrumento parece bom mas não atuaria. Quanto maior o intervalo entre testes, maior a PFD média. O ideal é testar de ponta a ponta, incluindo a válvula.',
    chaves: ['teste', 'prova', 'sif', 'intervalo', 'falha', 'oculta', 'pfd'],
    link: { caminho: 'modulo/sis-iec-61511/licao/arquiteturas', rotulo: 'Lição: teste de prova' },
  },
  {
    id: 'bypass',
    pergunta: 'Posso colocar uma SIF em bypass para manutenção?',
    resposta: 'Só seguindo o procedimento: autorização formal, registro, prazo definido e medida compensatória (como vigilância do operador ou outra proteção). Bypass esquecido é causa clássica de acidentes graves.',
    chaves: ['bypass', 'inibir', 'by-pass', 'manutencao', 'sif', 'forcing', 'forcar'],
    link: { caminho: 'modulo/sis-iec-61511/licao/o-que-e-sis', rotulo: 'Lição: SIS e SIF' },
  },
  {
    id: 'tomada-gas-liquido',
    pergunta: 'O transmissor fica acima ou abaixo da tomada?',
    resposta: 'Líquido: tomada lateral e transmissor abaixo (bolhas voltam ao processo). Gás: tomada no topo e transmissor acima (condensado volta ao tubo). Vapor: tomada lateral, potes de condensado e transmissor abaixo com as pernas cheias de água.',
    chaves: ['tomada', 'impulso', 'acima', 'abaixo', 'gas', 'liquido', 'vapor', 'instalacao', 'transmissor', 'montagem'],
    link: { caminho: 'modulo/api-rp/pratica/tomadas', rotulo: 'Prática: monte a ligação' },
  },
  {
    id: 'psv-set',
    pergunta: 'Qual a pressão de ajuste máxima de uma PSV?',
    resposta: 'Para uma única PSV, a pressão de ajuste não pode passar da PMTA do vaso. Durante o alívio a pressão pode subir um pouco acima (acumulação), dentro dos limites do código de projeto. A NR-13 exige abertura igual ou inferior à PMTA.',
    chaves: ['psv', 'ajuste', 'set', 'pmta', 'mawp', 'valvula', 'seguranca', 'alivio', 'calibracao'],
    link: { caminho: 'modulo/api-rp/licao/alivio', rotulo: 'Lição: alívio de pressão' },
  },
  {
    id: 'nr13-categoria',
    pergunta: 'Como saber a categoria de um vaso na NR-13?',
    resposta: 'Cruze a classe do fluido (A inflamável/tóxico/H₂, B combustível < 200 °C, C vapor e ar, D outros) com o grupo de risco, que vem de P × V (P em MPa, V em m³): grupo 1 ≥ 100, 2 de 30 a 100, 3 de 2,5 a 30, 4 de 1 a 2,5, 5 abaixo de 1. A tabela dá a categoria de I a V.',
    chaves: ['nr13', 'nr-13', 'categoria', 'vaso', 'pressao', 'classe', 'grupo', 'pv'],
    link: { caminho: 'modulo/nrs/pratica/classificar-vaso', rotulo: 'Prática: classificador de vasos' },
  },
  {
    id: 'nova-nr10',
    pergunta: 'O que muda com a nova NR-10?',
    resposta: 'A Portaria MTE 737/2026 aprovou nova redação, vigente a partir de junho de 2027: risco elétrico e arco elétrico no PGR, permissão de trabalho obrigatória para atividades não rotineiras, faixa de média tensão, novos treinamentos complementares (área classificada e média/alta tensão, 16 h) e periódico de 16 h a cada 2 anos.',
    chaves: ['nr10', 'nr-10', 'nova', 'mudanca', 'treinamento', 'reciclagem', '2027', 'eletricidade'],
    link: { caminho: 'modulo/nrs/licao/nr-10', rotulo: 'Lição: NR-10' },
  },
  {
    id: 'desenergizar',
    pergunta: 'Qual a sequência para desenergizar um circuito?',
    resposta: 'Pela redação atual da NR-10: seccionamento, impedimento de reenergização (bloqueio e etiqueta), constatação da ausência de tensão, aterramento temporário com equipotencialização, proteção dos elementos energizados vizinhos e sinalização de impedimento de reenergização.',
    chaves: ['desenergizar', 'desenergizacao', 'bloqueio', 'loto', 'cadeado', 'etiqueta', 'tensao', 'aterramento'],
    link: { caminho: 'modulo/nrs/pratica/desenergizar', rotulo: 'Prática: sequência de desenergização' },
  },
  {
    id: 'ex-i',
    pergunta: 'Posso abrir um transmissor energizado em área classificada?',
    resposta: 'Depende do tipo de proteção e da permissão de trabalho. Equipamento Ex d (à prova de explosão) não deve ser aberto energizado em atmosfera explosiva. Em circuitos Ex i (segurança intrínseca) a intervenção energizada costuma ser possível, desde que o circuito e as ferramentas mantenham a segurança intrínseca. Siga o procedimento local.',
    chaves: ['area', 'classificada', 'ex', 'exi', 'exd', 'abrir', 'energizado', 'explosao', 'seguranca', 'intrinseca'],
    link: { caminho: 'glossario/Ex i', rotulo: 'Glossário: Ex i' },
  },
  {
    id: 'raiz-quadrada',
    pergunta: 'Por que a placa de orifício precisa de extração de raiz quadrada?',
    resposta: 'Porque a pressão diferencial cresce com o quadrado da vazão (ΔP ∝ Q²). Para ter vazão linear, o transmissor ou o SDCD calcula Q = k·√ΔP. Consequência: com 50% de vazão, o ΔP é só 25%, e abaixo de uns 25–30% de vazão a medição perde exatidão.',
    chaves: ['raiz', 'quadrada', 'placa', 'orificio', 'dp', 'vazao', 'delta', 'linear'],
    link: { caminho: 'modulo/vazao/pratica/placa-orificio', rotulo: 'Prática: simulador de placa de orifício' },
  },
  {
    id: 'escolher-vazao',
    pergunta: 'Qual medidor de vazão escolher?',
    resposta: 'Depende do fluido e do objetivo. Placa de orifício: barata, padronizada, baixa rangeabilidade. Coriolis: vazão mássica e densidade, alta exatidão, caro em diâmetros grandes. Magnético: só líquidos condutivos (não serve para hidrocarboneto). Vórtex: vapor, gases e líquidos limpos. Ultrassônico: diâmetros grandes, gás natural e medição fiscal.',
    chaves: ['medidor', 'vazao', 'escolher', 'qual', 'coriolis', 'magnetico', 'vortex', 'ultrassonico', 'tipo'],
    link: { caminho: 'modulo/vazao/licao/outros-medidores', rotulo: 'Lição: medidores de vazão' },
  },
  {
    id: 'magnetico-hc',
    pergunta: 'Por que o medidor magnético não funciona com hidrocarboneto?',
    resposta: 'Ele mede a tensão induzida num líquido condutor que atravessa um campo magnético. Hidrocarbonetos praticamente não conduzem eletricidade, então não há sinal. Para eles, use Coriolis, ultrassônico, turbina ou deprimogênio.',
    chaves: ['magnetico', 'hidrocarboneto', 'condutividade', 'oleo', 'vazao', 'nao', 'funciona'],
    link: { caminho: 'modulo/vazao/licao/outros-medidores', rotulo: 'Lição: medidores de vazão' },
  },
  {
    id: 'nivel-densidade',
    pergunta: 'Por que o nível por pressão diferencial erra quando a densidade muda?',
    resposta: 'O transmissor mede pressão, e o nível é calculado por h = ΔP / (ρ·g) com a densidade de calibração. Se o produto fica mais leve, a mesma altura dá menos pressão e o nível lido fica menor que o real. Por isso se usa compensação de densidade ou radar quando a densidade varia.',
    chaves: ['nivel', 'densidade', 'pressao', 'diferencial', 'erro', 'dp', 'compensacao'],
    link: { caminho: 'modulo/nivel/pratica/tanque-dp', rotulo: 'Prática: tanque com transmissor DP' },
  },
  {
    id: 'perna-molhada',
    pergunta: 'O que é perna molhada e por que muda a calibração?',
    resposta: 'Em vasos pressurizados, a tomada de baixa (topo) é ligada ao transmissor por uma linha. Se ela fica cheia de líquido (perna molhada), essa coluna fixa pressiona o lado de baixa e o transmissor precisa de elevação de zero na calibração (o ΔP fica negativo no nível zero).',
    chaves: ['perna', 'molhada', 'seca', 'elevacao', 'supressao', 'zero', 'nivel', 'calibracao'],
    link: { caminho: 'modulo/nivel/licao/pressao-diferencial', rotulo: 'Lição: nível por pressão diferencial' },
  },
  {
    id: 'radar-guiado',
    pergunta: 'Radar livre ou radar guiado?',
    resposta: 'Radar livre (sem contato) é bom para tanques grandes e produtos sujos ou agressivos. Radar guiado (onda guiada por haste ou cabo) funciona melhor com espuma, vapor, constante dielétrica baixa e em vasos pequenos ou cheios de internos, e também mede interface.',
    chaves: ['radar', 'guiado', 'livre', 'nivel', 'onda', 'escolher', 'interface'],
    link: { caminho: 'modulo/nivel/licao/radar-ultrassom', rotulo: 'Lição: radar e ultrassom' },
  },
  {
    id: 'termopar-rtd',
    pergunta: 'Termopar ou Pt100: qual usar?',
    resposta: 'Pt100 é mais exato e estável, ideal até cerca de 400–600 °C. Termopar aguenta temperaturas muito mais altas (tipo K até ~1.200 °C), é robusto e rápido, mas menos exato. Em fornos e chaminés, termopar; em tanques, trocadores e medição de precisão, Pt100.',
    chaves: ['termopar', 'pt100', 'rtd', 'termorresistencia', 'temperatura', 'qual', 'escolher', 'diferenca'],
    link: { caminho: 'modulo/temperatura/licao/termopares', rotulo: 'Lição: termopares' },
  },
  {
    id: 'pt100-fios',
    pergunta: 'Por que ligar a Pt100 a 3 ou 4 fios?',
    resposta: 'Com 2 fios, a resistência dos cabos soma com a do sensor e vira erro de temperatura (cada 0,385 Ω soma cerca de 1 °C). A 3 fios, o transmissor compensa a resistência se os fios forem iguais. A 4 fios, o erro dos cabos é eliminado.',
    chaves: ['pt100', 'rtd', 'fios', '3', '4', 'ligacao', 'cabo', 'resistencia', 'erro'],
    link: { caminho: 'modulo/temperatura/pratica/pt100-fios', rotulo: 'Prática: Pt100 a 2, 3 e 4 fios' },
  },
  {
    id: 'cabo-compensacao',
    pergunta: 'Posso ligar um termopar com cabo de cobre comum?',
    resposta: 'Não. Cada emenda entre metais diferentes cria uma nova junta que gera tensão e erro. Use cabo de extensão ou compensação do mesmo tipo do termopar até o transmissor, respeitando a polaridade, ou instale o transmissor no cabeçote.',
    chaves: ['termopar', 'cabo', 'cobre', 'extensao', 'compensacao', 'erro', 'ligar'],
    link: { caminho: 'modulo/temperatura/licao/termopares', rotulo: 'Lição: termopares' },
  },
  {
    id: 'poco',
    pergunta: 'Por que o poço termométrico pode quebrar?',
    resposta: 'O escoamento cria vórtices atrás do poço que o fazem vibrar. Se a frequência dos vórtices se aproxima da frequência natural do poço, ele entra em ressonância e pode romper por fadiga. Por isso se faz o cálculo de frequência (ASME PTC 19.3 TW) e se limita o comprimento.',
    chaves: ['poco', 'termometrico', 'quebrar', 'vibracao', 'ressonancia', 'frequencia', 'thermowell'],
    link: { caminho: 'modulo/temperatura/licao/pocos-transmissores', rotulo: 'Lição: poços e transmissores' },
  },
  {
    id: 'analisador-atraso',
    pergunta: 'Por que o analisador demora para responder?',
    resposta: 'O tempo de atraso soma o transporte da amostra pela linha (volume ÷ vazão), o condicionamento e o ciclo de análise (num cromatógrafo, alguns minutos). Reduz-se com abrigo perto da tomada, tubos finos e fast loop com alta vazão.',
    chaves: ['analisador', 'atraso', 'demora', 'tempo', 'amostra', 'fast', 'loop', 'resposta'],
    link: { caminho: 'modulo/analisadores/licao/amostragem', rotulo: 'Lição: sistemas de amostragem' },
  },
  {
    id: 'cromatografo',
    pergunta: 'Como funciona um cromatógrafo de processo?',
    resposta: 'Uma pequena dose da amostra é injetada numa coluna levada por gás de arraste. Cada componente atravessa a coluna com velocidade diferente e chega ao detector (TCD ou FID) em tempos diferentes, formando picos. A área de cada pico indica a concentração.',
    chaves: ['cromatografo', 'cromatografia', 'coluna', 'pico', 'tcd', 'fid', 'arraste'],
    link: { caminho: 'modulo/analisadores/pratica/cromatograma', rotulo: 'Prática: cromatograma animado' },
  },
  {
    id: 'o2-forno',
    pergunta: 'Para que serve o analisador de O₂ no forno?',
    resposta: 'Para controlar o excesso de ar da combustão. Pouco oxigênio indica queima incompleta (CO, fuligem, risco de explosão); muito oxigênio desperdiça combustível aquecendo ar. O mais comum é a sonda de zircônia instalada na zona de convecção ou na chaminé.',
    chaves: ['o2', 'oxigenio', 'forno', 'combustao', 'excesso', 'ar', 'zirconia'],
    link: { caminho: 'modulo/analisadores/licao/o2-h2s-ph', rotulo: 'Lição: O₂, H₂S e pH' },
  },
  {
    id: 'calibrar-4-20',
    pergunta: 'Como calcular a corrente de 4–20 mA para um valor de processo?',
    resposta: 'I = 4 + 16 × (valor − LRV) / (URV − LRV). Exemplo: faixa 0 a 10 bar, 6 bar → 4 + 16 × 0,6 = 13,6 mA. O inverso: valor = LRV + (I − 4) / 16 × span.',
    chaves: ['4-20', '4', '20', 'ma', 'corrente', 'calcular', 'sinal', 'faixa', 'escala', 'calibracao'],
    link: { caminho: 'glossario/4–20 mA', rotulo: 'Glossário: 4–20 mA' },
  },
  {
    id: 'normas-petrobras',
    pergunta: 'Quais normas Petrobras usar num projeto de instrumentação?',
    resposta: 'As mais citadas: N-1882 (critérios de projeto), N-1883 (apresentação do projeto), N-2833 (formulários e listas), N-2802 (folhas de dados), N-2791 (detalhes de instalação), N-1931 (material de tubulação de instrumentos), N-858 (montagem e condicionamento), N-58 (símbolos) e N-2595 (SIS). Confirme as revisões na especificação do contrato.',
    chaves: ['petrobras', 'norma', 'n-', 'projeto', 'instrumentacao', 'n1882', 'n1883', 'n2595'],
    link: { caminho: 'modulo/petrobras-n', rotulo: 'Módulo: normas Petrobras' },
  },
  {
    id: 'api-quais',
    pergunta: 'Quais publicações da API valem para instrumentação de refinaria?',
    resposta: 'Série RP 55x: 551 medição, 552 transmissão, 553 válvulas, 554 sistemas de controle, 555 analisadores, 556 fornos. Para alívio, Std 520 e 521; para tanques, Std 2350; para proteção de máquinas, Std 670.',
    chaves: ['api', 'rp', '551', '554', '555', '556', 'quais', 'publicacoes', 'normas'],
    link: { caminho: 'modulo/api-rp/licao/panorama', rotulo: 'Lição: panorama API' },
  },
]
