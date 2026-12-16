// Perguntas geradas na hora para as práticas recomendadas API: publicações, tomadas e PSV.
import { geradorAlternado, geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, n } from '../../lib/quiz/formato'
import type { GeradorPergunta } from '../tipos'

const PUBLICACOES = [
  { cod: 'API RP 551', assunto: 'Medição de processo', tema: 'a instalação de medidores de vazão, nível, pressão e temperatura (tomadas, linhas de impulso, poços, selos)', sistemas: false },
  { cod: 'API RP 552', assunto: 'Sistemas de transmissão', tema: 'sinais analógicos e digitais, cabos, aterramento e blindagem entre o campo e a sala', sistemas: true },
  { cod: 'API RP 553', assunto: 'Válvulas de refinaria', tema: 'válvulas de controle e de bloqueio de segurança com seus acessórios (posicionador, solenoide, chaves)', sistemas: true },
  { cod: 'API RP 554', assunto: 'Sistemas de controle de processo', tema: 'requisitos, implantação e manutenção de SDCD e sistemas associados', sistemas: true },
  { cod: 'API RP 555', assunto: 'Analisadores de processo', tema: 'escolha, sistemas de amostragem, abrigos e manutenção de analisadores em linha', sistemas: true },
  { cod: 'API RP 556', assunto: 'Fornos a gás', tema: 'instrumentação, controle e intertravamentos de proteção de fornos e aquecedores', sistemas: true },
  { cod: 'API Std 520 / 521', assunto: 'Alívio de pressão', tema: 'dimensionamento de válvulas de alívio e projeto dos sistemas de alívio e despressurização, incluindo a tocha', sistemas: false },
  { cod: 'API Std 526 / 527', assunto: 'Válvulas de alívio', tema: 'dimensões padronizadas de PSVs flangeadas e teste de estanqueidade da sede', sistemas: false },
  { cod: 'API Std 2350', assunto: 'Tanques', tema: 'prevenção de transbordamento em tanques de armazenamento (níveis de alarme e sistemas automáticos)', sistemas: false },
  { cod: 'API Std 670', assunto: 'Máquinas', tema: 'sistemas de proteção de máquinas: vibração, deslocamento axial, temperatura de mancal', sistemas: true },
]
type Publicacao = (typeof PUBLICACOES)[number]

const qualPublicacao = (perguntar?: (p: Publicacao) => boolean) =>
  geradorCatalogo({
    id: 'api-qual',
    itens: PUBLICACOES,
    perguntar,
    enunciado: (p) => `Qual publicação da API trata de ${p.tema}?`,
    resposta: (p) => p.cod,
    explicacao: (p) => `${p.cod}: ${p.assunto.toLowerCase()}, ou seja, ${p.tema}. RP é prática recomendada; Std é norma com requisitos ("deve").`,
  })
const deQueTrata = (perguntar?: (p: Publicacao) => boolean) =>
  geradorCatalogo({
    id: 'api-assunto',
    itens: PUBLICACOES,
    perguntar,
    enunciado: (p) => `A ${p.cod} trata principalmente de:`,
    resposta: (p) => p.tema[0].toUpperCase() + p.tema.slice(1),
    explicacao: (p) => `${p.cod} é a publicação de ${p.assunto.toLowerCase()}: ${p.tema}.`,
  })

const publicacoes = geradorAlternado('api-publicacao', 'panorama', [qualPublicacao(), deQueTrata()])
const publicacoesSistemas = geradorAlternado('api-publicacao-sistemas', 'sistemas', [
  qualPublicacao((p) => p.sistemas),
  deQueTrata((p) => p.sistemas),
])

