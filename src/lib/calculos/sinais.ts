// Sinais, calibração e conversão de unidades.
import type { Calculadora, Entrada, Resultado } from './tipos'
import { num, UNIDADES, type Dimensao } from './unidades'

const escala: Calculadora = {
  id: 'sinal-escala',
  grandeza: 'sinais',
  tecnologia: 'Sinal 4–20 mA',
  tipo: 'Escalonamento linear e raiz quadrada',
  resumo: 'Converte a variável em mA (e mA em variável), com equivalentes em 3–15 psi e 1–5 V.',
  entradas: [
    { tipo: 'opcao', id: 'fn', rotulo: 'Relação', padrao: 'linear', opcoes: [{ valor: 'linear', rotulo: 'Linear' }, { valor: 'raiz', rotulo: 'Vazão por DP sem extração de raiz' }] },
    { id: 'lrv', rotulo: 'LRV (4 mA)', dim: 'adimensional', unidade: 'un', padrao: 0, dica: 'Na unidade de engenharia (kPa, m³/h, °C…).' },
    { id: 'urv', rotulo: 'URV (20 mA)', dim: 'adimensional', unidade: 'un', padrao: 250 },
    { id: 'pv', rotulo: 'Valor da variável', dim: 'adimensional', unidade: 'un', padrao: 100 },
    { id: 'i', rotulo: 'Corrente lida (para achar a variável)', dim: 'corrente', unidade: 'mA', padrao: 12 },
  ],
  hipoteses: ['Linear: I = 4 + 16·(PV − LRV)/(URV − LRV).', 'Raiz: o transmissor sai proporcional ao ΔP, então I = 4 + 16·[(Q − LRV)/(URV − LRV)]².'],
  norma: 'IEC 60381-1; ISA 50.00.01',
  calcular(v, o) {
    const span = v.urv - v.lrv
    let f = (v.pv - v.lrv) / span
    const fSinal = o.fn === 'raiz' ? Math.sign(f) * f * f : f
    const iMa = 4 + 16 * fSinal
    const iLido = v.i * 1000
    let fl = (iLido - 4) / 16
    if (o.fn === 'raiz') fl = Math.sqrt(Math.max(0, fl))
    const pvLido = v.lrv + fl * span
    const res: Resultado[] = [
      { rotulo: 'Corrente para o valor', valor: iMa / 1000, dim: 'corrente', unidade: 'mA', destaque: true, casas: 3 },
      { rotulo: 'Variável para a corrente lida', valor: pvLido, dim: 'adimensional', unidade: 'un', destaque: true, casas: 3 },
      { rotulo: 'Percentual do sinal', valor: fSinal * 100, dim: 'percentual', unidade: 'pct', casas: 2 },
      { rotulo: 'Equivalente pneumático', valor: 3 + 12 * fSinal, dim: 'adimensional', unidade: 'un', casas: 3, nota: 'psi (3–15 psi)' },
      { rotulo: 'Equivalente em tensão', valor: 1 + 4 * fSinal, dim: 'adimensional', unidade: 'un', casas: 3, nota: 'V (1–5 V em 250 Ω)' },
    ]
    f = Math.max(-0.1, Math.min(1.1, f))
    return {
      resultados: res,
      passos: [
        { titulo: 'Fração da faixa', formula: '% = (PV − LRV) / (URV − LRV)', conta: `(${num(v.pv)} − ${num(v.lrv)}) / ${num(span)} = ${num(f * 100, 2)}%${o.fn === 'raiz' ? ` → ao quadrado: ${num(fSinal * 100, 2)}%` : ''}` },
        { titulo: 'Corrente', formula: 'I = 4 + 16 · %', conta: `${num(iMa, 3)} mA` },
        { titulo: 'Inverso', formula: o.fn === 'raiz' ? 'PV = LRV + √((I − 4)/16) · span' : 'PV = LRV + (I − 4)/16 · span', conta: `${num(iLido, 3)} mA → ${num(pvLido, 3)}` },
      ],
      avisos: span === 0 ? ['LRV e URV não podem ser iguais.'] : [],
      cena: { tipo: 'malha', variante: 'escala' },
      mostradores: [{ rotulo: 'Variável', de: v.lrv, ate: v.pv, unidade: '', casas: 2 }, { rotulo: 'Saída', de: 4, ate: iMa, unidade: 'mA', casas: 2, barra: [4, 20], curva: o.fn === 'raiz' ? 'quadrado' : 'linear' }],
    }
  },
}

