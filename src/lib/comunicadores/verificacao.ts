// Perguntas rápidas do fim de cada lição da aba Comunicadores (a primeira alternativa é a correta).
import { q } from '../../conteudo/verificacao-util'
import type { PerguntaRapida } from '../../conteudo/tipos'

export const VERIFICACAO: Record<string, PerguntaRapida[]> = {
  sinal: [
    q(
      'Por que o sinal HART não atrapalha a leitura 4–20 mA do SDCD?',
      ['A média do sinal FSK é zero', 'Ele só é enviado quando a corrente está em 4 mA', 'O SDCD desliga a entrada durante a conversa', 'Ele usa um terceiro fio'],
      'O seno de ±0,5 mA sobe e desce o mesmo tanto: a média da corrente continua igual e o SDCD, que filtra o sinal, lê só a parte analógica.',
    ),
    q(
      'No HART, qual frequência representa o bit 1?',
      ['1200 Hz', '2200 Hz', '31,25 kHz', '50 Hz'],
      'Padrão Bell 202: 1200 Hz é o bit 1 e 2200 Hz é o bit 0, a 1200 bit/s. 31,25 kbit/s é a taxa do Foundation Fieldbus H1.',
    ),
  ],
  ligacao: [
    q(
      'Em qual ponto o comunicador NÃO consegue conversar com o transmissor?',
      ['Nos bornes da fonte de alimentação', 'Nos bornes do transmissor', 'Sobre o resistor de 250 Ω', 'Na régua do cartão, sobre o resistor de carga'],
      'Nos bornes da fonte não há resistência entre as garras e a fonte, que tem impedância quase zero e engole o sinal HART.',
    ),
    q(
      'O que acontece se o comunicador for ligado em série, abrindo a malha?',
      ['A corrente vai a 0 mA e o SDCD perde a medição', 'Comunica normalmente', 'A corrente dobra', 'Só inverte a polaridade'],
      'Os bornes HART bloqueiam corrente contínua: a malha fica aberta e o transmissor apaga. O SDCD vê falha.',
    ),
  ],
  resistor: [
    q(
      'Transmissor na bancada com fonte de 24 V ligada direto nos bornes. O que falta para o HART funcionar?',
      ['Um resistor de cerca de 250 Ω em série', 'Um resistor de 250 Ω em paralelo com o transmissor', 'Uma fonte de 36 V', 'Inverter a polaridade das garras'],
      'Sem resistência na malha o sinal HART não gera tensão. O resistor vai em série; em paralelo ele desvia corrente.',
    ),
    q(
      'Por que não dá para colocar resistência demais na malha?',
      ['Falta tensão para o transmissor chegar a 20 mA', 'O sinal HART fica forte demais', 'O comunicador queima', 'O SDCD passa a ler em raiz quadrada'],
      'Cada ohm a mais consome tensão (V = I · R). Com 22 mA, a fonte precisa cobrir a queda na malha mais a tensão mínima do transmissor.',
    ),
  ],
  erros: [
    q(
      'O 475 mostra "Loop should be removed from automatic control". O que isso pede?',
      ['Pôr a malha em manual antes, porque a saída vai mudar', 'Desligar a fonte', 'Trocar a bateria', 'Mudar o endereço de polling'],
      'Teste de malha, trims e mudança de range mexem na corrente. Com a malha em automático, o controle reagiria a um valor falso.',
    ),
    q(
      'Depois de calibrar um transmissor FF, o SDCD mostra a medição com status Bad. Causa provável?',
      ['O TB (ou o AI) ficou em OOS', 'Faltou o resistor de 250 Ω', 'O comunicador ainda está ligado', 'A unidade está em kPa'],
      'Bloco em OOS publica status Bad. Volte o TARGET para o modo normal e confira o ACTUAL.',
    ),
  ],
  fieldbus: [
    q(
      'Para mudar o XD_SCALE do bloco AI, em que modo o AI precisa estar?',
      ['OOS', 'Auto', 'Cas', 'Man'],
      'Parâmetros de configuração (CHANNEL, L_TYPE, XD_SCALE, OUT_SCALE) só aceitam escrita com o bloco em OOS.',
    ),
    q(
      'Qual bloco, se ficar em OOS, para todos os outros blocos do equipamento?',
      ['Resource Block (RB)', 'Transducer Block (TB)', 'Analog Input (AI)', 'PID'],
      'O RB representa o equipamento inteiro: em OOS, todos os blocos de função vão para OOS, mesmo com TARGET em Auto.',
    ),
  ],
}
