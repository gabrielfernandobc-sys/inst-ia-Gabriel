// Menus Foundation Fieldbus: lista de equipamentos do segmento, lista de blocos e parâmetros de cada bloco.
// As regras (escrita só em OOS, OUT só em Man, SP vindo do CAS_IN em Cas) estão em ff.ts.
import { bloco as defBloco } from '../fieldbus/blocos'
import {
  bloco,
  calcularAi,
  ehTransmissor,
  equipamento,
  erroConfig,
  escreverParam,
  leituraTb,
  modoReal,
  mudarModo,
  statusSaidaAi,
  zeroTrimTb,
  type BlocoSim,
  type EquipamentoFF,
} from './ff'
import { menu, metodo, num, painel, t, valor, type Gen, type No, type NoMenu, type NoValor, type Txt } from './menus'
import type { Simulacao } from './simulacao.svelte'

const eqDe = (s: Simulacao, tag: string) => equipamento(s.seg, tag)
const bl = (s: Simulacao, tag: string, id: BlocoSim['id']) => bloco(eqDe(s, tag), id)
const n = (s: Simulacao, v: number, casas = 2) => num(v, casas, s.idioma)
const erroTxt = (e: { en: string; pt: string } | undefined): Txt | undefined => (e ? t(e.en, e.pt) : undefined)

function escrever(s: Simulacao, tag: string, id: BlocoSim['id'], nome: string, v: number | string) {
  const eq = eqDe(s, tag)
  const r = escreverParam(s.seg, eq, bloco(eq, id), nome, v)
  s.transacao(2)
  return erroTxt(r)
}

/** Ajuda do parâmetro (português) */
const AJUDA: Record<string, string> = {
  MODE_BLK:
    'Modo do bloco. TARGET é o modo pedido; ACTUAL é o que o bloco está fazendo de fato (pode diferir: RB em OOS, erro de configuração, entrada Bad); PERMITTED lista os modos aceitos e NORMAL é o de operação.',
  BLOCK_ERR: 'Erros ativos do bloco: Out of Service, Block Configuration Error, falha de entrada, simulação ativa…',
  RS_STATE: 'Estado do equipamento como um todo: Online (blocos podem rodar) ou Standby (RB fora de serviço).',
  WRITE_LOCK: 'Trava de escrita em todos os blocos do equipamento. Travado, qualquer alteração é recusada.',
  PRIMARY_VALUE: 'Valor medido pelo TB, já com a calibração, em unidade de engenharia. É o que o AI recebe pelo CHANNEL 1.',
  UNIDADE: 'Unidade do PRIMARY_VALUE no TB. Só muda com o TB em OOS. O XD_SCALE do AI precisa usar a mesma unidade.',
  SENSOR_TEMP: 'Temperatura do sensor, disponível no CHANNEL 2.',
  CHANNEL: 'Qual valor do TB este AI lê: 1 = pressão (PRIMARY_VALUE), 2 = temperatura do sensor. Só muda em OOS.',
  L_TYPE:
    'Como o AI converte: Direct (OUT = valor do TB, sem escala), Indirect (escala linear de XD_SCALE para OUT_SCALE) ou Ind Sqr Root (com extração de raiz, para vazão por ΔP). Só muda em OOS.',
  XD_SCALE: 'Escala do transdutor: a faixa do valor que vem do TB (EU 0 % e EU 100 %) e a unidade, que tem de ser a mesma do TB.',
  OUT_SCALE: 'Escala de saída: a faixa e a unidade do OUT publicado (ex.: 0–100 % ou 0–250 kPa).',
  PV_FTIME: 'Filtro da PV (constante de tempo, em segundos). Pode mudar com o bloco em Auto.',
  OUT: 'Saída do bloco, sempre com status (Good, Uncertain ou Bad). Só aceita escrita em Man.',
  SP: 'Setpoint. Em Auto é escrito pelo operador; em Cas vem do bloco anterior pelo CAS_IN.',
  PV: 'Variável de processo que o bloco está usando (no PID, vem do IN).',
  GAIN: 'Ganho proporcional do PID (adimensional).',
  RESET: 'Tempo integral do PID, em segundos por repetição. Maior = integral mais lenta.',
  RATE: 'Tempo derivativo do PID, em segundos. Zero desliga a derivativa.',
  CAS_IN: 'Entrada de cascata: o setpoint que vem de outro bloco (aqui, o OUT do PID).',
  FSTATE_TIME: 'Tempo que o AO espera, sem receber CAS_IN bom, antes de ir para o fault state.',
  FSTATE_VAL: 'Posição para onde a válvula vai em fault state (se IO_OPTS mandar ir para o valor).',
  IO_OPTS: 'Opções de E/S: o que fazer em fault state (manter a última posição ou ir para FSTATE_VAL).',
  FINAL_VALUE: 'Posição desejada que o TB do posicionador recebeu do AO.',
  POSICAO: 'Posição real da haste, medida pelo sensor de curso do posicionador.',
}

