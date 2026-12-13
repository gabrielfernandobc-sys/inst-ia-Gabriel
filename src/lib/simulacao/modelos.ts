// Diagramas prontos (exemplos para abrir no editor) e desafios guiados.
import { FAIXA } from './catalogo'
import { ligadoEm, variavelDe } from './diagrama'
import type { Motor } from './motor'
import type { Diagrama, Ligacao, MeioSinal, Peca, TipoLigacao, TipoPeca, Variavel } from './tipos'

type L = [de: string, portaDe: string, para: string, portaPara: string, tipo?: TipoLigacao, meio?: MeioSinal]

function montar(pecas: Peca[], ligs: L[], fixar = false): Diagrama {
  const ligacoes: Ligacao[] = ligs.map(([de, portaDe, para, portaPara, tipo = 'processo', meio], i) => ({
    id: `l${i}`,
    de,
    portaDe,
    para,
    portaPara,
    tipo,
    ...(meio ? { meio } : tipo === 'sinal' ? { meio: 'eletrico' as const } : {}),
    ...(fixar ? { fixa: true } : {}),
  }))
  return { pecas: fixar ? pecas.map((p) => ({ ...p, fixa: true })) : pecas, ligacoes }
}

const ctrl = (id: string, x: number, y: number, numero: string, sp: number, kp: number, ti: number, acao: 'reversa' | 'direta' = 'reversa'): Peca => ({
  id, tipo: 'controlador', x, y, numero, sp, kp, ti, td: 0, acao, auto: true, mvManual: 50, local: 'sdcd',
})
const tx = (id: string, x: number, y: number, numero: string, variavel: Variavel): Peca => ({ id, tipo: 'transmissor', x, y, numero, variavel })

export interface Exemplo {
  id: string
  titulo: string
  resumo: string
  criar: () => Diagrama
}

