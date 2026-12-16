// Perguntas geradas na hora para o "Verifique o que entendeu" das seções da aba Fieldbus.
// As contas usam os mesmos modelos das cenas (segmento, barreira, aterramento, diagnóstico, modos).
import type { GeradorPergunta } from '../../conteudo/tipos'
import { geradorAlternado, geradorCatalogo } from '../quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, lista, maiuscula, minuscula, n, plural, sig } from '../quiz/formato'
import { avaliarAterramento, C_CAMPO, R_LACO, type LigacaoBlindagem } from './aterramento'
import { analisarSaida, BARREIRA, classificarTensaoEx, classificarTronco, correnteTronco_mA, OHM_KM, R_INTERNA } from './barreira'
import { BLOCOS, MODOS, QUALIDADES, type Modo } from './blocos'
import {
  classificarJitter,
  classificarRetransmissoes,
  classificarRuido,
  classificarSinal,
  classificarTensao,
  type Classificacao,
  type Faixa,
} from './diagnostico'
import { avaliarMalha, CENARIO_PADRAO, type CenarioMalha, type EstadoMalha } from './modos'
import { GRUPOS, PROBLEMAS } from './problemas'
import { amplitudeSinal, analisarSegmento, CABOS, spurMaximo, TABELA_SPUR } from './segmento'

// ---------------------------------------------------------------- visão geral

const QUALIDADE: Record<string, string> = Object.fromEntries(QUALIDADES.map((q) => [q.nome, q.descricao]))

const SITUACOES_STATUS = [
  { o: 'o sensor do transmissor abriu', q: 'Bad' },
  { o: 'o bloco AI do transmissor está em OOS', q: 'Bad' },
  { o: 'o transmissor saiu da live list e parou de publicar', q: 'Bad' },
  { o: 'a medição passou do limite calibrado do sensor', q: 'Uncertain' },
  {
    o: 'o transmissor está repetindo o último valor utilizável',
    q: 'Uncertain',
  },
  {
    o: 'o AI está em Auto, lendo o sensor normalmente',
    q: 'Good (Non-Cascade)',
  },
  { o: 'a AO está em Cas e devolve o BKCAL_OUT ao PID', q: 'Good (Cascade)' },
  {
    o: 'o PID em Auto publica o OUT para a AO.CAS_IN, que aceita a cascata',
    q: 'Good (Cascade)',
  },
] as const

const status = geradorCatalogo({
  id: 'ff-status',
  licao: 'visao',
  itens: SITUACOES_STATUS,
  enunciado: (x) => `Todo valor FF anda com um status. Que qualidade chega a quem assina o valor quando ${x.o}?`,
  resposta: (x) => x.q,
  conflita: (a, b) => a.q === b.q,
  explicacao: (x) => `${x.q}. ${QUALIDADE[x.q]}`,
})

const segmentos: GeradorPergunta = {
  id: 'ff-segmentos',
  licao: 'visao',
  gerar(s) {
    const por = s.item([8, 10, 12])
    const total = s.inteiro(20, 90)
    const seg = Math.ceil(total / por)
    return {
      enunciado: `Uma unidade nova terá ${total} instrumentos em Foundation Fieldbus. O projeto limita cada segmento a ${por} equipamentos. Quantos segmentos (pares de tronco até o painel) são necessários?`,
      ...alternativasNumero(seg, [total, Math.floor(total / por), Math.ceil(total / 32), Math.round(total / 2)], (v) => n(v)),
      explicacao: `${total} ÷ ${por} = ${dec(total / por, 1)}; arredondando para cima, ${seg} segmentos. Em 4–20 mA seriam ${total} pares, um por instrumento. A norma aceita até 32 por segmento, mas em refinaria se usam de 8 a 12, para o macrociclo não apertar e uma falha não derrubar muita coisa.`,
    }
  },
}

const TECNOLOGIAS = [
  { t: 'FF H1', o: 'o sinal é só digital, a 31,25 kbit/s' },
  { t: 'FF H1', o: 'vários instrumentos (até 32) dividem o mesmo par de fios' },
  { t: 'FF H1', o: 'o PID pode rodar no próprio posicionador, no campo' },
  {
    t: 'FF H1',
    o: 'cada valor chega com status e o host recebe diagnóstico contínuo',
  },
  {
    t: 'HART',
    o: 'um sinal digital FSK de 1200 bit/s anda por cima da corrente analógica',
  },
  { t: 'HART', o: 'há diagnóstico, mas só sob consulta (comunicador ou AMS)' },
  {
    t: '4–20 mA sem HART',
    o: 'o único diagnóstico é a corrente saturar fora da faixa (NE 43)',
  },
  {
    t: '4–20 mA sem HART',
    o: 'cada par leva um único valor analógico, sem status',
  },
] as const

