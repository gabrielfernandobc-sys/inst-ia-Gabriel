// Regras do editor: criar peças, ligar (com mensagens que ensinam), apagar e montar as tags ISA.
import { CATALOGO, ROTULO_VARIAVEL, SINTONIA_TIPICA, porta } from './catalogo'
import type { Diagrama, Ligacao, Peca, Porta, TipoPeca, Variavel } from './tipos'

export function novoId(prefixo = 'p') {
  return `${prefixo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function buscar(d: Diagrama, id: string) {
  return d.pecas.find((p) => p.id === id)
}

function proximoNumero(d: Diagrama) {
  const usados = d.pecas.map((p) => Number(p.numero)).filter((n) => Number.isFinite(n) && n > 0)
  return String(usados.length ? Math.max(...usados) + 1 : 101)
}

export function criarPeca(d: Diagrama, tipo: TipoPeca, x: number, y: number): Peca {
  const peca: Peca = { id: novoId(), tipo, x: Math.round(x / 10) * 10, y: Math.round(y / 10) * 10, ...CATALOGO[tipo].padrao }
  if (tipo === 'transmissor') peca.numero = proximoNumero(d)
  return peca
}

/** Peça ligada a uma porta de entrada (sinal, SP remoto ou tomada do transmissor). */
export function ligadoEm(d: Diagrama, pecaId: string, portaId: string) {
  const l = d.ligacoes.find((l) => l.para === pecaId && l.portaPara === portaId)
  return l ? buscar(d, l.de) : undefined
}

/** Peça medida por um transmissor. */
export function medidoPor(d: Diagrama, transmissor: Peca) {
  const l = d.ligacoes.find((l) => l.de === transmissor.id && l.portaDe === 'mede')
  return l ? buscar(d, l.para) : undefined
}

/** Variável de um instrumento, seguindo o sinal até o transmissor. */
export function variavelDe(d: Diagrama, peca: Peca, visitados = new Set<string>()): Variavel | undefined {
  if (visitados.has(peca.id)) return undefined
  visitados.add(peca.id)
  if (peca.tipo === 'transmissor') return peca.variavel
  if (peca.tipo === 'controlador' || peca.tipo === 'indicador') {
    const fonte = ligadoEm(d, peca.id, 'pv')
    return fonte ? variavelDe(d, fonte, visitados) : undefined
  }
  if (peca.tipo === 'valvula-controle') {
    const fonte = ligadoEm(d, peca.id, 'sinal')
    return fonte ? variavelDe(d, fonte, visitados) : undefined
  }
  return undefined
}

/** Tag ISA 5.1 da peça (instrumentos e válvula de controle); "?" onde falta ligação. */
export function tagDe(d: Diagrama, peca: Peca): { letras: string; numero: string } | undefined {
  const v = variavelDe(d, peca) ?? '?'
  const numero = peca.numero ?? ''
  switch (peca.tipo) {
    case 'transmissor':
      return { letras: `${v}T`, numero }
    case 'controlador':
      return { letras: `${v}IC`, numero }
    case 'indicador':
      return { letras: `${v}I`, numero }
    case 'valvula-controle':
      return { letras: `${v}V`, numero }
    case 'valvula-manual':
      return { letras: 'HV', numero }
    case 'placa':
      return { letras: 'FE', numero }
    default:
      return undefined
  }
}

export function textoTag(d: Diagrama, peca: Peca) {
  const t = tagDe(d, peca)
  if (!t) return peca.nome ?? CATALOGO[peca.tipo].rotulo
  return t.numero ? `${t.letras}-${t.numero}` : t.letras
}

/** Nome para mensagens: tag do instrumento ou nome do equipamento. */
export function nomeDe(d: Diagrama, peca: Peca) {
  const tag = tagDe(d, peca)
  if (tag && !tag.letras.startsWith('?')) return textoTag(d, peca)
  return peca.nome ?? CATALOGO[peca.tipo].rotulo.toLowerCase()
}

function portasLivres(d: Diagrama, peca: Peca, tipo: Porta['tipo'], lado: 'de' | 'para') {
  return CATALOGO[peca.tipo].portas
    .filter((q) => q.tipo === tipo)
    .map((q) => ({
      q,
      usada: d.ligacoes.some((l) => (lado === 'de' ? l.de === peca.id && l.portaDe === q.id : l.para === peca.id && l.portaPara === q.id)),
    }))
}

const dist = (a: Peca, q: Porta, x: number, y: number) => Math.hypot(a.x + q.x - x, a.y + q.y - y)

/** Escolhe a porta: livre antes de usada, depois a mais próxima do ponto (x, y). */
function escolher(d: Diagrama, peca: Peca, tipo: Porta['tipo'], lado: 'de' | 'para', x: number, y: number, preferir?: string) {
  const lista = portasLivres(d, peca, tipo, lado)
  lista.sort((a, b) => {
    if (preferir) {
      const pa = a.q.id === preferir ? 0 : 1
      const pb = b.q.id === preferir ? 0 : 1
      if (pa !== pb && !a.usada && !b.usada) return pa - pb
    }
    return Number(a.usada) - Number(b.usada) || dist(peca, a.q, x, y) - dist(peca, b.q, x, y)
  })
  return lista[0]?.q
}

/** Procura, linha acima, se o fluido que chega a esta peça vem de uma entrada de vapor. */
export function recebeVapor(d: Diagrama, pecaId: string, visitados = new Set<string>()): boolean {
  if (visitados.has(pecaId)) return false
  visitados.add(pecaId)
  const peca = buscar(d, pecaId)
  if (!peca) return false
  if (peca.tipo === 'entrada') return !!peca.vapor
  return d.ligacoes.some((l) => l.tipo === 'processo' && l.para === pecaId && recebeVapor(d, l.de, visitados))
}

export type ResultadoLigar = { ok: true; ligacao: Ligacao; mensagem: string } | { ok: false; erro: string }

const ehProcesso = (t: TipoPeca) => CATALOGO[t].categoria !== 'instrumento'

/**
 * Liga a peça `a` (tocada primeiro) à peça `b`. Em linhas de processo a ordem define o sentido do fluxo;
 * nos sinais a direção é deduzida pelos tipos.
 */
export function ligar(d: Diagrama, aId: string, bId: string): ResultadoLigar {
  const r = regraLigar(d, aId, bId)
  if (!r.ok) return r
  const depois: Diagrama = { pecas: d.pecas, ligacoes: [...d.ligacoes, r.ligacao] }
  return { ok: true, ligacao: r.ligacao, mensagem: r.mensagem(depois) }
}

type Regra = { ok: true; ligacao: Ligacao; mensagem: (d: Diagrama) => string } | { ok: false; erro: string }

function regraLigar(d: Diagrama, aId: string, bId: string): Regra {
  const a = buscar(d, aId)
  const b = buscar(d, bId)
  if (!a || !b) return { ok: false, erro: 'Peça não encontrada.' }
  if (a.id === b.id) return { ok: false, erro: 'Escolha outra peça para ligar.' }

  // 1) Processo → processo
  if (ehProcesso(a.tipo) && ehProcesso(b.tipo)) {
    if (a.tipo === 'saida')
      return { ok: false, erro: 'A saída é o fim da linha. Toque primeiro na peça de onde o fluido vem e depois na de destino.' }
    if (b.tipo === 'entrada')
      return { ok: false, erro: 'A entrada é o começo da linha: nada chega nela. Toque nela primeiro para sair dela.' }
    const pa = escolher(d, a, 'p-out', 'de', b.x, b.y)
    const vapor = recebeVapor(d, a.id)
    const pb = pa && escolher(d, b, 'p-in', 'para', a.x + pa.x, a.y + pa.y, b.tipo === 'trocador' ? (vapor ? 'casco-in' : 'in') : undefined)
    if (!pa || !pb) return { ok: false, erro: 'Essas peças não têm bocais livres para essa ligação.' }
    if (d.ligacoes.some((l) => l.de === a.id && l.portaDe === pa.id && l.para === b.id && l.portaPara === pb.id))
      return { ok: false, erro: 'Essas peças já estão ligadas.' }
    if (d.ligacoes.some((l) => l.tipo === 'processo' && l.de === b.id && l.para === a.id))
      return { ok: false, erro: 'Já existe uma linha no sentido contrário entre essas peças.' }
    const destinoCasco = b.tipo === 'trocador' && pb.id === 'casco-in'
    return {
      ok: true,
      ligacao: { id: novoId('l'), de: a.id, portaDe: pa.id, para: b.id, portaPara: pb.id, tipo: 'processo' },
      mensagem: (d) => destinoCasco
        ? `Linha ligada ao casco do trocador ${nomeDe(d, b)} (lado do vapor).`
        : `Linha de processo: ${nomeDe(d, a)} → ${nomeDe(d, b)}.`,
    }
  }

  const tipos = new Set([a.tipo, b.tipo])
  const achar = (t: TipoPeca) => (a.tipo === t ? a : b)

  // 2) Controlador → válvula de controle (a válvula também é peça de processo)
  if (tipos.has('controlador') && tipos.has('valvula-controle')) {
    const c = achar('controlador')
    const v = achar('valvula-controle')
    const atual = ligadoEm(d, v.id, 'sinal')
    if (atual) return { ok: false, erro: `Essa válvula já recebe o sinal de ${textoTag(d, atual)}.` }
    if (!v.numero) v.numero = c.numero
    return {
      ok: true,
      ligacao: { id: novoId('l'), de: c.id, portaDe: 'mv', para: v.id, portaPara: 'sinal', tipo: 'sinal', meio: 'eletrico' },
      mensagem: (d) => `A saída de ${textoTag(d, c)} agora comanda ${textoTag(d, v)}.`,
    }
  }
  if (tipos.has('transmissor') && tipos.has('valvula-controle'))
    return {
      ok: false,
      erro: 'O transmissor não comanda a válvula: ele só mede. Quem decide a abertura é o controlador. Ligue transmissor → controlador → válvula.',
    }
  if (tipos.has('indicador') && tipos.has('valvula-controle'))
    return { ok: false, erro: 'O indicador só mostra o valor. Para comandar a válvula use um controlador.' }
  if (tipos.has('controlador') && tipos.has('valvula-manual'))
    return { ok: false, erro: 'Válvula manual não tem atuador. Use uma válvula de controle.' }

  // Ordena: instrumento x processo
  const [inst, outro] = ehProcesso(a.tipo) ? [b, a] : [a, b]

  // 3) Instrumento ↔ processo: só o transmissor mede
  if (ehProcesso(outro.tipo)) {
    if (inst.tipo !== 'transmissor')
      return {
        ok: false,
        erro: `${inst.tipo === 'controlador' ? 'O controlador' : 'O indicador'} não mede direto no processo. Ligue um transmissor à peça e o transmissor a ele.`,
      }
    const v = inst.variavel ?? 'F'
    if (v === 'L' && outro.tipo !== 'tanque')
      return { ok: false, erro: 'Nível se mede em tanque ou vaso. Mude a variável do transmissor ou escolha um tanque.' }
    if (v === 'F' && outro.tipo === 'tanque')
      return { ok: false, erro: 'Vazão se mede na linha (de preferência numa placa de orifício), não dentro do tanque.' }
    const atual = medidoPor(d, inst)
    if (atual) return { ok: false, erro: `${textoTag(d, inst)} já mede ${nomeDe(d, atual)}. Apague essa ligação antes.` }
    return {
      ok: true,
      ligacao: { id: novoId('l'), de: inst.id, portaDe: 'mede', para: outro.id, portaPara: 'tomada', tipo: 'tomada' },
      mensagem: (d) => `${textoTag(d, inst)} agora mede ${ROTULO_VARIAVEL[v].toLowerCase()} em ${nomeDe(d, outro)}.`,
    }
  }

  // 4) Instrumento ↔ instrumento

  if (tipos.has('transmissor') && (tipos.has('controlador') || tipos.has('indicador'))) {
    const tx = achar('transmissor')
    const rx = tx === a ? b : a
    const atual = ligadoEm(d, rx.id, 'pv')
    if (atual) return { ok: false, erro: `${textoTag(d, rx)} já recebe a medição de ${textoTag(d, atual)}.` }
    if (!rx.numero) rx.numero = tx.numero
    if (rx.tipo === 'controlador' && tx.variavel) {
      const s = SINTONIA_TIPICA[tx.variavel]
      rx.kp = s.kp
      rx.ti = s.ti
      rx.sp = s.sp
    }
    return {
      ok: true,
      ligacao: { id: novoId('l'), de: tx.id, portaDe: 'sinal', para: rx.id, portaPara: 'pv', tipo: 'sinal', meio: 'eletrico' },
      mensagem: (d) => `Sinal 4–20 mA: ${textoTag(d, tx)} → ${textoTag(d, rx)}.`,
    }
  }

  if (a.tipo === 'controlador' && b.tipo === 'controlador') {
    const atual = ligadoEm(d, b.id, 'sp')
    if (atual) return { ok: false, erro: `${textoTag(d, b)} já recebe o set point de ${textoTag(d, atual)}.` }
    return {
      ok: true,
      ligacao: { id: novoId('l'), de: a.id, portaDe: 'mv', para: b.id, portaPara: 'sp', tipo: 'sinal', meio: 'dados' },
      mensagem: (d) => `Cascata: a saída de ${textoTag(d, a)} (mestre) vira o set point de ${textoTag(d, b)} (escravo).`,
    }
  }

  if (tipos.has('controlador') && ehProcesso(a.tipo === 'controlador' ? b.tipo : a.tipo))
    return { ok: false, erro: 'Neste simulador o controlador atua em válvulas de controle.' }
  if (a.tipo === 'transmissor' && b.tipo === 'transmissor')
    return { ok: false, erro: 'Dois transmissores não se ligam: cada um envia sinal para um controlador ou indicador.' }
  return { ok: false, erro: 'Essa ligação não existe numa malha. Pense no caminho: processo → transmissor → controlador → válvula.' }
}

export function removerPeca(d: Diagrama, id: string) {
  d.pecas = d.pecas.filter((p) => p.id !== id)
  d.ligacoes = d.ligacoes.filter((l) => l.de !== id && l.para !== id)
}

export function removerLigacao(d: Diagrama, id: string) {
  d.ligacoes = d.ligacoes.filter((l) => l.id !== id)
}

export function posPorta(d: Diagrama, pecaId: string, portaId: string) {
  const peca = buscar(d, pecaId)
  const q = peca && porta(peca, portaId)
  if (!peca || !q) return undefined
  return { x: peca.x + q.x, y: peca.y + q.y, dir: q.dir }
}

const VETOR = { e: [-1, 0], d: [1, 0], c: [0, -1], b: [0, 1] } as const

/** Traçado ortogonal entre duas portas (sai e chega perpendicular à peça), escolhendo o caminho mais limpo. */
export function rota(d: Diagrama, l: Ligacao): [number, number][] {
  const a = posPorta(d, l.de, l.portaDe)
  const b = posPorta(d, l.para, l.portaPara)
  if (!a || !b) return []
  const S = 14
  const av = VETOR[a.dir]
  const bv = VETOR[b.dir]
  const a1: [number, number] = [a.x + av[0] * S, a.y + av[1] * S]
  const b1: [number, number] = [b.x + bv[0] * S, b.y + bv[1] * S]
  const mx = (a1[0] + b1[0]) / 2
  const my = (a1[1] + b1[1]) / 2
  const candidatos: [number, number][][] = [
    [[b1[0], a1[1]]],
    [[a1[0], b1[1]]],
    [[mx, a1[1]], [mx, b1[1]]],
    [[a1[0], my], [b1[0], my]],
  ]
  let melhor: [number, number][] = []
  let menor = Infinity
  for (const meio of candidatos) {
    const pts = limpar([[a.x, a.y], a1, ...meio, b1, [b.x, b.y]])
    let custo = 0
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0]
      const dy = pts[i][1] - pts[i - 1][1]
      custo += Math.abs(dx) + Math.abs(dy)
      if (i >= 2) {
        const px = pts[i - 1][0] - pts[i - 2][0]
        const py = pts[i - 1][1] - pts[i - 2][1]
        if (px * dx + py * dy < 0) custo += 2000 // meia-volta
        else if (px * dy - py * dx !== 0) custo += 25 // curva
      }
    }
    if (custo < menor) {
      menor = custo
      melhor = pts
    }
  }
  return melhor
}

function limpar(pts: [number, number][]) {
  const r: [number, number][] = []
  for (const q of pts) {
    const u = r[r.length - 1]
    if (u && u[0] === q[0] && u[1] === q[1]) continue
    const v = r[r.length - 2]
    if (u && v && ((v[0] === u[0] && u[0] === q[0]) || (v[1] === u[1] && u[1] === q[1]))) {
      // colinear: só remove se não for meia-volta
      if ((u[0] - v[0]) * (q[0] - u[0]) + (u[1] - v[1]) * (q[1] - u[1]) >= 0) r.pop()
    }
    r.push(q)
  }
  return r
}

export function copiar(d: Diagrama): Diagrama {
  return JSON.parse(JSON.stringify(d))
}
