// Conteúdo do módulo "P&ID e simbologia ISA 5.1". Serve de modelo para os próximos.
import { comVerificacao, type ConteudoModulo } from '../tipos'
import ExplorarPid from './diagrama/ExplorarPid.svelte'
import Baloes from './licoes/Baloes.svelte'
import Identificacao from './licoes/Identificacao.svelte'
import Linhas from './licoes/Linhas.svelte'
import Malhas from './licoes/Malhas.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Aprenda a ler um P&ID como um técnico de instrumentação: o que cada letra do tag quer dizer, o que o balão conta sobre o instrumento, que tipo de sinal cada linha leva e como as malhas de controle e de segurança aparecem numa unidade de destilação atmosférica.',
  licoes: comVerificacao([
    {
      id: 'identificacao',
      titulo: 'Tags e letras de identificação',
      resumo: 'Como ler FIC-101, PDT-110, LAHH-113 e companhia.',
      duracaoMin: 8,
      componente: Identificacao,
      pontosChave: [
        'Primeira letra = variável medida (F vazão, L nível, P pressão, T temperatura, A análise).',
        'Letras seguintes = funções (I indica, C controla, T transmite, V válvula, S chave, A alarme).',
        'O número identifica a malha: tudo o que trabalha junto tem o mesmo número.',
        'A primeira letra segue a variável da malha, não o fluido da linha (TV, não FV, numa malha de temperatura).',
      ],
    },
    {
      id: 'baloes',
      titulo: 'Balões: localização e tipo de equipamento',
      resumo: 'Linha no meio, forma do balão e o que cada combinação significa.',
      duracaoMin: 6,
      componente: Baloes,
      pontosChave: [
        'Sem linha: campo. Uma linha: sala de controle. Duas linhas: painel local. Tracejada: sem acesso do operador.',
        'Círculo: instrumento dedicado. Círculo no quadrado: SDCD. Hexágono: computador. Losango no quadrado: lógica/CLP (muito usado para SIS).',
        'Controlador no SDCD não é uma caixa no campo: no campo ficam o transmissor e a válvula.',
      ],
    },
    {
      id: 'linhas',
      titulo: 'Linhas de processo e de sinal',
      resumo: 'Processo, elétrico, pneumático, dados e capilar.',
      duracaoMin: 5,
      componente: Linhas,
      pontosChave: [
        'Processo: traço cheio grosso. Elétrico: tracejado. Pneumático: traços duplos inclinados.',
        'Link de dados: pequenos círculos. Capilar: xis.',
        'A tomada de impulso é tubulação fina do processo até o instrumento.',
      ],
    },
    {
      id: 'malhas',
      titulo: 'Como ler uma malha de controle',
      resumo: 'Do sensor à válvula, cascata, intertravamento e posição de falha.',
      duracaoMin: 8,
      componente: Malhas,
      pontosChave: [
        'Siga o sinal: elemento primário → transmissor → controlador → elemento final.',
        'Na cascata, o mestre define o setpoint do escravo.',
        'Função de segurança é independente do controle: sensor, lógica e válvula próprios.',
        'FC = falha fecha, FO = falha abre, conforme a análise de risco.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'destilacao',
      titulo: 'P&ID animado: destilação atmosférica',
      resumo:
        'Uma unidade de destilação simplificada, com forno, torre, condensador e vaso de topo. Toque nos instrumentos ou siga o tour pelas 13 malhas.',
      componente: ExplorarPid,
    },
  ],
  quiz,
}

export default conteudo