const tecnologia = geradorCatalogo({
  id: 'ff-tecnologia',
  licao: 'visao',
  itens: TECNOLOGIAS,
  enunciado: (x) => `Em qual tecnologia ${x.o}?`,
  resposta: (x) => x.t,
  conflita: (a, b) => a.t === b.t,
  total: 3,
  explicacao: (x) =>
    `${x.t}. Resumo: 4–20 mA é um valor analógico por par; o HART põe uma conversa digital lenta por cima da corrente; o FF H1 é só digital, com vários equipamentos no par, status em cada valor e controle que pode rodar no campo.`,
})

// ---------------------------------------------------------------- camada física

const spur: GeradorPergunta = {
  id: 'ff-spur',
  licao: 'fisica',
  gerar(s) {
    const i = s.inteiro(0, TABELA_SPUR.length - 1)
    const faixa = TABELA_SPUR[i]
    const nEq = s.inteiro(i > 0 ? TABELA_SPUR[i - 1].ate + 1 : 1, faixa.ate)
    const certo = spurMaximo(nEq)
    // vizinhas da tabela primeiro: são as confusões mais prováveis
    const outras = TABELA_SPUR.filter((l) => l !== faixa).sort((a, b) => Math.abs(TABELA_SPUR.indexOf(a) - i) - Math.abs(TABELA_SPUR.indexOf(b) - i))
    return {
      enunciado: `Um segmento H1 terá ${nEq} equipamentos, cada um no seu spur. Qual o comprimento máximo de cada spur?`,
      ...alternativasTexto(
        `${n(certo)} m`,
        outras.map((l) => `${n(l.maxM)} m`),
      ),
      explicacao: `Pela tabela de spur: até 12 equipamentos, 120 m; 13–14, 90 m; 15–18, 60 m; 19–24, 30 m; 25–32, 1 m. Com ${nEq}, o limite é ${n(certo)} m. Quanto mais equipamentos, menor o spur, porque cada spur é uma derivação que reflete sinal.`,
    }
  },
}

const tensaoUltimo: GeradorPergunta = {
  id: 'ff-tensao-ultimo',
  licao: 'fisica',
  gerar(s) {
    const ohm = CABOS.A.ohmKm
    for (let tentativa = 0; ; tentativa++) {
      const fonte = s.item([20, 22, 24, 25, 26, 28])
      const nEq = s.inteiro(4, 14)
      const i = s.item([15, 18, 20, 22, 25])
      const tronco = s.entre(200, 1200, 50)
      const spurM = s.entre(10, Math.min(spurMaximo(nEq), 100), 10)
      const r = analisarSegmento({
        tensaoFonte: fonte,
        correnteFonte_mA: 1000,
        correnteEquip_mA: i,
        nEquip: nEq,
        tronco_m: tronco,
        spur_m: spurM,
        cabo: 'A',
      })
      const v = r.tensaoUltimo_V
      if (v < 6 && tentativa < 30) continue
      const rm = (2 * ohm) / 1000 // Ω por metro de cabo (ida e volta)
      const fmt = (x: number) => `${n(x, 1)} V`
      const folga = v < 9 ? 'abaixo de 9 V, o equipamento não opera' : v < 11 ? 'acima de 9 V, mas com pouca folga' : 'acima de 9 V, com folga'
      return {
        enunciado: `Segmento com cabo tipo A (${ohm} Ω/km por condutor): condicionador de ${fonte} V, tronco de ${n(tronco)} m e ${nEq} equipamentos de ${i} mA na caixa de junção do fim do tronco. Qual a tensão no equipamento cujo spur tem ${spurM} m?`,
        ...alternativasNumero(
          v,
          [
            fonte - (r.quedaTronco_V + r.quedaSpur_V) / 2, // contou só um condutor
            fonte - r.quedaTronco_V, // esqueceu o spur
            fonte - (i / 1000) * rm * (tronco + spurM), // só a corrente de um equipamento no tronco
            fonte - ((nEq * i) / 1000) * rm * (tronco + spurM), // corrente total também no spur
          ],
          fmt,
        ),
        explicacao: `Resistência de laço do cabo A: 2 × ${ohm} Ω/km = ${dec(rm, 3)} Ω por metro (ida e volta). Tronco: ${nEq} × ${i} mA = ${n(nEq * i)} mA × ${dec(rm, 3)} × ${n(tronco)} m = ${n(r.quedaTronco_V, 2)} V. Spur: ${i} mA × ${dec(rm, 3)} × ${spurM} m = ${n(r.quedaSpur_V, 2)} V. No equipamento: ${fonte} − ${n(r.quedaTronco_V, 2)} − ${n(r.quedaSpur_V, 2)} = ${fmt(v)}, ${folga}.`,
      }
    }
  },
}

function nomeTerminadores(t: number) {
  return t === 1 ? 'um terminador só' : `${t} terminadores`
}

