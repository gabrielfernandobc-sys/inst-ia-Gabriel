// Navegação nos menus de um comunicador: pilha de telas, item selecionado, edição de valores,
// alterações pendentes (o SEND do 475) e métodos passo a passo. As teclas de cada aparelho chamam estes comandos.
import { lerNumero, num, t, tx, type Edicao, type FimMetodo, type Gen, type No, type NoMenu, type NoMetodo, type NoPainel, type NoValor, type TelaMetodo, type Txt } from './menus'
import type { Simulacao } from './simulacao.svelte'

export type Quadro =
  | { tipo: 'menu'; no: NoMenu; sel: number }
  | { tipo: 'valor'; no: NoValor }
  | { tipo: 'edicao'; no: NoValor; texto: string; sel: number; limpo: boolean }
  | { tipo: 'metodo'; no: NoMetodo; gen: Gen; tela: TelaMetodo; texto: string; sel: number; limpo: boolean }
  | { tipo: 'painel'; no: NoPainel; sel: number }

export interface Pendente {
  no: NoValor
  valor: number | string
}

export interface Popup {
  texto: Txt
  erro?: boolean
  /** Ação a fazer quando o usuário confirma (ex.: enviar depois do aviso da malha) */
  aoConfirmar?: () => void
  cancelavel?: boolean
}

export class Navegador {
  pilha = $state.raw<Quadro[]>([])
  popup = $state.raw<Popup | null>(null)
  pendentes = $state.raw<Pendente[]>([])
  private sim: Simulacao

  constructor(sim: Simulacao) {
    this.sim = sim
  }

  get topo(): Quadro | undefined {
    return this.pilha[this.pilha.length - 1]
  }

  /** Itens visíveis de um menu */
  itens(no: NoMenu): No[] {
    return no.itens(this.sim).filter((n) => !n.visivel || n.visivel(this.sim))
  }

  /** Nó em destaque agora (para o painel de explicação) */
  get emFoco(): No | undefined {
    const q = this.topo
    if (!q) return undefined
    if (q.tipo === 'menu') return this.itens(q.no)[q.sel] ?? q.no
    if (q.tipo === 'painel' && q.no.atalhos) return q.no.atalhos(this.sim)[q.sel] ?? q.no
    return q.no
  }

  private trocarTopo(q: Quadro) {
    this.pilha = [...this.pilha.slice(0, -1), q]
  }

  private empilhar(q: Quadro) {
    this.pilha = [...this.pilha, q]
  }

  reiniciar(no?: No) {
    this.pilha = []
    this.popup = null
    if (no) this.abrir(no)
  }

  /** Volta até o primeiro quadro (a raiz do protocolo) */
  inicio() {
    if (this.pilha.length) this.pilha = [this.pilha[0]]
    this.popup = null
  }

  abrir(no: No) {
    this.sim.transacao()
    no.aoAbrir?.(this.sim)
    switch (no.tipo) {
      case 'menu':
        this.empilhar({ tipo: 'menu', no, sel: 0 })
        break
      case 'painel':
        this.empilhar({ tipo: 'painel', no, sel: 0 })
        break
      case 'valor':
        if (no.editar) this.empilhar(this.quadroEdicao(no, no.editar))
        else this.empilhar({ tipo: 'valor', no })
        break
      case 'metodo':
        this.iniciarMetodo(no)
        break
    }
  }

  private quadroEdicao(no: NoValor, e: Edicao): Quadro {
    const pend = this.pendentes.find((p) => p.no.id === no.id)
    if (e.tipo === 'lista') {
      const atual = pend ? Number(pend.valor) : e.get(this.sim)
      return { tipo: 'edicao', no, texto: '', sel: atual, limpo: false }
    }
    if (e.tipo === 'numero') {
      const v = pend ? Number(pend.valor) : e.get(this.sim)
      return { tipo: 'edicao', no, texto: String(Number(v.toFixed(e.casas ?? 2))), sel: 0, limpo: false }
    }
    return { tipo: 'edicao', no, texto: pend ? String(pend.valor) : e.get(this.sim), sel: 0, limpo: false }
  }

