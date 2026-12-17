// Busca do tira-dúvidas: todas as abas entram no índice, os links levam a páginas que existem
// e perguntas típicas acham a página certa.
import { describe, expect, test } from 'vitest'
import { CALCULADORAS } from '../../lib/calculos'
import { GRANDEZAS } from '../../lib/calculos/tipos'
import { APARELHOS, LICOES_COMUNICADORES } from '../../lib/comunicadores/secoes'
import { BLOCOS } from '../../lib/fieldbus/blocos'
import { CASOS, CASOS_BARREIRA } from '../../lib/fieldbus/diagnostico'
import { PROBLEMAS } from '../../lib/fieldbus/problemas'
import { SECOES_FIELDBUS } from '../../lib/fieldbus/secoes'
import { MODULOS } from '../../lib/modulos'
import { DESAFIOS, EXEMPLOS } from '../../lib/simulacao/modelos'
import { TERMOS } from '../glossario/termos'
import { buscar } from './busca'
import { LICOES_INDICE } from './indice-licoes'
import { paginaPorCaminho, paginasDoApp } from './paginas'
import { FAQ } from './perguntas'

/** O caminho (sem '#/') abre uma página que existe? Segue as rotas de src/lib/rota.svelte.ts. */
function existe(caminho: string): boolean {
  const [aba, a, b] = caminho.split('/').map(decodeURIComponent)
  const tem = <T extends { id: string }>(lista: T[], id?: string) => lista.some((x) => x.id === id)
  switch (aba) {
    case '':
    case 'modulos':
    case 'progresso':
    case 'sobre':
    case 'duvidas':
      return true
    case 'glossario':
      return a === undefined || TERMOS.some((t) => t.termo === a)
    case 'modulo': {
      const m = MODULOS.find((x) => x.id === a)
      if (!m || m.status !== 'disponivel') return false
      if (b === undefined) return true
      const [, , secao, item] = caminho.split('/')
      return LICOES_INDICE.some((l) => l.modulo === a && l.secao === secao && l.id === item)
    }
    case 'simulacoes':
      if (a === undefined || (a === 'livre' && b === undefined)) return true
      return (a === 'exemplo' && tem(EXEMPLOS, b)) || (a === 'desafio' && tem(DESAFIOS, b))
    case 'calculos':
      return a === undefined || tem(CALCULADORAS, a) || tem(GRANDEZAS, a)
    case 'comunicadores':
      return a === undefined || tem(LICOES_COMUNICADORES, a) || tem(APARELHOS, a)
    case 'fieldbus':
      if (a === undefined) return true
      if (!SECOES_FIELDBUS.some((s) => s.id === a)) return false
      if (b === undefined) return true
      if (a === 'blocos') return tem(BLOCOS, b)
      if (a === 'problemas') return tem(PROBLEMAS, b)
      if (a === 'diagnostico') return tem([...CASOS, ...CASOS_BARREIRA], b)
      return false
    default:
      return false
  }
}

describe('índice de páginas', () => {
  const paginas = paginasDoApp()
  const caminhos = new Set(paginas.map((p) => p.caminho))

  test('todo link do índice abre uma página que existe', () => {
    const quebrados = paginas.filter((p) => !existe(p.caminho)).map((p) => p.caminho)
    expect(quebrados).toEqual([])
  })

  test('cobre todas as abas', () => {
    const faltando = [
      ...MODULOS.filter((m) => m.status === 'disponivel' && !m.rota).map((m) => `modulo/${m.id}`),
      ...LICOES_INDICE.map((l) => `modulo/${l.modulo}/${l.secao}/${l.id}`),
      ...CALCULADORAS.map((c) => `calculos/${c.id}`),
      ...SECOES_FIELDBUS.map((s) => (s.id ? `fieldbus/${s.id}` : 'fieldbus')),
      ...BLOCOS.map((b) => `fieldbus/blocos/${b.id}`),
      ...PROBLEMAS.map((p) => `fieldbus/problemas/${p.id}`),
      ...LICOES_COMUNICADORES.map((l) => `comunicadores/${l.id}`),
      ...APARELHOS.map((a) => `comunicadores/${a.id}`),
      ...EXEMPLOS.map((e) => `simulacoes/exemplo/${e.id}`),
      ...DESAFIOS.map((d) => `simulacoes/desafio/${d.id}`),
      'simulacoes/livre',
      'glossario',
    ].filter((c) => !caminhos.has(c))
    expect(faltando).toEqual([])
  })

  test('não repete caminhos', () => {
    expect(caminhos.size).toBe(paginas.length)
  })
})