const terminadoresSinal: GeradorPergunta = {
  id: 'ff-terminadores-sinal',
  licao: 'fisica',
  gerar(s) {
    const base = s.entre(520, 700, 20)
    const t = s.item([1, 3, 4])
    const v = amplitudeSinal(t, true, base)
    const z = 100 / t
    return {
      enunciado: `Com os dois terminadores, um equipamento mostra ${base} mV de sinal no barramento. Qual sinal esperar se o segmento ficar com ${nomeTerminadores(t)}?`,
      ...alternativasNumero(v, [(base * t) / 2, base, base / t, base * t], (x) => `${n(x)} mV`),
      explicacao: `Cada terminador tem 100 Ω; ${t === 1 ? 'sozinho, ele dá 100 Ω' : `${t} em paralelo dão ${dec(z, 1)} Ω`}, contra 50 Ω com dois. O equipamento varia a corrente e o sinal é essa variação vezes a impedância: ${base} × ${dec(z, 1)} / 50 ≈ ${n(v)} mV. ${t === 1 ? 'Sinal alto e com reflexões: terminador faltando.' : 'Sinal baixo: terminador a mais (comum quando o condicionador já tem um embutido).'}`,
    }
  },
}

const quantosCabem: GeradorPergunta = {
  id: 'ff-corrente-fonte',
  licao: 'fisica',
  gerar(s) {
    const fonte = s.item([250, 300, 350, 360, 400, 500])
    const i = s.item([15, 17, 18, 20, 22, 25, 28])
    const reserva = s.chance() ? 12 : 0
    const livre = fonte - reserva
    const cabe = Math.floor(livre / i)
    const certo = Math.min(cabe, 32)
    return {
      enunciado: `O condicionador de energia de um segmento fornece até ${fonte} mA e cada equipamento consome ${i} mA${reserva ? '. Você quer deixar 12 mA livres para ligar um comunicador de mão' : ''}. Quantos equipamentos cabem, no máximo?`,
      ...alternativasNumero(certo, [Math.ceil(livre / i), Math.floor(fonte / i), cabe - 1, Math.floor(livre / (i + 5))], (v) => n(v)),
      explicacao: `${reserva ? `${fonte} − 12 = ${livre} mA disponíveis. ` : ''}${livre} ÷ ${i} = ${dec(livre / i, 1)}${livre % i ? ': arredonda para baixo, porque um equipamento a mais passaria do limite' : ''}. ${cabe > 32 ? 'A conta dá mais de 32, mas o máximo do segmento é 32 equipamentos.' : `Cabem ${certo}.`} Lembre que a tensão no último equipamento também tem de ficar acima de 9 V.`,
    }
  },
}

// ---------------------------------------------------------------- barreiras

const barreiraTensao: GeradorPergunta = {
  id: 'ff-barreira-tensao',
  licao: 'barreiras',
  gerar(s) {
    const i = s.entre(12, 30, 1)
    const spurM = s.entre(20, 120, 10)
    const cabo = s.chance(0.75) ? 'A' : 'B'
    const tronco = s.item([24, 26, 28, 30])
    const r = analisarSaida({ consumos_mA: [i], spur_m: spurM, cabo })
    const rCabo = (2 * OHM_KM[cabo] * spurM) / 1000
    const fmt = (x: number) => `${n(x, 1)} V`
    return {
      enunciado: `O tronco chega com ${tronco} V numa barreira de campo cuja saída tem 13 V em vazio e 10 V com 43 mA. Um posicionador de ${i} mA está a ${spurM} m, com cabo tipo ${cabo} (${OHM_KM[cabo]} Ω/km por condutor). Qual tensão você deve medir nos bornes dele?`,
      ...alternativasNumero(r.tensaoEquip, [BARREIRA.tensaoVazio, tronco, BARREIRA.tensaoPlenaCarga], fmt),
      explicacao: `A saída cai linearmente com a carga: 3 V em 43 mA, ou cerca de ${n(R_INTERNA)} Ω internos. Com ${i} mA: 13 − ${n(R_INTERNA)} Ω × ${i} mA = ${n(r.tensaoSaida, 2)} V na barreira. O cabo (2 × ${OHM_KM[cabo]} Ω/km × ${spurM} m = ${n(rCabo, 1)} Ω) tira mais ${n(r.quedaCabo, 2)} V: ${fmt(r.tensaoEquip)} no instrumento. É normal atrás da barreira; não compare com os ${tronco} V do tronco.`,
    }
  },
}

