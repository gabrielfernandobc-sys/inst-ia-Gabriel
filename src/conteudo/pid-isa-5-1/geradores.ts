// Perguntas geradas na hora para P&ID e ISA 5.1: tags, balões e linhas com combinações sorteadas.
import FiguraSimbolo from '../../components/isa/FiguraSimbolo.svelte'
import FiguraSinal from '../../components/isa/FiguraSinal.svelte'
import { ROTULO_FUNCAO, ROTULO_LOCAL, ROTULO_SINAL, type LocalInstrumento, type TipoFuncao, type TipoSinal } from '../../components/isa/tipos'
import { MODIFICADOR_VARIAVEL } from '../../lib/isa/letras'
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasTexto, maiuscula, minuscula } from '../../lib/quiz/formato'
import type { Sorteio } from '../../lib/quiz/sorteio'
import type { GeradorPergunta } from '../tipos'

interface Variavel {
  letra: string
  nome: string
  /** Gênero do nome, para concordar "alta"/"alto". */
  fem: boolean
}

const VARIAVEIS: Variavel[] = [
  { letra: 'F', nome: 'vazão', fem: true },
  { letra: 'L', nome: 'nível', fem: false },
  { letra: 'P', nome: 'pressão', fem: true },
  { letra: 'T', nome: 'temperatura', fem: true },
  { letra: 'A', nome: 'análise', fem: true },
]

interface Funcao {
  letras: string
  nome: (v: Variavel) => string
  /** Só faz sentido para algumas variáveis (ex.: visor só de nível). */
  so?: string
}

const alto = (v: Variavel, muito = false) => `${muito ? 'muito ' : ''}${v.fem ? 'alta' : 'alto'}`
const baixo = (v: Variavel, muito = false) => `${muito ? 'muito ' : ''}${v.fem ? 'baixa' : 'baixo'}`

const FUNCOES: Funcao[] = [
  { letras: 'T', nome: (v) => `Transmissor de ${v.nome}` },
  { letras: 'I', nome: (v) => `Indicador de ${v.nome}` },
  { letras: 'IC', nome: (v) => `Controlador indicador de ${v.nome}` },
  { letras: 'RC', nome: (v) => `Controlador registrador de ${v.nome}` },
  { letras: 'V', nome: (v) => `Válvula de controle da malha de ${v.nome}` },
  { letras: 'AH', nome: (v) => `Alarme de ${v.nome} ${alto(v)}` },
  { letras: 'AL', nome: (v) => `Alarme de ${v.nome} ${baixo(v)}` },
  { letras: 'AHH', nome: (v) => `Alarme de ${v.nome} ${alto(v, true)}` },
  { letras: 'SHH', nome: (v) => `Chave de ${v.nome} ${alto(v, true)}` },
  { letras: 'SLL', nome: (v) => `Chave de ${v.nome} ${baixo(v, true)}` },
  { letras: 'E', nome: (v) => `Elemento primário (sensor) de ${v.nome}` },
  { letras: 'Y', nome: (v) => `Relé ou conversor da malha de ${v.nome} (ex.: I/P)` },
  { letras: 'G', nome: () => 'Visor de nível', so: 'L' },
]

const numeroMalha = (s: Sorteio) => `${s.inteiro(1, 39)}${s.inteiro(0, 9)}${s.inteiro(1, 9)}`
const cabe = (f: Funcao, v: Variavel) => !f.so || f.so === v.letra

/** "O que é o LIC-2301?" */
const lerTag: GeradorPergunta = {
  id: 'isa-tag-ler',
  licao: 'identificacao',
  gerar(s) {
    const v = s.item(VARIAVEIS)
    const f = s.item(FUNCOES.filter((x) => cabe(x, v)))
    const num = numeroMalha(s)
    const mesmaVariavel = s.embaralhar(FUNCOES.filter((x) => x !== f && cabe(x, v))).map((x) => x.nome(v))
    const outraVariavel = s.embaralhar(VARIAVEIS.filter((x) => x !== v && cabe(f, x))).map((x) => f.nome(x))
    const erradas = [mesmaVariavel[0], outraVariavel[0], mesmaVariavel[1], ...outraVariavel.slice(1)]
    return {
      enunciado: `O que é o ${v.letra}${f.letras}-${num}?`,
      ...alternativasTexto(f.nome(v), erradas),
      explicacao: `A primeira letra é a variável: ${v.letra} = ${v.nome}. As seguintes dizem a função (${f.letras}). Juntas: ${minuscula(f.nome(v))}. ${num} é o número da malha.`,
    }
  },
}

