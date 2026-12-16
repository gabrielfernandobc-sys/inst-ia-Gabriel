// Perguntas geradas na hora para NR-10 e NR-13: faixas de tensão, classes de fluido e categorias.
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasTexto, dec, n } from '../../lib/quiz/formato'
import type { Sorteio } from '../../lib/quiz/sorteio'
import type { GeradorPergunta } from '../tipos'
import { categoriaVaso, FRONTEIRAS_PV, grupoRisco, type ClasseFluido } from './nr13'

// --- NR-10: faixas de tensão (redação atual) --------------------------------------------------------
const FAIXAS = ['Extra-baixa tensão', 'Baixa tensão', 'Alta tensão']
const CIRCUITOS: { nome: string; v: number; cc: boolean }[] = [
  { nome: 'uma malha 4–20 mA alimentada em 24 Vcc', v: 24, cc: true },
  { nome: 'o banco de baterias do no-break do SDCD, em 125 Vcc', v: 125, cc: true },
  { nome: 'a alimentação de solenoides em 110 Vcc', v: 110, cc: true },
  { nome: 'a alimentação de um analisador em 220 Vca', v: 220, cc: false },
  { nome: 'a iluminação do abrigo de analisadores em 127 Vca', v: 127, cc: false },
  { nome: 'o painel de aquecimento elétrico (tracing) em 380 Vca', v: 380, cc: false },
  { nome: 'o circuito de comando em 48 Vca', v: 48, cc: false },
  { nome: 'o motor de uma bomba em 4,16 kV (corrente alternada)', v: 4160, cc: false },
  { nome: 'a subestação de 13,8 kV que alimenta a unidade', v: 13800, cc: false },
  { nome: 'o retificador de proteção catódica em 60 Vcc', v: 60, cc: true },
  { nome: 'um sistema fotovoltaico em 1.000 Vcc', v: 1000, cc: true },
  { nome: 'um acionamento de tração em 3.000 Vcc', v: 3000, cc: true },
]
const faixaDe = (c: { v: number; cc: boolean }) => {
  const [ebt, bt] = c.cc ? [120, 1500] : [50, 1000]
  return c.v <= ebt ? 0 : c.v <= bt ? 1 : 2
}
const faixaTensao = geradorCatalogo({
  id: 'nr10-faixa',
  licao: 'nr-10',
  itens: CIRCUITOS,
  enunciado: (c) => `Pela redação atual da NR-10, em que faixa está ${c.nome}?`,
  resposta: (c) => FAIXAS[faixaDe(c)],
  conflita: (a, b) => faixaDe(a) === faixaDe(b),
  explicacao: (c) =>
    `Em corrente ${c.cc ? 'contínua' : 'alternada'}, extra-baixa vai até ${c.cc ? '120' : '50'} V, baixa até ${c.cc ? '1.500' : '1.000'} V e acima disso é alta tensão. ${n(c.v)} V ${c.cc ? 'cc' : 'ca'} → ${FAIXAS[faixaDe(c)].toLowerCase()}. A nova redação (válida a partir de jun/2027) acrescenta a faixa de média tensão.`,
})

// --- NR-13: classe do fluido -------------------------------------------------------------------------
const FLUIDOS: { nome: string; classe: ClasseFluido; porque: string }[] = [
  { nome: 'nafta', classe: 'A', porque: 'é inflamável' },
  { nome: 'GLP', classe: 'A', porque: 'é inflamável' },
  { nome: 'hidrogênio', classe: 'A', porque: 'hidrogênio é sempre classe A' },
  { nome: 'acetileno', classe: 'A', porque: 'acetileno é sempre classe A' },
  { nome: 'gás combustível', classe: 'A', porque: 'é inflamável' },
  { nome: 'óleo combustível a 250 °C', classe: 'A', porque: 'é combustível a 200 °C ou mais' },
  { nome: 'óleo combustível a 150 °C', classe: 'B', porque: 'é combustível abaixo de 200 °C' },
  { nome: 'óleo térmico a 180 °C', classe: 'B', porque: 'é combustível abaixo de 200 °C' },
  { nome: 'vapor de água', classe: 'C', porque: 'vapor de água é classe C' },
  { nome: 'ar comprimido', classe: 'C', porque: 'ar comprimido é classe C' },
  { nome: 'nitrogênio', classe: 'C', porque: 'é gás asfixiante simples' },
  { nome: 'água quente a 80 °C', classe: 'D', porque: 'não se enquadra em A, B ou C' },
]
const classeFluido = geradorCatalogo({
  id: 'nr13-classe',
  licao: 'nr-13-vasos',
  itens: FLUIDOS,
  enunciado: (f) => `Pela NR-13, um vaso com ${f.nome} tem fluido de que classe?`,
  resposta: (f) => `Classe ${f.classe}`,
  conflita: (a, b) => a.classe === b.classe,
  explicacao: (f) =>
    `Classe ${f.classe}: ${f.porque}. A: inflamáveis, combustíveis a 200 °C ou mais, tóxicos com limite de tolerância até 20 ppm, hidrogênio, acetileno. B: combustíveis abaixo de 200 °C e tóxicos acima de 20 ppm. C: vapor de água, asfixiantes simples, ar comprimido. D: outros.`,
})

// --- NR-13: categoria do vaso -------------------------------------------------------------------------
const longeDaFronteira = (pv: number) => FRONTEIRAS_PV.every((f) => Math.abs(pv - f) / f > 0.12)