const barreiraTronco: GeradorPergunta = {
  id: 'ff-barreira-tronco',
  licao: 'barreiras',
  gerar(s) {
    const nS = s.inteiro(2, 4)
    const consumos = Array.from({ length: nS }, () => s.entre(14, 26, 1))
    const v = s.item([16, 18, 20, 24, 28, 30])
    const soma = consumos.reduce((a, b) => a + b, 0)
    const pS = (BARREIRA.tensaoVazio * soma) / 1000
    const p = BARREIRA.consumoProprio_W + pS / BARREIRA.rendimento
    const i = correnteTronco_mA(v, consumos)
    const outraV = v === 24 ? 16 : 24
    return {
      enunciado: `Uma barreira de campo alimenta ${nS} instrumentos (${lista(consumos.map(String))} mA). Ela gasta 0,45 W sozinha, o conversor rende 75 % e as saídas trabalham perto de 13 V. Com ${v} V na entrada, quanta corrente ela puxa do tronco?`,
      ...alternativasNumero(i, [soma, (pS / v) * 1000, (pS / BARREIRA.rendimento / v) * 1000, (p / outraV) * 1000], (x) => `${n(x)} mA`),
      explicacao: `A barreira é um conversor: consome potência, não corrente. Saídas: 13 V × ${soma} mA = ${n(pS, 2)} W. Do tronco: 0,45 + ${n(pS, 2)} / 0,75 = ${n(p, 2)} W. Corrente = P / V = ${n(p, 2)} W / ${v} V = ${n(i)} mA. Com o tronco mais baixo a corrente sobe; por isso o tronco se calcula na tensão mínima.`,
    }
  },
}

// Leitura de multímetro ou do diagnóstico classificada em bom / atenção / ruim.
const FAIXA_TEXTO: Record<Faixa, string> = {
  bom: 'Bom: dentro do esperado',
  atencao: 'Atenção: funciona, mas está no limite ou indica defeito',
  ruim: 'Ruim: fora do limite, precisa de correção',
}

interface TipoLeitura {
  o: (v: number) => string
  faixas: readonly (readonly [number, number, number])[]
  classificar: (v: number) => Classificacao
  /** Os limites, para a explicação. */
  regra: string
}

function geradorLeituras(id: string, licao: string, tipos: readonly TipoLeitura[]): GeradorPergunta {
  return {
    id,
    licao,
    gerar(s) {
      const t = s.item(tipos)
      const [min, max, passo] = s.item(t.faixas)
      const v = s.entre(min, max, passo)
      const c = t.classificar(v)
      const ordem: Faixa[] = ['bom', 'atencao', 'ruim']
      return {
        enunciado: `Você lê ${t.o(v)}. Como classificar?`,
        ...alternativasTexto(
          FAIXA_TEXTO[c.faixa],
          ordem.filter((f) => f !== c.faixa).map((f) => FAIXA_TEXTO[f]),
        ),
        explicacao: `${c.texto} ${t.regra}`,
      }
    },
  }
}

const leiturasBarreira = geradorLeituras('ff-barreira-leitura', 'barreiras', [
  {
    o: (v) => `${n(v, 1)} V nos bornes de um instrumento ligado à saída Ex de uma barreira`,
    faixas: [
      [6, 8.5, 0.5],
      [9.2, 9.8, 0.1],
      [10.2, 13.5, 0.1],
    ],
    classificar: classificarTensaoEx,
    regra: 'O instrumento precisa de 9 V; atrás da barreira não se compara com a tensão do tronco.',
  },
  {
    o: (v) => `${n(v, 1)} V nos bornes de entrada da barreira (tronco), com tudo em carga`,
    faixas: [
      [12, 14.5, 0.5],
      [15.2, 15.8, 0.1],
      [17, 30, 0.5],
    ],
    classificar: classificarTronco,
    regra: 'A entrada da barreira precisa de 16 a 32 V com tudo em carga; com cerca de 15 V ela desliga as saídas.',
  },
])

// ---------------------------------------------------------------- aterramento

/** Corrente com a unidade mais legível (A, mA ou µA). */
function corrente(a: number): string {
  const x = Math.abs(a)
  if (x === 0) return '0 A'
  if (x >= 0.1) return `${sig(a, 3)} A`
  if (x >= 1e-3) return `${sig(a * 1e3, 3)} mA`
  return `${sig(a * 1e6, 3)} µA`
}

/** Resistência com a unidade mais legível (Ω, kΩ ou MΩ). */
function ohms(r: number): string {
  if (r >= 1e6) return `${sig(r / 1e6, 3)} MΩ`
  if (r >= 1e3) return `${sig(r / 1e3, 3)} kΩ`
  return `${sig(r, 3)} Ω`
}

