// Variáveis, métodos e menus HART do transmissor de pressão genérico (PT-101).
// O 475 mostra o menu clássico numerado (Online › Device setup › …); o Trex mostra o painel
// com Overview, Configure e Service Tools. Os dois usam os mesmos nós.
import {
  baseDe,
  deUnidade,
  limiteZeroTrimKpa,
  MODELO,
  paraUnidade,
  percentual,
  pvKpa,
  saidaComandadaMa,
  simboloUnidade,
  spanParaUnidade,
  statusHart,
  trimDa,
  trimSensor,
  unidadesDe,
  validarRange,
  zeroTrim,
} from './hart'
import { menu, metodo, num, painel, t, valor, type Gen, type No, type Resposta, type TelaMetodo } from './menus'
import type { Simulacao } from './simulacao.svelte'

const un = (s: Simulacao) => simboloUnidade(s.hart.unidade)
const pv = (s: Simulacao) => paraUnidade(pvKpa(s.hart), s.hart.unidade)
const n = (s: Simulacao, v: number, casas = 2) => num(v, casas, s.idioma)
/** Valor medido para a tela: com o sensor em falha, o aparelho mostra traços */
const nPv = (s: Simulacao, v: number, casas = 2) => (Number.isFinite(v) ? n(s, v, casas) : '----')

// ---------- Variáveis ----------

export const vPV = valor('pv', t('PV', 'PV'), (s) => `${nPv(s, pv(s))} ${un(s)}`, {
  ajuda: 'Variável primária: o valor que o transmissor está medindo, já com a calibração (trim) aplicada e na unidade configurada. Com o sensor em falha, aparecem traços.',
})
export const vPct = valor('pct', t('PV % rnge', 'PV % faixa'), (s) => `${nPv(s, percentual(s.hart))} %`, {
  ajuda: 'Onde a PV está dentro do range (LRV = 0 %, URV = 100 %). Com transferência raiz quadrada, já vem com a raiz extraída.',
})
export const vAO = valor('ao', t('PV AO', 'PV AO'), (s) => `${n(s, saidaComandadaMa(s.hart), 3)} mA`, {
  ajuda:
    'Corrente que o transmissor está comandando na saída 4–20 mA. É o valor digital: se o conversor D/A estiver descalibrado, a corrente real (no multímetro) é diferente. Isso se corrige com o D/A trim.',
})
export const vTemp = valor('snsr-temp', t('Snsr temp', 'Temp. sensor'), (s) => `${n(s, s.hart.temperaturaSensor, 1)} °C`, {
  ajuda: 'Temperatura do módulo sensor. Ajuda a diagnosticar efeito de temperatura e sol forte no transmissor.',
})

const editarRange = (campo: 'lrvKpa' | 'urvKpa') => ({
  tipo: 'numero' as const,
  get: (s: Simulacao) => paraUnidade(s.hart[campo], s.hart.unidade),
  set: (s: Simulacao, v: number) => {
    s.hart[campo] = deUnidade(v, s.hart.unidade)
  },
  unidade: un,
  casas: 2,
  avisoMalha: true,
})