const ajuda = (nome: string) => AJUDA[nome] ?? ''

/** BLOCK_ERR calculado */
function blockErr(s: Simulacao, eq: EquipamentoFF, b: BlocoSim): string {
  const cfg = erroConfig(eq, b)
  if (cfg) return 'Block Configuration Error'
  if (modoReal(eq, b, s.seg) === 'OOS') return 'Out of Service'
  return 'None'
}

function nosModo(tag: string, id: BlocoSim['id']): NoMenu {
  const base = `ff-${tag}-${id}-mode`
  return menu(
    base,
    t('MODE_BLK'),
    (s) => {
      const b = bl(s, tag, id)
      return [
        valor(`${base}-target`, t('TARGET'), (s2) => bl(s2, tag, id).alvo, {
          ajuda: 'Modo pedido para o bloco. Escolha e confirme: o comunicador envia na hora. Para configurar ou calibrar, ponha em OOS (fora de serviço: o bloco para de executar e a saída fica Bad) e depois volte ao modo NORMAL.',
          editar: {
            tipo: 'lista',
            imediato: true,
            opcoes: () => b.permitidos.map((m) => t(m)),
            get: (s2) => bl(s2, tag, id).permitidos.indexOf(bl(s2, tag, id).alvo),
            set: (s2, i) => {
              const eq = eqDe(s2, tag)
              const blo = bloco(eq, id)
              const novo = blo.permitidos[i]
              const r = mudarModo(eq, blo, novo)
              s2.transacao(2)
              if (!r) s2.evento(`ff-modo-${tag}-${id}-${novo}`)
              return erroTxt(r)
            },
          },
        }),
        valor(`${base}-actual`, t('ACTUAL'), (s2) => modoReal(eqDe(s2, tag), bl(s2, tag, id), s2.seg), {
          ajuda: 'Modo real. Se for diferente do TARGET, alguma coisa impede o bloco: RB em OOS, erro de configuração ou entrada com status Bad.',
        }),
        valor(`${base}-permitted`, t('PERMITTED'), () => b.permitidos.join(', '), { ajuda: 'Modos que este bloco aceita.' }),
        valor(`${base}-normal`, t('NORMAL'), () => b.normal, { ajuda: 'Modo normal de operação. Depois de calibrar ou configurar, volte o TARGET para ele.' }),
      ]
    },
    { ajuda: ajuda('MODE_BLK'), bloco: id, resumo: (s) => bl(s, tag, id).alvo },
  )
}

const leitura = (id: string, nome: string, ler: (s: Simulacao) => string, blocoId: BlocoSim['id']): NoValor =>
  valor(id, t(nome), ler, { ajuda: ajuda(nome), bloco: blocoId })