const lacoTerra: GeradorPergunta = {
  id: 'ff-laco-corrente',
  licao: 'aterramento',
  gerar(s) {
    const dV = s.entre(0.5, 6, 0.5)
    const nf = C_CAMPO * 1e9
    if (s.chance(0.6)) {
      const i = dV / R_LACO
      return {
        enunciado: `A blindagem de um segmento foi aterrada no painel e também no campo. Entre os dois terras há ${dec(dV, 1)} V (60 Hz) e o laço blindagem + malha de terra tem ${R_LACO} Ω. Que corrente circula pela blindagem?`,
        ...alternativasNumero(i, [dV * R_LACO, 0, i / 1000], corrente),
        explicacao: `I = ΔV / R = ${dec(dV, 1)} / ${R_LACO} = ${corrente(i)}. Essa corrente circulando na blindagem induz ruído no par: é o laço de terra. Aterrando num ponto só, não há caminho fechado e a corrente é zero.`,
      }
    }
    const xc = 1 / (2 * Math.PI * 60 * C_CAMPO)
    const i = dV / xc
    return {
      enunciado: `A blindagem vai direto à terra no painel e, no campo, por um capacitor de ${dec(nf, 1)} nF. Entre os dois terras há ${dec(dV, 1)} V de 60 Hz. Que corrente circula pela blindagem?`,
      ...alternativasNumero(i, [dV / R_LACO, i * 1000, dV / (1 / (2 * Math.PI * 1e6 * C_CAMPO))], corrente),
      explicacao: `Em 60 Hz o capacitor tem Xc = 1 / (2π × 60 × ${dec(nf, 1)} nF) ≈ ${ohms(xc)}. I = ${dec(dV, 1)} V / ${ohms(xc)} ≈ ${corrente(i)}: praticamente nada. O capacitor bloqueia os 60 Hz (sem laço de terra) e deixa passar a interferência de alta frequência.`,
    }
  },
}

const reatancia: GeradorPergunta = {
  id: 'ff-reatancia',
  licao: 'aterramento',
  gerar(s) {
    const c = s.item([4.7, 5.7, 10, 22])
    const f = s.item([
      {
        hz: 60,
        nome: '60 Hz',
        o: 'a frequência da rede, a mesma da diferença entre os terras',
      },
      { hz: 1e6, nome: '1 MHz', o: 'uma interferência de alta frequência' },
      { hz: 1e7, nome: '10 MHz', o: 'uma interferência de alta frequência' },
    ])
    const outra = f.hz === 60 ? 1e6 : 60
    const xc = (hz: number, nF: number) => 1 / (2 * Math.PI * hz * nF * 1e-9)
    const x = xc(f.hz, c)
    return {
      enunciado: `O aterramento capacitivo da blindagem no campo usa um capacitor de ${dec(c, 1)} nF. Qual a reatância dele em ${f.nome} (${f.o})?`,
      ...alternativasNumero(x, [xc(f.hz, c * 1000), x * 2 * Math.PI, xc(outra, c)], ohms),
      explicacao: `Xc = 1 / (2π × f × C) = 1 / (2π × ${f.nome} × ${dec(c, 1)} nF) ≈ ${ohms(x)}. ${f.hz === 60 ? 'Altíssima em 60 Hz: não passa corrente da rede e não se forma laço de terra.' : 'Baixa em alta frequência: a interferência é drenada para a terra do campo.'}`,
    }
  },
}

const BLINDAGEM: { id: LigacaoBlindagem; como: string; efeito: string }[] = [
  {
    id: 'um-ponto',
    como: 'aterrada só no painel e isolada no campo',
    efeito: 'Drena a interferência para um único ponto, sem laço de terra',
  },
  {
    id: 'dois-pontos',
    como: 'aterrada no painel e também na caixa do campo, sem equalização',
    efeito: 'Forma laço de terra: a diferença entre os terras faz circular corrente pela blindagem',
  },
  {
    id: 'capacitivo',
    como: 'direto à terra no painel e, no campo, por um capacitor de poucos nF',
    efeito: 'Drena a alta frequência no campo e bloqueia a corrente de 60 Hz, sem laço de terra',
  },
  {
    id: 'solta',
    como: 'sem ligação à terra em nenhuma das pontas',
    efeito: 'Não drena nada: a blindagem vira antena e o ruído chega ao par',
  },
]

const blindagem = geradorCatalogo({
  id: 'ff-blindagem',
  licao: 'aterramento',
  itens: BLINDAGEM,
  enunciado: (b) => `A blindagem do cabo de um segmento FF está ${b.como}. O que acontece?`,
  resposta: (b) => b.efeito,
  explicacao: (b) => avaliarAterramento({ ligacao: b.id, dV: 2, fuga: false }).texto,
})

// ---------------------------------------------------------------- LAS e comunicação

const MENSAGENS_LAS = [
  {
    sigla: 'CD',
    nome: 'Compel Data',
    faz: 'manda um equipamento publicar um dado na hora marcada (tráfego escalonado)',
  },
  {
    sigla: 'PT',
    nome: 'Pass Token',
    faz: 'dá a vez a um equipamento para alarmes, tendências e configuração (tráfego não escalonado)',
  },
  {
    sigla: 'PN',
    nome: 'Probe Node',
    faz: 'pergunta em endereços livres se há equipamento novo',
  },
  {
    sigla: 'TD',
    nome: 'Time Distribution',
    faz: 'distribui a hora do link para todos executarem os blocos no instante certo',
  },
]
const explicarLas = (m: (typeof MENSAGENS_LAS)[number]) =>
  `${m.sigla} (${m.nome}) ${m.faz}. As quatro: CD para o escalonado, PT para o não escalonado, PN para achar equipamentos novos e TD para sincronizar o relógio.`