export const vLRV = valor('lrv', t('PV LRV', 'PV LRV'), (s) => `${n(s, paraUnidade(s.hart.lrvKpa, s.hart.unidade))} ${un(s)}`, {
  ajuda:
    'Lower Range Value: o valor medido (pressão, vazão, nível…) que corresponde a 4 mA (0 %). Mudar o LRV ou o URV pelo teclado é re-range: muda a escala, não calibra o sensor.',
  editar: editarRange('lrvKpa'),
})
export const vURV = valor('urv', t('PV URV', 'PV URV'), (s) => `${n(s, paraUnidade(s.hart.urvKpa, s.hart.unidade))} ${un(s)}`, {
  ajuda: 'Upper Range Value: o valor medido que corresponde a 20 mA (100 %). Precisa caber nos limites do sensor (LSL a USL) e respeitar o span mínimo.',
  editar: editarRange('urvKpa'),
})
export const vStatus = valor(
  'device-status',
  t('Device status', 'Estado do equip.'),
  (s) => {
    const a = statusHart(s.hart)
    if (!a.length) return s.idioma === 'en' ? 'Good' : 'Bom'
    return a.map((x) => (s.idioma === 'en' ? x.en : x.pt)).join(' · ')
  },
  {
    ajuda:
      'O que o próprio transmissor informa sobre ele: falha do sensor, saída fixada por teste de malha ou saída saturada. É a primeira coisa a olhar quando a medição do SDCD parece errada.',
  },
)
export const vLSL = valor('lsl', t('PV LSL', 'PV LSL'), (s) => `${n(s, paraUnidade(s.hart.lslKpa, s.hart.unidade))} ${un(s)}`, {
  ajuda: 'Limite inferior do sensor: o LRV não pode ser menor que isso.',
})
export const vUSL = valor('usl', t('PV USL', 'PV USL'), (s) => `${n(s, paraUnidade(s.hart.uslKpa, s.hart.unidade))} ${un(s)}`, {
  ajuda: 'Limite superior do sensor (URL): o URV não pode passar disso. É a base dos limites de trim.',
})
export const vSpan = valor('min-span', t('PV Min span', 'PV span mín.'), (s) => `${n(s, spanParaUnidade(s.hart.spanMinKpa, s.hart.unidade))} ${un(s)}`, {
  ajuda: 'Menor diferença permitida entre URV e LRV. Ranges muito estreitos aumentam o erro relativo.',
})
export const vUnidade = valor('unit', t('PV Unit', 'PV unidade'), (s) => un(s), {
  ajuda: 'Unidade de engenharia da PV e do range. Trocar a unidade converte o range junto: a saída em mA não muda.',
  editar: {
    tipo: 'lista',
    opcoes: (s) => unidadesDe(s.hart).map((u) => t(simboloUnidade(u))),
    get: (s) => unidadesDe(s.hart).indexOf(s.hart.unidade),
    set: (s, i) => {
      s.hart.unidade = unidadesDe(s.hart)[i]
    },
  },
})
export const vDamp = valor('damp', t('PV Damp', 'PV amortec.'), (s) => `${n(s, s.hart.amortecimento)} s`, {
  ajuda:
    'Amortecimento (constante de tempo) da PV. Valor alto deixa a leitura estável mas lenta para o controle; zero deixa passar o ruído do processo.',
  editar: { tipo: 'numero', get: (s) => s.hart.amortecimento, set: (s, v) => void (s.hart.amortecimento = v), unidade: () => 's', min: 0, max: 60 },
})
export const vXfer = valor('xfer', t('PV Xfer fnctn', 'PV função transf.'), (s) => (s.hart.transferencia === 'linear' ? 'Linear' : 'Sq root'), {
  ajuda:
    'Função de transferência: Linear para pressão e nível; raiz quadrada (Sq root) quando o transmissor mede ΔP de placa de orifício e deve entregar vazão. Atenção para não extrair a raiz duas vezes (no transmissor e no SDCD).',
  editar: {
    tipo: 'lista',
    opcoes: () => [t('Linear'), t('Sq root', 'Raiz quadrada')],
    get: (s) => (s.hart.transferencia === 'linear' ? 0 : 1),
    set: (s, i) => void (s.hart.transferencia = i === 0 ? 'linear' : 'raiz'),
    avisoMalha: true,
  },
})
export const vTag = valor('tag', t('Tag', 'Tag'), (s) => s.hart.tag, {
  ajuda: 'Tag curto (até 8 caracteres) gravado no transmissor. Confira se bate com a folha de dados e o P&ID antes de mexer.',
  editar: { tipo: 'texto', max: 8, get: (s) => s.hart.tag, set: (s, v) => void (s.hart.tag = v) },
})
export const vTagLongo = valor('long-tag', t('Long tag', 'Tag longo'), (s) => s.hart.tagLongo, {
  ajuda: 'Tag longo (HART 6 e 7, até 32 caracteres).',
  editar: { tipo: 'texto', max: 32, get: (s) => s.hart.tagLongo, set: (s, v) => void (s.hart.tagLongo = v) },
})
export const vDescritor = valor('descriptor', t('Descriptor', 'Descritor'), (s) => s.hart.descritor, {
  ajuda: 'Texto livre de 16 caracteres, geralmente o serviço do instrumento.',
  editar: { tipo: 'texto', max: 16, get: (s) => s.hart.descritor, set: (s, v) => void (s.hart.descritor = v) },
})
export const vMensagem = valor('message', t('Message', 'Mensagem'), (s) => s.hart.mensagem, {
  ajuda: 'Mensagem de 32 caracteres. Muita gente registra aqui a data e quem calibrou.',
  editar: { tipo: 'texto', max: 32, get: (s) => s.hart.mensagem, set: (s, v) => void (s.hart.mensagem = v) },
})
export const vData = valor('date', t('Date', 'Data'), (s) => s.hart.data, { ajuda: 'Data gravada no equipamento (normalmente a da última calibração).' })
export const vProtecao = valor('write-prot', t('Write protect', 'Proteção escrita'), (s) => (s.hart.protegido ? 'Yes' : 'No'), {
  ajuda: 'Indica se a chave ou jumper de proteção contra escrita está ligado. Com proteção, o transmissor recusa qualquer alteração.',
})
export const vFabricante = valor('manufacturer', t('Manufacturer', 'Fabricante'), () => 'Generic', {
  ajuda: 'Fabricante lido do equipamento. É com ele (e o tipo e a revisão) que o comunicador escolhe a DD certa.',
})
export const vModelo = valor('model', t('Model', 'Modelo'), (s) => `${MODELO[s.hart.grandeza ?? 'pressao'].en} Tx`, { ajuda: 'Tipo do equipamento.' })
export const vRevisao = valor('hart-rev', t('Universal rev', 'Revisão HART'), () => '7', {
  ajuda: 'Revisão do protocolo HART do equipamento (5, 6 ou 7). HART 7 traz tag longo e mais comandos.',
})
export const vEndereco = valor('poll-addr', t('Poll addr', 'Endereço'), (s) => String(s.hart.endereco), {
  ajuda:
    'Endereço de polling. Em malha 4–20 mA normal fica em 0. Endereços diferentes de 0 são usados em multidrop (vários transmissores no mesmo par de fios); o comunicador procura no endereço 0 por padrão.',
})
export const vAlarme = valor('alarm', t('Alarm direction', 'Direção alarme'), (s) => (s.hart.alarme === 'alto' ? 'High' : 'Low'), {
  ajuda:
    'Para onde a saída vai em falha do transmissor: acima de 21 mA (High) ou abaixo de 3,6 mA (Low), conforme NAMUR NE 43. Normalmente é chave física no equipamento.',
})

