// Regras de ligação do comunicador: dado o cenário (malha HART, bancada, segmento FF), onde as garras
// estão presas e em quais bornes do comunicador, diz se há comunicação e explica o porquê.

export type Aparelho = '475' | 'trex'
export type Protocolo = 'hart' | 'ff'

/** malha e malha-ff: o transmissor da planta montada na aba Simulações (não aparecem nos simuladores da aba Comunicadores) */
export type Cenario = 'campo' | 'bancada' | 'solto' | 'ff' | 'ff-solto' | 'malha' | 'malha-ff'
/** tx = bornes do transmissor; resistor = sobre o resistor; fonte = bornes da fonte; serie = malha aberta e comunicador em série; caixa = caixa de junção FF */
export type Ponto = 'tx' | 'resistor' | 'fonte' | 'serie' | 'caixa'
export type Borne = 'hart' | 'hart-pwr' | 'ff' | 'ff-pwr' | 'ma'

export interface Ligacao {
  aparelho: Aparelho
  cenario: Cenario
  ponto: Ponto
  borne: Borne
  /** 475: resistor de 250 Ω do kit inserido em série na malha (bancada) */
  resistorKit: boolean
  /** Trex: resistor interno de 250 Ω ligado (pelo assistente de conexão) */
  resistorInterno: boolean
  /** Garras trocadas (+ no −) */
  invertido: boolean
  /** Malha da aba Simulações: resistência que o cartão do SDCD põe na malha (padrão 250 Ω) */
  rCartao?: number
  /** Malha da aba Simulações: cabo interrompido entre o SDCD e o transmissor (0 mA) */
  semCorrente?: boolean
}

export interface Resultado {
  ok: boolean
  /** Protocolo que conversa, quando ok */
  protocolo?: Protocolo
  titulo: string
  explicacao: string
  /** Situação que pode danificar algo ou derrubar a medição do processo */
  perigo?: boolean
  /** Corrente na malha (mA) e se a malha foi aberta */
  correnteMa?: number
  malhaAberta?: boolean
  /** Amplitude do sinal HART visto pelo comunicador (mV pico a pico) */
  sinalMv?: number
  /** Resistência total da malha vista pelo sinal (Ω) */
  resistencia?: number
}

export const CENARIOS: Record<Cenario, { titulo: string; resumo: string; protocolo: Protocolo; aparelhos: Aparelho[] }> = {
  campo: {
    titulo: 'Malha em operação',
    resumo: 'Cartão de entrada do SDCD com fonte de 24 V e resistor de 250 Ω. O transmissor está no campo.',
    protocolo: 'hart',
    aparelhos: ['475', 'trex'],
  },
  bancada: {
    titulo: 'Bancada: fonte direto no transmissor',
    resumo: 'Fonte de 24 V ligada direto nos bornes do transmissor, sem nenhum resistor na malha.',
    protocolo: 'hart',
    aparelhos: ['475', 'trex'],
  },
  solto: {
    titulo: 'Transmissor solto, sem fonte',
    resumo: 'Transmissor HART na bancada sem alimentação nenhuma. O Trex pode alimentá-lo.',
    protocolo: 'hart',
    aparelhos: ['trex'],
  },
  ff: {
    titulo: 'Segmento FF energizado',
    resumo: 'Segmento H1 com fonte, condicionador e dois terminadores. PT-201 e FV-201 na caixa de junção.',
    protocolo: 'ff',
    aparelhos: ['475', 'trex'],
  },
  'ff-solto': {
    titulo: 'Equipamento FF solto na bancada',
    resumo: 'Transmissor FF sem segmento e sem alimentação. O Trex pode alimentar um equipamento sozinho.',
    protocolo: 'ff',
    aparelhos: ['trex'],
  },
  malha: {
    titulo: 'Malha da simulação',
    resumo: 'Transmissor HART da planta montada no editor, ligado ao cartão de entrada do SDCD (24 V e 250 Ω).',
    protocolo: 'hart',
    aparelhos: [],
  },
  'malha-ff': {
    titulo: 'Segmento da simulação',
    resumo: 'Transmissor FF da planta montada no editor, num segmento H1 energizado pelo SDCD.',
    protocolo: 'ff',
    aparelhos: [],
  },
}

export const PONTOS: Record<Ponto, string> = {
  tx: 'Bornes do transmissor (em paralelo com ele)',
  resistor: 'Sobre o resistor de 250 Ω (em paralelo com ele)',
  fonte: 'Bornes da fonte',
  serie: 'Abrir a malha e ligar em série',
  caixa: 'Caixa de junção do segmento',
}