const mensagemLas = geradorAlternado('ff-las-mensagem', 'las', [
  geradorCatalogo({
    id: 'ff-las-mensagem',
    itens: MENSAGENS_LAS,
    enunciado: (m) => `Qual mensagem do LAS ${m.faz}?`,
    resposta: (m) => `${m.sigla} (${m.nome})`,
    explicacao: explicarLas,
  }),
  geradorCatalogo({
    id: 'ff-las-mensagem',
    itens: MENSAGENS_LAS,
    enunciado: (m) => `O que faz a mensagem ${m.sigla} (${m.nome}) do LAS?`,
    resposta: (m) => maiuscula(m.faz),
    explicacao: explicarLas,
  }),
])

const FAIXAS_ENDERECO = [
  {
    de: 16,
    ate: 247,
    o: 'Equipamento permanente, já comissionado',
    porque: 'A faixa 0x10–0xF7 (16–247) é a dos equipamentos permanentes; o host costuma ficar no começo dela.',
  },
  {
    de: 248,
    ate: 251,
    o: 'Equipamento novo ou descomissionado, sem endereço definitivo',
    porque:
      'A faixa 0xF8–0xFB (248–251) é onde o equipamento sai da fábrica ou volta ao ser descomissionado. Falta atribuir o tag e o endereço definitivo.',
  },
  {
    de: 252,
    ate: 255,
    o: 'Visitante temporário, como um comunicador de mão',
    porque: 'A faixa 0xFC–0xFF (252–255) é a dos visitantes temporários, como o comunicador de mão ligado no segmento.',
  },
]
const RESERVADO = 'Endereço reservado, que nenhum equipamento usa (0x00–0x0F)'

export const hex = (a: number) => `0x${a.toString(16).toUpperCase().padStart(2, '0')}`

export function geradorEndereco(id: string, licao: string): GeradorPergunta {
  return {
    id,
    licao,
    gerar(s) {
      const f = s.item(FAIXAS_ENDERECO)
      const a = s.inteiro(f.de, f.ate)
      return {
        enunciado: `Um equipamento aparece na live list no endereço ${hex(a)} (${a} em decimal). O que isso indica?`,
        ...alternativasTexto(f.o, [...FAIXAS_ENDERECO.filter((o) => o !== f).map((o) => o.o), RESERVADO]),
        explicacao: `${f.porque} Faixas: 0x00–0x0F reservado; 0x10–0xF7 permanentes; 0xF8–0xFB novos; 0xFC–0xFF visitantes.`,
      }
    },
  }
}

const macrociclo: GeradorPergunta = {
  id: 'ff-macrociclo',
  licao: 'las',
  gerar(s) {
    for (;;) {
      const m = s.item([250, 500, 1000])
      const p = s.inteiro(2, 8)
      const t = s.item([10, 15, 20, 25, 30])
      const ocupado = p * t
      if (ocupado > 0.8 * m) continue
      const livre = ((m - ocupado) / m) * 100
      const fmt = (x: number) => `${n(x)} %`
      return {
        enunciado: `O macrociclo de um segmento é de ${m} ms. A agenda tem ${p} publicações (CD) de ${t} ms cada. Quanto do macrociclo sobra para o tráfego não escalonado (alarmes, configuração)?`,
        ...alternativasNumero(livre, [(ocupado / m) * 100, ((m - t) / m) * 100, ((m - 2 * ocupado) / m) * 100], fmt),
        explicacao: `Escalonado: ${p} × ${t} = ${ocupado} ms. Livre: (${m} − ${ocupado}) / ${m} = ${fmt(livre)}. ${livre >= 70 ? 'Atende à recomendação de deixar cerca de 70 % livre.' : 'Abaixo dos cerca de 70 % recomendados: alarmes e configuração ficam lentos. Aumente o macrociclo ou divida o segmento.'}`,
      }
    }
  },
}

// ---------------------------------------------------------------- blocos e modos

const blocoFF = geradorCatalogo({
  id: 'ff-bloco',
  licao: 'blocos',
  itens: BLOCOS,
  enunciado: (b) => `Qual bloco FF faz isto: “${b.resumo}”`,
  resposta: (b) => `${b.sigla} (${b.nome})`,
  parecido: (a, b) => a.categoria === b.categoria,
  explicacao: (b) => `${b.sigla} (${b.nomeIngles}): ${minuscula(b.funcao)}`,
})

const SIGLAS_MODO = Object.keys(MODOS) as Modo[]
/** Descrição do modo sem a tradução do nome que abre o texto ("Manual. O operador..." → "O operador..."). */
const semNome = (m: Modo) => maiuscula(MODOS[m].descricao.replace(/^[^.:]+[.:]\s*/, ''))

