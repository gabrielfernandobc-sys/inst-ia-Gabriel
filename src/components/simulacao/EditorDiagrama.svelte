<script lang="ts">
  // Editor de diagrama de processo com três modos: Montar (posicionar peças), Ligar (tubulação e fiação)
  // e Simular (a malha funcionando). Funciona com mouse e com toque (arrastar, pinça para zoom).
  import { onDestroy, onMount, tick as proximoQuadro, untrack } from 'svelte'
  import { bloco, equipamento, statusSaidaAi } from '../../lib/comunicadores/ff'
  import type { Aparelho } from '../../lib/comunicadores/ligacao'
  import { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { CATALOGO, FAIXA } from '../../lib/simulacao/catalogo'
  import {
    buscar,
    copiar,
    criarPeca,
    ligadoEm,
    ligar,
    nomeDe,
    removerLigacao,
    removerPeca,
    rota,
    tagDe,
    textoTag,
    variavelDe,
  } from '../../lib/simulacao/diagrama'
  import { lcdHart, protocoloDe } from '../../lib/simulacao/instrumentos'
  import { Motor, PASSO } from '../../lib/simulacao/motor'
  import type { Diagrama, Ligacao, MeioSinal, Peca, TipoPeca } from '../../lib/simulacao/tipos'
  import { validar, type Achado } from '../../lib/simulacao/validar'
  import Almoxarifado from './Almoxarifado.svelte'
  import ComunicadorMalha from './ComunicadorMalha.svelte'
  import type { Leitura } from './leitura'
  import LinhaDiagrama from './LinhaDiagrama.svelte'
  import PainelPeca from './PainelPeca.svelte'
  import SimboloPeca from './SimboloPeca.svelte'

  type Modo = 'montar' | 'ligar' | 'simular'

  let {
    inicial,
    aoMudar,
    marcadores = [],
    aoPassoSimulacao,
    aoReiniciarSimulacao,
  }: {
    inicial: Diagrama
    aoMudar?: (d: Diagrama) => void
    /** Círculos "?" onde o desafio espera uma peça. */
    marcadores?: { x: number; y: number; tipo?: TipoPeca }[]
    /** Chamado a cada quadro da simulação (desafios avaliam o objetivo aqui). */
    aoPassoSimulacao?: (d: Diagrama, motor: Motor, dt: number) => void
    aoReiniciarSimulacao?: () => void
  } = $props()

  let d = $state<Diagrama>(copiar(untrack(() => inicial)))
  let modo = $state<Modo>('montar')
  let selecao = $state<{ tipo: 'peca' | 'ligacao'; id: string } | null>(null)
  let origem = $state<string | null>(null)
  let aviso = $state<{ texto: string; tipo: 'ok' | 'erro' | 'info' } | null>(null)
  let achados = $state<Achado[] | null>(null)
  let desfazer = $state<string[]>([])

  // ---------- Vista (pan/zoom) ----------
  let svg = $state<SVGSVGElement>()
  let largura = $state(600)
  let altura = $state(420)
  let escala = $state(1)
  let ox = $state(0)
  let oy = $state(0)
  const viewBox = $derived(`${ox} ${oy} ${largura / escala} ${altura / escala}`)

  function paraMundo(cx: number, cy: number) {
    const r = svg!.getBoundingClientRect()
    return { x: (cx - r.left) / escala + ox, y: (cy - r.top) / escala + oy }
  }

  function enquadrar() {
    if (!d.pecas.length) {
      escala = Math.min(1, largura / 700)
      ox = 0
      oy = 0
      return
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const p of d.pecas) {
      const { w, h } = CATALOGO[p.tipo]
      x0 = Math.min(x0, p.x - w / 2 - 10)
      x1 = Math.max(x1, p.x + w / 2 + 10)
      y0 = Math.min(y0, p.y - h / 2 - 34)
      y1 = Math.max(y1, p.y + h / 2 + 34)
    }
    for (const pts of rotas.values())
      for (const [x, y] of pts) {
        x0 = Math.min(x0, x - 10); x1 = Math.max(x1, x + 10)
        y0 = Math.min(y0, y - 10); y1 = Math.max(y1, y + 10)
      }
    for (const m of marcadores) {
      x0 = Math.min(x0, m.x - 30); x1 = Math.max(x1, m.x + 30)
      y0 = Math.min(y0, m.y - 30); y1 = Math.max(y1, m.y + 30)
    }
    const margem = 16
    const ideal = Math.min((largura - margem * 2) / (x1 - x0), (altura - margem * 2) / (y1 - y0))
    // No celular o desenho inteiro ficaria ilegível: mantém um zoom mínimo e começa pela esquerda (arraste para ver o resto)
    escala = Math.max(0.62, Math.min(1.6, ideal))
    ox = ideal < escala ? x0 - margem / escala : (x0 + x1) / 2 - largura / escala / 2
    oy = (y0 + y1) / 2 - altura / escala / 2
  }

  function zoom(fator: number, cx = largura / 2, cy = altura / 2) {
    const nova = Math.max(0.3, Math.min(3, escala * fator))
    const wx = cx / escala + ox
    const wy = cy / escala + oy
    escala = nova
    ox = wx - cx / nova
    oy = wy - cy / nova
  }

  // ---------- Histórico (desfazer) ----------
  function registrar() {
    desfazer.push(JSON.stringify(d))
    if (desfazer.length > 40) desfazer.shift()
  }
  function voltar() {
    const ultimo = desfazer.pop()
    if (!ultimo) return
    const antigo = JSON.parse(ultimo) as Diagrama
    d.pecas = antigo.pecas
    d.ligacoes = antigo.ligacoes
    selecao = null
    origem = null
    achados = null
  }

  // Salva no aparelho a cada mudança (com pequeno atraso)
  let salvarTimer: ReturnType<typeof setTimeout> | undefined
  $effect(() => {
    const json = JSON.stringify(d)
    clearTimeout(salvarTimer)
    salvarTimer = setTimeout(() => aoMudar?.(JSON.parse(json)), 400)
  })

  // ---------- Avisos ----------
  let avisoTimer: ReturnType<typeof setTimeout> | undefined
  function avisar(texto: string, tipo: 'ok' | 'erro' | 'info' = 'info', ms = 5000) {
    aviso = { texto, tipo }
    clearTimeout(avisoTimer)
    if (ms) avisoTimer = setTimeout(() => (aviso = null), ms)
  }

  // ---------- Peças ----------
  function posicaoLivre(x: number, y: number) {
    const ocupado = (px: number, py: number) => d.pecas.some((p) => Math.abs(p.x - px) < 60 && Math.abs(p.y - py) < 60)
    for (let raio = 0; raio < 400; raio += 40) {
      for (let a = 0; a < 8; a++) {
        const px = x + raio * Math.cos((a * Math.PI) / 4)
        const py = y + raio * Math.sin((a * Math.PI) / 4)
        if (!ocupado(px, py)) return { x: px, y: py }
        if (raio === 0) break
      }
    }
    return { x, y }
  }

  function adicionar(tipo: TipoPeca, x?: number, y?: number) {
    if (modo === 'simular') mudarModo('montar')
    registrar()
    const centro = { x: ox + largura / escala / 2, y: oy + altura / escala / 2 }
    // No desafio, a peça vai direto para o "?" reservado a ela
    const marcador = marcadoresVisiveis.find((m) => m.tipo === tipo)
    const pos = x !== undefined && y !== undefined ? { x, y } : marcador ? { x: marcador.x, y: marcador.y } : posicaoLivre(centro.x, centro.y)
    const p = criarPeca(d, tipo, pos.x, pos.y)
    d.pecas.push(p)
    selecao = { tipo: 'peca', id: p.id }
    achados = null
    avisar(`${CATALOGO[tipo].rotulo} colocada. Arraste para posicionar e use "Ligar" para conectar.`, 'ok')
  }

  let fimArrasteNovo = 0
  function escolherDoAlmoxarifado(tipo: TipoPeca) {
    if (Date.now() - fimArrasteNovo < 400) return
    adicionar(tipo)
  }

  // Arrastar do almoxarifado (mouse)
  let fantasma = $state<{ tipo: TipoPeca; x: number; y: number } | null>(null)
  function arrastarNovo(tipo: TipoPeca, e: PointerEvent) {
    const x0 = e.clientX
    const y0 = e.clientY
    let moveu = false
    const mover = (ev: PointerEvent) => {
      if (!moveu && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) moveu = true
      if (moveu) fantasma = { tipo, x: ev.clientX, y: ev.clientY }
    }
    const soltar = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
      fantasma = null
      if (!moveu || !svg) return
      fimArrasteNovo = Date.now()
      const r = svg.getBoundingClientRect()
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
        const w = paraMundo(ev.clientX, ev.clientY)
        adicionar(tipo, w.x, w.y)
      }
    }
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
  }

  function apagarSelecao() {
    if (!selecao) return
    if (selecao.tipo === 'peca') {
      const p = buscar(d, selecao.id)
      if (!p || p.fixa) return avisar('Esta peça faz parte do desafio e não pode ser apagada.', 'erro')
      registrar()
      removerPeca(d, p.id)
    } else {
      const l = d.ligacoes.find((x) => x.id === selecao!.id)
      if (!l || l.fixa) return avisar('Esta ligação faz parte do desafio e não pode ser apagada.', 'erro')
      registrar()
      removerLigacao(d, l.id)
    }
    selecao = null
    achados = null
    reiniciarMotor()
  }

  // ---------- Gestos ----------
  type Alvo = { tipo: 'peca' | 'ligacao'; id: string } | null
  const ponteiros = new Map<number, { x: number; y: number }>()
  let gesto:
    | { tipo: 'peca'; id: string; dx: number; dy: number; x0: number; y0: number; moveu: boolean; alvo: Alvo }
    | { tipo: 'pan'; x0: number; y0: number; ox0: number; oy0: number; moveu: boolean; alvo: Alvo }
    | { tipo: 'pinca'; dist0: number; escala0: number; wx: number; wy: number }
    | null = null
  let arrastando = $state<string | null>(null)

  function iniciarPinca() {
    const [a, b] = [...ponteiros.values()]
    const r = svg!.getBoundingClientRect()
    const cx = (a.x + b.x) / 2 - r.left
    const cy = (a.y + b.y) / 2 - r.top
    gesto = { tipo: 'pinca', dist0: Math.hypot(a.x - b.x, a.y - b.y) || 1, escala0: escala, wx: cx / escala + ox, wy: cy / escala + oy }
    arrastando = null
  }

  function baixar(e: PointerEvent, alvo: Alvo) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.stopPropagation()
    svg?.setPointerCapture(e.pointerId)
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ponteiros.size === 2) return iniciarPinca()
    if (ponteiros.size > 2) return
    const peca = alvo?.tipo === 'peca' ? buscar(d, alvo.id) : undefined
    if (peca && modo === 'montar') {
      const w = paraMundo(e.clientX, e.clientY)
      gesto = { tipo: 'peca', id: peca.id, dx: w.x - peca.x, dy: w.y - peca.y, x0: e.clientX, y0: e.clientY, moveu: false, alvo }
    } else {
      gesto = { tipo: 'pan', x0: e.clientX, y0: e.clientY, ox0: ox, oy0: oy, moveu: false, alvo }
    }
  }

  function mover(e: PointerEvent) {
    if (!ponteiros.has(e.pointerId)) return
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (!gesto) return
    if (gesto.tipo === 'pinca') {
      if (ponteiros.size < 2) return
      const [a, b] = [...ponteiros.values()]
      const r = svg!.getBoundingClientRect()
      const cx = (a.x + b.x) / 2 - r.left
      const cy = (a.y + b.y) / 2 - r.top
      escala = Math.max(0.3, Math.min(3, (gesto.escala0 * Math.hypot(a.x - b.x, a.y - b.y)) / gesto.dist0))
      ox = gesto.wx - cx / escala
      oy = gesto.wy - cy / escala
      return
    }
    const distancia = Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0)
    if (gesto.tipo === 'peca') {
      if (!gesto.moveu && distancia > 5) {
        gesto.moveu = true
        registrar()
        arrastando = gesto.id
      }
      if (gesto.moveu) {
        const p = buscar(d, gesto.id)
        if (!p) return
        const w = paraMundo(e.clientX, e.clientY)
        p.x = Math.round((w.x - gesto.dx) / 10) * 10
        p.y = Math.round((w.y - gesto.dy) / 10) * 10
      }
    } else {
      if (!gesto.moveu && distancia > 6) gesto.moveu = true
      if (gesto.moveu) {
        ox = gesto.ox0 - (e.clientX - gesto.x0) / escala
        oy = gesto.oy0 - (e.clientY - gesto.y0) / escala
      }
    }
  }

  function soltar(e: PointerEvent) {
    if (!ponteiros.has(e.pointerId)) return
    ponteiros.delete(e.pointerId)
    if (gesto?.tipo === 'pinca') {
      if (ponteiros.size === 0) gesto = null
      return
    }
    if (gesto && !gesto.moveu && e.type === 'pointerup') tocar(gesto.alvo)
    if (gesto?.tipo === 'peca' && gesto.moveu) {
      const p = buscar(d, gesto.id)
      if (p) selecao = { tipo: 'peca', id: p.id }
    }
    gesto = null
    arrastando = null
  }

  function tocar(alvo: Alvo) {
    if (modo === 'ligar') {
      if (alvo?.tipo === 'peca') {
        if (!origem) {
          origem = alvo.id
          const p = buscar(d, alvo.id)!
          avisar(`De ${nomeDe(d, p)}: agora toque na peça de destino.`, 'info', 0)
          return
        }
        if (origem === alvo.id) {
          origem = null
          aviso = null
          return
        }
        const r = ligar(d, origem, alvo.id)
        if (r.ok) {
          registrar()
          d.ligacoes.push(r.ligacao)
          selecao = { tipo: 'ligacao', id: r.ligacao.id }
          achados = null
          avisar(r.mensagem, 'ok')
        } else {
          avisar(r.erro, 'erro', 9000)
        }
        origem = null
        return
      }
      if (alvo?.tipo === 'ligacao') {
        origem = null
        selecao = alvo
        return
      }
      origem = null
      selecao = null
      aviso = null
      return
    }
    selecao = alvo
  }

  function aoRolar(e: WheelEvent) {
    e.preventDefault()
    const r = svg!.getBoundingClientRect()
    zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top)
  }

  $effect(() => {
    const el = svg
    if (!el) return
    el.addEventListener('wheel', aoRolar, { passive: false })
    return () => el.removeEventListener('wheel', aoRolar)
  })

  function teclado(e: KeyboardEvent) {
    const alvo = e.target as HTMLElement
    if (alvo.closest('input, textarea, select')) return
    if ((e.key === 'Delete' || e.key === 'Backspace') && selecao && modo !== 'simular') {
      e.preventDefault()
      apagarSelecao()
    } else if (e.key === 'Escape') {
      origem = null
      selecao = null
      aviso = null
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      voltar()
    }
  }

  // ---------- Simulação ----------
  let motor = $state.raw<Motor | null>(null)
  let tick = $state(0)
  let rodando = $state(true)
  let velocidade = $state(2)
  let quadro = 0
  let ultimo = 0

  // Instrumentação de campo (transmissores HART/FF, cabos, defeitos): sobrevive a "Reiniciar", como na planta
  // real, onde reiniciar o processo não apaga a configuração dos transmissores.
  const campo = new CampoMalha()
  let comunicador = $state<{ tx: string | undefined; aparelho: Aparelho } | null>(null)
  let caixaComunicador = $state<HTMLElement>()

  function reiniciarMotor() {
    motor = modo === 'simular' ? new Motor(d, campo) : null
    aoReiniciarSimulacao?.()
  }

  const transmissores = $derived(d.pecas.filter((p) => p.tipo === 'transmissor' && p.variavel))

  /** Prende o comunicador num transmissor (o escolhido, o selecionado na planta ou o primeiro) */
  async function abrirComunicador(tx?: string) {
    if (modo !== 'simular') mudarModo('simular')
    const sel = selecao?.tipo === 'peca' ? buscar(d, selecao.id) : undefined
    const alvo = tx ?? (sel?.tipo === 'transmissor' && sel.variavel ? sel.id : comunicador?.tx ?? transmissores[0]?.id)
    comunicador = { tx: alvo, aparelho: comunicador?.aparelho ?? '475' }
    await proximoQuadro()
    caixaComunicador?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }

  function alternarComunicador() {
    if (comunicador) comunicador = null
    else void abrirComunicador()
  }

  function laco(agora: number) {
    if (motor && rodando) {
      const real = Math.min(0.1, (agora - (ultimo || agora)) / 1000)
      const n = Math.round((real * velocidade) / PASSO)
      for (let i = 0; i < n; i++) motor.passo(d)
      aoPassoSimulacao?.(d, motor, n * PASSO)
      tick++
    }
    ultimo = agora
    quadro = requestAnimationFrame(laco)
  }

  function mudarModo(m: Modo) {
    if (m === modo) return
    modo = m
    origem = null
    aviso = null
    if (m === 'simular') {
      achados = null
      rodando = true
      reiniciarMotor()
      const problemas = validar(d).filter((a) => a.nivel === 'erro')
      avisar(
        problemas.length
          ? `Simulando, mas há ${problemas.length} problema(s) no diagrama. Use "Verificar" no modo Montar.`
          : 'Simulando. Toque num controlador para mudar o set point ou numa válvula manual para criar uma perturbação.',
        problemas.length ? 'erro' : 'info',
        7000,
      )
      const s = selecao?.tipo === 'peca' ? buscar(d, selecao.id) : undefined
      if (!s) {
        const ctrl = d.pecas.find((p) => p.tipo === 'controlador')
        selecao = ctrl ? { tipo: 'peca', id: ctrl.id } : null
      }
    } else {
      motor = null
      // Fora da simulação não há malha para o comunicador nem treino de defeito
      comunicador = null
      campo.encerrar(d)
      if (m === 'ligar') avisar('Toque na peça de origem e depois na de destino. Nas tubulações, a ordem é o sentido do fluxo.', 'info', 7000)
    }
  }

  onMount(() => {
    enquadrar()
    quadro = requestAnimationFrame(laco)
  })
  onDestroy(() => {
    cancelAnimationFrame(quadro)
    clearTimeout(salvarTimer)
    clearTimeout(avisoTimer)
  })

  // Leituras na planta durante a simulação
  const f = (n: number, c = 1) => (Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—')
  const alertas = $derived.by(() => {
    void tick
    return motor ? motor.alertas(d, (p) => nomeDe(d, p)) : []
  })
  const leituras = $derived.by(() => {
    void tick
    const r = new Map<string, Leitura>()
    if (!motor) return r
    for (const p of d.pecas) {
      switch (p.tipo) {
        case 'transmissor': {
          // O visor do transmissor mostra o que ELE mede, na unidade dele; o SDCD (controlador/indicador)
          // mostra o que leu da corrente ou do barramento. Com range errado, os dois discordam.
          const fx = p.variavel ? FAIXA[p.variavel] : undefined
          const preso = comunicador?.tx === p.id
          const dev = campo.hart[p.id]
          const pd = campo.tagFF[p.id]
          if (fx && protocoloDe(p) === 'ff' && pd && motor.tagFF.has(p.id)) {
            const ai = bloco(equipamento(campo.seg, pd), 'ai')
            const ruim = statusSaidaAi(campo.seg, pd).qualidade === 'Bad'
            r.set(p.id, { valor: ruim ? 'BAD' : `${f(Number(ai.p.OUT), fx.casas)} ${ai.p.OUT_UNIT}`, ruim, comunicador: preso })
          } else if (fx && dev && motor.dispositivo.has(p.id)) {
            const lcd = lcdHart(dev, campo.fisicoDe(p.id).cabo)
            const valor = lcd.estado === 'apagado' ? '' : lcd.estado === 'alarme' ? 'ALARME' : `${lcd.valor} ${lcd.unidade}`
            r.set(p.id, { valor: valor || ' ', ruim: lcd.estado === 'alarme' || lcd.estado === 'apagado', comunicador: preso })
          } else {
            const v = motor.medida.get(p.id)
            r.set(p.id, { valor: v !== undefined && fx ? `${f(v, fx.casas)} ${fx.unidade}` : '—', comunicador: preso })
          }
          break
        }
        case 'indicador': {
          const tx = ligadoEm(d, p.id, 'pv')
          const v = tx ? motor.medida.get(tx.id) : undefined
          const fx = tx?.variavel ? FAIXA[tx.variavel] : undefined
          r.set(p.id, { valor: v !== undefined && fx ? `${f(v, fx.casas)} ${fx.unidade}` : '—' })
          break
        }
        case 'controlador': {
          const e = motor.ctrl.get(p.id)
          const fx = variavelDe(d, p) ? FAIXA[variavelDe(d, p)!] : undefined
          if (!e) break
          const eng = (pct: number) => (fx ? f(fx.min + (pct / 100) * (fx.max - fx.min), fx.casas) : '—')
          r.set(p.id, { linhas: [`PV ${eng(e.pv)}`, `SP ${eng(e.sp)}`, `MV ${f(e.mv, 0)}%`], manual: p.auto === false })
          break
        }
        case 'valvula-controle': {
          const a = (motor.posicao.get(p.id) ?? 0) * 100
          r.set(p.id, { valor: `${f(a, 0)}%`, abertura: a })
          break
        }
        case 'valvula-manual':
          r.set(p.id, { valor: `${f(p.abertura ?? 100, 0)}%` })
          break
        case 'tanque': {
          const n = motor.nivel.get(p.id) ?? 0
          r.set(p.id, { nivel: n, alerta: n >= 90 || n <= 0.5 })
          break
        }
        case 'trocador': {
          const t = motor.valorReal(d, p, 'T')
          r.set(p.id, { valor: `${f(t, 0)} °C`, calor: Math.max(0, Math.min(1, (t - 30) / 120)) })
          break
        }
        case 'bomba':
          r.set(p.id, { girando: !!p.ligada, valor: p.ligada ? 'ligada' : 'parada' })
          break
        case 'entrada':
          r.set(p.id, { valor: `${f(p.pressao ?? 0, 1)} bar` })
          break
      }
    }
    return r
  })

  const rotas = $derived(new Map(d.ligacoes.map((l) => [l.id, rota(d, l)])))
  const pecaSelecionada = $derived(selecao?.tipo === 'peca' ? buscar(d, selecao.id) : undefined)
  const ligacaoSelecionada = $derived(selecao?.tipo === 'ligacao' ? d.ligacoes.find((l) => l.id === selecao!.id) : undefined)
  const marcadoresVisiveis = $derived(marcadores.filter((m) => !d.pecas.some((p) => Math.hypot(p.x - m.x, p.y - m.y) < 45)))

  // Vazões e sinais por ligação, recalculados a cada quadro
  const estadoLinhas = $derived.by(() => {
    void tick
    const r = new Map<string, { vazao: number; vapor: number; vivo: boolean }>()
    if (!motor) return r
    for (const l of d.ligacoes)
      r.set(l.id, { vazao: motor.vazaoLigacao.get(l.id) ?? 0, vapor: motor.vaporLigacao.get(l.id) ?? 0, vivo: sinalVivo(l) })
    return r
  })

  function sinalVivo(l: Ligacao) {
    if (!motor || l.tipo !== 'sinal') return false
    const de = buscar(d, l.de)
    if (de?.tipo === 'transmissor') return motor.sinalVivo(de.id)
    return !!motor.ctrl.get(l.de)
  }

  function descricaoLigacao(l: Ligacao) {
    const a = buscar(d, l.de)
    const b = buscar(d, l.para)
    const nome = (p?: Peca) => (p ? nomeDe(d, p) : '?')
    if (l.tipo === 'processo') return `Tubulação: ${nome(a)} → ${nome(b)}`
    if (l.tipo === 'tomada') return `Tomada de medição: ${nome(a)} mede ${nome(b)}`
    return `Sinal: ${nome(a)} → ${nome(b)}`
  }

  const MEIOS: { id: MeioSinal; rotulo: string; ajuda: string }[] = [
    { id: 'eletrico', rotulo: 'Elétrico', ajuda: '4–20 mA (linha tracejada).' },
    { id: 'pneumatico', rotulo: 'Pneumático', ajuda: 'Ar de instrumento, 3–15 psi (traços duplos).' },
    { id: 'dados', rotulo: 'Dados', ajuda: 'Link de software dentro do SDCD ou rede digital (bolinhas).' },
  ]

  function verificar() {
    achados = validar(d)
  }

  function limpar() {
    if (!d.pecas.some((p) => !p.fixa)) return
    registrar()
    d.pecas = d.pecas.filter((p) => p.fixa)
    d.ligacoes = d.ligacoes.filter((l) => l.fixa)
    selecao = null
    achados = null
    avisar('Planta limpa. Use "Desfazer" se foi sem querer.', 'info')
  }

  /** Abre outro diagrama (exemplos) mantendo o histórico. */
  export function carregar(novo: Diagrama) {
    registrar()
    d.pecas = copiar(novo).pecas
    d.ligacoes = copiar(novo).ligacoes
    selecao = null
    origem = null
    achados = null
    if (modo === 'simular') reiniciarMotor()
    requestAnimationFrame(enquadrar)
  }

  const dicaModo = $derived(
    modo === 'montar'
      ? 'Toque numa peça do almoxarifado para colocá-la na planta. Arraste as peças; arraste o fundo para mover a vista.'
      : modo === 'ligar'
        ? 'Toque na origem e depois no destino. Processo → processo vira tubulação; transmissor → peça vira tomada; instrumentos se ligam por sinal.'
        : 'A malha está rodando. Mude o set point, passe para manual ou crie perturbações e veja a resposta.',
  )
</script>

<svelte:window onkeydown={teclado} />

<div class="editor" class:simulando={modo === 'simular'}>
  <div class="barra">
    <div class="modos" role="tablist" aria-label="Modo do editor">
      <button role="tab" aria-selected={modo === 'montar'} onclick={() => mudarModo('montar')}>Montar</button>
      <button role="tab" aria-selected={modo === 'ligar'} onclick={() => mudarModo('ligar')}>Ligar</button>
      <button role="tab" aria-selected={modo === 'simular'} onclick={() => mudarModo('simular')}>▶ Simular</button>
    </div>
    <div class="acoes">
      {#if modo === 'simular'}
        <button class="acao" onclick={() => (rodando = !rodando)}>{rodando ? 'Pausar' : 'Continuar'}</button>
        <button class="acao" onclick={reiniciarMotor}>Reiniciar</button>
        <button
          class="acao com"
          aria-pressed={!!comunicador}
          onclick={alternarComunicador}
          disabled={!transmissores.length && !comunicador}
          title={transmissores.length ? 'Prender um comunicador HART/FF num transmissor da malha' : 'Coloque um transmissor na planta'}
        >
          <svg viewBox="0 0 16 20" width="12" height="15" aria-hidden="true"><rect x="2" y="1" width="12" height="18" rx="2.5" /><rect class="tela" x="4.5" y="3.5" width="7" height="5" rx="1" /></svg>
          Comunicador
        </button>
        <div class="opcoes velocidade" role="group" aria-label="Velocidade">
          {#each [1, 2, 4, 8] as v (v)}
            <button aria-pressed={velocidade === v} onclick={() => (velocidade = v)}>{v}×</button>
          {/each}
        </div>
      {:else}
        <button class="acao" onclick={voltar} disabled={!desfazer.length}>Desfazer</button>
        <button class="acao" onclick={verificar}>Verificar</button>
        <button class="acao" onclick={limpar}>Limpar</button>
      {/if}
    </div>
  </div>
  <p class="dica">{dicaModo}</p>

  <div class="area">
    <div class="planta" bind:clientWidth={largura} bind:clientHeight={altura}>
      <svg
        bind:this={svg}
        {viewBox}
        class:ligando={modo === 'ligar'}
        role="application"
        aria-label="Planta do diagrama de processo"
        onpointerdown={(e) => baixar(e, null)}
        onpointermove={mover}
        onpointerup={soltar}
        onpointercancel={soltar}
      >
        <defs>
          <pattern id="grade-planta" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="0" cy="0" r="1" class="ponto" />
          </pattern>
        </defs>
        <rect x={ox} y={oy} width={largura / escala} height={altura / escala} fill="url(#grade-planta)" />

        {#each marcadoresVisiveis as m, i (i)}
          <g class="marcador" transform="translate({m.x} {m.y})">
            <circle r="18" />
            <text y="4">?</text>
          </g>
        {/each}

        {#each d.ligacoes as l (l.id)}
          <LinhaDiagrama
            ligacao={l}
            pontos={rotas.get(l.id) ?? []}
            selecionada={selecao?.tipo === 'ligacao' && selecao.id === l.id}
            simulando={!!motor}
            vazao={estadoLinhas.get(l.id)?.vazao ?? 0}
            vapor={estadoLinhas.get(l.id)?.vapor ?? 0}
            sinalVivo={estadoLinhas.get(l.id)?.vivo ?? false}
            aoTocar={(e) => baixar(e, { tipo: 'ligacao', id: l.id })}
          />
        {/each}

        {#each d.pecas as p (p.id)}
          {@const item = CATALOGO[p.tipo]}
          <g
            class="peca"
            class:selecionada={selecao?.tipo === 'peca' && selecao.id === p.id}
            class:origem={origem === p.id}
            class:arrastando={arrastando === p.id}
            class:movel={modo === 'montar'}
            transform="translate({p.x} {p.y})"
            onpointerdown={(e) => baixar(e, { tipo: 'peca', id: p.id })}
            role="button"
            tabindex="-1"
            aria-label={nomeDe(d, p)}
          >
            <rect class="toque" x={-item.w / 2 - 4} y={-item.h / 2 - 4} width={item.w + 8} height={item.h + 8} rx="8" />
            <SimboloPeca peca={p} tag={tagDe(d, p)} leitura={leituras.get(p.id)} />
          </g>
        {/each}
      </svg>

      <div class="zoom">
        <button onclick={() => zoom(1.25)} aria-label="Aproximar">+</button>
        <button onclick={() => zoom(0.8)} aria-label="Afastar">−</button>
        <button onclick={enquadrar} aria-label="Ajustar à tela">⤢</button>
      </div>

      {#if aviso}
        <div class="aviso {aviso.tipo}" role="status">
          <span>{aviso.texto}</span>
          <button onclick={() => { aviso = null; origem = null }} aria-label="Fechar aviso">×</button>
        </div>
      {/if}
      {#if alertas.length}
        <div class="alertas" role="alert">
          {#each alertas as a (a.peca + a.texto)}
            <p class={a.nivel}>{a.texto}</p>
          {/each}
        </div>
      {/if}
    </div>

    <aside class="lateral">
      {#if achados}
        <section class="achados">
          <header>
            <h3>Verificação</h3>
            <button class="fechar" onclick={() => (achados = null)} aria-label="Fechar verificação">×</button>
          </header>
          {#if !achados.length}
            <p class="tudo-ok">Tudo ligado! Vá para <strong>▶ Simular</strong> e veja a malha funcionar.</p>
          {:else}
            <ul>
              {#each achados as a, i (i)}
                <li class={a.nivel}>
                  <button onclick={() => a.peca && (selecao = { tipo: 'peca', id: a.peca })}>{a.texto}</button>
                </li>
              {/each}
            </ul>
          {/if}
        </section>
      {/if}

      {#if pecaSelecionada}
        <PainelPeca
          {d}
          peca={pecaSelecionada}
          simulando={modo === 'simular'}
          {motor}
          {tick}
          {campo}
          comunicadorPreso={comunicador?.tx === pecaSelecionada.id}
          aoComunicador={abrirComunicador}
          aoApagar={apagarSelecao}
          aoFechar={() => (selecao = null)}
        />
      {:else if ligacaoSelecionada}
        <section class="painel-ligacao">
          <header>
            <h3>Ligação</h3>
            <button class="fechar" onclick={() => (selecao = null)} aria-label="Fechar">×</button>
          </header>
          <p>{descricaoLigacao(ligacaoSelecionada)}</p>
          {#if ligacaoSelecionada.tipo === 'processo' && motor}
            <p class="vazao">{f(Math.abs(estadoLinhas.get(ligacaoSelecionada.id)?.vazao ?? 0), 1)} m³/h</p>
          {/if}
          {#if ligacaoSelecionada.tipo === 'sinal'}
            <div class="opcoes" role="group" aria-label="Tipo de sinal">
              {#each MEIOS as m (m.id)}
                <button aria-pressed={(ligacaoSelecionada.meio ?? 'eletrico') === m.id} onclick={() => (ligacaoSelecionada.meio = m.id)}>
                  {m.rotulo}
                </button>
              {/each}
            </div>
            <small>{MEIOS.find((m) => m.id === (ligacaoSelecionada.meio ?? 'eletrico'))?.ajuda}</small>
          {/if}
          {#if modo !== 'simular'}
            {#if ligacaoSelecionada.fixa}
              <p class="nota">Esta ligação faz parte do desafio.</p>
            {:else}
              <button class="botao botao-secundario apagar" onclick={apagarSelecao}>Apagar ligação</button>
            {/if}
          {/if}
        </section>
      {:else if modo !== 'simular'}
        <section>
          <h3 class="titulo-almox">Almoxarifado</h3>
          <Almoxarifado aoEscolher={escolherDoAlmoxarifado} aoArrastar={arrastarNovo} />
        </section>
      {:else}
        <p class="vazio">Toque numa peça da planta para ver o painel dela.</p>
      {/if}
    </aside>
  </div>

  {#if modo === 'simular' && comunicador}
    <div bind:this={caixaComunicador} class="caixa-comunicador">
      {#key comunicador.aparelho}
        <ComunicadorMalha
          {d}
          {motor}
          {tick}
          {campo}
          tx={comunicador.tx}
          aparelho={comunicador.aparelho}
          aoTrocarTx={(id) => comunicador && (comunicador.tx = id)}
          aoTrocarAparelho={(a) => comunicador && (comunicador.aparelho = a)}
          aoFechar={() => (comunicador = null)}
        />
      {/key}
    </div>
  {/if}
</div>

{#if fantasma}
  <div class="fantasma" style:left="{fantasma.x}px" style:top="{fantasma.y}px" aria-hidden="true">
    <svg viewBox="-40 -48 80 96" width="70" height="84">
      <SimboloPeca peca={{ id: 'fantasma', tipo: fantasma.tipo, x: 0, y: 0, ...CATALOGO[fantasma.tipo].padrao }} miniatura />
    </svg>
  </div>
{/if}

<style>
  .editor {
    display: grid;
    gap: 0.5rem;
  }
  .barra {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
  }
  .modos {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
  }
  .modos button {
    padding: 0.5rem 0.9rem;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: var(--texto-2);
    font: inherit;
    font-weight: 650;
    cursor: pointer;
  }
  .modos button[aria-selected='true'] {
    background: var(--destaque);
    color: var(--sobre-destaque);
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
  }
  .acao {
    padding: 0.45rem 0.75rem;
    border: 1px solid var(--borda);
    border-radius: 9px;
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: 0.88rem;
    cursor: pointer;
  }
  .acao:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .velocidade button {
    padding: 0.3rem 0.6rem;
  }
  .acao.com {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
  }
  .acao.com svg rect {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  .acao.com svg .tela {
    fill: currentColor;
    stroke: none;
    opacity: 0.5;
  }
  .acao.com[aria-pressed='true'] {
    border-color: var(--destaque);
    background: color-mix(in srgb, var(--destaque) 18%, var(--superficie));
  }
  .caixa-comunicador {
    scroll-margin-top: 4.5rem;
  }
  .dica {
    margin: 0;
    font-size: 0.82rem;
    color: var(--texto-2);
  }
  /* Celular: modos e ações em duas linhas finas (as ações rolam de lado), para a planta caber na primeira tela. */
  @media (max-width: 759px) {
    .barra {
      gap: 0.4rem;
    }
    .modos button {
      padding: 0.4rem 0.75rem;
    }
    .acoes {
      flex-wrap: nowrap;
      width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .acoes::-webkit-scrollbar {
      display: none;
    }
    .acoes > * {
      flex: none;
    }
    .acao {
      padding: 0.4rem 0.65rem;
    }
    .dica {
      font-size: 0.78rem;
    }
  }
  .area {
    display: grid;
    gap: 0.75rem;
  }
  .planta {
    position: relative;
    height: min(62dvh, 560px);
    min-height: 320px;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
    overflow: hidden;
  }
  .simulando .planta {
    border-color: color-mix(in srgb, var(--ok) 55%, var(--borda));
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    color: var(--texto);
  }
  .ponto {
    fill: var(--borda);
  }
  .peca .toque {
    fill: transparent;
    stroke: transparent;
    stroke-width: 1.5;
  }
  .peca.movel {
    cursor: grab;
  }
  .peca.arrastando {
    cursor: grabbing;
    opacity: 0.85;
  }
  .ligando .peca {
    cursor: crosshair;
  }
  .peca.selecionada {
    color: var(--destaque);
  }
  .peca.selecionada .toque {
    stroke: var(--destaque);
    stroke-dasharray: 4 3;
  }
  .peca.origem .toque {
    stroke: var(--ok);
    stroke-width: 2.5;
    fill: color-mix(in srgb, var(--ok) 12%, transparent);
    animation: piscar 1s ease-in-out infinite;
  }
  @keyframes piscar {
    50% {
      stroke-opacity: 0.35;
    }
  }
  .marcador circle {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1.6;
    stroke-dasharray: 4 3;
  }
  .marcador text {
    fill: var(--destaque);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
    pointer-events: none;
  }
  .zoom {
    position: absolute;
    right: 0.5rem;
    bottom: 0.5rem;
    display: grid;
    gap: 0.3rem;
  }
  .zoom button {
    width: 2.4rem;
    height: 2.4rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: color-mix(in srgb, var(--superficie-2) 92%, transparent);
    color: var(--texto);
    font-size: 1.2rem;
    cursor: pointer;
  }
  .aviso {
    position: absolute;
    left: 0.5rem;
    right: 0.5rem;
    top: 0.5rem;
    display: flex;
    gap: 0.5rem;
    align-items: start;
    padding: 0.55rem 0.7rem;
    border-radius: 10px;
    font-size: 0.86rem;
    background: var(--superficie-2);
    border: 1px solid var(--borda);
    box-shadow: 0 6px 20px rgb(0 0 0 / 0.25);
  }
  .aviso span {
    flex: 1;
  }
  .aviso.ok {
    border-color: var(--ok);
  }
  .aviso.erro {
    border-color: var(--perigo);
    background: color-mix(in srgb, var(--perigo) 14%, var(--superficie-2));
  }
  .aviso button,
  .fechar {
    border: 0;
    background: transparent;
    color: var(--texto-2);
    font-size: 1.2rem;
    line-height: 1;
    cursor: pointer;
  }
  .alertas {
    position: absolute;
    left: 0.5rem;
    bottom: 0.5rem;
    right: 3.4rem;
    display: grid;
    gap: 0.3rem;
    pointer-events: none;
  }
  .alertas p {
    margin: 0;
    padding: 0.4rem 0.6rem;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 600;
    background: color-mix(in srgb, var(--destaque) 22%, var(--superficie));
    border: 1px solid var(--destaque);
  }
  .alertas p.perigo {
    background: color-mix(in srgb, var(--perigo) 25%, var(--superficie));
    border-color: var(--perigo);
  }
  .lateral {
    padding: 0.9rem;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background: var(--superficie);
    align-self: start;
  }
  .lateral h3 {
    font-size: 1rem;
  }
  .titulo-almox {
    margin-bottom: 0.3rem;
  }
  .achados {
    margin-bottom: 1rem;
    padding-bottom: 0.8rem;
    border-bottom: 1px solid var(--borda);
  }
  .achados header,
  .painel-ligacao header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .achados ul {
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.35rem;
  }
  .achados li button {
    width: 100%;
    text-align: left;
    padding: 0.4rem 0.55rem 0.4rem 0.7rem;
    border: 0;
    border-left: 3px solid var(--borda);
    border-radius: 6px;
    background: var(--superficie-2);
    color: var(--texto);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .achados li.erro button {
    border-left-color: var(--perigo);
  }
  .achados li.aviso button {
    border-left-color: var(--destaque);
  }
  .achados li.dica button {
    border-left-color: var(--fluido);
  }
  .tudo-ok {
    color: var(--ok);
    margin: 0.4rem 0 0;
  }
  .painel-ligacao {
    display: grid;
    gap: 0.6rem;
  }
  .painel-ligacao p {
    margin: 0;
  }
  .painel-ligacao small {
    color: var(--texto-2);
  }
  .vazao {
    font-family: var(--fonte-mono);
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--fluido);
  }
  .nota {
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .apagar {
    justify-self: start;
    color: var(--perigo);
  }
  .vazio {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .fantasma {
    position: fixed;
    z-index: 50;
    transform: translate(-50%, -50%);
    pointer-events: none;
    color: var(--destaque);
    opacity: 0.9;
  }
  @media (min-width: 900px) {
    .area {
      grid-template-columns: minmax(0, 1fr) 300px;
      align-items: start;
    }
    .planta {
      height: 600px;
    }
    .lateral {
      max-height: 600px;
      overflow: auto;
    }
  }
</style>