  voltar() {
    if (this.popup) {
      this.fecharPopup(false)
      return
    }
    const q = this.topo
    if (!q) return
    if (q.tipo === 'metodo') {
      this.responder('abort')
      return
    }
    if (this.pilha.length > 1) this.pilha = this.pilha.slice(0, -1)
  }

  mover(d: number) {
    const q = this.topo
    if (!q || this.popup) return
    if (q.tipo === 'menu') {
      const n = this.itens(q.no).length
      if (n) this.trocarTopo({ ...q, sel: (q.sel + d + n) % n })
    } else if (q.tipo === 'painel' && q.no.atalhos) {
      const n = q.no.atalhos(this.sim).length
      if (n) this.trocarTopo({ ...q, sel: (q.sel + d + n) % n })
    } else if (q.tipo === 'edicao' && q.no.editar?.tipo === 'lista') {
      const n = q.no.editar.opcoes(this.sim).length
      this.trocarTopo({ ...q, sel: (q.sel + d + n) % n })
    } else if (q.tipo === 'metodo' && q.tela.tipo === 'escolha') {
      const n = q.tela.opcoes.length
      this.trocarTopo({ ...q, sel: (q.sel + d + n) % n })
    }
  }

  /** Seleciona (Enter / seta para a direita / ✓) */
  selecionar() {
    if (this.popup) {
      this.fecharPopup(true)
      return
    }
    const q = this.topo
    if (!q) return
    if (q.tipo === 'menu') {
      const item = this.itens(q.no)[q.sel]
      if (item) this.abrir(item)
    } else if (q.tipo === 'painel' && q.no.atalhos) {
      const item = q.no.atalhos(this.sim)[q.sel]
      if (item) this.abrir(item)
    } else if (q.tipo === 'edicao') {
      this.confirmarEdicao()
    } else if (q.tipo === 'metodo') {
      const tela = q.tela
      if (tela.tipo === 'escolha') this.responder(q.sel)
      else if (tela.tipo === 'numero') {
        const v = lerNumero(q.texto)
        if (!Number.isFinite(v)) {
          this.popup = { texto: t('Invalid number', 'Número inválido'), erro: true }
          return
        }
        this.responder(v)
      } else if (tela.tipo === 'info') this.responder('ok')
    } else if (q.tipo === 'valor') {
      this.voltar()
    }
  }

  /** Abre o item da posição i do menu atual (teclas rápidas 1–9 do 475, toque no Trex) */
  escolherItem(i: number) {
    const q = this.topo
    if (!q || this.popup) return
    if (q.tipo === 'menu') {
      const item = this.itens(q.no)[i]
      if (!item) return
      this.trocarTopo({ ...q, sel: i })
      this.abrir(item)
    } else if (q.tipo === 'painel' && q.no.atalhos) {
      const item = q.no.atalhos(this.sim)[i]
      if (item) this.abrir(item)
    } else if (q.tipo === 'edicao' && q.no.editar?.tipo === 'lista') {
      this.trocarTopo({ ...q, sel: i })
    } else if (q.tipo === 'metodo' && q.tela.tipo === 'escolha') {
      if (i < q.tela.opcoes.length) {
        this.trocarTopo({ ...q, sel: i })
        this.responder(i)
      }
    }
  }

