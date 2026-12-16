// Perguntas geradas na hora para medição de vazão: mássica, Reynolds, pressão diferencial e medidores.
import { geradorAlternado, geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, n } from '../../lib/quiz/formato'
import type { GeradorPergunta } from '../tipos'

// --- Fundamentos -------------------------------------------------------------------------------
const LIQUIDOS = [
  { nome: 'nafta', rho: 720 },
  { nome: 'diesel', rho: 840 },
  { nome: 'querosene', rho: 800 },
  { nome: 'petróleo cru', rho: 880 },
  { nome: 'óleo combustível', rho: 960 },
  { nome: 'GLP líquido', rho: 540 },
]
const massica: GeradorPergunta = {
  id: 'vazao-massica',
  licao: 'fundamentos',
  gerar(s) {
    const l = s.item(LIQUIDOS)
    const qv = s.entre(20, 400, 5)
    const qm = (qv * l.rho) / 1000 // t/h
    const fmt = (v: number) => `${n(v, 2)} t/h`
    return {
      enunciado: `Passam ${n(qv)} m³/h de ${l.nome} (massa específica ${n(l.rho)} kg/m³). Qual a vazão mássica?`,
      ...alternativasNumero(qm, [(qv / l.rho) * 1000, qv, (qv * l.rho) / 3600], fmt),
      explicacao: `Mássica = volumétrica × massa específica: ${n(qv)} m³/h × ${n(l.rho)} kg/m³ = ${n(qv * l.rho)} kg/h = ${fmt(qm)}. Usar a densidade da água (1.000 kg/m³) daria ${n(qv)} t/h, um erro de ${n(Math.abs(1 - l.rho / 1000) * 100)}%.`,
    }
  },
}

const FLUIDOS_RE = [
  { nome: 'água', rho: 1000, mu: 1 },
  { nome: 'diesel', rho: 840, mu: 3 },
  { nome: 'óleo lubrificante', rho: 880, mu: 100 },
  { nome: 'óleo combustível pesado', rho: 960, mu: 400 },
  { nome: 'petróleo pesado', rho: 930, mu: 60 },
]
const REGIMES = ['Laminar', 'Transição', 'Turbulento', 'Não dá para saber sem a pressão da linha']
const reynolds: GeradorPergunta = {
  id: 'vazao-reynolds',
  licao: 'fundamentos',
  gerar(s) {
    for (;;) {
      const f = s.item(FLUIDOS_RE)
      const v = s.item([0.3, 0.5, 0.8, 1, 1.5, 2, 2.5])
      const d = s.item([0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3])
      const re = (f.rho * v * d) / (f.mu / 1000)
      const perto = [2000, 4000].some((b) => Math.abs(re - b) / b < 0.15)
      if (perto) continue
      const regime = re < 2000 ? 0 : re < 4000 ? 1 : 2
      return {
        enunciado: `${f.nome[0].toUpperCase()}${f.nome.slice(1)} (ρ = ${n(f.rho)} kg/m³, μ = ${n(f.mu)} cP) escoa a ${dec(v)} m/s num tubo de diâmetro interno ${dec(d, 2)} m. Qual o regime de escoamento?`,
        ...alternativasTexto(REGIMES[regime], REGIMES.filter((_, i) => i !== regime)),
        explicacao: `Re = ρ·v·D/μ = ${n(f.rho)} × ${dec(v)} × ${dec(d, 2)} / ${dec(f.mu / 1000, 3)} ≈ ${n(re)}. Abaixo de ~2.000 é laminar; acima de ~4.000, turbulento; no meio, transição. (1 cP = 0,001 Pa·s.)`,
      }
    }
  },
}