export const EXEMPLOS: Exemplo[] = [
  {
    id: 'vazao',
    titulo: 'Malha de vazão (FIC)',
    resumo: 'Placa de orifício, FT, FIC no SDCD e FV na carga do forno.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 80, y: 260, nome: 'Das bombas P-101', pressao: 6, temperatura: 30 },
          { id: 'fe', tipo: 'placa', x: 230, y: 260, numero: '101' },
          { id: 'fv', tipo: 'valvula-controle', x: 420, y: 260, numero: '101', falha: 'fecha' },
          { id: 's', tipo: 'saida', x: 640, y: 260, nome: 'Para o forno F-101' },
          tx('ft', 230, 170, '101', 'F'),
          ctrl('fic', 330, 110, '101', 60, 0.4, 2.5),
        ],
        [
          ['e', 'out', 'fe', 'in'],
          ['fe', 'out', 'fv', 'in'],
          ['fv', 'out', 's', 'in'],
          ['ft', 'mede', 'fe', 'tomada', 'tomada'],
          ['ft', 'sinal', 'fic', 'pv', 'sinal'],
          ['fic', 'mv', 'fv', 'sinal', 'sinal'],
        ],
      ),
  },
  {
    id: 'nivel',
    titulo: 'Malha de nível (LIC)',
    resumo: 'Vaso com LT e LIC de ação direta atuando na válvula de saída.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 60, y: 120, nome: 'Carga', pressao: 1, temperatura: 30 },
          { id: 'hv', tipo: 'valvula-manual', x: 190, y: 120, abertura: 50 },
          { id: 'v', tipo: 'tanque', x: 360, y: 230, nome: 'V-101', nivelInicial: 30 },
          { id: 'lv', tipo: 'valvula-controle', x: 520, y: 262, numero: '102', falha: 'fecha' },
          { id: 's', tipo: 'saida', x: 690, y: 262, nome: 'Para a torre' },
          tx('lt', 250, 200, '102', 'L'),
          ctrl('lic', 470, 110, '102', 50, 2, 40, 'direta'),
        ],
        [
          ['e', 'out', 'hv', 'in'],
          ['hv', 'out', 'v', 'in'],
          ['v', 'out', 'lv', 'in'],
          ['lv', 'out', 's', 'in'],
          ['lt', 'mede', 'v', 'tomada', 'tomada'],
          ['lt', 'sinal', 'lic', 'pv', 'sinal'],
          ['lic', 'mv', 'lv', 'sinal', 'sinal'],
        ],
      ),
  },
  {
    id: 'pressao',
    titulo: 'Malha de pressão (PIC)',
    resumo: 'PIC mantendo a pressão de um coletor; a válvula manual faz o papel do consumo.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 80, y: 260, nome: 'Gás combustível', pressao: 8, temperatura: 30 },
          { id: 'pv', tipo: 'valvula-controle', x: 260, y: 260, numero: '103', falha: 'fecha' },
          { id: 'hv', tipo: 'valvula-manual', x: 480, y: 260, abertura: 40 },
          { id: 's', tipo: 'saida', x: 660, y: 260, nome: 'Queimadores' },
          tx('pt', 400, 330, '103', 'P'),
          ctrl('pic', 330, 140, '103', 3, 0.4, 2.5),
        ],
        [
          ['e', 'out', 'pv', 'in'],
          ['pv', 'out', 'hv', 'in'],
          ['hv', 'out', 's', 'in'],
          ['pt', 'mede', 'hv', 'tomada', 'tomada'],
          ['pt', 'sinal', 'pic', 'pv', 'sinal'],
          ['pic', 'mv', 'pv', 'sinal', 'sinal'],
        ],
      ),
  },
  {
    id: 'temperatura',
    titulo: 'Malha de temperatura (TIC)',
    resumo: 'Trocador aquecido a vapor: o TIC ajusta a válvula de vapor pelo TT na saída.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 80, y: 300, nome: 'Carga fria', pressao: 1, temperatura: 30 },
          { id: 'e2', tipo: 'trocador', x: 300, y: 300, nome: 'E-101' },
          { id: 's', tipo: 'saida', x: 560, y: 300, nome: 'Carga quente' },
          { id: 'ev', tipo: 'entrada', x: 80, y: 130, nome: 'Vapor de média', pressao: 8, temperatura: 180, vapor: true },
          { id: 'tv', tipo: 'valvula-controle', x: 210, y: 130, numero: '104', falha: 'fecha' },
          { id: 'sc', tipo: 'saida', x: 430, y: 420, nome: 'Condensado' },
          tx('tt', 420, 210, '104', 'T'),
          ctrl('tic', 520, 130, '104', 120, 1.2, 12),
        ],
        [
          ['e', 'out', 'e2', 'in'],
          ['e2', 'out', 's', 'in'],
          ['ev', 'out', 'tv', 'in'],
          ['tv', 'out', 'e2', 'casco-in'],
          ['e2', 'casco-out', 'sc', 'in'],
          ['tt', 'mede', 'e2', 'tomada', 'tomada'],
          ['tt', 'sinal', 'tic', 'pv', 'sinal'],
          ['tic', 'mv', 'tv', 'sinal', 'sinal'],
        ],
      ),
  },
  {
    id: 'cascata',
    titulo: 'Cascata nível → vazão',
    resumo: 'O LIC (mestre) define o set point do FIC (escravo) na saída do vaso.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 60, y: 120, nome: 'Carga', pressao: 1, temperatura: 30 },
          { id: 'hv', tipo: 'valvula-manual', x: 190, y: 120, abertura: 50 },
          { id: 'v', tipo: 'tanque', x: 340, y: 230, nome: 'V-201', nivelInicial: 40 },
          { id: 'b', tipo: 'bomba', x: 450, y: 290, nome: 'P-201', ligada: true },
          { id: 'fe', tipo: 'placa', x: 560, y: 278, numero: '202' },
          { id: 'fv', tipo: 'valvula-controle', x: 690, y: 278, numero: '202', falha: 'fecha' },
          { id: 's', tipo: 'saida', x: 840, y: 278, nome: 'Para a torre' },
          tx('lt', 230, 200, '201', 'L'),
          ctrl('lic', 400, 70, '201', 50, 1.5, 60, 'direta'),
          tx('ft', 560, 190, '202', 'F'),
          ctrl('fic', 690, 130, '202', 20, 0.4, 2.5),
        ],
        [
          ['e', 'out', 'hv', 'in'],
          ['hv', 'out', 'v', 'in'],
          ['v', 'out', 'b', 'in'],
          ['b', 'out', 'fe', 'in'],
          ['fe', 'out', 'fv', 'in'],
          ['fv', 'out', 's', 'in'],
          ['lt', 'mede', 'v', 'tomada', 'tomada'],
          ['lt', 'sinal', 'lic', 'pv', 'sinal'],
          ['ft', 'mede', 'fe', 'tomada', 'tomada'],
          ['ft', 'sinal', 'fic', 'pv', 'sinal'],
          ['lic', 'mv', 'fic', 'sp', 'sinal', 'dados'],
          ['fic', 'mv', 'fv', 'sinal', 'sinal'],
        ],
      ),
  },
]