  /** Tecla de caractere (dígito, ponto, sinal ou letra) */
  digitar(c: string) {
    const q = this.topo
    if (!q || this.popup) return
    if (q.tipo === 'menu' && /^[1-9]$/.test(c)) {
      this.escolherItem(Number(c) - 1)
      return
    }
    if (q.tipo === 'edicao' && q.no.editar && q.no.editar.tipo !== 'lista') {
      const max = q.no.editar.tipo === 'texto' ? q.no.editar.max : 12
      if (q.no.editar.tipo === 'numero' && !/^[0-9.,-]$/.test(c)) return
      const base = q.limpo ? q.texto : ''
      const texto = (base + c).slice(0, max)
      this.trocarTopo({ ...q, texto: q.no.editar.tipo === 'texto' ? texto.toUpperCase() : texto, limpo: true })
      return
    }
    if (q.tipo === 'metodo' && q.tela.tipo === 'numero' && /^[0-9.,-]$/.test(c)) {
      const base = q.limpo ? q.texto : ''
      this.trocarTopo({ ...q, texto: (base + c).slice(0, 12), limpo: true })
      return
    }
    if (q.tipo === 'metodo' && q.tela.tipo === 'escolha' && /^[1-9]$/.test(c)) this.escolherItem(Number(c) - 1)
  }

  apagar() {
    const q = this.topo
    if (!q) return
    if (q.tipo === 'edicao' || (q.tipo === 'metodo' && q.tela.tipo === 'numero')) {
      this.trocarTopo({ ...q, texto: q.texto.slice(0, -1), limpo: true } as Quadro)
    }
  }

  // ---------- Edição e envio ----------

  private confirmarEdicao() {
    const q = this.topo
    if (!q || q.tipo !== 'edicao' || !q.no.editar) return
    const e = q.no.editar
    let valor: number | string
    if (e.tipo === 'lista') valor = q.sel
    else if (e.tipo === 'numero') {
      const v = lerNumero(q.texto)
      if (!Number.isFinite(v)) {
        this.popup = { texto: t('Invalid number', 'Número inválido'), erro: true }
        return
      }
      if ((e.min !== undefined && v < e.min) || (e.max !== undefined && v > e.max)) {
        this.popup = {
          texto: t(`Value out of limits (${e.min ?? '−∞'} to ${e.max ?? '∞'})`, `Valor fora dos limites (${e.min ?? '−∞'} a ${e.max ?? '∞'})`),
          erro: true,
        }
        return
      }
      valor = v
    } else valor = q.texto.trim()

    this.pilha = this.pilha.slice(0, -1)
    if (e.imediato) {
      this.aplicar([{ no: q.no, valor }])
      return
    }
    // Igual ao valor do equipamento: nada a enviar
    const atual = e.get(this.sim)
    const outros = this.pendentes.filter((p) => p.no.id !== q.no.id)
    this.pendentes = atual === valor ? outros : [...outros, { no: q.no, valor }]
  }

  valorPendente(no: NoValor): Pendente | undefined {
    return this.pendentes.find((p) => p.no.id === no.id)
  }

  /** Texto do valor para mostrar na tela (o pendente, se houver, com a marca de não enviado) */
  textoDe(no: NoValor): { texto: string; pendente: boolean } {
    const p = this.valorPendente(no)
    if (!p || !no.editar) return { texto: no.ler(this.sim), pendente: false }
    const e = no.editar
    if (e.tipo === 'lista') return { texto: tx(e.opcoes(this.sim)[Number(p.valor)], this.sim.idioma), pendente: true }
    if (e.tipo === 'numero') return { texto: `${num(Number(p.valor), e.casas ?? 2, this.sim.idioma)} ${e.unidade?.(this.sim) ?? ''}`.trim(), pendente: true }
    return { texto: String(p.valor), pendente: true }
  }

