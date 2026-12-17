// Índice das páginas do app para a busca do tira-dúvidas: módulos, lições e práticas, calculadoras, seções e blocos
// do Fieldbus, lições e simuladores dos comunicadores e simulações. Fica tudo no aparelho, sem servidor.
//
// Quase tudo sai direto das listas de cada aba, então conteúdo novo entra na busca sozinho. A exceção são as lições e
// práticas dos módulos, que carregam sob demanda: os títulos delas ficam em indice-licoes.ts, gerado por
// `npm run indice`. O teste indice.test.ts falha quando esse arquivo fica desatualizado.
import { CALCULADORAS } from '../../lib/calculos'
import { GRANDEZAS } from '../../lib/calculos/tipos'
import { APARELHOS, LICOES_COMUNICADORES } from '../../lib/comunicadores/secoes'
import { BLOCOS } from '../../lib/fieldbus/blocos'
import { GRUPOS, PROBLEMAS } from '../../lib/fieldbus/problemas'
import { SECOES_FIELDBUS } from '../../lib/fieldbus/secoes'
import { MODULOS } from '../../lib/modulos'
import { DESAFIOS, EXEMPLOS } from '../../lib/simulacao/modelos'
import { LICOES_INDICE } from './indice-licoes'

/** Lição ou prática de um módulo, como fica no índice gerado. */
export interface EntradaLicao {
  modulo: string
  secao: 'licao' | 'pratica'
  id: string
  titulo: string
  resumo: string
  /** Pontos-chave da lição, só para a busca. */
  chaves?: string
}

export interface PaginaApp {
  /** Caminho no app, sem '#/'. */
  caminho: string
  titulo: string
  /** Onde fica, mostrado junto do título: "Pressão · Lição", "Cálculos · Placa de orifício"… */
  onde: string
  resumo: string
  /** Palavras que só ajudam a busca (tópicos, pontos-chave, parâmetros). */
  chaves: string
  /** Rótulo curto para links ("Fieldbus · Barreiras Ex"); sem ele, vale o título. */
  curto?: string
}