export const BORNES: Record<Aparelho, Borne[]> = {
  '475': ['hart', 'ff'],
  trex: ['ma', 'hart-pwr', 'hart', 'ff-pwr', 'ff'],
}

export const NOME_BORNE: Record<Borne, string> = {
  hart: 'HART',
  'hart-pwr': 'HART + pwr',
  ff: 'FF',
  'ff-pwr': 'FF pwr',
  ma: 'mA',
}

/** Pontos que fazem sentido em cada cenário */
export function pontosDoCenario(c: Cenario, resistorKit: boolean): Ponto[] {
  if (c === 'campo' || c === 'malha') return ['tx', 'resistor', 'fonte', 'serie']
  if (c === 'bancada') return resistorKit ? ['tx', 'resistor', 'fonte', 'serie'] : ['tx', 'fonte', 'serie']
  if (c === 'ff' || c === 'malha-ff') return ['tx', 'caixa']
  return ['tx']
}

/** Mínimo de resistência para o sinal HART (especificação: 230 Ω; 250 Ω é o valor usual) */
export const R_MIN_HART = 230
/** Corrente de pico usada para checar a tensão disponível (saturação/alarme alto) */
export const I_MAX_MA = 22

/** Corrente típica que o transmissor está mandando nas cenas (mA) */
const CORRENTE_PROCESSO = 10.4

export function avaliarLigacao(l: Ligacao): Resultado {
  const cen = CENARIOS[l.cenario]
  if (cen.protocolo === 'ff') return avaliarFf(l)
  return avaliarHart(l)
}

