// Estado de uma bancada de simulação: o comunicador, a ligação das garras, o transmissor HART,
// o segmento FF e o processo. As telas leem daqui; o relógio (tick) faz o processo andar.
import { criarSegmento, passoSegmento, type SegmentoFF } from './ff'
import { criarHart, pvKpa, validarRange, type DispositivoHart } from './hart'
import { avaliarLigacao, CENARIOS, pontosDoCenario, type Aparelho, type Borne, type Cenario, type Ponto, type Protocolo, type Resultado } from './ligacao'
import type { Idioma, Txt } from './menus'

export type ModoPressao = 'processo' | 'ventilado' | 'bomba'

export class Simulacao {
  readonly aparelho: Aparelho
  idioma = $state<Idioma>('en')
  ligado = $state(false)

  // Ligação física
  cenario = $state<Cenario>('campo')
  ponto = $state<Ponto>('tx')
  borne = $state<Borne>('hart')
  resistorKit = $state(false)
  resistorInterno = $state(false)
  trexAlimenta = $state(false)
  invertido = $state(false)

  // Processo
  hart = $state<DispositivoHart>(criarHart())
  seg = $state<SegmentoFF>(criarSegmento())
  pressaoModo = $state<ModoPressao>('processo')
  pressaoBomba = $state(200)
  /** Pressão de processo do PT-101 (kPa), com ruído */
  private base = 100
  tempo = $state(0)

  /** Protocolo com comunicação estabelecida (null = desconectado) */
  conexao = $state<Protocolo | null>(null)
  /** Equipamento FF aberto no comunicador */
  equipamentoFF = $state('PT-201')
  /** Conta as transações no cabo (a animação dos pacotes segue este número) */
  trafego = $state(0)
  /** O que o usuário já fez (para as missões) */
  eventos = $state<string[]>([])
  /** Aviso quando a comunicação cai porque a ligação mudou */
  quedas = $state(0)
  /** Série curta da PV para a tela de tendência */
  historico = $state<number[]>([])

  /** Malha da aba Simulações: o processo vem de fora (o motor da planta) e o relógio daqui não o move */
  readonly fonteExterna: boolean
  /** Malha da aba Simulações: resistência do cartão do SDCD e cabo interrompido (defeitos) */
  rCartao = $state(250)
  semCorrente = $state(false)

  constructor(aparelho: Aparelho, opcoes: { fonteExterna?: boolean } = {}) {
    this.aparelho = aparelho
    this.fonteExterna = opcoes.fonteExterna ?? false
  }

  /** Malha ligada ao SDCD em operação: o comunicador avisa para tirar de automático antes de mexer na saída */
  get malhaEmOperacao(): boolean {
    return this.cenario === 'campo' || this.cenario === 'malha'
  }

  get protocoloCenario(): Protocolo {
    return CENARIOS[this.cenario].protocolo
  }

  get resultado(): Resultado {
    return avaliarLigacao({
      aparelho: this.aparelho,
      cenario: this.cenario,
      ponto: this.ponto,
      borne: this.borne,
      resistorKit: this.resistorKit,
      resistorInterno: this.resistorInterno,
      invertido: this.invertido,
      rCartao: this.rCartao,
      semCorrente: this.semCorrente,
    })
  }

  trocarCenario(c: Cenario) {
    this.cenario = c
    const pontos = pontosDoCenario(c, this.resistorKit)
    if (!pontos.includes(this.ponto)) this.ponto = pontos[0]
    // Garras voltam para os bornes do protocolo do cenário (o usuário pode trocar de novo)
    if (CENARIOS[c].protocolo === 'ff' && (this.borne === 'hart' || this.borne === 'hart-pwr')) this.borne = 'ff'
    if (CENARIOS[c].protocolo === 'hart' && (this.borne === 'ff' || this.borne === 'ff-pwr')) this.borne = 'hart'
    this.verificarConexao()
  }

  /** Chamado quando a ligação física muda: se a comunicação deixou de ser possível, cai */
  verificarConexao() {
    if (!this.conexao) return
    const r = this.resultado
    if (!r.ok || r.protocolo !== this.conexao) {
      this.conexao = null
      this.quedas++
    }
  }

  /** Validação do conjunto enviado ao transmissor HART (o range é conferido junto) */
  validarEnvio(): Txt | undefined {
    if (this.conexao !== 'hart') return undefined
    const erro = validarRange(this.hart, this.hart.lrvKpa, this.hart.urvKpa)
    return erro ? { en: `Error: ${erro.en}`, pt: `Erro: ${erro.pt}` } : undefined
  }

  /** Depois de um envio bem-sucedido: marca as missões cumpridas */
  aoEnviar(ids: string[]) {
    if (ids.some((i) => i === 'lrv' || i === 'urv') && Math.abs(this.hart.lrvKpa) < 1e-6 && Math.abs(this.hart.urvKpa - 200) < 1e-6) this.evento('range')
    if (ids.length) this.evento('enviou')
  }

  evento(nome: string) {
    if (!this.eventos.includes(nome)) this.eventos = [...this.eventos, nome]
  }

  transacao(n = 1) {
    if (this.conexao) this.trafego += n
  }

  get pressaoSensorFF(): boolean {
    return this.pressaoModo === 'ventilado'
  }

  /** Um passo do relógio da bancada */
  tick(dt: number) {
    this.tempo += dt
    if (this.fonteExterna) {
      this.amostrar(dt)
      return
    }
    // PT-101 (HART)
    const ruido = 0.35 * Math.sin(this.tempo * 2.3) + 0.2 * Math.sin(this.tempo * 5.1 + 1)
    const alvo =
      this.pressaoModo === 'ventilado' ? 0 : this.pressaoModo === 'bomba' ? this.pressaoBomba : this.base + 6 * Math.sin(this.tempo / 7) + ruido
    // Amortecimento do transmissor (PV_Damp) suaviza a leitura
    const tau = Math.max(0.05, this.hart.amortecimento)
    this.hart.pressaoKpa += (alvo - this.hart.pressaoKpa) * Math.min(1, dt / tau)
    // Segmento FF
    this.seg.ventilado = this.pressaoModo === 'ventilado'
    passoSegmento(this.seg, dt)
    this.amostrar(dt)
  }

  /** Tendência (uma amostra a cada ~0,5 s) e a consulta contínua do comunicador online */
  private amostrar(dt: number) {
    if (Math.floor(this.tempo * 2) === Math.floor((this.tempo - dt) * 2)) return
    const pv = this.fonteExterna ? pvKpa(this.hart) : this.hart.pressaoKpa
    if (Number.isFinite(pv)) {
      const h = this.historico.length > 80 ? this.historico.slice(-80) : this.historico.slice()
      h.push(pv)
      this.historico = h
    }
    this.transacao()
  }
}
