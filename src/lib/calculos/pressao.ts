// Calculadoras de pressão.
import { mostrador, mostradorMA, tabelaFaixa, tipoDeZero } from './apoio'
import type { Calculadora } from './tipos'
import { fmt, G, num, P_ATM } from './unidades'

const kPa = (p: number) => fmt(p, 'pressao', 'kPa', 3)
const g = num(G, 5)

/** Pressão atmosférica padrão em função da altitude (atmosfera ISA, troposfera) */
export const pAtmAltitude = (h: number) => P_ATM * (1 - 2.25577e-5 * h) ** 5.25588

/** Fundos de escala normalizados de manômetros (EN 837-1 / ABNT NBR 14105), em bar */
export const ESCALAS_BAR = [0.6, 1, 1.6, 2.5, 4, 6, 10, 16, 25, 40, 60, 100, 160, 250, 400, 600, 1000, 1600]

export function escolherEscala(pOp: number, pMax: number, pulsante: boolean): number | undefined {
  const lim = pulsante ? 2 / 3 : 3 / 4
  const minimo = Math.max(pOp / lim, pMax)
  return ESCALAS_BAR.map((b) => b * 1e5).find((e) => e >= minimo * (1 - 1e-9))
}

const coluna: Calculadora = {
  id: 'pressao-coluna',
  grandeza: 'pressao',
  tecnologia: 'Transmissor de pressão',
  tipo: 'Correção da coluna na linha de impulso',
  resumo: 'Transmissor abaixo da tomada com a linha cheia de líquido (condensado, selo, processo): a coluna soma pressão e desloca o zero.',
  entradas: [
    { id: 'lrv', rotulo: 'Pressão do processo em 0%', dim: 'pressao', unidade: 'kPa', padrao: 0 },
    { id: 'urv', rotulo: 'Pressão do processo em 100%', dim: 'pressao', unidade: 'kPa', padrao: 1000 },
    { id: 'h', rotulo: 'Tomada acima do transmissor', dim: 'comprimento', unidade: 'm', padrao: 4, dica: 'Negativo se o transmissor estiver acima da tomada (linha cheia de líquido).' },
    { id: 'rho', rotulo: 'Densidade do líquido na linha', dim: 'densidade', unidade: 'rel', padrao: 1.0, min: 0, dica: 'Vapor d’água: a linha enche de condensado (≈ 1,0). Selo: fluido de enchimento.' },
  ],
  hipoteses: ['Linha de impulso completamente cheia de líquido (sem bolhas).', 'Em gás seco não há coluna: transmissor acima da tomada e linha drenando para o processo.'],
  calcular(v) {
    const { lrv, urv, h, rho } = v
    const col = rho * G * h
    const a = lrv + col
    const b = urv + col
    return {
      resultados: [
        { rotulo: 'LRV no transmissor', valor: a, dim: 'pressao', unidade: 'kPa', destaque: true },
        { rotulo: 'URV no transmissor', valor: b, dim: 'pressao', unidade: 'kPa', destaque: true },
        { rotulo: 'Coluna da linha', valor: col, dim: 'pressao', unidade: 'kPa', nota: tipoDeZero(a, b) },
      ],
      passos: [
        { titulo: 'Coluna hidrostática', formula: 'Pcoluna = ρ · g · h', conta: `${num(rho, 1)} × ${g} × ${num(h, 3)} = ${kPa(col)}` },
        { titulo: 'Faixa no transmissor', formula: 'LRV′ = LRV + Pcoluna ; URV′ = URV + Pcoluna', conta: `${kPa(a)} a ${kPa(b)}` },
      ],
      avisos: [],
      cena: { tipo: 'pressao', variante: 'tomada', sentido: h >= 0 ? 1 : -1 },
      mostradores: [mostrador('Processo', lrv, urv, 'pressao', 'kPa', { casas: 1 }), mostrador('No transmissor', a, b, 'pressao', 'kPa', { casas: 1 }), mostradorMA()],
      varia: 'Pressão',
      tabela: tabelaFaixa('Tabela de calibração', 'Processo', lrv, urv, 'pressao', 'kPa', 'No transmissor', a, b, 'pressao', 'kPa'),
    }
  },
}