// ---------- Métodos ----------

const info = (en: string, pt: string, extra: Partial<Extract<TelaMetodo, { tipo: 'info' }>> = {}): TelaMetodo => ({ tipo: 'info', texto: t(en, pt), ...extra })
const espera = (en: string, pt: string, ms = 1100): TelaMetodo => ({ tipo: 'espera', texto: t(en, pt), ms })

/** Aviso de tirar a malha de automático (o 475 mostra antes de qualquer coisa que mexa na saída). true = continuar */
export function* avisoMalha(): Generator<TelaMetodo, boolean, Resposta> {
  const r = yield info('WARN - Loop should be removed from automatic control', 'AVISO - Tire a malha de automático antes de continuar', {
    abortavel: true,
    alerta: true,
  })
  return r !== 'abort'
}

function* malhaPodeVoltar(): Generator<TelaMetodo, void, Resposta> {
  yield info('NOTE - Loop may be returned to automatic control', 'NOTA - A malha pode voltar para automático')
}

function* restaurarSaida(s: Simulacao): Generator<TelaMetodo, void, Resposta> {
  yield espera('Returning fld dev to original output', 'Voltando a saída do equipamento ao valor original', 900)
  s.hart.correnteFixa = null
  s.transacao(2)
  yield* malhaPodeVoltar()
}

