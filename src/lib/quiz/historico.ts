// Histórico das perguntas já respondidas, por grupo (um módulo, a aba Fieldbus...), salvo só no aparelho.
// Serve para a próxima rodada preferir o que a pessoa ainda não viu.

import { avisarMudanca } from '../conta/aviso'

const CHAVE = 'instrumentacao:perguntas-vistas:v1'
/** Quantos itens guardar por grupo: o suficiente para dar a volta no banco de qualquer módulo. */
const LIMITE = 300

type Historico = Record<string, string[]>

function ler(): Historico {
  try {
    const bruto = localStorage.getItem(CHAVE)
    const dados = bruto ? (JSON.parse(bruto) as Historico) : {}
    return dados && typeof dados === 'object' ? dados : {}
  } catch {
    return {}
  }
}

/** Modelos já vistos no grupo, do mais antigo para o mais recente. */
export function perguntasVistas(grupo: string): string[] {
  const lista = ler()[grupo]
  return Array.isArray(lista) ? lista : []
}

/** Marca um modelo (id da pergunta fixa ou do gerador) como visto agora. */
export function marcarVista(grupo: string, modelo: string) {
  try {
    const h = ler()
    const lista = (Array.isArray(h[grupo]) ? h[grupo] : []).filter((x) => x !== modelo)
    lista.push(modelo)
    h[grupo] = lista.slice(-LIMITE)
    localStorage.setItem(CHAVE, JSON.stringify(h))
    avisarMudanca()
  } catch {
    // Armazenamento cheio ou bloqueado (modo privado): só perde a preferência por perguntas novas.
  }
}

/** Apaga o histórico (junto com "zerar progresso"). */
export function zerarHistorico() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada a fazer
  }
}
