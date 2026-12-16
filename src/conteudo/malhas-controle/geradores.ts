// Perguntas geradas na hora para malhas de controle: ação do controlador, P, I, banda proporcional,
// cascata, razão e sintonia.
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, minuscula, n } from '../../lib/quiz/formato'
import type { GeradorPergunta } from '../tipos'

// --- Ação direta ou reversa -----------------------------------------------------------------------
/** sobe: abrir a válvula faz a PV subir (true) ou descer (false). */
const CENARIOS_ACAO = [
  { tag: 'TIC', pv: 'a temperatura de saída do forno', valvula: 'gás combustível dos queimadores', sobe: true },
  { tag: 'TIC', pv: 'a temperatura do fundo da torre', valvula: 'vapor do refervedor', sobe: true },
  { tag: 'TIC', pv: 'a temperatura do produto na saída do resfriador', valvula: 'água de resfriamento', sobe: false },
  { tag: 'LIC', pv: 'o nível do vaso', valvula: 'saída de líquido pelo fundo', sobe: false },
  { tag: 'LIC', pv: 'o nível do tanque pulmão', valvula: 'entrada de carga', sobe: true },
  { tag: 'PIC', pv: 'a pressão do topo da torre', valvula: 'gás para a tocha', sobe: false },
  { tag: 'PIC', pv: 'a pressão do header de vapor', valvula: 'vapor da caldeira para o header', sobe: true },
  { tag: 'FIC', pv: 'a vazão de carga', valvula: 'na própria linha de carga', sobe: true },
]
const ACOES = {
  reversa: 'Reversa: se a PV sobe, a saída do controlador desce',
  direta: 'Direta: se a PV sobe, a saída do controlador sobe',
}
const acao: GeradorPergunta = {
  id: 'controle-acao',
  licao: 'malha-fechada',
  gerar(s) {
    const c = s.item(CENARIOS_ACAO)
    const fc = s.chance()
    const num = s.inteiro(100, 399)
    // sinal ↑ → válvula FC abre; FO fecha. Ganho total positivo pede ação reversa.
    const ganhoPositivo = fc === c.sobe
    const certa = ganhoPositivo ? ACOES.reversa : ACOES.direta
    const valvula = c.valvula.startsWith('na ') ? `válvula ${c.valvula}` : `válvula de ${c.valvula}`
    return {
      enunciado: `O ${c.tag}-${num} controla ${c.pv} pela ${valvula}, que é ${fc ? 'FC (abre com sinal)' : 'FO (fecha com sinal)'}. Qual a ação do controlador?`,
      ...alternativasTexto(certa, [ganhoPositivo ? ACOES.direta : ACOES.reversa, 'Tanto faz: o PID corrige o sentido sozinho', 'Depende só do setpoint escolhido pelo operador']),
      explicacao: `Sinal subindo ${fc ? 'abre' : 'fecha'} a válvula ${fc ? '(FC)' : '(FO)'}, e abrir a válvula faz a PV ${c.sobe ? 'subir' : 'descer'}. Então sinal ↑ → PV ${ganhoPositivo ? '↑' : '↓'}. Para corrigir, com PV alta o controlador precisa ${ganhoPositivo ? 'baixar' : 'subir'} a saída: ação ${ganhoPositivo ? 'reversa' : 'direta'}. Trocar FC por FO inverte a resposta.`,
    }
  },
}

// --- Ganho e banda proporcional --------------------------------------------------------------------
const KCS = [0.4, 0.5, 0.8, 1.25, 2, 2.5, 4, 5]
const banda: GeradorPergunta = {
  id: 'controle-bp',
  licao: 'acoes-pid',
  gerar(s) {
    const kc = s.item(KCS)
    const bp = 100 / kc
    if (s.chance()) {
      const fmt = (v: number) => `${n(v, 1)}%`
      return {
        enunciado: `O SDCD antigo usa ganho Kc = ${dec(kc, 2)}. O novo pede banda proporcional. Que BP equivale?`,
        ...alternativasNumero(bp, [kc * 100, kc], fmt),
        explicacao: `BP = 100 / Kc = 100 / ${dec(kc, 2)} = ${fmt(bp)}. Ganho alto = banda estreita: aumentar o ganho é o mesmo que diminuir a banda.`,
      }
    }
    const fmt = (v: number) => n(v, 2)
    return {
      enunciado: `Um controlador está com banda proporcional de ${dec(bp, 1)}%. Qual o ganho Kc equivalente?`,
      ...alternativasNumero(kc, [bp / 100, bp], fmt),
      explicacao: `Kc = 100 / BP = 100 / ${dec(bp, 1)} = ${fmt(kc)}. Antes de copiar números de um sistema para outro, confira se ele usa ganho ou banda.`,
    }
  },
}