const manometroColuna: Calculadora = {
  id: 'pressao-manometro-coluna',
  grandeza: 'pressao',
  tecnologia: 'Manômetro de coluna líquida',
  tipo: 'Tubo em U, poço e inclinado',
  resumo: 'A diferença de altura do líquido manométrico mostra a pressão diferencial.',
  entradas: [
    { tipo: 'opcao', id: 'tipo', rotulo: 'Tipo', padrao: 'u', opcoes: [{ valor: 'u', rotulo: 'Tubo em U' }, { valor: 'poco', rotulo: 'Poço (cisterna) vertical' }, { valor: 'inclinado', rotulo: 'Inclinado' }] },
    { id: 'L', rotulo: 'Leitura', dim: 'comprimento', unidade: 'mm', padrao: 150, dica: 'Tubo em U: diferença entre os dois ramos. Poço/inclinado: deslocamento lido na escala do tubo.' },
    { id: 'theta', rotulo: 'Inclinação do tubo', dim: 'angulo', unidade: 'grau', padrao: 30, se: (o) => o.tipo === 'inclinado' },
    { id: 'aA', rotulo: 'Razão de áreas tubo/poço (a/A)', dim: 'adimensional', unidade: 'un', padrao: 0.01, min: 0, se: (o) => o.tipo !== 'u' },
    { id: 'rm', rotulo: 'Densidade do líquido manométrico', dim: 'densidade', unidade: 'rel', padrao: 1.0, min: 0, dica: 'Água ≈ 1,0; mercúrio 13,546 (20 °C); óleo vermelho ≈ 0,827.' },
    { id: 'rf', rotulo: 'Densidade do fluido acima', dim: 'densidade', unidade: 'kgm3', padrao: 1.2, min: 0, dica: 'Ar ≈ 1,2 kg/m³. Se for líquido sobre mercúrio, use a densidade dele.' },
  ],
  hipoteses: ['ΔP = (ρm − ρf)·g·h. Inclinado e poço: h = L·(sen θ + a/A) e h = L·(1 + a/A).'],
  calcular(v, o) {
    const { L, rm, rf } = v
    const aA = v.aA ?? 0
    const h = o.tipo === 'u' ? L : o.tipo === 'poco' ? L * (1 + aA) : L * (Math.sin(v.theta ?? 0) + aA)
    const dp = (rm - rf) * G * h
    return {
      resultados: [
        { rotulo: 'Pressão diferencial', valor: dp, dim: 'pressao', unidade: 'kPa', destaque: true },
        { rotulo: 'Altura vertical equivalente', valor: h, dim: 'comprimento', unidade: 'mm' },
      ],
      passos: [
        { titulo: 'Altura vertical', formula: o.tipo === 'u' ? 'h = L' : o.tipo === 'poco' ? 'h = L·(1 + a/A)' : 'h = L·(sen θ + a/A)', conta: fmt(h, 'comprimento', 'mm', 2) },
        { titulo: 'Pressão', formula: 'ΔP = (ρm − ρf)·g·h', conta: `(${num(rm, 1)} − ${num(rf, 2)}) × ${g} × ${num(h, 4)} = ${kPa(dp)} = ${fmt(dp, 'pressao', 'mmH2O', 1)}` },
      ],
      avisos: [],
      cena: { tipo: 'pressao', variante: o.tipo === 'inclinado' ? 'inclinado' : 'coluna-u', fracao: 0.8 },
      mostradores: [mostrador('Leitura', 0, L, 'comprimento', 'mm', { casas: 1 }), mostrador('ΔP', 0, dp, 'pressao', 'kPa', { casas: 3 })],
      varia: 'Pressão',
    }
  },
}

const absoluta: Calculadora = {
  id: 'pressao-absoluta',
  grandeza: 'pressao',
  tecnologia: 'Referências de pressão',
  tipo: 'Absoluta, manométrica e altitude',
  resumo: 'Converte pressão manométrica em absoluta com a pressão atmosférica do local (atmosfera padrão pela altitude).',
  entradas: [
    { id: 'pm', rotulo: 'Pressão manométrica', dim: 'pressao', unidade: 'kgfcm2', padrao: 10, dica: 'Vácuo: use valor negativo.' },
    { id: 'alt', rotulo: 'Altitude do local', dim: 'comprimento', unidade: 'm', padrao: 760, dica: 'Para precisão, use a leitura de um barômetro em vez da atmosfera padrão.' },
  ],
  hipoteses: ['Atmosfera padrão ISA: Patm = 101 325·(1 − 2,25577×10⁻⁵·h)^5,25588 Pa.'],
  calcular(v) {
    const { pm, alt } = v
    const patm = pAtmAltitude(alt)
    const pabs = pm + patm
    const avisos = pabs < 0 ? ['Pressão absoluta negativa não existe: o vácuo máximo é −Patm.'] : []
    return {
      resultados: [
        { rotulo: 'Pressão absoluta', valor: pabs, dim: 'pressao', unidade: 'kPa', destaque: true },
        { rotulo: 'Pressão atmosférica local', valor: patm, dim: 'pressao', unidade: 'kPa' },
      ],
      passos: [
        { titulo: 'Atmosfera no local', formula: 'Patm = 101 325·(1 − 2,25577×10⁻⁵·h)^5,25588', conta: `h = ${num(alt, 0)} m → ${kPa(patm)}` },
        { titulo: 'Absoluta', formula: 'Pabs = Pman + Patm', conta: `${kPa(pm)} + ${kPa(patm)} = ${kPa(pabs)}` },
      ],
      avisos,
      cena: { tipo: 'pressao', variante: 'absoluta', fracao: Math.min(1, pabs / Math.max(pabs, patm) || 0) },
      mostradores: [mostrador('Manométrica', 0, pm, 'pressao', 'kPa', { casas: 1 }), mostrador('Absoluta', patm, pabs, 'pressao', 'kPa', { casas: 1 })],
    }
  },
}

