// Perguntas geradas na hora para as normas Petrobras: qual norma trata de quê, nas duas direções.
import { geradorAlternado, geradorCatalogo } from '../../lib/quiz/catalogo'
import type { GeradorPergunta } from '../tipos'

type Grupo = 'projeto' | 'simbologia' | 'seguranca' | 'documentos'

const NORMAS: { cod: string; tema: string; grupo: Grupo }[] = [
  { cod: 'N-1882', tema: 'critérios para elaboração de projetos de instrumentação', grupo: 'projeto' },
  { cod: 'N-1883', tema: 'apresentação do projeto de instrumentação (que documentos entregar e com que conteúdo)', grupo: 'projeto' },
  { cod: 'N-2833', tema: 'formulários e listas do projeto de instrumentação', grupo: 'projeto' },
  { cod: 'N-2802', tema: 'modelos de folhas de dados de instrumentos', grupo: 'projeto' },
  { cod: 'N-2791', tema: 'detalhes típicos de instalação de instrumentos', grupo: 'projeto' },
  { cod: 'N-1931', tema: 'materiais das linhas de instrumentos (tubos, conexões, válvulas de bloqueio)', grupo: 'projeto' },
  { cod: 'N-858', tema: 'construção, montagem e condicionamento de instrumentação', grupo: 'projeto' },
  { cod: 'N-58', tema: 'símbolos gráficos para fluxogramas', grupo: 'simbologia' },
  { cod: 'N-1521', tema: 'identificação de equipamentos', grupo: 'simbologia' },
  { cod: 'N-1522', tema: 'identificação de tubulações', grupo: 'simbologia' },
  { cod: 'N-75', tema: 'abreviaturas aceitas em projetos', grupo: 'simbologia' },
  { cod: 'N-381', tema: 'execução de desenhos e outros documentos (formatos, carimbo, escalas, revisões)', grupo: 'documentos' },
  { cod: 'N-1710', tema: 'codificação de documentos técnicos (tipo, disciplina e instalação no número)', grupo: 'documentos' },
  { cod: 'N-2064', tema: 'emissão e revisão de documentos de projeto', grupo: 'documentos' },
  { cod: 'N-2595', tema: 'sistemas instrumentados de segurança, alinhada à IEC 61511', grupo: 'seguranca' },
  { cod: 'N-2900', tema: 'gerenciamento de alarmes (alinhada à ISA-18.2)', grupo: 'seguranca' },
  { cod: 'N-2914', tema: 'detecção e alarme de fogo e gás em instalações terrestres', grupo: 'seguranca' },
]
type Norma = (typeof NORMAS)[number]

const explicar = (x: Norma) =>
  `A ${x.cod} trata de ${x.tema}. As normas N- são elaboradas pela CONTEC e complementam as NRs, sem dispensar o seu cumprimento.`

function gerador(id: string, licao: string, perguntar?: (x: Norma) => boolean): GeradorPergunta {
  const parecido = (a: Norma, b: Norma) => a.grupo === b.grupo
  return geradorAlternado(id, licao, [
    geradorCatalogo({
      id,
      itens: NORMAS,
      perguntar,
      parecido,
      enunciado: (x) => `Qual norma Petrobras trata de ${x.tema}?`,
      resposta: (x) => x.cod,
      explicacao: explicar,
    }),
    geradorCatalogo({
      id,
      itens: NORMAS,
      perguntar,
      parecido,
      enunciado: (x) => `A ${x.cod} trata de:`,
      resposta: (x) => x.tema[0].toUpperCase() + x.tema.slice(1),
      explicacao: explicar,
    }),
  ])
}

export const geradores: GeradorPergunta[] = [
  gerador('petro-normas', 'como-funcionam'),
  gerador('petro-projeto', 'projeto', (x) => x.grupo === 'projeto'),
  gerador('petro-simbologia', 'simbologia', (x) => x.grupo === 'simbologia' || x.grupo === 'documentos'),
  gerador('petro-seguranca', 'seguranca', (x) => x.grupo === 'seguranca'),
]