describe('links da base do tira-dúvidas e do glossário', () => {
  test('perguntas frequentes levam a páginas que existem', () => {
    expect(FAQ.filter((f) => f.link && !existe(f.link.caminho)).map((f) => f.id)).toEqual([])
  })
  test('termos apontam para módulo, aba e termos que existem', () => {
    const nomes = new Set(TERMOS.map((t) => t.termo))
    const ruins = TERMOS.flatMap((t) => [
      ...(t.modulo && !MODULOS.some((m) => m.id === t.modulo) ? [`${t.termo}: módulo ${t.modulo}`] : []),
      ...(t.aba && !paginaPorCaminho(t.aba) ? [`${t.termo}: aba ${t.aba}`] : []),
      ...(t.ver ?? []).filter((v) => !nomes.has(v)).map((v) => `${t.termo}: ver ${v}`),
    ])
    expect(ruins).toEqual([])
  })
})

describe('busca acha o conteúdo de cada aba', () => {
  const casos: [string, string][] = [
    ['fieldbus', 'fieldbus'],
    ['barreira', 'fieldbus/barreiras'],
    ['barreira de campo 13 V', 'fieldbus/barreiras'],
    ['terminador', 'fieldbus/fisica'],
    ['aterramento da blindagem', 'fieldbus/aterramento'],
    ['live list', 'fieldbus/las'],
    ['bloco AI', 'fieldbus/blocos/ai'],
    ['modo OOS', 'fieldbus/blocos'],
    ['instrumento reinicia em ciclo na barreira', 'fieldbus/problemas/b-sobrecarga'],
    ['comunicador 475', 'comunicadores/475'],
    ['Trex', 'comunicadores/trex'],
    ['resistor de 250', 'comunicadores/resistor'],
    ['onde ligar o comunicador HART', 'comunicadores/ligacao'],
    ['damping', 'comunicadores/475'],
    ['placa de orifício', 'calculos/vazao-orificio'],
    ['placa orifício', 'calculos/vazao-orificio'],
    ['selo remoto', 'calculos/nivel-selo-duplo'],
    ['desafio', 'simulacoes/desafio/vazao-carga'],
    ['malha em cascata', 'simulacoes/exemplo/cascata'],
    ['loop test', 'simulacoes/livre'],
    ['fluido de selagem', 'modulo/pressao/licao/fluido-selagem'],
    ['glicerina', 'modulo/pressao/licao/fluido-selagem'],
    ['manifold', 'modulo/pressao/licao/instalacao-manifold'],
    ['Pt100 a 4 fios', 'modulo/temperatura/pratica/pt100-fios'],
    ['LOPA', 'modulo/sis-iec-61511/pratica/lopa'],
  ]
  test.each(casos)('“%s” → %s', (pergunta, caminho) => {
    expect(buscar(pergunta).paginas.map((p) => p.caminho)).toContain(caminho)
  })

  test('siglas curtas valem inteiras (LAS não acha laser, SIL não acha silicone)', () => {
    expect(buscar('LAS').paginas.map((p) => p.caminho)).not.toContain('calculos/nivel-tempo-voo')
    expect(buscar('SIL').paginas.every((p) => !/silicone/i.test(p.titulo + p.resumo))).toBe(true)
  })

  test('parte do nome acha o termo do glossário', () => {
    expect(buscar('barreira').termos.map((t) => t.termo)).toContain('Barreira de campo')
  })

  test.each([
    ['damping', 'Damping'],
    ['burnout', 'Burnout'],
    ['re-range', 'Re-range'],
    ['loop test', 'Loop test'],
    ['resistor de 250', 'Resistor de 250 Ω'],
  ])('“%s” acha o termo %s no glossário', (pergunta, termo) => {
    expect(buscar(pergunta).termos.map((t) => t.termo)).toContain(termo)
  })

  test('cada pergunta frequente é achada pelo próprio texto', () => {
    expect(FAQ.filter((f) => buscar(f.pergunta).faqs[0]?.id !== f.id).map((f) => f.id)).toEqual([])
  })

  test('uma palavra solta não traz resposta de outro assunto', () => {
    // "campo" aparece na resposta sobre balões do P&ID, mas a pergunta é sobre a barreira do Fieldbus
    expect(buscar('barreira de campo 13 V').faqs.map((f) => f.id)).not.toContain('balao-linha')
  })

  test('palavras sem relação com o app não trazem nada', () => {
    const r = buscar('receita de bolo de cenoura')
    expect(r.paginas).toEqual([])
    expect(r.termos).toEqual([])
    expect(r.faqs).toEqual([])
  })
})