export interface Desafio {
  id: string
  titulo: string
  contexto: string
  /** Passos sugeridos, mostrados como lista. */
  tarefas: string[]
  objetivo: string
  variavel: Variavel
  alvo: number
  tolerancia: number
  /** Segundos de simulação dentro da tolerância para vencer. */
  segundos: number
  dica: string
  /** Onde se espera cada peça que falta (círculos "?" na planta). */
  marcadores: { x: number; y: number; tipo: TipoPeca }[]
  criar: () => Diagrama
}

export const DESAFIOS: Desafio[] = [
  {
    id: 'vazao-carga',
    titulo: 'Vazão de carga do forno',
    contexto:
      'A carga chega das bombas P-101 e passa pela placa de orifício FE-104, já com o FT-104 instalado. Falta o controle: o forno precisa receber vazão constante.',
    tarefas: [
      'Coloque uma válvula de controle entre a placa FE-104 e o forno e ligue as linhas: placa → válvula → forno.',
      'Pegue um controlador no almoxarifado.',
      'Em "Ligar", faça a fiação: FT-104 → controlador → válvula.',
      'Em "Simular", ajuste o set point para 60 m³/h.',
    ],
    objetivo: 'Manter 60 ± 2 m³/h em automático por 8 s.',
    variavel: 'F',
    alvo: 60,
    tolerancia: 2,
    segundos: 8,
    marcadores: [{ x: 440, y: 260, tipo: 'valvula-controle' }, { x: 340, y: 110, tipo: 'controlador' }],
    dica: 'Malha de vazão é rápida: ganho baixo e integral curta funcionam bem. A ação é reversa (vazão baixa → abre a válvula).',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 80, y: 260, nome: 'Das bombas P-101', pressao: 6, temperatura: 30 },
          { id: 'fe', tipo: 'placa', x: 230, y: 260, numero: '104' },
          { id: 's', tipo: 'saida', x: 660, y: 260, nome: 'Para o forno F-101' },
          tx('ft', 230, 170, '104', 'F'),
        ],
        [
          ['e', 'out', 'fe', 'in'],
          ['ft', 'mede', 'fe', 'tomada', 'tomada'],
        ],
        true,
      ),
  },
  {
    id: 'nivel-vaso',
    titulo: 'Nível do vaso V-101',
    contexto:
      'O vaso recebe carga pela válvula manual e o LT-102 já mede o nível. A saída para a torre ainda não tem controle e o vaso vai encher.',
    tarefas: [
      'Coloque uma válvula de controle na saída do vaso e ligue-a até a saída para a torre.',
      'Adicione um controlador e ligue LT-102 → controlador → válvula.',
      'Pense na ação: se o nível sobe, a válvula de saída deve abrir ou fechar?',
      'Simule e leve o nível a 50%.',
    ],
    objetivo: 'Manter o nível em 50 ± 3% em automático por 10 s.',
    variavel: 'L',
    alvo: 50,
    tolerancia: 3,
    segundos: 10,
    marcadores: [{ x: 520, y: 262, tipo: 'valvula-controle' }, { x: 470, y: 110, tipo: 'controlador' }],
    dica: 'Com a válvula na saída, nível alto pede mais abertura: a ação do controlador é direta (PV sobe → saída sobe).',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 60, y: 120, nome: 'Carga', pressao: 1, temperatura: 30 },
          { id: 'hv', tipo: 'valvula-manual', x: 190, y: 120, abertura: 50 },
          { id: 'v', tipo: 'tanque', x: 360, y: 230, nome: 'V-101', nivelInicial: 30 },
          { id: 's', tipo: 'saida', x: 700, y: 262, nome: 'Para a torre' },
          tx('lt', 250, 200, '102', 'L'),
        ],
        [
          ['e', 'out', 'hv', 'in'],
          ['hv', 'out', 'v', 'in'],
          ['lt', 'mede', 'v', 'tomada', 'tomada'],
        ],
        true,
      ),
  },
  {
    id: 'temperatura-trocador',
    titulo: 'Temperatura do trocador E-101',
    contexto:
      'O produto passa pelos tubos do E-101 e o TT-104 mede a saída. O vapor de média está disponível, mas ainda não chega ao casco.',
    tarefas: [
      'Coloque uma válvula de controle na linha de vapor e ligue: vapor → válvula → casco do trocador (toque no trocador por cima).',
      'Ligue a saída do casco ao condensado.',
      'Adicione o controlador e faça a fiação TT-104 → controlador → válvula de vapor.',
      'Simule e leve a saída a 120 °C.',
    ],
    objetivo: 'Manter 120 ± 3 °C em automático por 10 s.',
    variavel: 'T',
    alvo: 120,
    tolerancia: 3,
    segundos: 10,
    marcadores: [{ x: 210, y: 130, tipo: 'valvula-controle' }, { x: 520, y: 130, tipo: 'controlador' }],
    dica: 'Temperatura responde devagar: use integral mais longa. Ação reversa: temperatura baixa → abre mais vapor.',
    criar: () =>
      montar(
        [
          { id: 'e', tipo: 'entrada', x: 80, y: 300, nome: 'Carga fria', pressao: 1, temperatura: 30 },
          { id: 'e2', tipo: 'trocador', x: 300, y: 300, nome: 'E-101' },
          { id: 's', tipo: 'saida', x: 560, y: 300, nome: 'Carga quente' },
          { id: 'ev', tipo: 'entrada', x: 80, y: 130, nome: 'Vapor de média', pressao: 8, temperatura: 180, vapor: true },
          { id: 'sc', tipo: 'saida', x: 430, y: 420, nome: 'Condensado' },
          tx('tt', 420, 210, '104', 'T'),
        ],
        [
          ['e', 'out', 'e2', 'in'],
          ['e2', 'out', 's', 'in'],
          ['tt', 'mede', 'e2', 'tomada', 'tomada'],
        ],
        true,
      ),
  },
]