export function geradorModos(id: string, licao: string): GeradorPergunta {
  return geradorAlternado(id, licao, [
    geradorCatalogo({
      id,
      itens: SIGLAS_MODO,
      enunciado: (m) => `Qual modo de bloco FF é este: “${semNome(m)}”`,
      resposta: (m) => `${m} (${MODOS[m].nome})`,
      explicacao: (m) => `${m}: ${minuscula(MODOS[m].descricao)}`,
    }),
    geradorCatalogo({
      id,
      itens: SIGLAS_MODO,
      enunciado: (m) => `O que quer dizer um bloco FF no modo ${m} (${MODOS[m].nome})?`,
      resposta: semNome,
      explicacao: (m) => `${m}: ${minuscula(MODOS[m].descricao)}`,
    }),
  ])
}

const FALHAS_MALHA: { o: string; aplicar: (c: CenarioMalha) => void }[] = [
  {
    o: 'o Resource Block do transmissor foi para OOS',
    aplicar: (c) => (c.rbTransmissor = false),
  },
  {
    o: 'o Resource Block do posicionador foi para OOS',
    aplicar: (c) => (c.rbPosicionador = false),
  },
  { o: 'alguém pôs a AO em Man', aplicar: (c) => (c.alvoAO = 'Man') },
  { o: 'alguém pôs a AO em OOS', aplicar: (c) => (c.alvoAO = 'OOS') },
  { o: 'o target da AO ficou em Auto', aplicar: (c) => (c.alvoAO = 'Auto') },
  {
    o: 'o sensor do transmissor abriu',
    aplicar: (c) => (c.sensorFalhou = true),
  },
  {
    o: 'o transmissor saiu da live list',
    aplicar: (c) => (c.transmissorSemComunicacao = true),
  },
  {
    o: 'o AI ficou em OOS depois de uma mudança de escala',
    aplicar: (c) => (c.alvoAI = 'OOS'),
  },
  { o: 'o TRK_IN_D do PID foi ativado', aplicar: (c) => (c.tracking = true) },
  { o: 'alguém pôs o PID em OOS', aplicar: (c) => (c.alvoPID = 'OOS') },
]

const modoMalha: GeradorPergunta = {
  id: 'ff-modo-malha',
  licao: 'blocos',
  gerar(s) {
    const c: CenarioMalha = { ...CENARIO_PADRAO }
    const falha = s.item(FALHAS_MALHA)
    falha.aplicar(c)
    const r = avaliarMalha(c)
    const blocosMalha: { de: string; e: EstadoMalha['ai'] }[] = [
      { de: 'do AI', e: r.ai },
      { de: 'do PID', e: r.pid },
      { de: 'da AO', e: r.ao },
    ]
    // pergunta pelo bloco cujo modo real difere do target: é onde está a lição
    const mudou = blocosMalha.filter((b) => b.e.atual !== b.e.alvo)
    const b = s.item(mudou.length ? mudou : blocosMalha)
    const erradas = s.embaralhar((['OOS', 'IMan', 'LO', 'Man', 'Auto', 'Cas'] as Modo[]).filter((m) => m !== b.e.atual && m !== b.e.alvo))
    return {
      enunciado: `Malha FF com AI no transmissor e PID + AO no posicionador, funcionando com AI em Auto, PID em Auto e AO em Cas. Agora ${falha.o}. Qual o modo real (Actual) ${b.de}?`,
      ...alternativasTexto(b.e.atual, b.e.alvo !== b.e.atual ? [b.e.alvo, ...erradas] : erradas),
      explicacao: `${b.e.motivo} O target ${b.de} é ${b.e.alvo}; o Actual mostra o que o bloco consegue fazer agora.`,
    }
  },
}

// ---------------------------------------------------------------- diagnóstico