export const mTesteMalha = metodo(
  'loop-test',
  t('Loop test', 'Teste de malha'),
  function* (s): Gen {
    if (!(yield* avisoMalha())) return
    for (;;) {
      const r = yield {
        tipo: 'escolha',
        texto: t('Choose analog output level', 'Escolha o nível da saída analógica'),
        opcoes: [t('4mA'), t('20mA'), t('Other', 'Outro'), t('End', 'Fim')],
      }
      if (r === 'abort' || r === 3) break
      let ma = r === 0 ? 4 : 20
      if (r === 2) {
        const v = yield { tipo: 'numero', texto: t('Enter output value (mA)', 'Digite o valor de saída (mA)'), inicial: 12, unidade: 'mA', casas: 3 }
        if (v === 'abort') break
        ma = Number(v)
        if (ma < 3.6 || ma > 23) {
          yield info('Value out of range (3.6 to 23 mA)', 'Valor fora da faixa (3,6 a 23 mA)', { alerta: true })
          continue
        }
      }
      s.hart.correnteFixa = ma
      s.transacao(2)
      s.evento('loop-test')
      if (Math.abs(ma - 12) < 0.001) s.evento('loop-12')
      const ok = yield info(`Fld dev output is fixed at ${ma.toFixed(3)} mA`, `Saída do equipamento fixada em ${num(ma, 3, 'pt')} mA. Confira no SDCD e no multímetro.`, {
        abortavel: true,
      })
      if (ok === 'abort') break
    }
    yield* restaurarSaida(s)
  },
  {
    ajuda:
      'Fixa a saída em 4, 20 mA ou outro valor para conferir a malha inteira: cabo, cartão do SDCD e indicação na tela do operador. Combine com a operação: o SDCD vai ver o valor fixado como se fosse o processo.',
  },
)

export const mTrimDa = metodo(
  'da-trim',
  t('D/A trim', 'Trim do D/A'),
  function* (s): Gen {
    if (!(yield* avisoMalha())) return
    if ((yield info('Connect reference meter', 'Ligue o multímetro de referência em série na malha', { abortavel: true })) === 'abort') return yield* malhaPodeVoltar()
    for (const ponto of [4, 20] as const) {
      s.hart.correnteFixa = ponto
      s.transacao(2)
      if ((yield info(`Setting fld dev output to ${ponto}mA`, `Colocando a saída em ${ponto} mA`, { abortavel: true })) === 'abort') return yield* restaurarSaida(s)
      for (;;) {
        const lido = yield {
          tipo: 'numero',
          texto: t('Enter meter value', 'Digite o valor lido no multímetro'),
          inicial: ponto,
          unidade: 'mA',
          casas: 3,
        }
        if (lido === 'abort') return yield* restaurarSaida(s)
        trimDa(s.hart, ponto, Number(lido))
        s.transacao(2)
        const igual = yield {
          tipo: 'escolha',
          texto: t(`Fld dev output ${ponto.toFixed(3)} mA equal to reference meter?`, `A saída de ${ponto} mA está igual ao multímetro?`),
          opcoes: [t('Yes', 'Sim'), t('No', 'Não')],
        }
        if (igual === 'abort') return yield* restaurarSaida(s)
        if (igual === 0) break
      }
    }
    s.evento('da-trim')
    yield* restaurarSaida(s)
  },
  {
    ajuda:
      'Calibra o conversor digital/analógico: o transmissor fixa 4 mA e depois 20 mA, você digita o que o multímetro de referência mostra e ele corrige a própria saída. Não mexe na medição de pressão.',
  },
)