function numeroParam(tag: string, id: BlocoSim['id'], nome: string, unidade: string, extra: { min?: number; max?: number; casas?: number; titulo?: string } = {}): NoValor {
  return valor(
    `ff-${tag}-${id}-${nome}`,
    t(extra.titulo ?? nome),
    (s) => `${n(s, Number(bl(s, tag, id).p[nome]), extra.casas ?? 2)} ${unidade}`.trim(),
    {
      ajuda: ajuda(nome),
      bloco: id,
      editar: {
        tipo: 'numero',
        get: (s) => Number(bl(s, tag, id).p[nome]),
        set: (s, v) => escrever(s, tag, id, nome, v),
        unidade: () => unidade,
        casas: extra.casas ?? 2,
        min: extra.min,
        max: extra.max,
      },
    },
  )
}

function listaParam(tag: string, id: BlocoSim['id'], nome: string, opcoes: string[], titulo = nome): NoValor {
  return valor(`ff-${tag}-${id}-${nome}`, t(titulo), (s) => String(bl(s, tag, id).p[nome]), {
    ajuda: ajuda(nome),
    bloco: id,
    editar: {
      tipo: 'lista',
      opcoes: () => opcoes.map((o) => t(o)),
      get: (s) => Math.max(0, opcoes.indexOf(String(bl(s, tag, id).p[nome]))),
      set: (s, i) => escrever(s, tag, id, nome, nome === 'CHANNEL' ? i + 1 : opcoes[i]),
    },
  })
}

// ---------- Blocos ----------