/**
 * Procura um controlador em automático que mede a variável do desafio e comanda uma válvula,
 * e diz se ele está dentro da tolerância agora. Sem ele, devolve o que falta.
 */
export function avaliarDesafio(desafio: Desafio, d: Diagrama, motor: Motor): { dentro: boolean; falta?: string; valor?: number } {
  const ctrls = d.pecas.filter((p) => p.tipo === 'controlador' && variavelDe(d, p) === desafio.variavel)
  if (!ctrls.length) return { dentro: false, falta: 'Falta um controlador recebendo o sinal do transmissor.' }
  const comValvula = ctrls.filter((c) => d.pecas.some((v) => v.tipo === 'valvula-controle' && ligadoEm(d, v.id, 'sinal')?.id === c.id))
  if (!comValvula.length) return { dentro: false, falta: 'A saída do controlador ainda não comanda uma válvula de controle.' }
  const c = comValvula[0]
  if (c.auto === false) return { dentro: false, falta: 'Coloque o controlador em automático.' }
  const tx = ligadoEm(d, c.id, 'pv')
  const valor = tx ? motor.medida.get(tx.id) : undefined
  if (valor === undefined || !Number.isFinite(valor)) return { dentro: false, falta: 'O transmissor não está medindo.' }
  const f = FAIXA[desafio.variavel]
  const dentro = Math.abs(valor - desafio.alvo) <= desafio.tolerancia && valor > f.min
  return { dentro, valor }
}
