// Unidades e conversões usadas na aba Cálculos.
// Todo cálculo interno é feito no SI (m, Pa, kg/m³, K ou °C, m³/s, kg/s, Pa·s…); as unidades só existem na tela.

export type Dimensao =
  | 'comprimento'
  | 'pressao'
  | 'densidade'
  | 'temperatura'
  | 'vazaoVol'
  | 'vazaoMassa'
  | 'viscosidade'
  | 'velocidade'
  | 'massa'
  | 'forca'
  | 'tensao'
  | 'resistencia'
  | 'corrente'
  | 'frequencia'
  | 'tempo'
  | 'condutividade'
  | 'capacitancia'
  | 'angulo'
  | 'volume'
  | 'percentual'
  | 'adimensional'
  | 'concentracao'
  | 'campo'
  | 'condutancia'
  | 'inversoComprimento'

export interface Unidade {
  id: string
  simbolo: string
  /** Fator multiplicativo para o SI (valor_SI = valor·fator + desvio) */
  fator: number
  desvio?: number
}

const u = (id: string, simbolo: string, fator: number, desvio = 0): Unidade => ({ id, simbolo, fator, desvio })

/** Gravidade padrão (CGPM): é a usada na definição de mmH2O, kgf/cm² e nos catálogos de transmissores. */
export const G = 9.80665
/** Massa específica de referência da água para densidade relativa (a 4 °C, ≈ 1000 kg/m³). */
export const RHO_AGUA = 1000
/** Constante universal dos gases, J/(mol·K) */
export const R_GAS = 8.314462618
/** Constante de Faraday, C/mol */
export const FARADAY = 96485.33212
/** Pressão atmosférica padrão, Pa */
export const P_ATM = 101325