export const mZeroTrim = metodo(
  'zero-trim',
  t('Zero trim', 'Zero trim'),
  function* (s): Gen {
    if (!(yield* avisoMalha())) return
    const r = yield info('Apply 0 input to sensor', 'Aplique pressão zero no sensor: isole e ventile a tomada (ou equalize no manifold)', { abortavel: true })
    if (r === 'abort') return yield* malhaPodeVoltar()
    yield espera('Sensor input stabilizing...', 'Estabilizando a leitura do sensor...', 1400)
    const erro = zeroTrim(s.hart)
    s.transacao(2)
    if (erro)
      yield info(
        `Zero trim failed: input exceeds ${limiteZeroTrimKpa(s.hart).toFixed(0)} ${simboloUnidade(baseDe(s.hart))} limit`,
        `Zero recusado: ${erro} O limite é ${num(limiteZeroTrimKpa(s.hart), 0, 'pt')} ${simboloUnidade(baseDe(s.hart))}.`,
        { alerta: true },
      )
    else {
      if (s.pressaoModo === 'ventilado') s.evento('zero')
      else s.evento('zero-errado')
      yield info('Zero trim complete', 'Zero concluído: o transmissor agora lê zero nesta condição.')
    }
    yield* malhaPodeVoltar()
  },
  {
    ajuda:
      'Corrige o deslocamento de zero do sensor com o transmissor sem pressão (tomada ventilada ou manifold equalizado). Se houver pressão aplicada, o transmissor "zera" o processo e passa a medir errado; muito longe de zero ele recusa.',
  },
)

function trimSensorMetodo(ponto: 'inferior' | 'superior') {
  return function* (s: Simulacao): Gen {
    if (!(yield* avisoMalha())) return
    const r = yield info(
      ponto === 'inferior' ? 'Apply low pressure' : 'Apply high pressure',
      ponto === 'inferior'
        ? 'Aplique a pressão baixa com a bomba de calibração (pode ser zero)'
        : 'Aplique a pressão alta com a bomba de calibração (perto do URV)',
      { abortavel: true },
    )
    if (r === 'abort') return yield* malhaPodeVoltar()
    yield espera('Pressure stabilizing...', 'Estabilizando a pressão...', 1300)
    const v = yield {
      tipo: 'numero',
      texto: t(`Enter applied pressure value (${un(s)})`, `Digite a pressão aplicada, lida no padrão (${un(s)})`),
      inicial: Number(pv(s).toFixed(2)),
      unidade: un(s),
      casas: 2,
    }
    if (v === 'abort') return yield* malhaPodeVoltar()
    const erro = trimSensor(s.hart, ponto, deUnidade(Number(v), s.hart.unidade))
    s.transacao(2)
    if (erro) yield info('Sensor trim failed', `Trim recusado: ${erro}`, { alerta: true })
    else {
      s.evento(ponto === 'inferior' ? 'trim-inferior' : 'trim-superior')
      yield info('Sensor trim complete', 'Trim concluído: a leitura foi ajustada ao valor do padrão.')
    }
    yield* malhaPodeVoltar()
  }
}

export const mTrimInferior = metodo('lower-trim', t('Lower sensor trim', 'Trim inferior do sensor'), trimSensorMetodo('inferior'), {
  ajuda: 'Trim do sensor no ponto baixo: aplique um valor conhecido (do padrão) e digite o valor. Faça antes do trim superior.',
})
export const mTrimSuperior = metodo('upper-trim', t('Upper sensor trim', 'Trim superior do sensor'), trimSensorMetodo('superior'), {
  ajuda:
    'Trim do sensor no ponto alto: corrige a inclinação (ganho) mantendo o ponto baixo. Use um padrão mais exato que o transmissor (regra prática: 4 vezes melhor).',
})