const proporcional: GeradorPergunta = {
  id: 'controle-p',
  licao: 'acoes-pid',
  gerar(s) {
    const kc = s.item([0.5, 0.8, 1.5, 2, 2.5, 3])
    const erro = s.item([2, 3, 4, 5, 8, 10])
    const reversa = s.chance()
    const delta = kc * erro
    const certa = `${reversa ? 'Desce' : 'Sobe'} ${dec(delta, 1)}%`
    const erradas = [`${reversa ? 'Sobe' : 'Desce'} ${dec(delta, 1)}%`, `${reversa ? 'Desce' : 'Sobe'} ${dec(erro, 1)}%`, `${reversa ? 'Desce' : 'Sobe'} ${dec(erro / kc, 1)}%`]
    return {
      enunciado: `Um controlador só proporcional, ação ${reversa ? 'reversa' : 'direta'}, tem Kc = ${dec(kc, 1)}. A PV sobe de repente ${erro}% da faixa acima do setpoint. Quanto a saída muda na hora?`,
      ...alternativasTexto(certa, erradas, 4, [`${reversa ? 'Desce' : 'Sobe'} ${dec(delta * 2, 1)}%`]),
      explicacao: `Ação P: variação da saída = Kc × erro = ${dec(kc, 1)} × ${erro}% = ${dec(delta, 1)}%. Na ação ${reversa ? 'reversa, PV subindo faz a saída descer' : 'direta, PV subindo faz a saída subir'}. Sem integral, sobra um erro residual (offset).`,
    }
  },
}

const integral: GeradorPergunta = {
  id: 'controle-integral',
  licao: 'acoes-pid',
  gerar(s) {
    const kc = s.item([0.5, 1, 1.5, 2])
    const erro = s.item([2, 4, 5])
    const ti = s.item([1, 2, 4, 5])
    const t = s.item([1, 2, 3, 5])
    const total = kc * erro * (1 + t / ti)
    const fmt = (v: number) => `${n(v, 1)}%`
    return {
      enunciado: `Um PI tem Kc = ${dec(kc, 1)} e Ti = ${ti} min por repetição. Aparece um erro de ${erro}% que fica constante. Depois de ${t} min, quanto a saída variou desde o início?`,
      ...alternativasNumero(total, [kc * erro, (kc * erro * t) / ti, erro * (1 + t / ti)], fmt),
      explicacao: `A parte P salta Kc × erro = ${dec(kc * erro, 1)}% na hora. A integral repete esse valor a cada Ti: em ${t} min são ${dec(t / ti, 2)} repetições, mais ${dec((kc * erro * t) / ti, 1)}%. Total: ${fmt(total)}. Ti menor = integral mais forte.`,
    }
  },
}

// --- Cascata e razão --------------------------------------------------------------------------------
const CASCATAS = [
  { mestre: 'TIC', escravo: 'FIC', o: 'a temperatura do forno define a vazão de gás combustível' },
  { mestre: 'TIC', escravo: 'FIC', o: 'a temperatura do fundo da torre define a vazão de vapor do refervedor' },
  { mestre: 'LIC', escravo: 'FIC', o: 'o nível do vaso define a vazão de saída de líquido' },
  { mestre: 'PIC', escravo: 'FIC', o: 'a pressão do vaso define a vazão de gás de saída' },
]
const cascata: GeradorPergunta = {
  id: 'controle-cascata',
  licao: 'estrategias',
  gerar(s) {
    const c = s.item(CASCATAS)
    const num = s.inteiro(100, 399)
    const m = `${c.mestre}-${num}`
    const e = `${c.escravo}-${num + 1}`
    const perguntaEscravo = s.chance()
    const certa = perguntaEscravo ? `O ${e}, o escravo` : `O ${m}, o mestre`
    return {
      enunciado: `Numa cascata, ${c.o}: o ${m} manda no ${e}. ${perguntaEscravo ? 'Qual controlador fica em modo cascata, recebendo setpoint remoto?' : 'Qual controlador calcula o setpoint do outro?'}`,
      ...alternativasTexto(certa, [perguntaEscravo ? `O ${m}, o mestre` : `O ${e}, o escravo`, 'Os dois recebem setpoint do operador', 'Nenhum: na cascata os dois ficam em manual']),
      explicacao: `O mestre (${m}) olha a variável principal e calcula quanto a variável secundária precisa ser. Esse valor vira o setpoint remoto do escravo (${e}), que corrige rápido as perturbações dele antes de chegarem à malha principal.`,
    }
  },
}