const carga: Calculadora = {
  id: 'sinal-carga',
  grandeza: 'sinais',
  tecnologia: 'Sinal 4–20 mA',
  tipo: 'Carga máxima da malha (fonte × resistência)',
  resumo: 'Confere se a fonte consegue empurrar 20 mA (e a corrente de alarme) por toda a resistência da malha.',
  entradas: [
    { id: 'vs', rotulo: 'Tensão da fonte', dim: 'tensao', unidade: 'V', padrao: 24 },
    { id: 'vmin', rotulo: 'Tensão mínima do transmissor', dim: 'tensao', unidade: 'V', padrao: 10.5, dica: 'Do manual (10,5 V é comum; com HART/display pode ser 12 V ou mais).' },
    { id: 'rCabo', rotulo: 'Resistência do cabo (ida e volta)', dim: 'resistencia', unidade: 'ohm', padrao: 30 },
    { id: 'rCarga', rotulo: 'Resistor de medição / HART', dim: 'resistencia', unidade: 'ohm', padrao: 250 },
    { id: 'rBarreira', rotulo: 'Barreira ou isolador', dim: 'resistencia', unidade: 'ohm', padrao: 280, dica: 'Barreira zener ≈ 300 Ω; isolador galvânico costuma informar a queda em volts (divida por 0,02 A).' },
    { id: 'iMax', rotulo: 'Corrente máxima a garantir', dim: 'corrente', unidade: 'mA', padrao: 22, dica: '22 mA cobre o alarme alto (NAMUR NE 43: ≥ 21 mA).' },
  ],
  hipoteses: ['Rmáx = (Vfonte − Vmín) / Imáx.', 'HART exige pelo menos 230 Ω (250 Ω usual) na malha.'],
  norma: 'NAMUR NE 43; HART FSK (230–1100 Ω)',
  calcular(v) {
    const rTot = v.rCabo + v.rCarga + v.rBarreira
    const rMax = (v.vs - v.vmin) / v.iMax
    const vTx = v.vs - v.iMax * rTot
    const avisos: string[] = []
    if (rTot > rMax) avisos.push(`A malha tem ${num(rTot, 0)} Ω e a fonte só aguenta ${num(rMax, 0)} Ω: o sinal satura antes de ${num(v.iMax * 1000, 1)} mA.`)
    if (rTot - v.rCabo < 230) avisos.push('Menos de 230 Ω de carga: a comunicação HART pode não funcionar.')
    return {
      resultados: [
        { rotulo: 'Resistência máxima', valor: rMax, dim: 'resistencia', unidade: 'ohm', destaque: true, casas: 0 },
        { rotulo: 'Resistência da malha', valor: rTot, dim: 'resistencia', unidade: 'ohm', destaque: true, casas: 0, nota: rTot <= rMax ? 'dentro do limite' : 'acima do limite' },
        { rotulo: 'Tensão no transmissor na corrente máxima', valor: vTx, dim: 'tensao', unidade: 'V', casas: 2 },
      ],
      passos: [
        { titulo: 'Resistência total', formula: 'R = Rcabo + Rcarga + Rbarreira', conta: `${num(v.rCabo, 0)} + ${num(v.rCarga, 0)} + ${num(v.rBarreira, 0)} = ${num(rTot, 0)} Ω` },
        { titulo: 'Limite da fonte', formula: 'Rmáx = (Vfonte − Vmín) / Imáx', conta: `(${num(v.vs, 1)} − ${num(v.vmin, 1)}) / ${num(v.iMax, 4)} = ${num(rMax, 0)} Ω` },
        { titulo: 'Sobra de tensão', formula: 'Vtx = Vfonte − Imáx · R', conta: `${num(vTx, 2)} V (precisa ser ≥ ${num(v.vmin, 1)} V)` },
      ],
      avisos,
      cena: { tipo: 'malha', variante: 'carga' },
      mostradores: [{ rotulo: 'Corrente', de: 4, ate: v.iMax * 1000, unidade: 'mA', casas: 1, barra: [4, 22] }, { rotulo: 'Tensão no transmissor', de: v.vs - 0.004 * rTot, ate: vTx, unidade: 'V', casas: 2 }],
    }
  },
}