function itensBloco(tag: string, id: BlocoSim['id']): (s: Simulacao) => No[] {
  return (s) => {
    const eq = eqDe(s, tag)
    const b = bloco(eq, id)
    const pre = `ff-${tag}-${id}`
    const comuns: No[] = [nosModo(tag, id), leitura(`${pre}-berr`, 'BLOCK_ERR', (s2) => blockErr(s2, eqDe(s2, tag), bl(s2, tag, id)), id)]
    if (b.tipo === 'RB')
      return [
        ...comuns,
        leitura(`${pre}-rs`, 'RS_STATE', (s2) => (bl(s2, tag, 'rb').alvo === 'OOS' ? 'Standby' : 'Online'), id),
        listaParam(tag, id, 'WRITE_LOCK', ['Unlocked', 'Locked']),
        mReinicio(tag),
        leitura(`${pre}-rev`, 'DEV_REV', (s2) => String(bl(s2, tag, 'rb').p.DEV_REV), id),
      ]
    if (b.tipo === 'TB' && ehTransmissor(eq))
      return [
        ...comuns,
        leitura(`${pre}-pv`, 'PRIMARY_VALUE', (s2) => `${n(s2, leituraTb(s2.seg, tag))} ${bl(s2, tag, 'tb').p.UNIDADE}`, id),
        listaParam(tag, id, 'UNIDADE', eq.unidades ?? ['kPa', 'bar', 'psi'], 'PRIMARY_VALUE_RANGE.Units'),
        leitura(`${pre}-temp`, 'SENSOR_TEMP', (s2) => `${n(s2, Number(bl(s2, tag, 'tb').p.SENSOR_TEMP), 1)} °C`, id),
        // O zero trim com a tomada ventilada é do transmissor de pressão da bancada
        ...(eq.unidades ? [] : [mZeroFF]),
      ]
    if (b.tipo === 'TB')
      return [
        ...comuns,
        leitura(`${pre}-fv`, 'FINAL_VALUE', (s2) => `${n(s2, Number(bl(s2, tag, 'tb').p.FINAL_VALUE), 1)} %`, id),
        leitura(`${pre}-pos`, 'POSICAO', (s2) => `${n(s2, Number(bl(s2, tag, 'tb').p.POSICAO), 1)} %`, id),
        mCurso,
      ]
    if (b.tipo === 'AI')
      return [
        ...comuns,
        leitura(`${pre}-out`, 'OUT', (s2) => {
          const ai = bl(s2, tag, 'ai')
          const st = statusSaidaAi(s2.seg, tag)
          return `${n(s2, Number(ai.p.OUT))} ${ai.p.OUT_UNIT} ${st.qualidade}`
        }, id),
        valor(`${pre}-outman`, t('OUT (Man)'), (s2) => `${n(s2, Number(bl(s2, tag, 'ai').p.OUT_MAN))} ${bl(s2, tag, 'ai').p.OUT_UNIT}`, {
          ajuda: 'Valor que o AI publica quando está em Man (o técnico escreve à mão). O status sai Uncertain e o PID que usa esse valor fica enganado: use com cuidado.',
          bloco: id,
          editar: {
            tipo: 'numero',
            get: (s2) => Number(bl(s2, tag, 'ai').p.OUT_MAN),
            set: (s2, v) => escrever(s2, tag, 'ai', 'OUT_MAN', v),
            casas: 2,
          },
        }),
        listaParam(tag, id, 'CHANNEL', [`1 ${eq.canal1 ?? 'Pressure'}`, '2 Sensor temperature']),
        listaParam(tag, id, 'L_TYPE', ['Direct', 'Indirect', 'Ind Sqr Root']),
        menu(`${pre}-xd`, t('XD_SCALE'), [
          numeroParam(tag, id, 'XD_MAX', '', { titulo: 'EU at 100%' }),
          numeroParam(tag, id, 'XD_MIN', '', { titulo: 'EU at 0%' }),
          listaParam(tag, id, 'XD_UNIT', eq.unidades ? [...eq.unidades.filter((u) => u !== '°C'), '°C'] : ['kPa', 'bar', 'psi', 'inH2O', '°C'], 'Units Index'),
        ], { ajuda: ajuda('XD_SCALE'), bloco: id }),
        menu(`${pre}-os`, t('OUT_SCALE'), [
          numeroParam(tag, id, 'OUT_MAX', '', { titulo: 'EU at 100%' }),
          numeroParam(tag, id, 'OUT_MIN', '', { titulo: 'EU at 0%' }),
          listaParam(tag, id, 'OUT_UNIT', eq.unidades ? ['%', ...eq.unidades.filter((u) => u !== '%')] : ['%', 'kPa', 'bar', 'psi', 'm3/h'], 'Units Index'),
        ], { ajuda: ajuda('OUT_SCALE'), bloco: id }),
        numeroParam(tag, id, 'PV_FTIME', 's', { min: 0, max: 60 }),
      ]
    if (b.tipo === 'PID')
      return [
        ...comuns,
        leitura(`${pre}-in`, 'IN', (s2) => `${n(s2, Number(bl(s2, tag, 'pid').p.PV))} % ${statusSaidaAi(s2.seg).qualidade}`, id),
        numeroParam(tag, id, 'SP', '%', { min: 0, max: 100 }),
        leitura(`${pre}-pv`, 'PV', (s2) => `${n(s2, Number(bl(s2, tag, 'pid').p.PV))} %`, id),
        numeroParam(tag, id, 'OUT', '%', { min: 0, max: 100 }),
        numeroParam(tag, id, 'GAIN', '', { min: 0, max: 50 }),
        numeroParam(tag, id, 'RESET', 's', { min: 0, max: 1000 }),
        numeroParam(tag, id, 'RATE', 's', { min: 0, max: 100 }),
      ]
    // AO
    return [
      ...comuns,
      leitura(`${pre}-cas`, 'CAS_IN', (s2) => `${n(s2, Number(bl(s2, tag, 'pid').p.OUT))} %`, id),
      numeroParam(tag, id, 'SP', '%', { min: 0, max: 100 }),
      numeroParam(tag, id, 'OUT', '%', { min: 0, max: 100 }),
      leitura(`${pre}-pv`, 'PV', (s2) => `${n(s2, Number(bl(s2, tag, 'tb').p.POSICAO), 1)} %`, id),
      numeroParam(tag, id, 'FSTATE_TIME', 's', { min: 0, max: 60 }),
      numeroParam(tag, id, 'FSTATE_VAL', '%', { min: 0, max: 100 }),
      leitura(`${pre}-io`, 'IO_OPTS', (s2) => String(bl(s2, tag, 'ao').p.IO_OPTS), id),
    ]
  }
}