const escala: Calculadora = {
  id: 'pressao-escala',
  grandeza: 'pressao',
  tecnologia: 'Manômetro de Bourdon',
  tipo: 'Escolha do fundo de escala',
  resumo: 'Escolhe a escala normalizada para a pressão de operação ficar na faixa recomendada.',
  entradas: [
    { id: 'pOp', rotulo: 'Pressão normal de operação', dim: 'pressao', unidade: 'bar', padrao: 7, min: 0 },
    { id: 'pMax', rotulo: 'Pressão máxima esperada', dim: 'pressao', unidade: 'bar', padrao: 9, min: 0 },
    { tipo: 'opcao', id: 'serv', rotulo: 'Serviço', padrao: 'estavel', opcoes: [{ valor: 'estavel', rotulo: 'Pressão estável' }, { valor: 'pulsante', rotulo: 'Pulsante ou cíclica' }] },
  ],
  hipoteses: ['Operação até 3/4 do fundo de escala (estável) ou 2/3 (pulsante), conforme EN 837-2.', 'Ideal: operação perto da metade da escala (ASME B40.100). Escalas da série 1 – 1,6 – 2,5 – 4 – 6.'],
  norma: 'EN 837-1/-2; ASME B40.100; ABNT NBR 14105',
  calcular(v, o) {
    const { pOp, pMax } = v
    const esc = escolherEscala(pOp, pMax, o.serv === 'pulsante')
    const avisos: string[] = []
    if (esc === undefined) avisos.push('Acima da maior escala da série.')
    const e = esc ?? NaN
    const pct = (pOp / e) * 100
    if (pct < 25) avisos.push('A operação fica abaixo de 25% da escala: leitura pouco precisa. A pressão máxima está puxando a escala para cima; avalie um manômetro com proteção de sobrepressão.')
    return {
      resultados: [
        { rotulo: 'Fundo de escala recomendado', valor: e, dim: 'pressao', unidade: 'bar', destaque: true },
        { rotulo: 'Operação na escala', valor: pct, dim: 'percentual', unidade: 'pct', casas: 0, destaque: true },
      ],
      passos: [
        { titulo: 'Limite de uso', formula: o.serv === 'pulsante' ? 'Pop ≤ 2/3 do fundo de escala' : 'Pop ≤ 3/4 do fundo de escala', conta: `escala mínima = ${fmt(Math.max(pOp / (o.serv === 'pulsante' ? 2 / 3 : 0.75), pMax), 'pressao', 'bar', 2)}` },
        { titulo: 'Série normalizada', formula: '0,6 · 1 · 1,6 · 2,5 · 4 · 6 · 10 · 16 · 25 …', conta: `próxima escala: ${fmt(e, 'pressao', 'bar', 1)}` },
      ],
      avisos,
      // Acima da maior escala não há fundo de escala (e = NaN): o ponteiro vai ao fim em vez de sumir do desenho.
      cena: { tipo: 'pressao', variante: 'manometro', fracao: Number.isFinite(e) ? Math.min(1, pOp / e) : 1 },
      mostradores: [mostrador('Ponteiro', 0, pOp, 'pressao', 'bar', { casas: 2 }), { rotulo: 'Da escala', de: 0, ate: pct, unidade: '%', casas: 0 }],
    }
  },
}

export const CALC_PRESSAO: Calculadora[] = [coluna, manometroColuna, absoluta, escala]