// --- Pressão diferencial ---------------------------------------------------------------------------
const FRACOES = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]
const FAIXAS_DP = [
  { max: 2500, un: 'mmH₂O', casas: 0 },
  { max: 5000, un: 'mmH₂O', casas: 0 },
  { max: 2000, un: 'mmH₂O', casas: 0 },
  { max: 25, un: 'kPa', casas: 2 },
  { max: 50, un: 'kPa', casas: 2 },
]
const dpParaVazao: GeradorPergunta = {
  id: 'vazao-dp-raiz',
  licao: 'deprimogenios',
  gerar(s) {
    const q = s.item(FRACOES)
    const fx = s.item(FAIXAS_DP)
    const qmax = s.item([50, 80, 100, 120, 150, 200, 250, 400])
    const dp = q * q * fx.max
    const fmt = (v: number) => `${n(v, 1)} m³/h`
    return {
      enunciado: `Uma placa de orifício dá ${n(fx.max)} ${fx.un} na vazão máxima de ${n(qmax)} m³/h. Agora o transmissor mede ${dec(dp, fx.casas)} ${fx.un}. Qual a vazão?`,
      ...alternativasNumero(q * qmax, [(dp / fx.max) * qmax, (dp / fx.max) ** 2 * qmax], fmt),
      explicacao: `Q = Qmáx × √(ΔP / ΔPmáx) = ${n(qmax)} × √(${dec(dp, fx.casas)} / ${n(fx.max)}) = ${n(qmax)} × ${dec(q, 2)} = ${fmt(q * qmax)}. Com ${n((dp / fx.max) * 100)}% do ΔP você tem ${n(q * 100)}% da vazão.`,
    }
  },
}

const vazaoParaDp: GeradorPergunta = {
  id: 'vazao-dp-quadrado',
  licao: 'deprimogenios',
  gerar(s) {
    const q = s.item([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])
    const fmt = (v: number) => `${n(v, 1)}% do ΔP máximo`
    return {
      enunciado: `Numa medição por placa de orifício, a vazão cai para ${n(q * 100)}% da máxima. Que fração do ΔP máximo o transmissor passa a medir?`,
      ...alternativasNumero(q * q * 100, [q * 100, Math.sqrt(q) * 100, (1 - q) * 100], fmt),
      explicacao: `ΔP ∝ Q²: (${dec(q, 2)})² = ${dec(q * q, 4)}, ou ${fmt(q * q * 100)}. É por isso que a placa perde exatidão em vazões baixas: com ${n(q * 100)}% da vazão sobra pouco sinal de ΔP.`,
    }
  },
}

const semRaiz: GeradorPergunta = {
  id: 'vazao-ma-sem-raiz',
  licao: 'deprimogenios',
  gerar(s) {
    const q = s.item([0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9])
    const ma = 4 + 16 * q * q
    const fmt = (v: number) => `${n(v, 1)}% da vazão máxima`
    const lin = (ma - 4) / 16
    return {
      enunciado: `O transmissor de ΔP de uma placa sai linear com o ΔP (sem extração de raiz) e o SDCD é que extrai a raiz. A corrente está em ${dec(ma, 2)} mA. Quanto é a vazão?`,
      ...alternativasNumero(q * 100, [lin * 100, lin * lin * 100, (ma / 20) * 100], fmt),
      explicacao: `(I − 4) / 16 = (${dec(ma, 2)} − 4) / 16 = ${dec(lin * 100, 2)}% do ΔP. Vazão = √${dec(lin, 4)} = ${fmt(q * 100)}. Se o SDCD também não extrair a raiz, a tela mostra ${dec(lin * 100, 1)}%, muito abaixo da vazão real.`,
    }
  },
}