const erroCal: Calculadora = {
  id: 'sinal-erro-calibracao',
  grandeza: 'sinais',
  tecnologia: 'Calibração',
  tipo: 'Erro em % do span',
  resumo: 'No teste de 5 pontos: compare a saída lida com a esperada e veja se está dentro da tolerância.',
  entradas: [
    { id: 'lrv', rotulo: 'LRV', dim: 'adimensional', unidade: 'un', padrao: 0 },
    { id: 'urv', rotulo: 'URV', dim: 'adimensional', unidade: 'un', padrao: 1000 },
    { id: 'ap', rotulo: 'Valor aplicado pelo padrão', dim: 'adimensional', unidade: 'un', padrao: 500 },
    { id: 'i', rotulo: 'Saída lida', dim: 'corrente', unidade: 'mA', padrao: 12.05 },
    { id: 'tol', rotulo: 'Tolerância', dim: 'percentual', unidade: 'pct', padrao: 0.25, dica: '% do span, pela folha de dados ou procedimento da empresa.' },
  ],
  hipoteses: ['Erro (% do span) = (I lida − I esperada) / 16 mA × 100.', 'O padrão deve ser pelo menos 4 vezes mais exato que a tolerância (TUR ≥ 4:1).'],
  norma: 'ISA 51.1; ABNT NBR ISO/IEC 17025',
  calcular(v) {
    const f = (v.ap - v.lrv) / (v.urv - v.lrv)
    const esp = 4 + 16 * f
    const lido = v.i * 1000
    const erro = ((lido - esp) / 16) * 100
    const ok = Math.abs(erro) <= v.tol
    return {
      resultados: [
        { rotulo: 'Erro', valor: erro, dim: 'percentual', unidade: 'pct', destaque: true, casas: 3, nota: ok ? 'aprovado' : 'reprovado: ajuste zero/span' },
        { rotulo: 'Saída esperada', valor: esp / 1000, dim: 'corrente', unidade: 'mA', casas: 3 },
        { rotulo: 'Diferença', valor: (lido - esp) / 1000, dim: 'corrente', unidade: 'mA', casas: 3 },
      ],
      passos: [
        { titulo: 'Saída esperada', formula: 'I = 4 + 16·(aplicado − LRV)/(URV − LRV)', conta: `${num(esp, 3)} mA` },
        { titulo: 'Erro', formula: 'erro = (Ilida − Iesperada)/16 · 100', conta: `(${num(lido, 3)} − ${num(esp, 3)}) / 16 × 100 = ${num(erro, 3)}% do span` },
        { titulo: 'Critério', formula: '|erro| ≤ tolerância', conta: `${num(Math.abs(erro), 3)}% ${ok ? '≤' : '>'} ${num(v.tol, 3)}% → ${ok ? 'aprovado' : 'reprovado'}` },
      ],
      avisos: ok ? [] : ['Fora da tolerância: registre o "como encontrado", ajuste e registre o "como deixado".'],
      cena: { tipo: 'malha', variante: 'calibracao' },
      mostradores: [{ rotulo: 'Esperada', de: 4, ate: esp, unidade: 'mA', casas: 3, barra: [4, 20] }, { rotulo: 'Lida', de: 4, ate: lido, unidade: 'mA', casas: 3, barra: [4, 20] }],
    }
  },
}

const DIMS_CONV: { dim: Dimensao; nome: string; padrao: number; un: string }[] = [
  { dim: 'pressao', nome: 'Pressão', padrao: 1, un: 'bar' },
  { dim: 'temperatura', nome: 'Temperatura', padrao: 100, un: 'C' },
  { dim: 'vazaoVol', nome: 'Vazão volumétrica', padrao: 100, un: 'm3h' },
  { dim: 'vazaoMassa', nome: 'Vazão mássica', padrao: 1000, un: 'kgh' },
  { dim: 'comprimento', nome: 'Comprimento', padrao: 1, un: 'in' },
  { dim: 'densidade', nome: 'Densidade', padrao: 0.85, un: 'rel' },
  { dim: 'viscosidade', nome: 'Viscosidade', padrao: 1, un: 'cP' },
  { dim: 'volume', nome: 'Volume', padrao: 1, un: 'bbl' },
]

const conversor: Calculadora = {
  id: 'sinal-conversor',
  grandeza: 'sinais',
  tecnologia: 'Unidades',
  tipo: 'Conversor de unidades',
  resumo: 'Pressão, temperatura, vazão, comprimento, densidade, viscosidade e volume.',
  entradas: [
    { tipo: 'opcao', id: 'dim', rotulo: 'Grandeza', padrao: 'pressao', opcoes: DIMS_CONV.map((d) => ({ valor: d.dim, rotulo: d.nome })) },
    ...DIMS_CONV.map((d): Entrada => ({ id: `x_${d.dim}`, rotulo: 'Valor', dim: d.dim, unidade: d.un, padrao: d.padrao, se: (o) => o.dim === d.dim })),
  ],
  hipoteses: ['mmH₂O e kgf/cm² com g = 9,80665 m/s². inH₂O a 4 °C ou a 68 °F (padrão de muitos transmissores). Densidade relativa à água a 4 °C (1000 kg/m³).'],
  calcular(v, o) {
    const dim = o.dim as Dimensao
    const x = v[`x_${dim}`]
    return {
      resultados: UNIDADES[dim].map((u) => ({ rotulo: `em ${u.simbolo}`, valor: x, dim, unidade: u.id, fixo: true })),
      passos: [],
      avisos: [],
      cena: { tipo: 'malha', variante: 'escala' },
      mostradores: [],
      semAnimacao: true,
    }
  },
}

export const CALC_SINAIS: Calculadora[] = [escala, carga, erroCal, conversor]
