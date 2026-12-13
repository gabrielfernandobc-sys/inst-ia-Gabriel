// "Verificar diagrama": aponta o que está solto ou incoerente, com explicação curta.
import { CATALOGO } from './catalogo'
import { ligadoEm, medidoPor, textoTag } from './diagrama'
import type { Diagrama, Peca } from './tipos'

export interface Achado {
  peca?: string
  nivel: 'erro' | 'aviso' | 'dica'
  texto: string
}

export function validar(d: Diagrama): Achado[] {
  const r: Achado[] = []
  if (!d.pecas.length) return [{ nivel: 'dica', texto: 'Comece tirando peças do almoxarifado: uma entrada, uma válvula e uma saída.' }]
  const nome = (p: Peca) => (CATALOGO[p.tipo].categoria === 'instrumento' || p.tipo === 'valvula-controle' ? textoTag(d, p) : (p.nome ?? CATALOGO[p.tipo].rotulo))
  const sai = (p: Peca, porta: string) => d.ligacoes.some((l) => l.de === p.id && l.portaDe === porta)
  const chega = (p: Peca, porta: string) => d.ligacoes.some((l) => l.para === p.id && l.portaPara === porta)
  const enviaSinal = (p: Peca, porta: string) => d.ligacoes.some((l) => l.de === p.id && l.portaDe === porta && l.tipo === 'sinal')

  for (const p of d.pecas) {
    switch (p.tipo) {
      case 'entrada':
        if (!sai(p, 'out')) r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: a entrada não está ligada a nada.` })
        break
      case 'saida':
        if (!chega(p, 'in')) r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: nenhuma linha chega nesta saída.` })
        break
      case 'tanque':
        if (!chega(p, 'in')) r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: nada entra no tanque.` })
        if (!sai(p, 'out')) r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: o tanque não tem saída e vai transbordar.` })
        break
      case 'trocador':
        if (!chega(p, 'in') || !sai(p, 'out'))
          r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: o lado dos tubos (produto) precisa de entrada e saída.` })
        if (chega(p, 'casco-in') && !sai(p, 'casco-out'))
          r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: o vapor entra no casco mas não sai. Ligue a saída de baixo ao condensado.` })
        if (!chega(p, 'casco-in')) r.push({ peca: p.id, nivel: 'dica', texto: `${nome(p)}: sem vapor no casco, o trocador não aquece.` })
        break
      case 'bomba':
      case 'placa':
      case 'valvula-manual':
      case 'valvula-controle':
        if (!chega(p, 'in') || !sai(p, 'out'))
          r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: ${CATALOGO[p.tipo].rotulo.toLowerCase()} com um dos lados solto.` })
        if (p.tipo === 'valvula-controle' && !ligadoEm(d, p.id, 'sinal'))
          r.push({
            peca: p.id,
            nivel: 'aviso',
            texto: `${nome(p)}: sem sinal, a válvula fica na posição de falha (${p.falha === 'abre' ? 'aberta' : 'fechada'}). Ligue um controlador a ela.`,
          })
        if (p.tipo === 'bomba' && !p.ligada) r.push({ peca: p.id, nivel: 'dica', texto: `${nome(p)}: a bomba está desligada.` })
        break
      case 'transmissor': {
        const alvo = medidoPor(d, p)
        if (!alvo) r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: não mede nada. Ligue-o a uma peça do processo.` })
        else {
          if (p.variavel === 'L' && alvo.tipo !== 'tanque')
            r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: transmissor de nível precisa medir um tanque ou vaso.` })
          if (p.variavel === 'F' && alvo.tipo === 'tanque')
            r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: vazão se mede na linha, não no tanque.` })
          if (p.variavel === 'F' && alvo.tipo !== 'placa')
            r.push({ peca: p.id, nivel: 'dica', texto: `${nome(p)}: num P&ID, o FT por pressão diferencial fica numa placa de orifício (FE).` })
        }
        if (!enviaSinal(p, 'sinal'))
          r.push({ peca: p.id, nivel: 'dica', texto: `${nome(p)}: o sinal não vai para nenhum controlador ou indicador.` })
        break
      }
      case 'controlador':
        if (!ligadoEm(d, p.id, 'pv')) r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: o controlador não recebe medição (PV).` })
        if (!enviaSinal(p, 'mv')) r.push({ peca: p.id, nivel: 'erro', texto: `${nome(p)}: a saída do controlador não vai a lugar nenhum.` })
        break
      case 'indicador':
        if (!ligadoEm(d, p.id, 'pv')) r.push({ peca: p.id, nivel: 'aviso', texto: `${nome(p)}: o indicador não recebe sinal.` })
        break
    }
  }
  const ordem = { erro: 0, aviso: 1, dica: 2 }
  return r.sort((a, b) => ordem[a.nivel] - ordem[b.nivel])
}