const RAZOES = [
  { nome: 'ar/gás combustível', razaoUn: 'kg de ar por kg de gás', a: 'gás combustível', b: 'ar', un: 'kg/h', casas: 0, razao: [14, 15, 16, 17], fluxo: [300, 450, 600, 800] },
  { nome: 'diluente/carga', razaoUn: 'm³ de diluente por m³ de carga', a: 'carga', b: 'diluente', un: 'm³/h', casas: 1, razao: [0.1, 0.15, 0.2, 0.25], fluxo: [80, 120, 150, 200] },
  { nome: 'vapor de stripping/carga', razaoUn: 't de vapor por t de carga', a: 'carga', b: 'vapor', un: 't/h', casas: 2, razao: [0.02, 0.03, 0.05], fluxo: [100, 150, 250] },
]
const razaoGer: GeradorPergunta = {
  id: 'controle-razao',
  licao: 'estrategias',
  gerar(s) {
    const r = s.item(RAZOES)
    const k = s.item(r.razao)
    const fa = s.item(r.fluxo)
    const fmt = (v: number) => `${n(v, r.casas)} ${r.un}`
    return {
      enunciado: `Controle de razão ${r.nome}, com razão ajustada em ${dec(k, 2)} (${r.razaoUn}). A vazão de ${r.a} está em ${n(fa)} ${r.un}. Qual o setpoint do controlador de ${r.b}?`,
      ...alternativasNumero(k * fa, [fa / k, fa * (1 + k), k], fmt),
      explicacao: `No controle de razão, o setpoint da variável controlada é a razão vezes a variável livre: ${dec(k, 2)} × ${n(fa)} = ${fmt(k * fa)}. Se a vazão de ${r.a} muda, a de ${r.b} acompanha na mesma hora.`,
    }
  },
}

// --- Sintonia ------------------------------------------------------------------------------------------
const MALHAS_SINTONIA = [
  { malha: 'vazão', sintonia: 'Ganho baixo, integral forte e sem derivativa', porque: 'é rápida e ruidosa' },
  { malha: 'pressão de gás', sintonia: 'Ganho mais alto e integral moderada', porque: 'responde de forma moderada' },
  { malha: 'nível de um vaso pulmão', sintonia: 'Só P ou PI fraco, para absorver as variações', porque: 'é integradora e o vaso existe para amortecer' },
  { malha: 'temperatura de forno', sintonia: 'PI ou PID com integral lenta', porque: 'é lenta e tem tempo morto' },
]
const sintoniaTipica = geradorCatalogo({
  id: 'controle-sintonia',
  licao: 'sintonia',
  itens: MALHAS_SINTONIA,
  enunciado: (m) => `Qual a sintonia típica de partida para uma malha de ${m.malha}?`,
  resposta: (m) => m.sintonia,
  explicacao: (m) => `Malha de ${m.malha} ${m.porque}: ${minuscula(m.sintonia)}. São regras de bolso para começar; o ajuste fino vem dos testes.`,
})

const SINTOMAS = [
  { o: 'A malha oscila com qualquer sintonia e a válvula anda aos saltos', causa: 'Agarramento (stiction) ou folga na válvula' },
  { o: 'A PV pula o tempo todo, mesmo com o processo parado', causa: 'Ruído na medição ou problema na linha de impulso' },
  { o: 'A malha é lenta numa faixa e oscila em outra, com a válvula trabalhando quase fechada', causa: 'Válvula superdimensionada, operando perto do fechamento' },
  { o: 'Em automático, a PV foge do setpoint até a válvula bater no limite', causa: 'Ação do controlador invertida' },
]
const antesDeSintonizar = geradorCatalogo({
  id: 'controle-antes-sintonia',
  licao: 'sintonia',
  itens: SINTOMAS,
  enunciado: (x) => `${x.o}. Antes de mexer na sintonia, o que suspeitar?`,
  resposta: (x) => x.causa,
  explicacao: (x) => `${x.causa}. Muitas "malhas mal sintonizadas" são problemas de campo: confira válvula, medição, dimensionamento e ação antes de mexer em Kc e Ti.`,
})

const degrau: GeradorPergunta = {
  id: 'controle-degrau',
  licao: 'sintonia',
  gerar(s) {
    const span = s.item([100, 200, 400])
    const mv0 = s.item([30, 40, 50])
    const dmv = s.item([5, 10])
    const ganho = s.item([0.5, 0.75, 1, 1.5, 2])
    const dpvPct = ganho * dmv
    const dpv = (dpvPct / 100) * span
    const pv0 = s.item([0.3, 0.4, 0.5]) * span
    const fmt = (v: number) => n(v, 2)
    return {
      enunciado: `Teste em degrau, em manual: a saída foi de ${mv0}% para ${mv0 + dmv}%. A PV (faixa 0 a ${span} °C) foi de ${n(pv0)} para ${dec(pv0 + dpv, 1)} °C e estabilizou. Qual o ganho do processo, em %/%?`,
      ...alternativasNumero(ganho, [dpv / dmv, dmv / dpvPct, dpvPct], fmt),
      explicacao: `Passe a variação da PV para % da faixa: ${dec(dpv, 1)} / ${span} = ${dec(dpvPct, 1)}%. Ganho = ΔPV% / ΔMV% = ${dec(dpvPct, 1)} / ${dmv} = ${fmt(ganho)}. Do mesmo teste saem o tempo morto e a constante de tempo (63% da resposta).`,
    }
  },
}

export const geradores: GeradorPergunta[] = [acao, banda, proporcional, integral, cascata, razaoGer, sintoniaTipica, antesDeSintonizar, degrau]
