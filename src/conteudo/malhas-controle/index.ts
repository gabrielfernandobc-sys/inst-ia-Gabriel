// Módulo "Malhas de controle".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import AcoesPid from './licoes/AcoesPid.svelte'
import Estrategias from './licoes/Estrategias.svelte'
import MalhaFechada from './licoes/MalhaFechada.svelte'
import Sintonia from './licoes/Sintonia.svelte'
import SimuladorPid from './pratica/SimuladorPid.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Como um controlador compara SP e PV e mexe na válvula: ações P, I e D, cascata, razão, feedforward, split range e seletores, e um roteiro de sintonia. Tudo testado num simulador de malha PID que responde na hora.',
  licoes: comVerificacao([
    {
      id: 'malha-fechada',
      titulo: 'Malha aberta e malha fechada',
      resumo: 'PV, SP, erro e MV, ação direta e reversa, modos de operação.',
      duracaoMin: 6,
      componente: MalhaFechada,
      pontosChave: [
        'Erro = SP − PV; o controlador mexe na MV para reduzir o erro.',
        'Ação reversa: PV sobe, saída desce. Ação direta: PV sobe, saída sobe.',
        'A posição de falha da válvula (FC/FO) influencia a escolha da ação.',
        'Passar de manual para automático deve ser sem solavanco (bumpless).',
      ],
    },
    {
      id: 'acoes-pid',
      titulo: 'Ações P, I e D',
      resumo: 'O que cada ação faz, ganho x banda proporcional, windup.',
      duracaoMin: 7,
      componente: AcoesPid,
      pontosChave: [
        'P reage ao erro atual, mas sozinho deixa offset.',
        'I elimina o offset acumulando o erro; em excesso, oscila.',
        'D antecipa pela tendência e amplifica ruído.',
        'BP = 100 / Kc. Ti menor significa integral mais forte.',
      ],
    },
    {
      id: 'estrategias',
      titulo: 'Cascata, razão e feedforward',
      resumo: 'Estratégias que combinam controladores, com exemplos de refinaria.',
      duracaoMin: 7,
      componente: Estrategias,
      pontosChave: [
        'Cascata: o mestre lento define o SP do escravo rápido; sintonize o escravo primeiro.',
        'Razão: uma vazão segue outra multiplicada por um fator.',
        'Feedforward mede a perturbação e corrige antes de a PV sentir.',
        'Split range divide uma saída entre duas válvulas; seletores escolhem quem manda.',
      ],
    },
    {
      id: 'sintonia',
      titulo: 'Sintonia na prática',
      resumo: 'O que verificar antes, roteiro para PI, métodos e regras por tipo de malha.',
      duracaoMin: 7,
      componente: Sintonia,
      pontosChave: [
        'Antes de sintonizar, verifique válvula, medição e ação do controlador.',
        'Ajuste o ganho primeiro, depois a integral, testando SP e perturbação.',
        'Vazão: ganho baixo e integral forte. Temperatura: integral lenta, às vezes D.',
        'Registre os valores antigos e combine a mudança com a operação.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'simulador-pid',
      titulo: 'Simulador de malha PID',
      resumo: 'Ajuste Kc, Ti e Td, dê degraus de SP e perturbações e veja PV, SP e MV em tempo real.',
      componente: SimuladorPid,
    },
  ],
  quiz,
}

export default conteudo