const leiturasSegmento = geradorLeituras('ff-leitura', 'diagnostico', [
  {
    o: (v) => `${n(v)} mV pico a pico de sinal num equipamento`,
    faixas: [
      [60, 140, 10],
      [180, 330, 10],
      [380, 760, 20],
      [850, 1400, 50],
    ],
    classificar: classificarSinal,
    regra:
      'Sinal: abaixo de 150 mV o receptor não enxerga; de 150 a 350 mV, baixo; de 350 a 700 mV, o esperado; 800 mV ou mais, terminador faltando.',
  },
  {
    o: (v) => `${n(v)} mV pico a pico de ruído no barramento`,
    faixas: [
      [5, 45, 5],
      [55, 95, 5],
      [110, 300, 10],
    ],
    classificar: classificarRuido,
    regra: 'Ruído: até 25 mV excelente, até 50 mV aceitável, de 50 a 100 mV marginal e 100 mV ou mais ruim.',
  },
  {
    o: (v) => `${n(v, 1)} V nos bornes do equipamento mais distante do segmento`,
    faixas: [
      [5, 8.5, 0.5],
      [9.2, 10.8, 0.2],
      [11.5, 30, 0.5],
    ],
    classificar: classificarTensao,
    regra: 'O equipamento precisa de 9 a 32 V nos bornes; abaixo de 11 V sobra pouca folga para a válvula se mexer ou o segmento crescer.',
  },
  {
    o: (v) => `jitter de ${n(v, 1)} µs no diagnóstico do segmento`,
    faixas: [
      [0.2, 0.9, 0.1],
      [1.2, 2.3, 0.1],
      [2.8, 6, 0.2],
    ],
    classificar: classificarJitter,
    regra: 'Meio bit dura 16 µs: com mais de alguns µs de jitter o receptor começa a errar. Reflexões (terminação) e ruído aumentam o jitter.',
  },
  {
    o: (v) => `${plural(v, 'retransmissão', 'retransmissões')} por minuto no diagnóstico do segmento`,
    faixas: [
      [0, 0, 1],
      [1, 3, 1],
      [5, 40, 1],
    ],
    classificar: classificarRetransmissoes,
    regra:
      'Retransmissão é mensagem que precisou ser repetida: zero é o normal; algumas pedem acompanhamento; muitas mostram mensagens corrompidas por ruído ou reflexão.',
  },
])

const TERMINADORES_RESPOSTA: Record<number, string> = {
  1: '1: falta um terminador',
  2: '2: o normal',
  3: '3: um terminador a mais',
  4: '4: dois terminadores a mais',
}

const terminadoresDiagnostico: GeradorPergunta = {
  id: 'ff-terminadores-diagnostico',
  licao: 'diagnostico',
  gerar(s) {
    const base = s.entre(560, 660, 20)
    const t = s.item([1, 3, 4])
    const v = amplitudeSinal(t, true, base)
    const outras = [1, 2, 3, 4].filter((x) => x !== t).map((x) => TERMINADORES_RESPOSTA[x])
    return {
      enunciado: `No comissionamento, os equipamentos de um segmento mostravam cerca de ${base} mV de sinal. Depois de uma manutenção, todos mostram cerca de ${v} mV. Quantos terminadores devem estar ligados no tronco?`,
      ...alternativasTexto(TERMINADORES_RESPOSTA[t], outras),
      explicacao: `O sinal acompanha a impedância vista pelo barramento: 100 Ω divididos pelo número de terminadores (50 Ω com dois). O sinal ficou em ${n((v / base) * 100)} % do original, então a impedância é ${dec((50 * v) / base, 0)} Ω: ${nomeTerminadores(t)}. Mudou em todos os equipamentos ao mesmo tempo, o que aponta para a terminação, não para um equipamento.`,
    }
  },
}

// ---------------------------------------------------------------- problemas típicos

const NOME_GRUPO = Object.fromEntries(GRUPOS.map((g) => [g.id, g.nome]))
const titulo = (t: string) => t.replace(/"/g, '')

const problemaGrupo = geradorCatalogo({
  id: 'ff-problema-grupo',
  licao: 'problemas',
  itens: PROBLEMAS,
  enunciado: (p) => `Na planta: “${titulo(p.titulo)}”. ${p.sintoma} Em qual grupo de causas você começa a investigar?`,
  resposta: (p) => NOME_GRUPO[p.grupo],
  conflita: (a, b) => a.grupo === b.grupo,
  explicacao: (p) => `${NOME_GRUPO[p.grupo]}. Para confirmar: ${minuscula(p.confirmar[0])} Para resolver: ${minuscula(p.resolver[0])}`,
})

const problemaResolver = geradorCatalogo({
  id: 'ff-problema-resolver',
  licao: 'problemas',
  itens: PROBLEMAS,
  enunciado: (p) => `Problema confirmado: “${titulo(p.titulo)}”. Qual é a solução?`,
  resposta: (p) => p.resolver[0],
  conflita: (a, b) => a.grupo === b.grupo,
  explicacao: (p) => `Como se confirma: ${minuscula(p.confirmar[0])} ${p.resolver.length > 1 ? `Também: ${minuscula(p.resolver[1])}` : ''}`.trim(),
})

/** Modelos por seção da aba (mesmas chaves de PERGUNTAS). */
export const GERADORES: Record<string, GeradorPergunta[]> = {
  visao: [status, segmentos, tecnologia],
  fisica: [spur, tensaoUltimo, terminadoresSinal, quantosCabem],
  barreiras: [barreiraTensao, barreiraTronco, leiturasBarreira],
  aterramento: [lacoTerra, reatancia, blindagem],
  las: [mensagemLas, geradorEndereco('ff-endereco', 'las'), macrociclo],
  blocos: [blocoFF, geradorModos('ff-modo', 'blocos'), modoMalha],
  diagnostico: [leiturasSegmento, terminadoresDiagnostico],
  problemas: [problemaGrupo, problemaResolver],
}