// --- Tomadas (RP 551) ---------------------------------------------------------------------------
const POSICAO = {
  liquido: 'Tomada na lateral do tubo; transmissor abaixo da tomada',
  gas: 'Tomada no topo ou na metade superior; transmissor acima da tomada',
  vapor: 'Tomada na lateral, com potes de condensado no mesmo nível; transmissor abaixo, com as pernas cheias de água',
}
const ERRADA_COMUM = 'Tomada no fundo do tubo; transmissor acima da tomada'
const PORQUE = {
  liquido: 'Na lateral, a tomada foge da sujeira do fundo e do gás do topo. Com o transmissor abaixo, bolhas sobem e voltam ao processo e a linha fica cheia de líquido.',
  gas: 'Com a tomada em cima e o transmissor acima, qualquer condensado escorre de volta para a tubulação e não forma coluna na linha.',
  vapor: 'Os potes no mesmo nível fazem as duas colunas de condensado iguais, e a água protege o transmissor da temperatura do vapor.',
}
const SERVICOS: { nome: string; tipo: keyof typeof POSICAO }[] = [
  { nome: 'água de resfriamento', tipo: 'liquido' },
  { nome: 'nafta', tipo: 'liquido' },
  { nome: 'carga de petróleo da unidade', tipo: 'liquido' },
  { nome: 'água de alimentação da caldeira', tipo: 'liquido' },
  { nome: 'gás combustível dos fornos', tipo: 'gas' },
  { nome: 'hidrogênio de reposição', tipo: 'gas' },
  { nome: 'ar de instrumentos', tipo: 'gas' },
  { nome: 'gás natural', tipo: 'gas' },
  { nome: 'vapor de média pressão', tipo: 'vapor' },
  { nome: "vapor d'água de baixa pressão para os refervedores", tipo: 'vapor' },
]
const tomada: GeradorPergunta = {
  id: 'api-tomada',
  licao: 'medicao',
  gerar(s) {
    const sv = s.item(SERVICOS)
    const medicao = s.item(['vazão por placa de orifício', 'vazão por pressão diferencial'])
    return {
      enunciado: `Medição de ${medicao} numa linha horizontal de ${sv.nome}. Como ficam a tomada e o transmissor?`,
      ...alternativasTexto(POSICAO[sv.tipo], [...Object.values(POSICAO).filter((p) => p !== POSICAO[sv.tipo]), ERRADA_COMUM]),
      explicacao: PORQUE[sv.tipo],
    }
  },
}

// --- PSV -------------------------------------------------------------------------------------------
const ajustePsv: GeradorPergunta = {
  id: 'api-psv-ajuste',
  licao: 'alivio',
  gerar(s) {
    const pmta = s.entre(6, 40, 0.5)
    const operacao = pmta * s.item([0.75, 0.8, 0.85])
    const fmt = (v: number) => `${n(v, 1)} barg`
    return {
      enunciado: `Um vaso tem PMTA de ${fmt(pmta)} e opera a ${fmt(operacao)}. Ele é protegido por uma única PSV. Qual a maior pressão de ajuste (set) permitida?`,
      ...alternativasNumero(pmta, [pmta * 1.1, pmta * 1.21, operacao], fmt),
      explicacao: `Com uma única PSV, o ajuste fica no máximo igual à PMTA: ${fmt(pmta)}. Os 10% ou 21% acima são acumulação (quanto a pressão pode subir durante o alívio, maior no cenário de fogo), não ajuste. Ajustar na pressão de operação faria a válvula abrir à toa.`,
    }
  },
}

const blowdown: GeradorPergunta = {
  id: 'api-psv-blowdown',
  licao: 'alivio',
  gerar(s) {
    const set = s.item([8, 10, 12, 15, 20, 25, 30, 40])
    const pct = s.item([4, 5, 6, 7, 8, 10])
    const fecha = set * (1 - pct / 100)
    const fmt = (v: number) => `${n(v, 1)}%`
    return {
      enunciado: `Uma PSV ajustada em ${n(set)} barg abre, alivia e volta a fechar com ${dec(fecha, 2)} barg. Qual o blowdown, em % do ajuste?`,
      ...alternativasNumero(pct, [((set - fecha) / fecha) * 100, (fecha / set) * 100, set - fecha], fmt),
      explicacao: `Blowdown é a diferença entre a pressão de abertura e a de fechamento: ${n(set)} − ${dec(fecha, 2)} = ${dec(set - fecha, 2)} bar, que dividido pelo ajuste dá ${fmt(pct)}. Blowdown grande demais faz o vaso perder muito produto a cada abertura; pequeno demais faz a válvula "bater" (chattering).`,
    }
  },
}

export const geradores: GeradorPergunta[] = [publicacoes, publicacoesSistemas, tomada, ajustePsv, blowdown]