/** "Qual o tag de um alarme de pressão alta da malha 1203?" */
const escreverTag: GeradorPergunta = {
  id: 'isa-tag-escrever',
  licao: 'identificacao',
  gerar(s) {
    const v = s.item(VARIAVEIS.filter((x) => x.letra !== 'A'))
    const f = s.item(FUNCOES.filter((x) => cabe(x, v) && x.letras.length > 1))
    const num = numeroMalha(s)
    const tag = (letras: string) => `${letras}-${num}`
    const invertida = f.letras.split('').reverse().join('')
    const outraVar = s.item(VARIAVEIS.filter((x) => x !== v && x.letra !== 'A'))
    const erradas = [
      tag(`${v.letra}${invertida}`),
      tag(`${outraVar.letra}${f.letras}`),
      tag(`${f.letras}${v.letra}`),
      tag(`${v.letra}${f.letras[0]}`),
    ]
    return {
      enunciado: `Qual é o tag de: ${minuscula(f.nome(v))}, malha ${num}?`,
      ...alternativasTexto(tag(`${v.letra}${f.letras}`), erradas),
      explicacao: `Primeiro a variável (${v.letra} = ${v.nome}), depois as letras de função na ordem da norma (${f.letras}). Ficam ${v.letra}${f.letras}-${num}.`,
    }
  },
}

/** "No PDIT-110, o que indica o D?" */
const MODIFICADOS = [
  { tag: 'PDT', letra: 'D', variavel: 'pressão' },
  { tag: 'PDI', letra: 'D', variavel: 'pressão' },
  { tag: 'TDI', letra: 'D', variavel: 'temperatura' },
  { tag: 'FQI', letra: 'Q', variavel: 'vazão' },
  { tag: 'FQ', letra: 'Q', variavel: 'vazão' },
  { tag: 'FFIC', letra: 'F', variavel: 'vazão' },
  { tag: 'PSV', letra: 'S', variavel: 'pressão' },
  { tag: 'TSE', letra: 'S', variavel: 'temperatura' },
  { tag: 'PKI', letra: 'K', variavel: 'pressão' },
]
const curto = (t: string) => t.split(' (')[0]

const modificador = geradorCatalogo({
  id: 'isa-modificador',
  licao: 'identificacao',
  itens: MODIFICADOS,
  enunciado: (m, s) => `No tag ${m.tag}-${numeroMalha(s)}, o que indica a letra ${m.letra}?`,
  resposta: (m) => `Modifica a variável: ${curto(MODIFICADOR_VARIAVEL[m.letra]).toLowerCase()}`,
  conflita: (a, b) => a.letra === b.letra,
  explicacao: (m) =>
    `Logo depois da primeira letra (${m.tag[0]} = ${m.variavel}), o ${m.letra} é modificador da variável: ${minuscula(MODIFICADOR_VARIAVEL[m.letra])}. As letras que vêm depois são as funções.`,
})

// Balões: combinações de forma (tipo de função) e linhas (localização).
const COMBINACOES: { funcao: TipoFuncao; local: LocalInstrumento; letras: string[] }[] = [
  { funcao: 'discreto', local: 'campo', letras: ['PT', 'TT', 'FT', 'LT', 'PI', 'TI', 'LG'] },
  { funcao: 'discreto', local: 'local', letras: ['PI', 'TIC', 'FQI', 'PIC'] },
  { funcao: 'discreto', local: 'local-oculto', letras: ['FY', 'TY', 'PY'] },
  { funcao: 'discreto', local: 'central', letras: ['PI', 'TR', 'FR'] },
  { funcao: 'compartilhado', local: 'central', letras: ['TIC', 'FIC', 'LIC', 'PIC', 'FI', 'TI'] },
  { funcao: 'compartilhado', local: 'central-oculto', letras: ['FY', 'TY', 'LY'] },
  { funcao: 'compartilhado', local: 'local', letras: ['PIC', 'LIC', 'FIC'] },
  { funcao: 'computador', local: 'central', letras: ['FY', 'FQI', 'TY'] },
  { funcao: 'computador', local: 'central-oculto', letras: ['FY', 'AY'] },
  { funcao: 'logico', local: 'central-oculto', letras: ['PSHH', 'LSLL', 'TSHH', 'FSLL'] },
  { funcao: 'logico', local: 'central', letras: ['HS', 'PSHH', 'LSLL'] },
]

const FORMA: Record<TipoFuncao, string> = {
  discreto: 'círculo',
  compartilhado: 'círculo dentro de um quadrado',
  computador: 'hexágono',
  logico: 'losango dentro de um quadrado',
}
const LINHAS: Record<LocalInstrumento, string> = {
  campo: 'sem linha horizontal',
  central: 'com uma linha horizontal cheia',
  'central-oculto': 'com uma linha horizontal tracejada',
  local: 'com duas linhas horizontais cheias',
  'local-oculto': 'com duas linhas horizontais tracejadas',
}

function sortearBalao(s: Sorteio) {
  const c = s.item(COMBINACOES)
  const letras = s.item(c.letras)
  const numero = numeroMalha(s)
  return {
    ...c,
    letras,
    numero,
    figura: {
      componente: FiguraSimbolo,
      props: { letras, numero, local: c.local, funcao: c.funcao },
      descricao: `Balão ${letras}-${numero}: ${FORMA[c.funcao]}, ${LINHAS[c.local]}.`,
    },
  }
}