export const mRerangeAplicado = metodo(
  'apply-values',
  t('Apply values', 'Aplicar valores'),
  function* (s): Gen {
    if (!(yield* avisoMalha())) return
    for (;;) {
      const r = yield {
        tipo: 'escolha',
        texto: t('Choose', 'Escolha'),
        opcoes: [t('Set as 4mA value', 'Definir como 4 mA'), t('Set as 20mA value', 'Definir como 20 mA'), t('Exit', 'Sair')],
      }
      if (r === 'abort' || r === 2) break
      const r2 = yield info(r === 0 ? 'Apply new 4mA input' : 'Apply new 20mA input', r === 0 ? 'Aplique a pressão do novo 4 mA' : 'Aplique a pressão do novo 20 mA', {
        abortavel: true,
      })
      if (r2 === 'abort') break
      yield espera('Reading input...', 'Lendo a entrada...', 1000)
      const atual = pvKpa(s.hart)
      const lrv = r === 0 ? atual : s.hart.lrvKpa
      const urv = r === 1 ? atual : s.hart.urvKpa
      const erro = validarRange(s.hart, lrv, urv)
      if (erro) {
        yield info(`Error: ${erro.en}`, `Erro: ${erro.pt}`, { alerta: true })
        continue
      }
      s.hart.lrvKpa = lrv
      s.hart.urvKpa = urv
      s.transacao(3)
      s.evento('apply-values')
      yield info(
        `${r === 0 ? 'LRV' : 'URV'} set to ${pv(s).toFixed(2)} ${un(s)}`,
        `${r === 0 ? 'LRV' : 'URV'} definido em ${num(paraUnidade(atual, s.hart.unidade), 2, 'pt')} ${un(s)}`,
      )
    }
    yield* malhaPodeVoltar()
  },
  {
    ajuda:
      'Re-range com pressão aplicada: o transmissor pega a pressão que está lendo agora e usa como 4 mA ou 20 mA. Muda a escala, não calibra o sensor (isso é trim).',
  },
)

export const mAutoTeste = metodo(
  'self-test',
  t('Self test', 'Autoteste'),
  function* (s): Gen {
    yield espera('Self test in progress', 'Autoteste em andamento', 1600)
    s.transacao(2)
    if (s.hart.falhaSensor) yield info('Self test failed: sensor failure', 'Autoteste falhou: falha no módulo sensor (sensor aberto ou danificado).', { alerta: true })
    else yield info('Self test OK', 'Autoteste OK: nenhuma falha de memória ou eletrônica.')
  },
  { ajuda: 'Pede ao transmissor para testar memória e eletrônica. Não mexe na saída.' },
)

export const mConfiguracaoGuiada = metodo(
  'basic-setup',
  t('Basic Setup', 'Configuração básica'),
  function* (s): Gen {
    const lista = unidadesDe(s.hart)
    const u = yield { tipo: 'escolha', texto: t('Select PV unit', 'Escolha a unidade da PV'), opcoes: lista.map((x) => t(simboloUnidade(x))) }
    if (u === 'abort') return
    const unidade = lista[Number(u)]
    const lrv = yield { tipo: 'numero', texto: t('Enter LRV (4 mA)', 'Digite o LRV (4 mA)'), inicial: paraUnidade(s.hart.lrvKpa, unidade), unidade: simboloUnidade(unidade), casas: 2 }
    if (lrv === 'abort') return
    const urv = yield { tipo: 'numero', texto: t('Enter URV (20 mA)', 'Digite o URV (20 mA)'), inicial: paraUnidade(s.hart.urvKpa, unidade), unidade: simboloUnidade(unidade), casas: 2 }
    if (urv === 'abort') return
    const damp = yield { tipo: 'numero', texto: t('Enter damping (s)', 'Digite o amortecimento (s)'), inicial: s.hart.amortecimento, unidade: 's', casas: 2 }
    if (damp === 'abort') return
    const erro = validarRange(s.hart, deUnidade(Number(lrv), unidade), deUnidade(Number(urv), unidade))
    if (erro) {
      yield info(`Error: ${erro.en}`, `Erro: ${erro.pt}`, { alerta: true })
      return
    }
    if (s.malhaEmOperacao && !(yield* avisoMalha())) return
    s.hart.unidade = unidade
    s.hart.lrvKpa = deUnidade(Number(lrv), unidade)
    s.hart.urvKpa = deUnidade(Number(urv), unidade)
    s.hart.amortecimento = Math.max(0, Number(damp))
    s.transacao(4)
    s.aoEnviar(['lrv', 'urv'])
    yield info('Configuration sent to device', 'Configuração enviada ao equipamento')
  },
  { ajuda: 'Assistente que pergunta unidade, range (LRV e URV) e amortecimento, e envia tudo de uma vez no final.' },
)