function menuBloco(tag: string, b: BlocoSim): NoMenu {
  const def = defBloco(b.id)
  return menu(`ff-${tag}-${b.id}`, t(b.tag), itensBloco(tag, b.id), {
    ajuda: def ? `${def.nomeIngles} (${def.sigla}): ${def.funcao}` : '',
    bloco: b.id,
    resumo: (s) => modoReal(eqDe(s, tag), bl(s, tag, b.id), s.seg),
  })
}

export function listaBlocos(tag: string): NoMenu {
  return menu(`ff-${tag}-blocks`, t('Block List', 'Lista de blocos'), (s) => eqDe(s, tag).blocos.map((b) => menuBloco(tag, b)), {
    ajuda: 'Todos os blocos do equipamento, com o modo real de cada um. Abra um bloco para ver e mudar parâmetros e o modo (MODE_BLK).',
  })
}

// ---------- Métodos FF ----------

const mZeroFF = metodo(
  'ff-zero',
  t('Zero trim', 'Zero trim'),
  function* (s): Gen {
    const r = yield {
      tipo: 'info',
      texto: t(
        'This method requires the transducer block in OOS. The AI output will go Bad: put the control loop in Manual first.',
        'Este método exige o TB em OOS. A saída do AI vai para Bad: coloque a malha de controle em manual antes.',
      ),
      abortavel: true,
      alerta: true,
    }
    if (r === 'abort') return
    const r2 = yield { tipo: 'info', texto: t('Apply zero pressure to the sensor', 'Isole e ventile a tomada (pressão zero no sensor)'), abortavel: true }
    if (r2 === 'abort') return
    yield { tipo: 'espera', texto: t('Sensor input stabilizing...', 'Estabilizando a leitura...'), ms: 1300 }
    const erro = zeroTrimTb(s.seg)
    s.transacao(2)
    if (erro) {
      yield { tipo: 'info', texto: t(erro.en, erro.pt), alerta: true }
      return
    }
    s.evento('ff-zero')
    yield {
      tipo: 'info',
      texto: t('Zero trim complete. Return the TB to Auto.', 'Zero concluído. Volte o TB para Auto (MODE_BLK › TARGET) e abra a tomada.'),
    }
  },
  { ajuda: 'Zero do sensor do PT-201, feito no bloco transdutor. Exige o TB em OOS e o sensor sem pressão.', bloco: 'tb' },
)

const mCurso = metodo(
  'ff-travel',
  t('Travel calibration', 'Calibração de curso'),
  function* (s): Gen {
    const fv = eqDe(s, 'FV-201')
    const tb = bloco(fv, 'tb')
    if (modoReal(fv, tb) !== 'OOS') {
      yield { tipo: 'info', texto: t('Put the transducer block in OOS first', 'Coloque o TB do posicionador em OOS antes (MODE_BLK › TARGET)'), alerta: true }
      return
    }
    const r = yield {
      tipo: 'info',
      texto: t('WARN - Valve will stroke full travel. Isolate the process.', 'AVISO - A válvula vai abrir e fechar em todo o curso. Isole o processo (bypass).'),
      abortavel: true,
      alerta: true,
    }
    if (r === 'abort') return
    for (const [alvo, en, pt] of [
      [0, 'Moving to closed stop...', 'Indo até o batente fechado...'],
      [100, 'Moving to open stop...', 'Indo até o batente aberto...'],
      [Number(tb.p.FINAL_VALUE), 'Returning to setpoint...', 'Voltando para a posição de antes...'],
    ] as const) {
      tb.p.POSICAO = alvo
      s.transacao(1)
      yield { tipo: 'espera', texto: t(en, pt), ms: 1300 }
    }
    tb.p.CURSO_CALIBRADO = 'Sim'
    s.evento('ff-curso')
    yield { tipo: 'info', texto: t('Travel calibration complete. Return the TB to Auto.', 'Curso calibrado. Volte o TB para Auto.') }
  },
  { ajuda: 'Calibração automática do curso do posicionador: a válvula vai aos dois batentes. Exige o TB em OOS e o processo isolado.', bloco: 'tb' },
)

