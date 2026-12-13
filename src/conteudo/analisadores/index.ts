// Módulo "Analisadores de processo".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Amostragem from './licoes/Amostragem.svelte'
import Cromatografia from './licoes/Cromatografia.svelte'
import O2H2sPh from './licoes/O2H2sPh.svelte'
import Cromatograma from './pratica/Cromatograma.svelte'
import TempoAtraso from './pratica/TempoAtraso.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Os analisadores em linha de uma refinaria: sistema de amostragem e tempo de atraso, cromatógrafo de processo, oxigênio em fornos, H₂S, pH e condutividade, com um cromatograma animado e uma calculadora de atraso.',
  licoes: comVerificacao([
    {
      id: 'amostragem',
      titulo: 'Sistemas de amostragem',
      resumo: 'Tomada, fast loop, condicionamento, abrigo e tempo de atraso.',
      duracaoMin: 6,
      componente: Amostragem,
      pontosChave: [
        'A maioria dos problemas de analisador está no sistema de amostragem.',
        'Fast loop leva a amostra rápido até perto do analisador.',
        'Atraso = transporte + condicionamento + ciclo de análise.',
        'A amostra volta ao processo ou à tocha, nunca à atmosfera.',
      ],
    },
    {
      id: 'cromatografia',
      titulo: 'Cromatografia gasosa de processo',
      resumo: 'Injeção, coluna, gás de arraste, detectores e cromatograma.',
      duracaoMin: 6,
      componente: Cromatografia,
      pontosChave: [
        'Componentes se separam na coluna e chegam ao detector em tempos diferentes.',
        'Tempo de retenção identifica; área do pico quantifica.',
        'TCD é universal; FID é muito sensível a hidrocarbonetos.',
        'Calibre com gás padrão e acompanhe os tempos de retenção.',
      ],
    },
    {
      id: 'o2-h2s-ph',
      titulo: 'O₂, H₂S, pH e condutividade',
      resumo: 'Combustão em fornos, enxofre e analisadores de água.',
      duracaoMin: 6,
      componente: O2H2sPh,
      pontosChave: [
        'O₂ por zircônia controla o excesso de ar de fornos e caldeiras.',
        'Analisador de H₂S de processo é diferente do detector de segurança.',
        'pH exige limpeza e calibração frequentes com tampões.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'cromatograma',
      titulo: 'Cromatograma animado',
      resumo: 'Injete uma amostra e veja os componentes se separarem na coluna e virarem picos.',
      componente: Cromatograma,
    },
    {
      id: 'tempo-atraso',
      titulo: 'Calcule o tempo de atraso',
      resumo: 'Mude linha, vazões e ciclo e veja como o fast loop reduz o atraso.',
      componente: TempoAtraso,
    },
  ],
  quiz,
}

export default conteudo
