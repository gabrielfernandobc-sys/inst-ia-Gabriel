// Defeitos que a aba Simulações injeta numa malha para o técnico achar com o comunicador.
// Cada defeito sabe se aplicar, dizer se já foi corrigido e, quando a correção é física
// (trocar sensor, refazer emenda), ser corrigido pelo botão de campo depois do diagnóstico.
import { bloco, equipamento, modoReal, type EquipamentoFF, type SegmentoFF } from '../comunicadores/ff'
import { saidaRealMa, type DispositivoHart } from '../comunicadores/hart'
import { FAIXA } from './catalogo'
import { paraBase, type Fisico, type ProtocoloTx } from './instrumentos'
import type { Variavel } from './tipos'

export type DefeitoId =
  | 'sensor'
  | 'cabo'
  | 'resistor'
  | 'saida-fixa'
  | 'range'
  | 'amortecimento'
  | 'raiz'
  | 'ff-ai-oos'
  | 'ff-tb-oos'
  | 'ff-rb-oos'
  | 'ff-ai-man'
  | 'ff-escala'

export interface Defeito {
  id: DefeitoId
  protocolo: ProtocoloTx
  /** Nome curto (é a alternativa do diagnóstico) */
  titulo: string
  /** O que o comunicador mostra (aparece depois do diagnóstico certo) */
  comoAchar: string
  /** Como corrigir */
  correcao: string
  /** Correção física: texto do botão de campo. Sem ele, a correção é feita no comunicador. */
  noCampo?: string
  /** Só faz sentido nestas variáveis */
  variaveis?: Variavel[]
}