// ---------- 475: menu clássico ----------

const grupoVariaveis = menu('process-vars', t('Process variables', 'Variáveis de processo'), [vPV, vPct, vAO, vTemp], {
  ajuda: 'Leituras ao vivo do transmissor: PV, percentual da faixa, saída em mA e temperatura do sensor.',
})
const rerange475 = menu('rerange', t('Re-range', 'Re-range'), [menu('keypad', t('Keypad input', 'Pelo teclado'), [vLRV, vURV], {
  ajuda: 'Digite o LRV e o URV. As alterações ficam pendentes (em amarelo) até você tocar em SEND.',
}), mRerangeAplicado], {
  ajuda: 'Mudar a escala 4–20 mA: pelo teclado (digitando LRV e URV) ou aplicando o valor no sensor (Apply values).',
})
const trimSensor475 = menu('sensor-trim', t('Sensor trim', 'Trim do sensor'), [mZeroTrim, mTrimInferior, mTrimSuperior], {
  ajuda: 'Calibração do sensor: zero trim (só o zero) ou trim inferior e superior com padrão.',
})
const calibracao475 = menu('calibration', t('Calibration', 'Calibração'), [rerange475, trimSensor475, mTrimDa], {
  ajuda: 'Re-range muda a escala; sensor trim corrige a leitura do sensor; D/A trim corrige a corrente de saída.',
})
const diag475 = menu('diag', t('Diag/Service', 'Diagnóstico/Serviço'), [menu('test-device', t('Test device', 'Testar equipamento'), [mAutoTeste, vStatus], {
  ajuda: 'Autoteste da eletrônica e o estado que o transmissor informa (falhas e avisos).',
}), mTesteMalha, calibracao475], {
  ajuda: 'Testes e calibração. Atalho clássico do zero trim no 475: 1, 2, 3, 2, 1 a partir do Online.',
})
const infoEquip = menu('device-info', t('Device information', 'Informações'), [vFabricante, vModelo, vTag, vTagLongo, vDescritor, vMensagem, vData, vProtecao, vRevisao], {
  ajuda: 'Identificação gravada no transmissor: tag, descritor, mensagem, data e revisões.',
})
const basico475 = menu('basic-setup-475', t('Basic setup', 'Configuração básica'), [
  vTag,
  vUnidade,
  menu('range-values', t('Range values', 'Valores do range'), [vLRV, vURV, vLSL, vUSL]),
  infoEquip,
  vXfer,
  vDamp,
], { ajuda: 'O que se configura em quase todo transmissor novo: tag, unidade, range, função de transferência e amortecimento.' })
const detalhado475 = menu('detailed-setup', t('Detailed setup', 'Configuração detalhada'), [
  menu('sensors', t('Sensors', 'Sensores'), [vPV, vUnidade, menu('sensor-info', t('Sensor information', 'Dados do sensor'), [vLSL, vUSL, vSpan])]),
  menu('signal-cond', t('Signal condition', 'Condicionamento'), [vDamp, vXfer, vPct, vLRV, vURV]),
  menu('output-cond', t('Output condition', 'Saída'), [
    menu('analog-output', t('Analog output', 'Saída analógica'), [vAO, mTesteMalha, mTrimDa, vAlarme]),
    menu('hart-output', t('HART output', 'Saída HART'), [vEndereco, valor('burst', t('Burst mode', 'Modo burst'), () => 'Off', {
      ajuda: 'Burst: o transmissor publica a PV sem ser perguntado. Desligado na maioria das malhas com comunicador.',
    })]),
  ]),
  infoEquip,
], { ajuda: 'Todos os parâmetros, organizados por sensor, condicionamento do sinal, saída e identificação.' })
const revisao475 = menu('review', t('Review', 'Revisão'), [vStatus, vTag, vUnidade, vLRV, vURV, vLSL, vUSL, vSpan, vXfer, vDamp, vAlarme, vEndereco, vFabricante, vModelo, vDescritor, vMensagem, vData, vProtecao, vRevisao], {
  ajuda: 'Lista só de leitura com toda a configuração. Bom para conferir antes e depois de mexer.',
})
export const setup475 = menu('device-setup', t('Device setup', 'Config. do equipamento'), [grupoVariaveis, diag475, basico475, detalhado475, revisao475], {
  ajuda: 'Entrada para tudo: variáveis, diagnóstico e serviço, configuração básica e detalhada, e revisão.',
})