function avaliarHart(l: Ligacao): Resultado {
  const energizada = l.cenario !== 'solto'
  const rFixo =
    (l.cenario === 'campo' ? 250 : 0) +
    (l.cenario === 'malha' ? (l.rCartao ?? 250) : 0) +
    ((l.cenario === 'bancada' || l.cenario === 'malha') && l.resistorKit ? 250 : 0)

  // Malha da simulação com o cabo interrompido: não há corrente nem transmissor ligado para responder
  if (l.cenario === 'malha' && l.semCorrente) {
    if (l.borne === 'ma' && l.ponto === 'serie')
      return {
        ok: false,
        titulo: 'Corrente zero na malha',
        explicacao:
          'Em série, os bornes de mA medem a corrente: 0 mA. A malha está interrompida em algum ponto (cabo, emenda ou borne solto). Com o transmissor ligado, nunca daria menos de 3,6 mA.',
        correnteMa: 0,
      }
    if (l.borne === 'hart')
      return {
        ok: false,
        titulo: 'Nenhum equipamento respondeu',
        explicacao:
          'A ligação do comunicador está certa, mas ninguém responde: sem corrente na malha, o transmissor está apagado. Meça a corrente em série (Trex nos bornes de mA) e confira a tensão nos bornes do transmissor.',
        correnteMa: 0,
        malhaAberta: true,
      }
  }

  if (l.borne === 'ma') {
    if (!energizada) return { ok: false, titulo: 'Nada para medir', explicacao: 'Os bornes de mA medem corrente, e a malha está sem alimentação.', correnteMa: 0 }
    if (l.ponto === 'serie')
      return {
        ok: false,
        titulo: 'Medindo a corrente, mas sem HART',
        explicacao:
          'Em série, os bornes de mA funcionam como um amperímetro: dá para ler a corrente da malha. Mas eles não conversam HART; para isso use os bornes HART.',
        correnteMa: CORRENTE_PROCESSO,
      }
    return {
      ok: false,
      perigo: true,
      titulo: 'Curto na malha!',
      explicacao:
        'Os bornes de mA têm resistência quase zero. Em paralelo com uma malha energizada eles viram um curto: a corrente dispara, o fusível do comunicador pode queimar e o SDCD perde a medição. Nunca ligue os bornes de mA em paralelo.',
      correnteMa: 0,
    }
  }

  if (l.borne === 'ff' || l.borne === 'ff-pwr') {
    if (l.borne === 'ff-pwr' && energizada)
      return {
        ok: false,
        perigo: true,
        titulo: 'Alimentação FF numa malha 4–20 mA',
        explicacao: 'Os bornes FF pwr alimentam um equipamento Fieldbus. Numa malha HART energizada isso soma tensão à malha e pode distorcer a corrente. Use os bornes HART.',
        correnteMa: CORRENTE_PROCESSO,
      }
    return {
      ok: false,
      titulo: 'Bornes errados',
      explicacao: 'Os bornes FF só conversam Foundation Fieldbus. Para um transmissor HART, use os bornes HART do comunicador.',
      correnteMa: energizada ? CORRENTE_PROCESSO : 0,
    }
  }

  if (l.borne === 'hart-pwr') {
    if (energizada)
      return {
        ok: false,
        perigo: true,
        titulo: 'Fonte externa já ligada',
        explicacao:
          'HART + pwr serve para o comunicador alimentar o transmissor. Com a malha já energizada, ficam duas fontes na mesma malha: o manual manda não somar alimentação externa. Use os bornes HART, ou desligue o transmissor da malha antes.',
        correnteMa: CORRENTE_PROCESSO,
      }
    return {
      ok: true,
      protocolo: 'hart',
      titulo: 'O comunicador alimenta e conversa',
      explicacao:
        'Pelos bornes HART + pwr o Trex fornece a tensão da malha e já usa o resistor interno dele (167 Ω neste modo). Não precisa de fonte nem resistor externos.',
      correnteMa: 4,
      sinalMv: 167,
      resistencia: 167,
    }
  }

  // Bornes HART
  if (!energizada)
    return {
      ok: false,
      titulo: 'Transmissor apagado',
      explicacao:
        'O transmissor 2 fios só funciona com a corrente da malha. Sem fonte, não há quem responda. No Trex use HART + pwr; com o 475, monte uma fonte de bancada com resistor de 250 Ω.',
      correnteMa: 0,
    }

  if (l.ponto === 'serie') {
    if (l.aparelho === 'trex' && l.resistorInterno) {
      const r = rFixo + 250
      return {
        ok: true,
        protocolo: 'hart',
        titulo: 'Em série com o resistor interno',
        explicacao: `Com a malha aberta e o Trex em série, o resistor interno de 250 Ω passa a fazer parte da malha (total ${r} Ω). É o jeito indicado no Trex para transmissor 2 fios alimentado por fonte sem resistor.`,
        correnteMa: CORRENTE_PROCESSO,
        sinalMv: r,
        resistencia: r,
      }
    }
    return {
      ok: false,
      perigo: true,
      malhaAberta: true,
      titulo: 'Malha aberta: 0 mA',
      explicacao:
        'Os bornes HART não deixam passar corrente contínua. Em série, o comunicador abre a malha: a corrente cai a zero, o transmissor apaga e o SDCD vê falha de medição (pode até disparar intertravamento).' +
        (l.aparelho === 'trex' ? ' No Trex, em série só com o resistor interno ligado no assistente.' : ''),
      correnteMa: 0,
    }
  }

  if (l.ponto === 'fonte')
    return {
      ok: false,
      titulo: 'Sinal engolido pela fonte',
      explicacao:
        'A fonte tem impedância quase zero para o sinal HART. Ligado nos bornes dela, o comunicador fica sem nenhum resistor entre ele e a fonte e vê praticamente 0 mV. Ligue nos bornes do transmissor ou sobre o resistor.',
      correnteMa: CORRENTE_PROCESSO,
      sinalMv: 0,
      resistencia: 0,
    }

  // Em paralelo com o transmissor ou com o resistor
  if (rFixo < R_MIN_HART && l.cenario === 'malha')
    return {
      ok: false,
      titulo: 'Resistência baixa na malha',
      explicacao:
        `A malha só tem ${rFixo} Ω: os ±0,5 mA do HART viram uns ${rFixo} mV e o comunicador não consegue ler (mínimo de ${R_MIN_HART} Ω). O SDCD continua lendo a corrente normalmente. ` +
        (l.aparelho === 'trex'
          ? 'No Trex, ligue em série com o resistor interno (assistente: "aumentar a resistência da malha").'
          : 'No 475, ponha o resistor de 250 Ω do kit em série na malha.'),
      correnteMa: CORRENTE_PROCESSO,
      sinalMv: rFixo,
      resistencia: rFixo,
    }
  if (rFixo < R_MIN_HART)
    return {
      ok: false,
      titulo: 'Sem resistência na malha',
      explicacao:
        'A fonte está ligada direto no transmissor: a malha tem 0 Ω e o sinal HART (±0,5 mA) não gera tensão nenhuma para o comunicador ler. Coloque um resistor de 250 Ω em série e ligue o comunicador no transmissor ou sobre o resistor.' +
        (l.aparelho === 'trex' && l.resistorInterno ? ' O resistor interno do Trex só entra na malha com o Trex em série.' : ''),
      correnteMa: CORRENTE_PROCESSO,
      sinalMv: rFixo,
      resistencia: rFixo,
    }
  return {
    ok: true,
    protocolo: 'hart',
    titulo: 'Comunicação OK',
    explicacao:
      (l.ponto === 'resistor'
        ? 'Sobre o resistor o comunicador lê a tensão do sinal HART em cima dele. '
        : 'Nos bornes do transmissor o comunicador fica em paralelo com ele, e o resistor fica entre o comunicador e a fonte. ') +
      `Com ${rFixo} Ω, os ±0,5 mA do HART viram cerca de ${rFixo} mV de pico a pico: dá para ler com folga.` +
      (l.invertido ? ' As garras estão trocadas, mas a ligação HART do comunicador não tem polaridade.' : ''),
    correnteMa: CORRENTE_PROCESSO,
    sinalMv: rFixo,
    resistencia: rFixo,
  }
}