function sortearVaso(s: Sorteio) {
  for (;;) {
    const p = s.item([0.15, 0.2, 0.25, 0.35, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5, 3.5, 5])
    const v = s.item([0.3, 0.5, 0.8, 1.5, 2, 3, 5, 8, 12, 20, 30, 50, 80, 150])
    if (longeDaFronteira(p * v)) return { p, v, pv: p * v }
  }
}

const categoria: GeradorPergunta = {
  id: 'nr13-categoria',
  licao: 'nr-13-vasos',
  gerar(s) {
    const f = s.item(FLUIDOS)
    const { p, v, pv } = sortearVaso(s)
    const emKpa = s.chance(0.35)
    const pTexto = emKpa ? `${n(p * 1000)} kPa` : `${dec(p, 2)} MPa`
    const grupo = grupoRisco(pv)
    const cat = categoriaVaso(f.classe, p, v)
    const todas = ['I', 'II', 'III', 'IV', 'V']
    return {
      enunciado: `Vaso de pressão com ${f.nome} (classe ${f.classe}), pressão máxima de operação ${pTexto} e volume de ${dec(v, 1)} m³. Qual a categoria pela NR-13?`,
      ...alternativasTexto(`Categoria ${cat}`, s.embaralhar(todas.filter((c) => c !== cat)).map((c) => `Categoria ${c}`)),
      explicacao: `${emKpa ? `${pTexto} = ${dec(p, 2)} MPa. ` : ''}P·V = ${dec(p, 2)} × ${dec(v, 1)} = ${dec(pv, 2)} MPa·m³ → grupo ${grupo}. Classe ${f.classe} com grupo ${grupo} = categoria ${cat}. Grupos: 1 (≥ 100), 2 (30 a 100), 3 (2,5 a 30), 4 (1 a 2,5), 5 (abaixo de 1).`,
    }
  },
}

// --- NR-13: o vaso entra na norma? -----------------------------------------------------------------------
const aplica: GeradorPergunta = {
  id: 'nr13-aplica',
  licao: 'nr-13-vasos',
  gerar(s) {
    const f = s.item(FLUIDOS)
    let pKpa = 0
    let v = 0
    do {
      pKpa = s.item([150, 200, 300, 400, 600, 800, 1000, 1500])
      v = s.item([0.004, 0.006, 0.01, 0.015, 0.02, 0.03, 0.05, 0.08])
    } while (Math.abs(pKpa * v - 8) < 1.5)
    const pv = pKpa * v
    const opcoes = {
      pv: 'Sim: P·V passa de 8 (P em kPa, V em m³)',
      a: 'Sim: com fluido classe A, vale qualquer tamanho',
      nao: 'Não: P·V é até 8 e o fluido não é classe A',
      volume: 'Não: a NR-13 só vale para vasos acima de 1 m³',
      soA: 'Não: vaso pequeno só entra na NR-13 se o fluido for classe A',
    }
    const certa = pv > 8 ? opcoes.pv : f.classe === 'A' ? opcoes.a : opcoes.nao
    // com P·V > 8 e fluido classe A, as duas razões valeriam: tira a segunda das alternativas
    const erradas = [opcoes.nao, opcoes.volume, opcoes.pv, pv > 8 ? opcoes.soA : opcoes.a].filter((o) => o !== certa)
    return {
      enunciado: `Um pequeno vaso de ${n(v * 1000)} litros contém ${f.nome} (classe ${f.classe}) a ${n(pKpa)} kPa. A NR-13 se aplica?`,
      ...alternativasTexto(certa, erradas, 4, [opcoes.soA]),
      explicacao: `P·V = ${n(pKpa)} kPa × ${dec(v, 3)} m³ = ${dec(pv, 1)}. A NR-13 vale para vasos com P·V maior que 8 ou, em qualquer tamanho, com fluido classe A. ${pv > 8 ? 'Aqui P·V já passa de 8.' : f.classe === 'A' ? 'P·V é pequeno, mas o fluido é classe A.' : 'Nem P·V passa de 8, nem o fluido é classe A.'}`,
    }
  },
}

// --- NR-13: categoria da caldeira -------------------------------------------------------------------------
const caldeira: GeradorPergunta = {
  id: 'nr13-caldeira',
  licao: 'nr-13-caldeiras',
  gerar(s) {
    const catA = s.chance()
    const emBar = s.chance(0.4)
    const pKpa = catA ? s.item([2100, 2500, 3000, 4000, 4500, 6000, 8000, 10000]) : s.item([300, 500, 700, 1000, 1200, 1500, 1800])
    const v = s.item([0.8, 1.5, 2, 4, 6, 10, 15])
    const pTexto = emBar ? `${n(pKpa / 100)} bar` : `${n(pKpa)} kPa`
    const certa = catA ? 'Categoria A' : 'Categoria B'
    return {
      enunciado: `Uma caldeira opera a ${pTexto} e tem ${dec(v, 1)} m³ de volume. Qual a categoria pela NR-13?`,
      ...alternativasTexto(certa, ['Categoria A', 'Categoria B', 'Categoria C', 'Fora da NR-13'].filter((c) => c !== certa)),
      explicacao: `${emBar ? `${pTexto} = ${n(pKpa)} kPa. ` : ''}${catA ? `Pressão de operação de 1.960 kPa (cerca de 20 kgf/cm²) ou mais, com volume acima de 100 litros: categoria A.` : `Pressão entre 60 e 1.960 kPa, volume acima de 100 litros e P·V = ${n(pKpa)} × ${dec(v, 1)} = ${n(pKpa * v)} (maior que 6): categoria B.`}`,
    }
  },
}

export const geradores: GeradorPergunta[] = [faixaTensao, classeFluido, categoria, aplica, caldeira]
