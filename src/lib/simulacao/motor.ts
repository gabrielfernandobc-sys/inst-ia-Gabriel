// Motor da simulação. A cada passo:
// 1) a rede hidráulica é resolvida como um circuito (pressões nos bocais, vazões nas linhas);
// 2) tanques integram nível e temperatura, o trocador aquece o produto;
// 3) transmissores medem (com o range, o amortecimento e a saída 4–20 mA de cada um), o SDCD lê a
//    corrente com o range dele, controladores PID calculam a saída e as válvulas se movem.
// É um modelo didático (vazão proporcional à diferença de pressão), não um simulador de processo rigoroso.
import { bloco, equipamento, passoAi, statusSaidaAi } from '../comunicadores/ff'
import type { DispositivoHart } from '../comunicadores/hart'
import { FAIXA } from './catalogo'
import { buscar, ligadoEm, medidoPor, textoTag } from './diagrama'
import { correnteMalha, InstrumentacaoSimples, leituraSdcd, paraBase, protocoloDe, RUIDO, type Instrumentacao, type Qualidade } from './instrumentos'
import type { Diagrama, Peca, Variavel } from './tipos'

// Condutâncias (m³/h por bar) e outras constantes do modelo
const G_TUBO = 200
const G_VALVULA = 20
const G_MANUAL = 40
const G_PLACA = 300
const G_TROC_TUBO = 120
const G_TROC_CASCO = 6
const G_BOMBA = 50
const G_BOMBA_PARADA = 0.3
const H_BOMBA = 5 // bar somados pela bomba ligada
const H_TANQUE = 3 // bar no fundo do tanque cheio (vaso alto/pressurizado)
const K_TANQUE = 0.05 // % de nível por segundo para cada m³/h de diferença
const K_TROCADOR = 2
const TAU_TROCADOR = 6
const TAU_VALVULA = 1.2
const T_AMBIENTE = 25
const VAZAMENTO = 1e-6

export const PASSO = 0.05 // s de simulação por passo
const JANELA = 120
const AMOSTRA = 0.5

interface Elemento {
  a: number
  b: number
  g: number
  h: number
  lig?: string
  peca?: string
  casco?: boolean
}

export interface PontoTendencia {
  t: number
  pv: number
  sp: number
  mv: number
}

interface EstadoControlador {
  mv: number
  integral: number
  pvAnterior: number
  pv: number // % da faixa (NaN sem medição)
  sp: number // % da faixa
  remoto: boolean
  saturadoDesde: number | null
  historico: PontoTendencia[]
  proximaAmostra: number
}

export interface Alerta {
  peca: string
  texto: string
  nivel: 'aviso' | 'perigo'
}

export class Motor {
  t = 0
  /** Nível (%) e temperatura (°C) dos tanques. */
  nivel = new Map<string, number>()
  tempTanque = new Map<string, number>()
  tempTrocador = new Map<string, number>()
  /** Posição real das válvulas de controle (0–1). */
  posicao = new Map<string, number>()
  /** Falha de ar/sinal simulada nas válvulas. */
  falhaAr = new Set<string>()
  /** Valor que o SDCD lê de cada transmissor, em unidade de engenharia (NaN quando a medição está ruim). */
  medida = new Map<string, number>()
  /** Qualidade da medição no SDCD (BAD fora de 3,6–21 mA ou com status Bad no FF). */
  qualidade = new Map<string, Qualidade>()
  /** Corrente de cada malha 4–20 mA (NaN no FF ou sem medição). */
  ma = new Map<string, number>()
  /** Transmissor HART de cada peça (o mesmo objeto que o comunicador lê e configura). */
  dispositivo = new Map<string, DispositivoHart>()
  /** Transmissor FF de cada peça: tag no segmento. */
  tagFF = new Map<string, string>()
  readonly inst: Instrumentacao
  private iniciado = new Set<string>()
  ctrl = new Map<string, EstadoControlador>()
  /** Vazão em cada ligação de processo (m³/h, positiva no sentido desenhado). */
  vazaoLigacao = new Map<string, number>()
  vaporLigacao = new Map<string, number>()
  /** Vazão pelo elemento interno de cada peça. */
  vazaoPeca = new Map<string, number>()
  private P: number[] = []
  private T: number[] = []
  private V: number[] = []
  private no = new Map<string, number>()