  /** SEND: envia as alterações pendentes (com o aviso de malha quando mexe na saída) */
  enviar() {
    if (!this.pendentes.length) return
    const lista = this.pendentes
    const mexeSaida = lista.some((p) => p.no.editar && 'avisoMalha' in p.no.editar && p.no.editar.avisoMalha)
    const fazer = () => {
      this.pendentes = []
      this.aplicar(lista)
      // Enviado sem erro: o aparelho lembra de devolver a malha ao automático
      if (mexeSaida && this.sim.malhaEmOperacao && !this.popup) {
        this.popup = { texto: t('NOTE - Loop may be returned to automatic control', 'NOTA - A malha pode voltar para automático') }
      }
    }
    if (mexeSaida && this.sim.malhaEmOperacao) {
      this.popup = {
        texto: t('WARN - Loop should be removed from automatic control', 'AVISO - Tire a malha de automático antes de continuar'),
        aoConfirmar: fazer,
        cancelavel: true,
      }
    } else fazer()
  }

  private aplicar(lista: Pendente[]) {
    const erros: Txt[] = []
    const copia = $state.snapshot(this.sim.hart)
    for (const p of lista) {
      const e = p.no.editar!
      const r = e.tipo === 'texto' ? e.set(this.sim, String(p.valor)) : e.set(this.sim, Number(p.valor))
      if (r) erros.push(r)
    }
    // Validação do conjunto (range) no transmissor HART: se recusar, nada muda
    const erroHart = this.sim.validarEnvio()
    if (erroHart) {
      // Devolve campo a campo: na aba Simulações o objeto é compartilhado com a malha e não pode ser trocado
      Object.assign(this.sim.hart, copia)
      erros.push(erroHart)
    }
    this.sim.transacao(3)
    if (erros.length) {
      this.popup = {
        texto: { en: erros.map((x) => x.en).join('\n'), pt: erros.map((x) => x.pt).join('\n') },
        erro: true,
      }
    } else this.sim.aoEnviar(lista.map((p) => p.no.id))
  }

  descartarPendentes() {
    this.pendentes = []
  }

  fecharPopup(confirmou: boolean) {
    const p = this.popup
    this.popup = null
    if (confirmou && p?.aoConfirmar) p.aoConfirmar()
  }

  // ---------- Métodos ----------

  private iniciarMetodo(no: NoMetodo) {
    const gen = no.rodar(this.sim)
    this.passo(gen, no, undefined, true)
  }

  private passo(gen: Gen, no: NoMetodo, resposta: Parameters<Gen['next']>[0] | undefined, novo = false) {
    const r = gen.next(resposta as never)
    if (r.done) {
      if (!novo) this.pilha = this.pilha.slice(0, -1)
      this.terminar(r.value)
      return
    }
    const tela = r.value
    const q: Quadro = {
      tipo: 'metodo',
      no,
      gen,
      tela,
      texto: tela.tipo === 'numero' ? String(Number(tela.inicial.toFixed(tela.casas ?? 3))) : '',
      sel: 0,
      limpo: false,
    }
    if (novo) this.empilhar(q)
    else this.trocarTopo(q)
    if (tela.tipo === 'espera') {
      setTimeout(() => {
        const atual = this.topo
        if (atual && atual.tipo === 'metodo' && atual.gen === gen && atual.tela === tela) this.passo(gen, no, 'ok')
      }, tela.ms)
    }
  }

  private terminar(fim: FimMetodo) {
    if (!fim) return
    if ('raiz' in fim) this.reiniciar(fim.raiz)
    else if ('abrir' in fim) this.abrir(fim.abrir)
    else if ('voltarPara' in fim) {
      const i = this.pilha.findIndex((q) => q.no.id === fim.voltarPara)
      if (i >= 0) this.pilha = this.pilha.slice(0, i + 1)
    }
  }

  /** Pula a tela de espera atual (toque na tela; usado também nos testes) */
  pularEspera() {
    const q = this.topo
    if (q && q.tipo === 'metodo' && q.tela.tipo === 'espera') this.passo(q.gen, q.no, 'ok')
  }

  responder(r: 'ok' | 'abort' | number) {
    const q = this.topo
    if (!q || q.tipo !== 'metodo') return
    if (q.tela.tipo === 'espera' && r !== 'abort') return
    this.passo(q.gen, q.no, r)
  }
}