function mReinicio(tag: string) {
  return metodo(
    `ff-${tag}-restart`,
    t('RESTART'),
    function* (s): Gen {
      const r = yield {
        tipo: 'escolha',
        texto: t('Select restart type', 'Escolha o tipo de reinício'),
        opcoes: [t('Run'), t('Resource'), t('Defaults'), t('Processor')],
      }
      if (r === 'abort' || r === 0) return
      if (r === 2) {
        const c = yield {
          tipo: 'info',
          texto: t('WARN - Defaults erases the configuration of all blocks!', 'AVISO - Defaults apaga a configuração de todos os blocos (escalas, canais, tag)!'),
          abortavel: true,
          alerta: true,
        }
        if (c === 'abort') return
        const eq = eqDe(s, tag)
        for (const b of eq.blocos) {
          if (b.tipo === 'AI') Object.assign(b.p, { CHANNEL: 1, L_TYPE: 'Direct', XD_MIN: 0, XD_MAX: 100, XD_UNIT: eq.unidades?.[0] ?? 'kPa', OUT_MIN: 0, OUT_MAX: 100, OUT_UNIT: '%' })
          if (b.tipo !== 'RB') b.alvo = 'OOS'
        }
        s.evento('ff-defaults')
      }
      yield { tipo: 'espera', texto: t('Restarting device...', 'Reiniciando o equipamento...'), ms: 1500 }
      s.transacao(3)
      yield {
        tipo: 'info',
        texto:
          r === 2
            ? t('Restart complete. Blocks are in OOS with factory defaults.', 'Reinício concluído. Os blocos voltaram ao padrão de fábrica e estão em OOS: configure tudo de novo.')
            : t('Restart complete', 'Reinício concluído'),
      }
    },
    { ajuda: 'Reinicia o equipamento. Run não faz nada; Resource e Processor reiniciam; Defaults volta tudo ao padrão de fábrica (perde a configuração).', bloco: 'rb' },
  )
}

// ---------- Raízes ----------

function infoEquipamento(tag: string): NoMenu {
  return menu(`ff-${tag}-info`, t('Device information', 'Informações'), [
    valor(`ff-${tag}-tag`, t('PD Tag'), () => tag, { ajuda: 'Tag físico do equipamento no segmento (PD_TAG).' }),
    valor(`ff-${tag}-addr`, t('Node address', 'Endereço'), (s) => `${eqDe(s, tag).endereco} (0x${eqDe(s, tag).endereco.toString(16).toUpperCase()})`, {
      ajuda: 'Endereço do nó no segmento. Equipamentos de campo usam de 20 a 247 (0x14 a 0xF7); de 248 a 251 são endereços temporários de equipamento novo.',
    }),
    valor(`ff-${tag}-man`, t('Manufacturer', 'Fabricante'), () => 'Generic', { ajuda: 'Fabricante, tipo e revisão escolhem a DD certa.' }),
    valor(`ff-${tag}-type`, t('Device type', 'Tipo'), (s) => eqDe(s, tag).descricao),
  ])
}

/** 475: o equipamento abre direto na lista de blocos */
export function raizEquip475(tag: string): NoMenu {
  return menu(`ff-${tag}`, t(tag), (s) => [...eqDe(s, tag).blocos.map((b) => menuBloco(tag, b)), infoEquipamento(tag)], {
    ajuda: 'Blocos do equipamento, com tag, tipo e modo real (como na Block List do 475). Toque MODE para mudar o modo do bloco em destaque.',
  })
}