export const online475: No = menu('online', t('Online', 'Online'), [setup475, vPV, vAO, vLRV, vURV], {
  ajuda:
    'Menu Online da DD genérica: Device setup e as quatro leituras principais (PV, AO, LRV, URV), atualizadas o tempo todo enquanto o comunicador conversa com o transmissor.',
})

// ---------- Trex: painel com Overview, Configure e Service Tools ----------

export const trexVisao = painel('overview', t('Overview', 'Visão geral'), 'visao-geral', {
  ajuda: 'Painel do equipamento: PV em mostrador, saída em mA, percentual e estado. Embaixo, atalhos para as tarefas mais comuns.',
  atalhos: () => [mZeroTrim, mTesteMalha, vLRV, vURV],
})
export const trexConfigurar = menu('configure', t('Configure', 'Configurar'), [
  menu('guided', t('Guided Setup', 'Configuração guiada'), [mConfiguracaoGuiada, mZeroTrim], {
    ajuda: 'Assistentes que perguntam passo a passo e enviam no fim.',
  }),
  menu('manual', t('Manual Setup', 'Configuração manual'), [
    menu('m-pv', t('Process Variable', 'Variável de processo'), [vPV, vUnidade, vDamp]),
    menu('m-ao', t('Analog Output', 'Saída analógica'), [vLRV, vURV, vXfer, vAlarme]),
    menu('m-info', t('Device Information', 'Informações'), [vTag, vTagLongo, vDescritor, vMensagem, vData]),
  ], { ajuda: 'Cada parâmetro na sua página. As alterações ficam pendentes até tocar em Send.' }),
], { ajuda: 'Configurar: assistentes guiados ou parâmetro a parâmetro.' })
export const trexServico = menu('service', t('Service Tools', 'Ferramentas'), [
  painel('alerts', t('Alerts', 'Alertas'), 'alertas', { ajuda: 'Alertas ativos do equipamento (saída fixada, PV fora dos limites, falhas).' }),
  menu('variables', t('Variables', 'Variáveis'), [vPV, vPct, vAO, vTemp, vStatus]),
  painel('trends', t('Trends', 'Tendência'), 'tendencia', { ajuda: 'Gráfico da PV ao longo do tempo: bom para ver ruído, amortecimento e oscilação.' }),
  menu('maintenance', t('Maintenance', 'Manutenção'), [
    menu('press-cal', t('Pressure Calibration', 'Calibração de pressão'), [mZeroTrim, mTrimInferior, mTrimSuperior]),
    menu('analog-cal', t('Analog Calibration', 'Calibração analógica'), [mTesteMalha, mTrimDa]),
    menu('t-rerange', t('Rerange', 'Re-range'), [vLRV, vURV, mRerangeAplicado]),
    mAutoTeste,
  ]),
], { ajuda: 'Ferramentas de serviço: alertas, variáveis, tendência e manutenção (calibração, teste de malha, re-range).' })