function montar(): PaginaApp[] {
  const p: PaginaApp[] = []
  const tituloModulo = new Map(MODULOS.map((m) => [m.id, m.titulo]))

  // Módulos e ferramentas
  for (const m of MODULOS) {
    if (m.status !== 'disponivel' || m.rota === 'duvidas') continue
    p.push({ caminho: m.rota ?? `modulo/${m.id}`, titulo: m.titulo, onde: m.rota ? 'Ferramenta' : 'Módulo', resumo: m.resumo, chaves: m.topicos.join(' ') })
  }

  // Abas
  p.push(
    {
      caminho: 'simulacoes',
      titulo: 'Simulações: monte a malha e veja funcionar',
      onde: 'Simulações',
      resumo: 'Exemplos prontos, desafios e editor livre de P&ID com a malha rodando.',
      chaves: 'simulação simulador malha de controle P&ID PID',
    },
    {
      caminho: 'simulacoes/livre',
      titulo: 'Editor de diagramas (P&ID)',
      onde: 'Simulações · Editor livre',
      resumo: 'Monte seu P&ID, ligue as linhas e simule. Fica salvo neste aparelho.',
      chaves: 'montar ligar simular almoxarifado tubulação fiação controlador set point sintonia comunicador na malha defeito teste de malha loop test range damping',
    },
    {
      caminho: 'calculos',
      titulo: 'Cálculos: fórmulas de campo, com a conta animada',
      onde: 'Cálculos',
      resumo: 'Range de transmissor, placa de orifício, selo remoto, termopar e Pt100, passo a passo.',
      chaves: 'calculadora cálculo fórmula conta range LRV URV',
    },
    {
      caminho: 'comunicadores',
      titulo: 'Comunicadores: ligar, configurar e não errar',
      onde: 'Comunicadores',
      resumo: 'Onde prender as garras, resistor de 250 Ω, erros comuns e simuladores tipo 475 e tipo Trex.',
      chaves: 'comunicador de campo HART Foundation Fieldbus FF configurar',
    },
  )
  for (const s of SECOES_FIELDBUS) {
    p.push({
      caminho: s.id ? `fieldbus/${s.id}` : 'fieldbus',
      titulo: s.id ? s.titulo : `Fieldbus: ${s.titulo.toLowerCase()}`,
      onde: s.id ? `Fieldbus · ${s.nome}` : 'Fieldbus',
      curto: s.id ? `Fieldbus · ${s.nome}` : 'Fieldbus',
      resumo: s.resumo,
      chaves: `Foundation Fieldbus ${s.chaves}`,
    })
  }

  // Lições e práticas dos módulos (índice gerado)
  for (const l of LICOES_INDICE) {
    p.push({
      caminho: `modulo/${l.modulo}/${l.secao}/${l.id}`,
      titulo: l.titulo,
      onde: `${tituloModulo.get(l.modulo) ?? l.modulo} · ${l.secao === 'licao' ? 'Lição' : 'Prática'}`,
      resumo: l.resumo,
      chaves: l.chaves ?? '',
    })
  }

  // Comunicadores
  for (const l of LICOES_COMUNICADORES) {
    p.push({ caminho: `comunicadores/${l.id}`, titulo: l.titulo, onde: 'Comunicadores · Lição', curto: `Comunicadores · ${l.titulo}`, resumo: l.resumo, chaves: l.chaves })
  }
  for (const a of APARELHOS) p.push({ caminho: `comunicadores/${a.id}`, titulo: a.titulo, onde: 'Comunicadores · Simulador', resumo: a.resumo, chaves: a.chaves })

  // Cálculos
  for (const g of GRANDEZAS) p.push({ caminho: `calculos/${g.id}`, titulo: `Cálculos de ${g.nome.toLowerCase()}`, onde: 'Cálculos', resumo: g.resumo, chaves: 'calculadora' })
  for (const c of CALCULADORAS) {
    const g = GRANDEZAS.find((x) => x.id === c.grandeza)
    p.push({ caminho: `calculos/${c.id}`, titulo: c.tipo, onde: `Cálculos · ${c.tecnologia}`, resumo: c.resumo, chaves: `calculadora ${g?.nome ?? ''} ${c.norma ?? ''}` })
  }

  // Fieldbus: blocos e problemas típicos
  for (const b of BLOCOS) {
    p.push({
      caminho: `fieldbus/blocos/${b.id}`,
      titulo: `${b.sigla}: ${b.nome}`,
      onde: 'Fieldbus · Bloco',
      curto: `Fieldbus · bloco ${b.sigla}`,
      resumo: b.resumo,
      chaves: `bloco ${b.nomeIngles} ${b.parametros.map((x) => x.nome).join(' ')}`,
    })
  }
  for (const pr of PROBLEMAS) {
    p.push({
      caminho: `fieldbus/problemas/${pr.id}`,
      titulo: pr.titulo,
      onde: 'Fieldbus · Problema típico',
      resumo: pr.sintoma,
      chaves: `problema defeito ${GRUPOS.find((g) => g.id === pr.grupo)?.nome ?? ''}`,
    })
  }

  // Simulações
  for (const e of EXEMPLOS) p.push({ caminho: `simulacoes/exemplo/${e.id}`, titulo: e.titulo, onde: 'Simulações · Exemplo', resumo: e.resumo, chaves: 'simulação malha' })
  for (const d of DESAFIOS) p.push({ caminho: `simulacoes/desafio/${d.id}`, titulo: d.titulo, onde: 'Simulações · Desafio', resumo: d.contexto, chaves: `desafio simulação ${d.objetivo}` })

  return p
}

let cache: PaginaApp[] | undefined

/** Todas as páginas que a busca conhece, na ordem de desempate (módulos e abas primeiro). */
export function paginasDoApp(): PaginaApp[] {
  return (cache ??= montar())
}

/** Página do índice por caminho (para o glossário mostrar "Aprender em: …"). */
export function paginaPorCaminho(caminho: string): PaginaApp | undefined {
  return paginasDoApp().find((p) => p.caminho === caminho)
}