  constructor(d: Diagrama, inst: Instrumentacao = new InstrumentacaoSimples()) {
    this.inst = inst
    for (const p of d.pecas) {
      if (p.tipo === 'tanque') {
        this.nivel.set(p.id, p.nivelInicial ?? 30)
        this.tempTanque.set(p.id, T_AMBIENTE)
      }
      if (p.tipo === 'trocador') this.tempTrocador.set(p.id, T_AMBIENTE)
    }
  }

  private estadoCtrl(p: Peca): EstadoControlador {
    let e = this.ctrl.get(p.id)
    if (!e) {
      const mv = p.mvManual ?? 50
      e = { mv, integral: mv, pvAnterior: NaN, pv: NaN, sp: 0, remoto: false, saturadoDesde: null, historico: [], proximaAmostra: 0 }
      this.ctrl.set(p.id, e)
    }
    return e
  }

  /** Saída do controlador (%) ou undefined se a peça não é controlador. */
  mv(id: string) {
    return this.ctrl.get(id)?.mv
  }

  passo(d: Diagrama, dt = PASSO) {
    this.t += dt
    this.moverValvulas(d, dt)
    this.resolverRede(d)
    this.processos(d, dt)
    this.medir(d, dt)
    this.controlar(d, dt)
  }

  private moverValvulas(d: Diagrama, dt: number) {
    for (const p of d.pecas) {
      if (p.tipo !== 'valvula-controle') continue
      const fonte = ligadoEm(d, p.id, 'sinal')
      const falha = p.falha === 'abre' ? 1 : 0
      const sinal = fonte && !this.falhaAr.has(p.id) ? this.ctrl.get(fonte.id)?.mv : undefined
      const alvo = sinal === undefined ? falha : sinal / 100
      const atual = this.posicao.get(p.id) ?? alvo
      this.posicao.set(p.id, atual + (alvo - atual) * Math.min(1, dt / TAU_VALVULA))
    }
  }

  private resolverRede(d: Diagrama) {
    // Nós: um por bocal de processo
    const no = new Map<string, number>()
    const id = (peca: string, porta: string) => {
      const k = `${peca}:${porta}`
      let i = no.get(k)
      if (i === undefined) {
        i = no.size
        no.set(k, i)
      }
      return i
    }
    const fixo = new Map<number, number>()
    const tFixa = new Map<number, number>()
    const vFixo = new Map<number, number>()
    const el: Elemento[] = []

    for (const p of d.pecas) {
      switch (p.tipo) {
        case 'entrada': {
          const o = id(p.id, 'out')
          fixo.set(o, p.pressao ?? 6)
          tFixa.set(o, p.temperatura ?? 30)
          vFixo.set(o, p.vapor ? 1 : 0)
          break
        }
        case 'saida':
          fixo.set(id(p.id, 'in'), 0)
          break
        case 'tanque': {
          fixo.set(id(p.id, 'in'), 0)
          const nivel = this.nivel.get(p.id) ?? 0
          const o = id(p.id, 'out')
          // Tanque vazio: o bocal de saída deixa de impor pressão (não há o que bombear)
          if (nivel > 0.2) fixo.set(o, (nivel / 100) * H_TANQUE)
          tFixa.set(o, this.tempTanque.get(p.id) ?? T_AMBIENTE)
          vFixo.set(o, 0)
          break
        }
        case 'valvula-controle':
          el.push({ a: id(p.id, 'in'), b: id(p.id, 'out'), g: G_VALVULA * Math.max(this.posicao.get(p.id) ?? 0, 1e-4), h: 0, peca: p.id })
          break
        case 'valvula-manual':
          el.push({ a: id(p.id, 'in'), b: id(p.id, 'out'), g: G_MANUAL * Math.max((p.abertura ?? 100) / 100, 1e-4), h: 0, peca: p.id })
          break
        case 'placa':
          el.push({ a: id(p.id, 'in'), b: id(p.id, 'out'), g: G_PLACA, h: 0, peca: p.id })
          break
        case 'bomba':
          el.push({ a: id(p.id, 'in'), b: id(p.id, 'out'), g: p.ligada ? G_BOMBA : G_BOMBA_PARADA, h: p.ligada ? H_BOMBA : 0, peca: p.id })
          break
        case 'trocador':
          el.push({ a: id(p.id, 'in'), b: id(p.id, 'out'), g: G_TROC_TUBO, h: 0, peca: p.id })
          el.push({ a: id(p.id, 'casco-in'), b: id(p.id, 'casco-out'), g: G_TROC_CASCO, h: 0, peca: p.id, casco: true })
          break
      }
    }
    for (const l of d.ligacoes) {
      if (l.tipo !== 'processo') continue
      el.push({ a: id(l.de, l.portaDe), b: id(l.para, l.portaPara), g: G_TUBO, h: 0, lig: l.id })
    }

    // Sistema linear G·P = b nos nós livres (eliminação de Gauss; a rede é pequena)
    const n = no.size
    const livres: number[] = []
    const indice = new Array<number>(n).fill(-1)
    for (let i = 0; i < n; i++) if (!fixo.has(i)) indice[i] = livres.push(i) - 1
    const m = livres.length
    const A = Array.from({ length: m }, () => new Float64Array(m + 1))
    for (let k = 0; k < m; k++) A[k][k] += VAZAMENTO
    for (const e of el) {
      const ia = indice[e.a]
      const ib = indice[e.b]
      // q = g (Pa − Pb + h); balanço no nó a: −q; no nó b: +q
      if (ia >= 0) {
        A[ia][ia] += e.g
        if (ib >= 0) A[ia][ib] -= e.g
        else A[ia][m] += e.g * fixo.get(e.b)!
        A[ia][m] -= e.g * e.h
      }
      if (ib >= 0) {
        A[ib][ib] += e.g
        if (ia >= 0) A[ib][ia] -= e.g
        else A[ib][m] += e.g * fixo.get(e.a)!
        A[ib][m] += e.g * e.h
      }
    }
    for (let c = 0; c < m; c++) {
      let piv = c
      for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r
      ;[A[c], A[piv]] = [A[piv], A[c]]
      const pc = A[c][c]
      if (Math.abs(pc) < 1e-12) continue
      for (let r = c + 1; r < m; r++) {
        const f = A[r][c] / pc
        if (!f) continue
        for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]
      }
    }
    const P = new Array<number>(n).fill(0)
    const sol = new Float64Array(m)
    for (let r = m - 1; r >= 0; r--) {
      let s = A[r][m]
      for (let k = r + 1; k < m; k++) s -= A[r][k] * sol[k]
      sol[r] = Math.abs(A[r][r]) < 1e-12 ? 0 : s / A[r][r]
    }
    for (let i = 0; i < n; i++) P[i] = fixo.has(i) ? fixo.get(i)! : sol[indice[i]]