const balaoLocal: GeradorPergunta = {
  id: 'isa-balao-local',
  licao: 'baloes',
  gerar(s) {
    const b = sortearBalao(s)
    const certa = curto(ROTULO_LOCAL[b.local])
    const erradas = s.embaralhar((Object.keys(ROTULO_LOCAL) as LocalInstrumento[]).filter((l) => l !== b.local)).map((l) => curto(ROTULO_LOCAL[l]))
    return {
      enunciado: `Onde fica o instrumento ${b.letras}-${b.numero} deste balão?`,
      figura: b.figura,
      ...alternativasTexto(certa, erradas),
      explicacao: `Balão ${LINHAS[b.local]}: ${minuscula(curto(ROTULO_LOCAL[b.local]))}. Nenhuma linha = campo; uma = sala de controle; duas = painel local; tracejado = sem acesso do operador.`,
    }
  },
}

const balaoFuncao: GeradorPergunta = {
  id: 'isa-balao-funcao',
  licao: 'baloes',
  gerar(s) {
    const b = sortearBalao(s)
    const certa = curto(ROTULO_FUNCAO[b.funcao])
    const erradas = s.embaralhar((Object.keys(ROTULO_FUNCAO) as TipoFuncao[]).filter((f) => f !== b.funcao)).map((f) => curto(ROTULO_FUNCAO[f]))
    return {
      enunciado: `Pela forma do balão ${b.letras}-${b.numero}, que tipo de equipamento executa essa função?`,
      figura: b.figura,
      ...alternativasTexto(certa, erradas),
      explicacao: `A forma diz quem executa a função. ${maiuscula(FORMA[b.funcao])}: ${minuscula(curto(ROTULO_FUNCAO[b.funcao]))}. Círculo = instrumento dedicado; círculo no quadrado = SDCD; hexágono = computador; losango no quadrado = lógica programável.`,
    }
  },
}

const DESENHO_SINAL: Record<TipoSinal, string> = {
  processo: 'Linha grossa e contínua.',
  eletrico: 'Linha fina tracejada.',
  pneumatico: 'Linha contínua com pares de traços inclinados.',
  dados: 'Linha com pequenos círculos ao longo dela.',
  capilar: 'Linha com pequenos xis ao longo dela.',
  hidraulico: 'Linha com marcas em forma de L.',
}

const linhaSinal = geradorCatalogo({
  id: 'isa-linha-sinal',
  licao: 'linhas',
  itens: Object.keys(ROTULO_SINAL) as TipoSinal[],
  perguntar: (t) => t !== 'processo',
  enunciado: () => 'Que tipo de ligação esta linha representa no P&ID?',
  figura: (t) => ({ componente: FiguraSinal, props: { tipo: t }, descricao: DESENHO_SINAL[t] }),
  resposta: (t) => curto(ROTULO_SINAL[t]),
  explicacao: (t) => `${DESENHO_SINAL[t].replace(/\.$/, '')}: ${minuscula(curto(ROTULO_SINAL[t]))}.`,
})

/** A válvula leva a letra da malha, não a do fluido que passa por ela. */
const MALHAS = [
  { letra: 'T', malha: 'a temperatura de saída do forno', mv: 'gás combustível dos queimadores' },
  { letra: 'T', malha: 'a temperatura do fundo da torre', mv: 'vapor do refervedor' },
  { letra: 'T', malha: 'a temperatura do produto na saída do resfriador', mv: 'água de resfriamento' },
  { letra: 'L', malha: 'o nível do vaso separador', mv: 'saída de líquido do fundo' },
  { letra: 'L', malha: 'o nível do tubulão da caldeira', mv: 'água de alimentação' },
  { letra: 'P', malha: 'a pressão do topo da torre', mv: 'gás para a tocha' },
  { letra: 'P', malha: 'a pressão do vaso de carga', mv: 'saída de gás para a unidade' },
]

const valvulaDaMalha: GeradorPergunta = {
  id: 'isa-malha-valvula',
  licao: 'malhas',
  gerar(s) {
    const m = s.item(MALHAS)
    const num = numeroMalha(s)
    const outro = String(Number(num) + s.inteiro(1, 9))
    return {
      enunciado: `O ${m.letra}IC-${num} controla ${m.malha} abrindo e fechando a válvula de ${m.mv}. Qual é o tag dessa válvula?`,
      ...alternativasTexto(`${m.letra}V-${num}`, [`FV-${num}`, `${m.letra}Y-${num}`, `${m.letra}V-${outro}`]),
      explicacao: `A válvula pertence à malha do ${m.letra}IC-${num}: leva a letra da variável controlada (${m.letra}) e o mesmo número, ${m.letra}V-${num}. Mesmo sendo a válvula de ${m.mv}, ela só seria FV se obedecesse a um controlador de vazão (como numa cascata). ${m.letra}Y-${num} seria o conversor I/P.`,
    }
  },
}

export const geradores: GeradorPergunta[] = [lerTag, escreverTag, modificador, balaoLocal, balaoFuncao, linhaSinal, valvulaDaMalha]
