// Módulo "Temperatura".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import PocosTransmissores from './licoes/PocosTransmissores.svelte'
import Rtd from './licoes/Rtd.svelte'
import Termopares from './licoes/Termopares.svelte'
import Pt100Fios from './pratica/Pt100Fios.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Termopares e termorresistências (Pt100) como são usados numa refinaria: princípio, tipos, ligação a 2, 3 e 4 fios, cabos de compensação, poços termométricos com risco de vibração, transmissores e pirômetros.',
  licoes: comVerificacao([
    {
      id: 'termopares',
      titulo: 'Termopares',
      resumo: 'Efeito Seebeck, tipos K/J/N/T, junta de referência e cabo de compensação.',
      duracaoMin: 7,
      componente: Termopares,
      pontosChave: [
        'A tensão depende da diferença entre junta quente e junta de referência.',
        'Tipo K é o mais comum, até cerca de 1.200 °C.',
        'Use cabo de extensão/compensação do mesmo tipo e respeite a polaridade.',
        'Termopares derivam com o tempo em alta temperatura.',
      ],
    },
    {
      id: 'rtd',
      titulo: 'Termorresistências (Pt100)',
      resumo: 'Pt100, classes de exatidão e o erro dos fios.',
      duracaoMin: 6,
      componente: Rtd,
      pontosChave: [
        'Pt100: 100 Ω a 0 °C, cerca de 0,385 Ω/°C.',
        'Mais exata e estável que o termopar na faixa de processo.',
        '2 fios soma o cabo; 3 fios compensa se os fios forem iguais; 4 fios elimina.',
      ],
    },
    {
      id: 'pocos-transmissores',
      titulo: 'Poços, transmissores e pirômetros',
      resumo: 'Vibração de poços, configuração do transmissor e medição sem contato.',
      duracaoMin: 6,
      componente: PocosTransmissores,
      pontosChave: [
        'Poço permite trocar o sensor sem abrir o processo.',
        'Vórtices podem levar o poço à ressonância e à quebra: verifique pela ASME PTC 19.3 TW.',
        'Configure no transmissor o tipo de sensor, fios, faixa e ação em falha.',
        'Pirômetro depende da emissividade da superfície.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'pt100-fios',
      titulo: 'Pt100 a 2, 3 e 4 fios',
      resumo: 'Mude cabo, bitola e ligação e veja o erro de temperatura causado pelos fios.',
      componente: Pt100Fios,
    },
  ],
  quiz,
}

export default conteudo