/** Trex: painel do equipamento FF (Overview, Configure, Service Tools) */
export function abasEquipTrex(tag: string): { visao: No; configurar: NoMenu; servico: NoMenu } {
  const visao = painel(`ff-${tag}-overview`, t('Overview', 'Visão geral'), 'ff-visao', {
    ajuda: 'Resumo do equipamento FF: valor principal com status e o modo de cada bloco.',
    atalhos: (s) => eqDe(s, tag).blocos.map((b) => menuBloco(tag, b)),
  })
  const configTransmissor = (s: Simulacao): No[] => [
    eqDe(s, tag).unidades
      ? menu(`ff-${tag}-cal`, t('Calibration', 'Calibração'), [nosModo(tag, 'tb'), ...itensBloco(tag, 'tb')(s).slice(2)], {
          ajuda: 'Bloco transdutor: modo, valor medido e unidade do sensor.',
          bloco: 'tb',
        })
      : menu(`ff-${tag}-cal`, t('Calibration', 'Calibração'), [nosModo(tag, 'tb'), mZeroFF], { ajuda: 'Calibração do sensor no TB: primeiro o modo, depois o método.', bloco: 'tb' }),
    menu(`ff-${tag}-aiset`, t('AI Scaling', 'Escala do AI'), (s2) => [nosModo(tag, 'ai'), ...itensBloco(tag, 'ai')(s2).slice(4)], {
      ajuda: 'Canal, L_TYPE e escalas do AI. Tudo isso só muda com o AI em OOS.',
      bloco: 'ai',
    }),
  ]
  const configPosicionador = (): No[] => [
    menu(`ff-${tag}-travel`, t('Travel Calibration', 'Calibração de curso'), [nosModo(tag, 'tb'), mCurso], { bloco: 'tb' }),
    menu(`ff-${tag}-tuning`, t('PID Tuning', 'Sintonia do PID'), [
      numeroParam(tag, 'pid', 'GAIN', '', { min: 0, max: 50 }),
      numeroParam(tag, 'pid', 'RESET', 's', { min: 0, max: 1000 }),
      numeroParam(tag, 'pid', 'RATE', 's', { min: 0, max: 100 }),
      numeroParam(tag, 'pid', 'SP', '%', { min: 0, max: 100 }),
    ], { bloco: 'pid', ajuda: 'Sintonia do PID que roda no posicionador.' }),
  ]
  const configurar = menu(`ff-${tag}-configure`, t('Configure', 'Configurar'), (s) => (ehTransmissor(eqDe(s, tag)) ? configTransmissor(s) : configPosicionador()))
  const servico = menu(`ff-${tag}-service`, t('Service Tools', 'Ferramentas'), [listaBlocos(tag), infoEquipamento(tag)], {
    ajuda: 'Lista de blocos com todos os parâmetros, e dados do equipamento.',
  })
  return { visao, configurar, servico }
}

/** Live Device List: equipamentos que responderam no segmento */
export function listaVivos(abrir: (tag: string) => No): NoMenu {
  return menu('ff-live', t('Live Device List', 'Equipamentos no segmento'), (s) => s.seg.equipamentos.filter((e) => s.cenario === 'ff' || s.cenario === 'malha-ff' || e.tag === 'PT-201').map((e) => {
    const no = abrir(e.tag)
    return { ...no, titulo: t(`${e.tag}   ${e.endereco}`), ajuda: `${e.descricao} no endereço ${e.endereco}. ${no.ajuda ?? ''}` }
  }), {
    ajuda: 'Equipamentos que responderam no segmento, com tag e endereço. O SDCD é o LAS (Link Active Scheduler); o comunicador entra como visitante.',
  })
}

/** Valor principal do equipamento para o painel FF */
export function resumoFF(s: Simulacao, tag: string): { rotulo: string; valor: string; status: string } {
  if (ehTransmissor(eqDe(s, tag))) {
    const ai = bl(s, tag, 'ai')
    return { rotulo: 'AI OUT', valor: `${n(s, Number(ai.p.OUT))} ${ai.p.OUT_UNIT}`, status: statusSaidaAi(s.seg, tag).qualidade }
  }
  return { rotulo: 'Position', valor: `${n(s, Number(bl(s, tag, 'tb').p.POSICAO), 1)} %`, status: modoReal(eqDe(s, tag), bl(s, tag, 'ao'), s.seg) === 'OOS' ? 'Bad' : 'Good' }
}

export { calcularAi }
