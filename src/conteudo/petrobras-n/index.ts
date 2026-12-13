// Módulo "Normas Petrobras (N-)".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import ComoFuncionam from './licoes/ComoFuncionam.svelte'
import Projeto from './licoes/Projeto.svelte'
import Seguranca from './licoes/Seguranca.svelte'
import Simbologia from './licoes/Simbologia.svelte'
import FluxoProjeto from './pratica/FluxoProjeto.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Um mapa das normas técnicas Petrobras que o instrumentista encontra em projetos, montagem e manutenção de refinarias: critérios e apresentação de projeto, folhas de dados, detalhes de instalação, simbologia, codificação de documentos, SIS, alarmes e fogo e gás. O módulo explica o papel de cada norma, sem reproduzir o texto delas.',
  licoes: comVerificacao([
    {
      id: 'como-funcionam',
      titulo: 'Como funcionam as normas N-',
      resumo: 'Quem faz, como se relacionam com ISA, API e NRs, e o mapa das principais.',
      duracaoMin: 5,
      componente: ComoFuncionam,
      pontosChave: [
        'Normas N- são elaboradas pela CONTEC e revisadas por letra (rev. A, B, C…).',
        'Complementam normas internacionais e ABNT; não substituem leis e NRs.',
        'Viram requisito contratual quando citadas na especificação do projeto.',
      ],
    },
    {
      id: 'projeto',
      titulo: 'Documentos do projeto de instrumentação',
      resumo: 'N-1882, N-1883, folhas de dados, típicos, materiais e montagem.',
      duracaoMin: 7,
      componente: Projeto,
      pontosChave: [
        'N-1882: critérios de projeto. N-1883: apresentação e conteúdo dos documentos.',
        'N-2833 formulários e listas; N-2802 folhas de dados; N-2791 típicos de instalação.',
        'N-1931 materiais de linhas de instrumentos; N-858 montagem e condicionamento.',
        'O mesmo tag precisa dizer a mesma coisa em todos os documentos.',
      ],
    },
    {
      id: 'simbologia',
      titulo: 'Simbologia, identificação e documentos',
      resumo: 'N-58, N-1521, N-1522, N-1710, N-381 e N-75.',
      duracaoMin: 5,
      componente: Simbologia,
      pontosChave: [
        'N-58: símbolos de fluxogramas, em linha com a ISA 5.1 para instrumentos.',
        'N-1521 e N-1522: identificação de equipamentos e tubulações.',
        'N-1710: codificação de documentos. Confira sempre a revisão no carimbo.',
      ],
    },
    {
      id: 'seguranca',
      titulo: 'SIS, alarmes e fogo e gás',
      resumo: 'N-2595, N-2900 e N-2914.',
      duracaoMin: 5,
      componente: Seguranca,
      pontosChave: [
        'N-2595: SIS nas unidades industriais, alinhada à IEC 61511.',
        'N-2900: gerenciamento de alarmes; todo alarme precisa de ação definida.',
        'N-2914: sistemas de detecção e alarme de fogo e gás em instalações terrestres.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'fluxo-projeto',
      titulo: 'Do P&ID ao campo',
      resumo: 'Siga um tag pelos documentos do projeto e veja qual norma cobre cada etapa.',
      componente: FluxoProjeto,
    },
  ],
  quiz,
}

export default conteudo
