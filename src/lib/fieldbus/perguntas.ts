// "Verifique o que entendeu" de cada seção da aba Fieldbus (a 1ª alternativa é a correta; a tela embaralha).
import { q } from '../../conteudo/verificacao-util'
import type { PerguntaRapida } from '../../conteudo/tipos'

export const PERGUNTAS: Record<string, PerguntaRapida[]> = {
  visao: [
    q(
      'O que viaja junto com cada valor publicado num segmento FF?',
      ['O status (Good, Uncertain ou Bad)', 'A tensão de alimentação do equipamento', 'O endereço IP do host', 'Nada: só o número'],
      'Todo valor FF anda com um byte de status. Quem recebe sabe se pode confiar na medição e reage sozinho (o PID cai para Man se o IN chega Bad).',
    ),
    q(
      'Por que um curto no tronco é mais grave que um curto num spur com coupler protegido?',
      [
        'O tronco alimenta todos; o coupler isola só o spur em curto',
        'Porque o tronco é mais caro',
        'Porque o spur não tem alimentação',
        'Não há diferença',
      ],
      'O curto no tronco derruba a alimentação do segmento inteiro. O coupler com proteção limita a corrente do spur com defeito e mantém os outros vivos.',
    ),
  ],
  fisica: [
    q(
      'Quantos terminadores um segmento H1 deve ter?',
      ['Dois, um em cada ponta do tronco', 'Um, perto do host', 'Um em cada equipamento', 'Nenhum, o condicionador já termina'],
      'São dois terminadores de 100 Ω com capacitor de 1 µF, nas pontas do tronco. Juntos, dão 50 Ω para o sinal. Muitos condicionadores já trazem um deles embutido.',
    ),
    q(
      'Por que não se alimenta um segmento FF direto de uma fonte comum de 24 V?',
      [
        'A fonte tem impedância baixa e “curto-circuita” o sinal de comunicação',
        'Porque 24 V queima os equipamentos',
        'Porque a fonte comum é AC',
        'Porque falta corrente',
      ],
      'O equipamento comunica variando a corrente. Numa fonte comum, essa variação não vira tensão no barramento. O condicionador de energia tem impedância alta para o sinal.',
    ),
    q(
      'Com 16 equipamentos no segmento, qual o spur máximo pela tabela?',
      ['60 m', '120 m', '90 m', '1 m'],
      'Até 12 equipamentos: 120 m; 13–14: 90 m; 15–18: 60 m; 19–24: 30 m; 25–32: 1 m.',
    ),
    q(
      'Onde se aterra a blindagem do cabo FF?',
      ['Em um ponto só, normalmente no painel', 'Em todas as caixas de junção', 'Nos dois extremos do tronco', 'Em cada equipamento'],
      'Aterrar em mais de um ponto cria laço de terra: corrente circulando na blindagem e ruído no par.',
    ),
  ],
  las: [
    q(
      'Qual a função do Compel Data (CD)?',
      [
        'Mandar um equipamento publicar um dado na hora certa do macrociclo',
        'Passar o token para mensagens de configuração',
        'Sincronizar o relógio dos equipamentos',
        'Procurar equipamentos novos',
      ],
      'O CD é a parte escalonada (cíclica). O PT dá a vez para o tráfego acíclico, o TD sincroniza o tempo e o PN procura endereços novos.',
    ),
    q(
      'Um equipamento novo, ainda não comissionado, costuma aparecer em qual faixa de endereço?',
      ['248 a 251 (0xF8 a 0xFB)', '16 a 247 (0x10 a 0xF7)', '0 a 15 (0x00 a 0x0F)', '252 a 255 (0xFC a 0xFF)'],
      '0x10–0xF7 é para equipamentos permanentes, 0xF8–0xFB para novos ou descomissionados e 0xFC–0xFF para visitantes, como o comunicador de mão.',
    ),
    q(
      'O que acontece se o host (LAS principal) cair e houver um Link Master no segmento?',
      ['O Link Master assume como LAS e o controle no campo continua', 'O segmento para de comunicar', 'Todos os blocos vão para OOS', 'Os equipamentos voltam ao padrão de fábrica'],
      'Um equipamento com capacidade de Link Master assume o escalonamento. Se o PID roda no campo, a malha continua controlando.',
    ),
  ],
  blocos: [
    q(
      'Todos os blocos de um transmissor aparecem em OOS, mas o target deles está em Auto. O que olhar primeiro?',
      ['O modo do Resource Block', 'A escala da AI', 'O terminador', 'O ganho do PID'],
      'Com o RB em OOS, nenhum bloco do equipamento executa, seja qual for o target.',
    ),
    q(
      'O PID está em IMan. Qual a causa mais comum?',
      ['A AO não está em Cas', 'O sensor abriu', 'O RB está em Auto', 'Ruído no segmento'],
      'IMan quer dizer que o bloco de baixo não aceita o sinal. O BKCAL_IN avisa o PID, que acompanha a posição até a AO voltar para Cas.',
    ),
    q(
      'Para que serve a ligação AO.BKCAL_OUT → PID.BKCAL_IN?',
      [
        'Para o PID saber o estado da AO e voltar sem solavanco',
        'Para mandar a medição para o PID',
        'Para alimentar o posicionador',
        'Para o host calibrar a válvula',
      ],
      'É o caminho de volta da cascata (back calculation). Sem ele o PID pode saturar e dar solavanco ao fechar a cascata.',
    ),
  ],
  diagnostico: [
    q(
      'O sinal de todos os equipamentos dobrou de uma vez e há retransmissões. Causa provável?',
      ['Terminador faltando', 'Terminador a mais', 'Polaridade invertida em um equipamento', 'Tensão baixa'],
      'Com um terminador só, a impedância dobra e o sinal de todos dobra, com reflexões.',
    ),
    q(
      'Só um equipamento sumiu da live list e o LED do coupler daquele spur está aceso. O que é?',
      ['Curto no spur, isolado pela proteção do coupler', 'Curto no tronco', 'Falta de terminador', 'Fonte comum'],
      'A proteção do coupler limitou a corrente daquele spur. O resto continua vivo.',
    ),
    q(
      'Ruído alto, jitter alto e retransmissões, com sinal e tensão normais. O que investigar?',
      ['Aterramento da blindagem e cabos de força próximos', 'Número de terminadores', 'Escala da AI', 'Endereço do equipamento'],
      'Sinal normal descarta terminação. Ruído vem de laço de terra (blindagem aterrada em dois pontos) ou de acoplamento com cabos de força, como os de inversor.',
    ),
  ],
}