function avaliarFf(l: Ligacao): Resultado {
  const energizado = l.cenario === 'ff' || l.cenario === 'malha-ff'
  if (l.borne === 'ma')
    return energizado
      ? {
          ok: false,
          perigo: true,
          titulo: 'Curto no segmento!',
          explicacao:
            'Os bornes de mA em paralelo colocam um curto no segmento: a tensão cai e todos os equipamentos do segmento param de comunicar ao mesmo tempo. Nunca ligue os bornes de mA num segmento FF.',
        }
      : { ok: false, titulo: 'Nada para medir', explicacao: 'O equipamento está sem alimentação e os bornes de mA não conversam FF.' }
  if (l.borne === 'hart' || l.borne === 'hart-pwr')
    return {
      ok: false,
      perigo: l.borne === 'hart-pwr' && energizado,
      titulo: 'Bornes errados',
      explicacao:
        l.borne === 'hart-pwr' && energizado
          ? 'HART + pwr põe alimentação e resistor de HART dentro do segmento FF: pode derrubar a comunicação de todo o segmento. Use os bornes FF.'
          : 'Os bornes HART não conversam Foundation Fieldbus. Use os bornes FF do comunicador.',
    }
  if (l.borne === 'ff-pwr') {
    if (energizado)
      return {
        ok: false,
        perigo: true,
        titulo: 'Segmento já energizado',
        explicacao:
          'FF pwr é para o Trex alimentar um equipamento sozinho na bancada. Num segmento que já tem fonte, ficam duas fontes e terminadores a mais. Use os bornes FF.',
      }
    return {
      ok: true,
      protocolo: 'ff',
      titulo: 'O comunicador alimenta o equipamento',
      explicacao:
        'Pelos bornes FF pwr o Trex alimenta um único equipamento FF, com condicionamento e terminadores internos. Assim dá para configurar um equipamento na bancada, fora do segmento.',
    }
  }
  // Bornes FF
  if (!energizado)
    return {
      ok: false,
      titulo: 'Equipamento sem alimentação',
      explicacao: 'Os bornes FF só conversam: não alimentam. Para um equipamento solto, use FF pwr no Trex, ou monte um segmento de bancada com fonte, condicionador e terminadores.',
    }
  if (l.invertido && l.aparelho === '475')
    return {
      ok: false,
      titulo: 'Polaridade invertida',
      explicacao: 'No 475 a ligação FF tem polaridade: com as garras trocadas ele avisa que o cabo está ligado errado. Vermelho no +, preto no −.',
    }
  return {
    ok: true,
    protocolo: 'ff',
    titulo: 'Comunicação OK',
    explicacao:
      (l.ponto === 'caixa'
        ? 'Na caixa de junção o comunicador entra em paralelo no segmento, como mais um equipamento. '
        : 'Nos bornes do transmissor o comunicador entra em paralelo no segmento. ') +
      'Ele não alimenta nada e consome cerca de 12 mA do segmento (o 475): confira se a fonte tem folga. Não acrescente terminador.',
  }
}

/** Resistência máxima da malha para a tensão da fonte (o transmissor precisa de vMin nos bornes a 22 mA) */
export const rMaxima = (vFonte: number, vMinTx: number) => Math.max(0, ((vFonte - vMinTx) / I_MAX_MA) * 1000)

export interface AnaliseResistor {
  sinalMv: number
  tensaoTxV: number
  rMax: number
  hartOk: boolean
  tensaoOk: boolean
  /** Acima de 1100 Ω, limite da especificação HART para a malha */
  acimaEspecificacao: boolean
  potenciaW: number
}

/** Análise da malha para a lição do resistor */
export function analisarMalha(rOhm: number, vFonte: number, vMinTx: number): AnaliseResistor {
  const rMax = rMaxima(vFonte, vMinTx)
  return {
    sinalMv: rOhm, // 1 mA pico a pico × R
    tensaoTxV: vFonte - (I_MAX_MA / 1000) * rOhm,
    rMax,
    hartOk: rOhm >= R_MIN_HART,
    tensaoOk: rOhm <= rMax,
    acimaEspecificacao: rOhm > 1100,
    potenciaW: (I_MAX_MA / 1000) ** 2 * rOhm,
  }
}