export const UNIDADES: Record<Dimensao, Unidade[]> = {
  comprimento: [u('m', 'm', 1), u('mm', 'mm', 1e-3), u('cm', 'cm', 1e-2), u('in', 'in', 0.0254), u('ft', 'ft', 0.3048)],
  pressao: [
    u('kPa', 'kPa', 1e3),
    u('Pa', 'Pa', 1),
    u('MPa', 'MPa', 1e6),
    u('bar', 'bar', 1e5),
    u('mbar', 'mbar', 100),
    u('kgfcm2', 'kgf/cm²', 98066.5),
    u('psi', 'psi', 6894.757293168),
    u('mmH2O', 'mmH₂O', 9.80665),
    u('mH2O', 'mH₂O', 9806.65),
    u('inH2O', 'inH₂O (4 °C)', 249.08891),
    u('inH2O68', 'inH₂O (68 °F)', 248.6406),
    u('mmHg', 'mmHg', 133.322387415),
    u('inHg', 'inHg', 3386.38864),
    u('atm', 'atm', 101325),
  ],
  densidade: [u('rel', 'dens. relativa (água = 1)', RHO_AGUA), u('kgm3', 'kg/m³', 1), u('gcm3', 'g/cm³', 1000), u('lbft3', 'lb/ft³', 16.01846337)],
  temperatura: [u('C', '°C', 1, 0), u('K', 'K', 1, -273.15), u('F', '°F', 5 / 9, -32 * (5 / 9)), u('R', '°R', 5 / 9, -273.15)],
  vazaoVol: [
    u('m3h', 'm³/h', 1 / 3600),
    u('m3s', 'm³/s', 1),
    u('m3d', 'm³/d', 1 / 86400),
    u('Ls', 'L/s', 1e-3),
    u('Lmin', 'L/min', 1e-3 / 60),
    u('Lh', 'L/h', 1e-3 / 3600),
    u('gpm', 'gpm (US)', 3.785411784e-3 / 60),
    u('bpd', 'bbl/d', 0.158987294928 / 86400),
    u('ft3h', 'ft³/h', 0.028316846592 / 3600),
  ],
  vazaoMassa: [u('kgh', 'kg/h', 1 / 3600), u('kgs', 'kg/s', 1), u('th', 't/h', 1000 / 3600), u('td', 't/d', 1000 / 86400), u('gs', 'g/s', 1e-3), u('lbh', 'lb/h', 0.45359237 / 3600)],
  viscosidade: [u('cP', 'cP (mPa·s)', 1e-3), u('Pas', 'Pa·s', 1)],
  velocidade: [u('ms', 'm/s', 1), u('fts', 'ft/s', 0.3048)],
  massa: [u('kg', 'kg', 1), u('g', 'g', 1e-3), u('t', 't', 1000), u('lb', 'lb', 0.45359237)],
  forca: [u('N', 'N', 1), u('kgf', 'kgf', G), u('lbf', 'lbf', 4.4482216152605)],
  tensao: [u('mV', 'mV', 1e-3), u('V', 'V', 1), u('uV', 'µV', 1e-6)],
  resistencia: [u('ohm', 'Ω', 1), u('kohm', 'kΩ', 1e3)],
  corrente: [u('mA', 'mA', 1e-3), u('A', 'A', 1)],
  frequencia: [u('Hz', 'Hz', 1), u('kHz', 'kHz', 1e3), u('rpm', 'rpm', 1 / 60)],
  tempo: [u('s', 's', 1), u('ms', 'ms', 1e-3), u('us', 'µs', 1e-6), u('ns', 'ns', 1e-9)],
  condutividade: [u('uScm', 'µS/cm', 1e-4), u('mScm', 'mS/cm', 0.1), u('Sm', 'S/m', 1)],
  capacitancia: [u('pF', 'pF', 1e-12), u('nF', 'nF', 1e-9)],
  angulo: [u('grau', '°', Math.PI / 180)],
  volume: [u('m3', 'm³', 1), u('L', 'L', 1e-3), u('cm3', 'cm³', 1e-6), u('bbl', 'bbl', 0.158987294928)],
  percentual: [u('pct', '%', 1)],
  adimensional: [u('un', '', 1)],
  concentracao: [u('mgm3', 'mg/m³', 1), u('gm3', 'g/m³', 1e3)],
  campo: [u('mT', 'mT', 1e-3), u('T', 'T', 1)],
  condutancia: [u('uS', 'µS', 1e-6), u('mS', 'mS', 1e-3), u('S', 'S', 1)],
  inversoComprimento: [u('cm-1', 'cm⁻¹', 100), u('m-1', 'm⁻¹', 1)],
}

export function unidade(dim: Dimensao, id: string): Unidade {
  const lista = UNIDADES[dim]
  return lista.find((x) => x.id === id) ?? lista[0]
}

export function paraSI(valor: number, dim: Dimensao, id: string): number {
  const un = unidade(dim, id)
  return valor * un.fator + (un.desvio ?? 0)
}

export function deSI(valor: number, dim: Dimensao, id: string): number {
  const un = unidade(dim, id)
  return (valor - (un.desvio ?? 0)) / un.fator
}

export function converter(valor: number, dim: Dimensao, de: string, para: string): number {
  return deSI(paraSI(valor, dim, de), dim, para)
}

/** Formata número no padrão brasileiro com algarismos significativos coerentes. */
export function num(v: number, casas?: number): string {
  if (!Number.isFinite(v)) return '—'
  if (casas === undefined) {
    const a = Math.abs(v)
    if (a === 0) casas = 0
    else if (a >= 1e6 || a < 1e-3) return v.toExponential(3).replace('.', ',').replace('e', '×10^').replace('+', '')
    else if (a >= 1000) casas = 0
    else if (a >= 100) casas = 1
    else if (a >= 10) casas = 2
    else if (a >= 1) casas = 3
    else casas = 4
  }
  return v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas })
}

/** Valor SI formatado numa unidade: "12,3 kPa" */
export function fmt(valorSI: number, dim: Dimensao, id: string, casas?: number): string {
  const s = unidade(dim, id).simbolo
  return `${num(deSI(valorSI, dim, id), casas)}${s ? ' ' + s : ''}`
}
