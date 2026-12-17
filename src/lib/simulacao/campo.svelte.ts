// Instrumentação de campo da planta aberta no editor, reativa: os transmissores HART, o segmento FF,
// o estado físico das malhas e o defeito em treino. O motor escreve aqui a cada passo; o comunicador
// e os painéis leem e configuram os mesmos objetos, então uma mudança no comunicador vale na malha na hora.
import type { SegmentoFF } from '../comunicadores/ff'
import type { DispositivoHart } from '../comunicadores/hart'
import { buscar } from './diagrama'
import { aplicarDefeito, corrigirNoCampo, defeito, defeitoResolvido, defeitosPara, desfazerDefeito, type AlvoDefeito, type DefeitoId } from './defeitos'
import { criarTransmissorHart, garantirFF, GRANDEZA, protocoloDe, type Fisico, type Instrumentacao } from './instrumentos'
import type { Diagrama, Peca } from './tipos'

export interface DefeitoAtivo {
  id: DefeitoId
  /** Transmissor com o defeito */
  tx: string
  /** Sorteado (o técnico não sabe qual é) ou escolhido para treinar */
  sorteado: boolean
  diagnosticado: boolean
  /** Diagnósticos errados já tentados */
  erros: DefeitoId[]
  /** Pediu para ver a resposta sem acertar */
  desistiu: boolean
  resolvido: boolean
}

const NORMAL: Fisico = Object.freeze({ cabo: false, resistor: false })

export class CampoMalha implements Instrumentacao {
  hart = $state<Record<string, DispositivoHart>>({})
  seg = $state<SegmentoFF>({ equipamentos: [], pressaoKpa: 0, tempo: 0, ventilado: false, entradas: {} })
  tagFF = $state<Record<string, string>>({})
  fis = $state<Record<string, Fisico>>({})
  defeito = $state<DefeitoAtivo | null>(null)

  transmissor(p: Peca, tag: string): DispositivoHart {
    const v = p.variavel ?? 'F'
    const atual = this.hart[p.id]
    if (!atual || atual.grandeza !== GRANDEZA[v]) this.hart[p.id] = criarTransmissorHart(v, tag)
    return this.hart[p.id]
  }

  equipamentoFF(p: Peca, tag: string) {
    return garantirFF(this.seg, this.tagFF, p, tag)
  }

  fisico(id: string): Fisico {
    if (!this.fis[id]) this.fis[id] = { cabo: false, resistor: false }
    return this.fis[id]
  }

  /** Leitura sem criar nada (para usar dentro de $derived) */
  fisicoDe(id: string): Fisico {
    return this.fis[id] ?? NORMAL
  }

  private alvo(d: Diagrama, tx: string): AlvoDefeito | undefined {
    const p = buscar(d, tx)
    if (!p?.variavel) return undefined
    return { variavel: p.variavel, dev: this.hart[tx], seg: this.seg, tagFF: this.tagFF[tx], fisico: this.fisico(tx) }
  }

  /** Põe um defeito no transmissor (sorteado entre os que fazem sentido, ou o escolhido). O motor já precisa ter rodado. */
  injetar(d: Diagrama, tx: string, id?: DefeitoId, sorteio = Math.random): boolean {
    const p = buscar(d, tx)
    if (!p?.variavel) return false
    const protocolo = protocoloDe(p)
    if (protocolo === 'hart' ? !this.hart[tx] : !this.tagFF[tx]) return false
    this.encerrar(d)
    const lista = defeitosPara(protocolo, p.variavel)
    const escolhido = id ?? lista[Math.floor(sorteio() * lista.length)].id
    const a = this.alvo(d, tx)!
    aplicarDefeito(escolhido, a, sorteio)
    this.defeito = { id: escolhido, tx, sorteado: !id, diagnosticado: !!id, erros: [], desistiu: false, resolvido: false }
    return true
  }

  /** Resposta do técnico. true se acertou. */
  diagnosticar(resposta: DefeitoId): boolean {
    const x = this.defeito
    if (!x || x.diagnosticado) return !!x && x.id === resposta
    if (resposta === x.id) {
      x.diagnosticado = true
      return true
    }
    if (!x.erros.includes(resposta)) x.erros.push(resposta)
    return false
  }

  /** Mostra a resposta sem o técnico ter acertado */
  desistir() {
    const x = this.defeito
    if (!x || x.diagnosticado) return
    x.desistiu = true
    x.diagnosticado = true
  }

  /** Botão de campo (trocar sensor, refazer emenda, tirar jumper) */
  corrigirNoCampo(d: Diagrama) {
    const x = this.defeito
    const a = x && this.alvo(d, x.tx)
    if (!x || !a || !defeito(x.id).noCampo) return
    corrigirNoCampo(x.id, a)
    this.verificar(d)
  }

  /** Confere se a malha já voltou ao normal (chamado a cada quadro da simulação) */
  verificar(d: Diagrama) {
    const x = this.defeito
    if (!x || x.resolvido) return
    const a = this.alvo(d, x.tx)
    if (!a) {
      this.defeito = null
      return
    }
    if ((a.dev || a.tagFF) && defeitoResolvido(x.id, a)) x.resolvido = true
  }

  /** Volta o transmissor ao padrão de fábrica (configuração e ligação), como trocar por um novo do almoxarifado */
  restaurar(d: Diagrama, tx: string) {
    if (this.defeito?.tx === tx) this.encerrar(d)
    delete this.hart[tx]
    delete this.fis[tx]
    const pd = this.tagFF[tx]
    if (pd) {
      const i = this.seg.equipamentos.findIndex((e) => e.tag === pd)
      if (i >= 0) this.seg.equipamentos.splice(i, 1)
      delete this.tagFF[tx]
    }
  }

  /** Tira o defeito (se ainda estiver lá) e esquece o treino */
  encerrar(d: Diagrama) {
    const x = this.defeito
    if (!x) return
    const a = this.alvo(d, x.tx)
    if (a && !x.resolvido) {
      try {
        desfazerDefeito(x.id, a)
      } catch {
        // transmissor trocado de protocolo no meio do treino: nada a desfazer
      }
    }
    this.defeito = null
  }
}