    // Vazões
    const q = el.map((e) => e.g * (P[e.a] - P[e.b] + e.h))
    this.vazaoLigacao.clear()
    this.vazaoPeca.clear()
    el.forEach((e, k) => {
      if (e.lig) this.vazaoLigacao.set(e.lig, q[k])
      else if (e.peca && !e.casco) this.vazaoPeca.set(e.peca, q[k])
      else if (e.peca && e.casco) this.vazaoPeca.set(`${e.peca}:casco`, q[k])
    })

    // Temperatura e fração de vapor por mistura nos nós (algumas varreduras bastam)
    const T = this.no.size === n && this.T.length === n ? this.T.slice() : new Array<number>(n).fill(T_AMBIENTE)
    const V = this.no.size === n && this.V.length === n ? this.V.slice() : new Array<number>(n).fill(0)
    for (const [i, t] of tFixa) T[i] = t
    for (const [i, v] of vFixo) V[i] = v
    const trocadorDe = new Map<number, string>()
    for (const e of el) if (e.peca && !e.casco && buscar(d, e.peca)?.tipo === 'trocador') trocadorDe.set(e.b, e.peca)
    for (let it = 0; it < 8; it++) {
      const somaQ = new Array<number>(n).fill(0)
      const somaT = new Array<number>(n).fill(0)
      const somaV = new Array<number>(n).fill(0)
      el.forEach((e, k) => {
        const f = q[k]
        const [de, para] = f >= 0 ? [e.a, e.b] : [e.b, e.a]
        const vaz = Math.abs(f)
        if (vaz < 1e-6) return
        const tTroc = trocadorDe.get(e.b)
        const tSrc = tTroc && f >= 0 ? (this.tempTrocador.get(tTroc) ?? T[de]) : T[de]
        somaQ[para] += vaz
        somaT[para] += vaz * tSrc
        somaV[para] += vaz * (e.casco ? 0 : V[de])
      })
      for (let i = 0; i < n; i++) {
        if (tFixa.has(i)) continue
        if (somaQ[i] > 1e-6) {
          T[i] = somaT[i] / somaQ[i]
          V[i] = somaV[i] / somaQ[i]
        }
      }
    }
    this.P = P
    this.T = T
    this.V = V
    this.no = no
    this.vaporLigacao.clear()
    for (const e of el) if (e.lig) this.vaporLigacao.set(e.lig, V[(this.vazaoLigacao.get(e.lig) ?? 0) >= 0 ? e.a : e.b])
  }

  private noDe(peca: string, porta: string) {
    return this.no.get(`${peca}:${porta}`)
  }

  private somaLigacoes(d: Diagrama, peca: string, porta: string, lado: 'de' | 'para') {
    let s = 0
    for (const l of d.ligacoes) {
      if (l.tipo !== 'processo') continue
      if (lado === 'de' && l.de === peca && l.portaDe === porta) s += this.vazaoLigacao.get(l.id) ?? 0
      if (lado === 'para' && l.para === peca && l.portaPara === porta) s += this.vazaoLigacao.get(l.id) ?? 0
    }
    return s
  }

  private processos(d: Diagrama, dt: number) {
    for (const p of d.pecas) {
      if (p.tipo === 'tanque') {
        const qin = this.somaLigacoes(d, p.id, 'in', 'para')
        const qout = this.somaLigacoes(d, p.id, 'out', 'de')
        const nivel = Math.min(100, Math.max(0, (this.nivel.get(p.id) ?? 0) + (qin - qout) * K_TANQUE * dt))
        this.nivel.set(p.id, nivel)
        const iIn = this.noDe(p.id, 'in')
        const tIn = iIn !== undefined ? this.T[iIn] : T_AMBIENTE
        const tAtual = this.tempTanque.get(p.id) ?? T_AMBIENTE
        if (qin > 1e-3) this.tempTanque.set(p.id, tAtual + ((tIn - tAtual) * qin * dt) / (Math.max(nivel, 5) * 20))
      }
      if (p.tipo === 'trocador') {
        const qt = Math.max(0, this.vazaoPeca.get(p.id) ?? 0)
        const qc = Math.max(0, this.vazaoPeca.get(`${p.id}:casco`) ?? 0)
        const iIn = this.noDe(p.id, 'in')
        const iC = this.noDe(p.id, 'casco-in')
        const tIn = iIn !== undefined ? this.T[iIn] : T_AMBIENTE
        const tC = iC !== undefined && qc > 1e-3 ? this.T[iC] : tIn
        const ef = 1 - Math.exp((-K_TROCADOR * qc) / Math.max(qt, 1))
        const alvo = tIn + (tC - tIn) * ef
        const atual = this.tempTrocador.get(p.id) ?? T_AMBIENTE
        this.tempTrocador.set(p.id, atual + (alvo - atual) * Math.min(1, dt / TAU_TROCADOR))
      }
    }
  }

  /** Valor "verdadeiro" da variável na peça, em unidade de engenharia (NaN se não faz sentido). */
  valorReal(d: Diagrama, peca: Peca, v: Variavel): number {
    const P = (porta: string) => {
      const i = this.noDe(peca.id, porta)
      return i === undefined ? NaN : this.P[i]
    }
    const T = (porta: string) => {
      const i = this.noDe(peca.id, porta)
      return i === undefined ? NaN : this.T[i]
    }
    switch (v) {
      case 'L':
        return peca.tipo === 'tanque' ? (this.nivel.get(peca.id) ?? 0) : NaN
      case 'F':
        if (peca.tipo === 'entrada') return Math.abs(this.somaLigacoes(d, peca.id, 'out', 'de'))
        if (peca.tipo === 'saida') return Math.abs(this.somaLigacoes(d, peca.id, 'in', 'para'))
        if (peca.tipo === 'tanque') return NaN
        return Math.abs(this.vazaoPeca.get(peca.id) ?? 0)
      case 'P':
        if (peca.tipo === 'entrada') return peca.pressao ?? 6
        if (peca.tipo === 'saida') return 0
        if (peca.tipo === 'tanque') return ((this.nivel.get(peca.id) ?? 0) / 100) * H_TANQUE
        if (peca.tipo === 'bomba') return P('out')
        return P('in')
      case 'T':
        if (peca.tipo === 'entrada') return peca.temperatura ?? 30
        if (peca.tipo === 'saida') return T('in')
        if (peca.tipo === 'tanque') return this.tempTanque.get(peca.id) ?? T_AMBIENTE
        if (peca.tipo === 'trocador') return this.tempTrocador.get(peca.id) ?? T_AMBIENTE
        return T('out')
    }
  }

  private medir(d: Diagrama, dt: number) {
    for (const p of d.pecas) {
      if (p.tipo !== 'transmissor' || !p.variavel) continue
      const v = p.variavel
      const alvo = medidoPor(d, p)
      const real = alvo ? this.valorReal(d, alvo, v) : NaN
      const f = FAIXA[v]
      const ruido = (Math.random() - 0.5) * (f.max - f.min) * RUIDO[v]
      const tag = textoTag(d, p)
      if (protocoloDe(p) === 'ff') {
        this.dispositivo.delete(p.id)
        this.ma.set(p.id, NaN)
        const { seg, tag: pd } = this.inst.equipamentoFF(p, tag)
        this.tagFF.set(p.id, pd)
        if (!Number.isFinite(real)) {
          this.medida.set(p.id, NaN)
          this.qualidade.set(p.id, 'Bad')
          continue
        }
        seg.entradas![pd] = real + ruido
        const ai = bloco(equipamento(seg, pd), 'ai')
        // Primeira leitura: o AI já começa no valor do processo (o filtro PV_FTIME faz o papel do amortecimento)
        if (!this.iniciado.has(p.id)) {
          this.iniciado.add(p.id)
          ai.p.OUT = real
        }
        passoAi(seg, pd, dt)
        const st = statusSaidaAi(seg, pd)
        this.qualidade.set(p.id, st.qualidade)
        this.medida.set(p.id, st.qualidade === 'Bad' ? NaN : Number(ai.p.OUT))
        continue
      }
      this.tagFF.delete(p.id)
      const dev = this.inst.transmissor(p, tag)
      this.dispositivo.set(p.id, dev)
      if (!Number.isFinite(real)) {
        this.medida.set(p.id, NaN)
        this.ma.set(p.id, NaN)
        this.qualidade.set(p.id, 'Bad')
        continue
      }
      // O sensor vê o processo com ruído; o amortecimento (PV_Damp) do transmissor filtra
      const entrada = paraBase(v, real + ruido)
      if (!this.iniciado.has(p.id)) {
        this.iniciado.add(p.id)
        dev.pressaoKpa = paraBase(v, real)
      } else dev.pressaoKpa += (entrada - dev.pressaoKpa) * Math.min(1, dt / Math.max(0.05, dev.amortecimento))
      const ma = correnteMalha(dev, this.inst.fisico(p.id))
      const sd = leituraSdcd(ma, v)
      this.ma.set(p.id, ma)
      this.medida.set(p.id, sd.valor)
      this.qualidade.set(p.id, sd.qualidade)
    }
  }

  /** O fio do transmissor tem sinal (corrente na malha 4–20 mA ou equipamento FF publicando) */
  sinalVivo(id: string) {
    if (this.tagFF.has(id)) return this.qualidade.get(id) !== undefined && Number.isFinite(this.medida.get(id) ?? NaN)
    return (this.ma.get(id) ?? 0) > 1
  }

  /** Faixa do controlador (vinda do transmissor da PV). */
  faixaDe(d: Diagrama, peca: Peca) {
    const tx = ligadoEm(d, peca.id, 'pv')
    return tx?.tipo === 'transmissor' && tx.variavel ? FAIXA[tx.variavel] : undefined
  }

  private controlar(d: Diagrama, dt: number) {
    for (const p of d.pecas) {
      if (p.tipo !== 'controlador') continue
      const e = this.estadoCtrl(p)
      const tx = ligadoEm(d, p.id, 'pv')
      const faixa = this.faixaDe(d, p)
      const medida = tx ? this.medida.get(tx.id) : undefined
      const pv = faixa && medida !== undefined && Number.isFinite(medida) ? ((medida - faixa.min) / (faixa.max - faixa.min)) * 100 : NaN
      const mestre = ligadoEm(d, p.id, 'sp')
      e.remoto = !!mestre && p.auto !== false
      if (mestre) e.sp = this.ctrl.get(mestre.id)?.mv ?? e.sp
      else if (faixa) e.sp = (((p.sp ?? 50) - faixa.min) / (faixa.max - faixa.min)) * 100
      e.pv = pv
      const kp = p.kp ?? 1
      const ti = Math.max(0.1, p.ti ?? 10)
      const td = p.td ?? 0
      const sinal = p.acao === 'direta' ? -1 : 1
      const erro = Number.isFinite(pv) ? sinal * (e.sp - pv) : 0
      if (p.auto !== false && Number.isFinite(pv)) {
        const dpv = Number.isFinite(e.pvAnterior) ? (pv - e.pvAnterior) / dt : 0
        const termoD = -sinal * kp * td * dpv
        const tentativa = e.integral + (kp * erro * dt) / ti
        const saida = kp * erro + tentativa + termoD
        if ((saida <= 100 && saida >= 0) || (saida > 100 && erro < 0) || (saida < 0 && erro > 0)) e.integral = tentativa
        e.integral = Math.min(110, Math.max(-10, e.integral))
        e.mv = Math.min(100, Math.max(0, kp * erro + e.integral + termoD))
      } else if (p.auto === false) {
        e.mv = p.mvManual ?? 50
        e.integral = e.mv - kp * erro
      }
      e.pvAnterior = pv
      // Saída saturada com erro grande: provável ação invertida ou válvula sem efeito
      const saturado = p.auto !== false && Number.isFinite(pv) && (e.mv <= 0.01 || e.mv >= 99.99) && Math.abs(e.sp - pv) > 8
      if (!saturado) e.saturadoDesde = null
      else if (e.saturadoDesde === null) e.saturadoDesde = this.t
      if (this.t >= e.proximaAmostra) {
        e.proximaAmostra = this.t + AMOSTRA
        e.historico.push({ t: this.t, pv, sp: e.sp, mv: e.mv })
        while (e.historico.length && e.historico[0].t < this.t - JANELA) e.historico.shift()
      }
    }
  }

  alertas(d: Diagrama, nomeDe: (p: Peca) => string): Alerta[] {
    const r: Alerta[] = []
    for (const p of d.pecas) {
      if (p.tipo === 'tanque') {
        const n = this.nivel.get(p.id) ?? 0
        if (n >= 99.5) r.push({ peca: p.id, texto: `${nomeDe(p)} transbordando!`, nivel: 'perigo' })
        else if (n >= 90) r.push({ peca: p.id, texto: `Nível muito alto em ${nomeDe(p)}`, nivel: 'aviso' })
        else if (n <= 0.5) r.push({ peca: p.id, texto: `${nomeDe(p)} vazio`, nivel: 'aviso' })
      }
      if (p.tipo === 'controlador') {
        const e = this.ctrl.get(p.id)
        if (e?.saturadoDesde !== null && e && this.t - e.saturadoDesde > 12)
          r.push({
            peca: p.id,
            texto: `${nomeDe(p)} está com a saída travada em ${e.mv > 50 ? '100' : '0'}% e o erro não diminui. Confira a ação (direta ou reversa) e se a válvula consegue corrigir a variável.`,
            nivel: 'aviso',
          })
      }
      if (p.tipo === 'transmissor' && this.qualidade.get(p.id) === 'Bad' && (this.ma.has(p.id) || this.tagFF.has(p.id))) {
        const ma = this.ma.get(p.id) ?? NaN
        const alvo = medidoPor(d, p)
        if (alvo && Number.isFinite(this.valorReal(d, alvo, p.variavel!))) {
          const sinal = Number.isFinite(ma) ? `sinal em ${ma.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mA` : 'status Bad no barramento'
          r.push({ peca: p.id, texto: `${nomeDe(p)}: ${sinal}. O SDCD marcou a medição como ruim (BAD).`, nivel: 'perigo' })
        }
      }
      if (p.tipo === 'controlador') {
        const tx = ligadoEm(d, p.id, 'pv')
        const e = this.ctrl.get(p.id)
        if (tx?.tipo === 'transmissor' && e && p.auto !== false && this.qualidade.get(tx.id) === 'Bad' && (this.ma.has(tx.id) || this.tagFF.has(tx.id)))
          r.push({ peca: p.id, texto: `${nomeDe(p)} segurou a saída em ${Math.round(e.mv)}%: a PV está ruim e o controle não age.`, nivel: 'aviso' })
      }
      if (p.tipo === 'valvula-controle' && this.falhaAr.has(p.id))
        r.push({ peca: p.id, texto: `${nomeDe(p)} sem ar: foi para a posição de falha (${p.falha === 'abre' ? 'aberta' : 'fechada'}).`, nivel: 'perigo' })
    }
    return r
  }
}