export const DEFEITOS: Defeito[] = [
  {
    id: 'sensor',
    protocolo: 'hart',
    titulo: 'Sensor do transmissor aberto (falha do sensor)',
    comoAchar:
      'O comunicador conecta normalmente, mas a PV aparece com traços e o estado do equipamento diz "Field device malfunction: sensor failure". O autoteste falha e a saída está na corrente de alarme (acima de 21 mA ou abaixo de 3,6 mA, conforme a chave de alarme).',
    correcao: 'Trocar o módulo sensor (ou o transmissor). Antes, um teste de malha fixando 12 mA mostra que cabo e cartão estão bons: o problema é só o sensor.',
    noCampo: 'Trocar o módulo sensor',
  },
  {
    id: 'cabo',
    protocolo: 'hart',
    titulo: 'Malha interrompida (cabo ou emenda aberta)',
    comoAchar:
      'Com a ligação certa, o comunicador não acha nenhum equipamento, em nenhum ponto. O display do transmissor está apagado e o Trex nos bornes de mA, em série, mede 0 mA. Sensor em falha daria corrente de alarme e o comunicador ainda conversaria.',
    correcao: 'Percorrer a malha medindo tensão: achar a emenda aberta na caixa de junção e refazer.',
    noCampo: 'Refazer a emenda na caixa de junção',
  },
  {
    id: 'resistor',
    protocolo: 'hart',
    titulo: 'Resistência da malha baixa para o HART',
    comoAchar:
      'O SDCD lê a medição normalmente, mas o comunicador ligado no transmissor ou no cartão não acha o equipamento. Com o resistor de 250 Ω do kit em série (475) ou o Trex em série com o resistor interno, ele conecta: faltava resistência na malha (havia um jumper sobre o resistor de 250 Ω, sobrando só o shunt de 50 Ω do cartão).',
    correcao: 'Tirar o jumper e deixar o resistor de 250 Ω na malha (mínimo de 230 Ω para o HART).',
    noCampo: 'Tirar o jumper do resistor de 250 Ω',
  },
  {
    id: 'saida-fixa',
    protocolo: 'hart',
    titulo: 'Saída do transmissor fixada (teste de malha esquecido)',
    comoAchar:
      'A PV do SDCD parou numa linha reta, sem ruído nenhum, enquanto a PV no comunicador continua mudando. O estado do equipamento mostra "Analog output fixed" e o PV AO não acompanha a PV.',
    correcao: 'No comunicador, Loop test › End: a saída volta a seguir a PV. Avise a operação antes.',
  },
  {
    id: 'range',
    protocolo: 'hart',
    titulo: 'Range do transmissor diferente do range do SDCD',
    comoAchar:
      'O comunicador mostra um valor e o SDCD mostra outro, com diferença proporcional (o dobro, por exemplo). O PV LRV ou o PV URV do transmissor não batem com o range configurado no SDCD.',
    correcao: 'Fazer o re-range pelo teclado (PV LRV e PV URV) para o mesmo range do SDCD e enviar (SEND).',
  },
  {
    id: 'amortecimento',
    protocolo: 'hart',
    titulo: 'Amortecimento (PV Damp) alto demais',
    comoAchar:
      'A PV do SDCD fica lisa demais e atrasada: a malha responde devagar e passa a oscilar. No comunicador, o PV Damp está em dezenas de segundos.',
    correcao: 'Voltar o PV Damp para um valor pequeno (até 1 ou 2 s) e enviar.',
  },
  {
    id: 'raiz',
    protocolo: 'hart',
    titulo: 'Raiz quadrada extraída duas vezes',
    comoAchar:
      'Em vazões baixas o SDCD lê bem mais do que deveria, e a diferença some perto do fim da escala. No comunicador, a função de transferência (PV Xfer fnctn) está em raiz quadrada, mas o sinal deste FT já é linear em vazão.',
    correcao: 'Mudar a função de transferência para Linear e enviar (a raiz só pode ser extraída num lugar: no transmissor ou no SDCD).',
    variaveis: ['F'],
  },
  {
    id: 'ff-ai-oos',
    protocolo: 'ff',
    titulo: 'Bloco AI fora de serviço (OOS)',
    comoAchar: 'No comunicador, o AI do transmissor está com MODE_BLK Target e Actual em OOS, BLOCK_ERR "Out of Service" e OUT com status Bad. O TB e o RB estão em Auto.',
    correcao: 'Mudar o Target do AI para Auto (o modo normal). O status volta a Good e o SDCD volta a controlar.',
  },
  {
    id: 'ff-tb-oos',
    protocolo: 'ff',
    titulo: 'Bloco transdutor (TB) fora de serviço',
    comoAchar: 'O AI está em Auto, mas o OUT sai com status Bad. O TB está em OOS: alguém esqueceu de voltar depois de uma calibração.',
    correcao: 'Mudar o Target do TB para Auto.',
  },
  {
    id: 'ff-rb-oos',
    protocolo: 'ff',
    titulo: 'Resource block (RB) fora de serviço',
    comoAchar: 'Todos os blocos do equipamento mostram Actual OOS, mesmo com o Target do AI e do TB em Auto. O RB está em OOS (RS_STATE Standby).',
    correcao: 'Mudar o Target do RB para Auto: com o RB fora de serviço, nenhum bloco do equipamento roda.',
  },
  {
    id: 'ff-ai-man',
    protocolo: 'ff',
    titulo: 'Bloco AI em manual (OUT escrito à mão)',
    comoAchar: 'A PV do SDCD parou numa linha reta. No comunicador, o AI está em Man e o OUT sai com status Uncertain, valendo o OUT (Man) digitado.',
    correcao: 'Mudar o Target do AI para Auto.',
  },
  {
    id: 'ff-escala',
    protocolo: 'ff',
    titulo: 'Escala do AI (XD_SCALE) errada',
    comoAchar: 'O SDCD lê o dobro do que o TB mede (PRIMARY_VALUE). No AI, o XD_SCALE EU at 100% está diferente do range do processo.',
    correcao: 'Pôr o AI em OOS, corrigir o XD_SCALE EU at 100% (e o OUT_SCALE, se precisar) e voltar o AI para Auto. Escala só muda com o bloco em OOS.',
  },
]

export const defeito = (id: DefeitoId) => DEFEITOS.find((x) => x.id === id)!

/** Defeitos que fazem sentido para o transmissor (protocolo e variável) */
export function defeitosPara(protocolo: ProtocoloTx, v: Variavel): Defeito[] {
  return DEFEITOS.filter((x) => x.protocolo === protocolo && (!x.variaveis || x.variaveis.includes(v)))
}

export interface AlvoDefeito {
  variavel: Variavel
  dev?: DispositivoHart
  seg?: SegmentoFF
  tagFF?: string
  fisico: Fisico
}

const ff = (a: AlvoDefeito): { eq: EquipamentoFF; seg: SegmentoFF } => {
  if (!a.seg || !a.tagFF) throw new Error('Transmissor FF sem segmento')
  return { eq: equipamento(a.seg, a.tagFF), seg: a.seg }
}