// --- Outros medidores --------------------------------------------------------------------------------
const MEDIDORES = [
  {
    nome: 'Coriolis',
    principio: 'tubos vibram e a massa em movimento causa uma torção (defasagem) proporcional à vazão mássica',
    uso: 'vazão mássica direta e densidade, com alta exatidão, em transferência de custódia de líquidos',
    limite: 'é caro e pesado em diâmetros grandes, e gás arrastado no líquido atrapalha a medição',
  },
  {
    nome: 'Magnético',
    principio: 'o líquido condutor atravessa um campo magnético e gera uma tensão proporcional à velocidade (lei de Faraday)',
    uso: 'água, efluentes, soda, ácidos e polpas, sem obstrução e sem perda de carga',
    limite: 'só mede líquidos condutivos: não serve para hidrocarbonetos',
  },
  {
    nome: 'Vórtex',
    principio: 'um corpo no escoamento solta vórtices alternados com frequência proporcional à velocidade',
    uso: 'vapor, gases e líquidos limpos, sem partes móveis',
    limite: 'não mede vazões muito baixas (precisa de um Reynolds mínimo) e é sensível a vibração da linha',
  },
  {
    nome: 'Ultrassônico',
    principio: 'mede a diferença de tempo de trânsito de pulsos sonoros a favor e contra o fluxo',
    uso: 'diâmetros grandes e gás natural, inclusive em versão clamp-on para medições temporárias',
    limite: 'precisa de perfil de velocidade bem desenvolvido, e sujeira ou bolhas afetam o sinal',
  },
  {
    nome: 'Turbina',
    principio: 'um rotor gira com velocidade proporcional à vazão',
    uso: 'líquidos limpos e leves, na medição fiscal tradicional',
    limite: 'tem partes móveis que desgastam e é sensível à viscosidade',
  },
]
type Medidor = (typeof MEDIDORES)[number]
const medidorPor = (campo: 'principio' | 'uso' | 'limite', frase: string) =>
  geradorCatalogo({
    id: 'vazao-medidor',
    itens: MEDIDORES,
    enunciado: (m: Medidor) => `${frase} ${m[campo]}. Que medidor é esse?`,
    resposta: (m) => m.nome,
    explicacao: (m) => `${m.nome}: ${m.principio}. Bom para ${m.uso}. Cuidado: ${m.limite}.`,
  })
const medidor = geradorAlternado('vazao-medidor', 'outros-medidores', [
  medidorPor('principio', 'Funciona assim:'),
  medidorPor('uso', 'É escolhido para'),
  medidorPor('limite', 'Sua limitação:'),
])

// --- Instalação: trechos retos -------------------------------------------------------------------------
const TUBOS = [
  { pol: '2"', di: 52.5 },
  { pol: '3"', di: 77.9 },
  { pol: '4"', di: 102.3 },
  { pol: '6"', di: 154.1 },
  { pol: '8"', di: 202.7 },
  { pol: '10"', di: 254.5 },
  { pol: '12"', di: 303.2 },
]
const trechoReto: GeradorPergunta = {
  id: 'vazao-trecho-reto',
  licao: 'instalacao-fiscal',
  gerar(s) {
    const t = s.item(TUBOS)
    const mont = s.item([10, 15, 20, 30, 40, 44])
    const jus = s.item([4, 5, 6, 8])
    const fmt = (v: number) => `${n(v, 2)} m`
    const m = (mont * t.di) / 1000
    return {
      enunciado: `O fabricante da placa pede ${mont}D de trecho reto a montante e ${jus}D a jusante. O tubo é de ${t.pol} schedule 40 (diâmetro interno ${dec(t.di, 1)} mm). Qual o trecho reto mínimo a montante?`,
      ...alternativasNumero(m, [(jus * t.di) / 1000, ((mont + jus) * t.di) / 1000, (mont * t.di) / 100], fmt),
      explicacao: `D é o diâmetro interno: ${mont} × ${dec(t.di, 1)} mm = ${n(mont * t.di)} mm = ${fmt(m)}. A jusante seriam ${fmt((jus * t.di) / 1000)}. Curvas, válvulas e reduções antes da placa deformam o perfil de velocidade e tiram a exatidão.`,
    }
  },
}

export const geradores: GeradorPergunta[] = [massica, reynolds, dpParaVazao, vazaoParaDp, semRaiz, medidor, trechoReto]