/** Põe o defeito na malha */
export function aplicarDefeito(id: DefeitoId, a: AlvoDefeito, sorteio = Math.random) {
  const f = FAIXA[a.variavel]
  switch (id) {
    case 'sensor':
      a.dev!.falhaSensor = true
      a.dev!.alarme = sorteio() < 0.5 ? 'alto' : 'baixo'
      break
    case 'cabo':
      a.fisico.cabo = true
      break
    case 'resistor':
      a.fisico.resistor = true
      break
    case 'saida-fixa':
      // Congela no valor de agora: no SDCD não há salto, só a linha que para de mexer
      a.dev!.correnteFixa = Math.round(saidaRealMa(a.dev!) * 100) / 100
      break
    case 'range':
      a.dev!.urvKpa = paraBase(a.variavel, f.min + (f.max - f.min) / 2)
      break
    case 'amortecimento':
      a.dev!.amortecimento = 30
      break
    case 'raiz':
      a.dev!.transferencia = 'raiz'
      break
    case 'ff-ai-oos':
      bloco(ff(a).eq, 'ai').alvo = 'OOS'
      break
    case 'ff-tb-oos':
      bloco(ff(a).eq, 'tb').alvo = 'OOS'
      break
    case 'ff-rb-oos':
      bloco(ff(a).eq, 'rb').alvo = 'OOS'
      break
    case 'ff-ai-man': {
      const ai = bloco(ff(a).eq, 'ai')
      ai.p.OUT_MAN = Math.round(Number(ai.p.OUT) * 10) / 10
      ai.alvo = 'Man'
      break
    }
    case 'ff-escala':
      bloco(ff(a).eq, 'ai').p.XD_MAX = f.min + (f.max - f.min) / 2
      break
  }
}

const perto = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol

/** A malha voltou ao normal? */
export function defeitoResolvido(id: DefeitoId, a: AlvoDefeito): boolean {
  const f = FAIXA[a.variavel]
  switch (id) {
    case 'sensor':
      return !a.dev!.falhaSensor
    case 'cabo':
      return !a.fisico.cabo
    case 'resistor':
      return !a.fisico.resistor
    case 'saida-fixa':
      return a.dev!.correnteFixa === null
    case 'range': {
      const tol = (paraBase(a.variavel, f.max) - paraBase(a.variavel, f.min)) * 0.005
      return perto(a.dev!.lrvKpa, paraBase(a.variavel, f.min), tol) && perto(a.dev!.urvKpa, paraBase(a.variavel, f.max), tol)
    }
    case 'amortecimento':
      return a.dev!.amortecimento <= 2
    case 'raiz':
      return a.dev!.transferencia === 'linear'
    case 'ff-ai-oos':
    case 'ff-ai-man': {
      const { eq, seg } = ff(a)
      return modoReal(eq, bloco(eq, 'ai'), seg) === 'Auto'
    }
    case 'ff-tb-oos': {
      const { eq } = ff(a)
      return bloco(eq, 'tb').alvo === 'Auto'
    }
    case 'ff-rb-oos': {
      const { eq } = ff(a)
      return bloco(eq, 'rb').alvo === 'Auto'
    }
    case 'ff-escala': {
      const { eq, seg } = ff(a)
      const ai = bloco(eq, 'ai')
      const tol = (f.max - f.min) * 0.005
      return perto(Number(ai.p.XD_MAX), f.max, tol) && perto(Number(ai.p.XD_MIN), f.min, tol) && modoReal(eq, ai, seg) === 'Auto'
    }
  }
}

/** Correção física (botão de campo), depois do diagnóstico certo */
export function corrigirNoCampo(id: DefeitoId, a: AlvoDefeito) {
  if (id === 'sensor') a.dev!.falhaSensor = false
  if (id === 'cabo') a.fisico.cabo = false
  if (id === 'resistor') a.fisico.resistor = false
}

/** Tira o defeito sem precisar do diagnóstico (botão "encerrar"): a malha volta ao normal */
export function desfazerDefeito(id: DefeitoId, a: AlvoDefeito) {
  const f = FAIXA[a.variavel]
  switch (id) {
    case 'sensor':
    case 'cabo':
    case 'resistor':
      corrigirNoCampo(id, a)
      break
    case 'saida-fixa':
      a.dev!.correnteFixa = null
      break
    case 'range':
      a.dev!.lrvKpa = paraBase(a.variavel, f.min)
      a.dev!.urvKpa = paraBase(a.variavel, f.max)
      break
    case 'amortecimento':
      a.dev!.amortecimento = 0.4
      break
    case 'raiz':
      a.dev!.transferencia = 'linear'
      break
    case 'ff-escala': {
      const ai = bloco(ff(a).eq, 'ai')
      Object.assign(ai.p, { XD_MIN: f.min, XD_MAX: f.max, OUT_MIN: f.min, OUT_MAX: f.max })
      ai.alvo = 'Auto'
      break
    }
    default: {
      const { eq } = ff(a)
      for (const b of eq.blocos) b.alvo = b.normal
    }
  }
}
