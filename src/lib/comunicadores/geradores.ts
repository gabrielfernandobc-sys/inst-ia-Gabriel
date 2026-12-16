// Perguntas geradas na hora para o "Verifique o que entendeu" das lições da aba Comunicadores.
import { ERROS } from '../../components/comunicadores/licoes/Erros.svelte'
import type { GeradorPergunta } from '../../conteudo/tipos'
import { geradorEndereco, geradorModos } from '../fieldbus/geradores'
import { geradorAlternado, geradorCatalogo, geradorFatos } from '../quiz/catalogo'
import { alternativasNumero, alternativasTexto, dec, minuscula, n } from '../quiz/formato'
import { geradorMaParaValor, TRANSMISSORES } from '../quiz/sinais'
import { analisarMalha, I_MAX_MA, R_MIN_HART, rMaxima } from './ligacao'

// ---------------------------------------------------------------- o sinal HART

const oscilacao: GeradorPergunta = {
  id: 'hart-oscilacao',
  licao: 'sinal',
  gerar(s) {
    const ma = s.entre(4.5, 19.5, 0.5)
    const fmt = (v: number) => `${n(v, 1)} mA`
    const perguntaSdcd = s.chance()
    if (perguntaSdcd)
      return {
        enunciado: `Um transmissor HART está mandando ${dec(ma, 1)} mA e o comunicador está conversando com ele (FSK de ±0,5 mA). Quanto o cartão do SDCD lê?`,
        ...alternativasNumero(ma, [ma + 0.5, ma - 0.5, ma + 1], fmt),
        explicacao: `O seno do HART sobe e desce o mesmo tanto: a média continua ${fmt(ma)}. O cartão do SDCD filtra a parte rápida e lê só a média, por isso a conversa não mexe na medição.`,
      }
    const faixa = (a: number, b: number) => `De ${n(a, 1)} a ${n(b, 1)} mA`
    return {
      enunciado: `Um transmissor HART está mandando ${dec(ma, 1)} mA e está respondendo ao comunicador. Entre que valores a corrente instantânea da malha oscila?`,
      ...alternativasTexto(faixa(ma - 0.5, ma + 0.5), [faixa(ma - 1, ma + 1), faixa(ma, ma + 0.5), faixa(4, 20), faixa(ma - 0.25, ma + 0.25)]),
      explicacao: `O HART soma um seno de ±0,5 mA (1 mA pico a pico) à corrente analógica: de ${n(ma - 0.5, 1)} a ${n(ma + 0.5, 1)} mA. A média continua ${fmt(ma)}, que é o que o SDCD lê.`,
    }
  },
}

const fatosHart = geradorFatos('hart-fatos', 'sinal', [
  {
    pergunta: 'No HART, qual frequência representa o bit 0?',
    certa: '2200 Hz',
    erradas: ['1200 Hz', '31,25 kHz', '60 Hz'],
    explicacao: 'Padrão Bell 202: 1200 Hz é o bit 1 e 2200 Hz é o bit 0. Quase dois ciclos por bit no 0 e um ciclo no 1.',
  },
  {
    pergunta: 'No HART, qual frequência representa o bit 1?',
    certa: '1200 Hz',
    erradas: ['2200 Hz', '31,25 kHz', '4 Hz'],
    explicacao: 'Padrão Bell 202: 1200 Hz é o bit 1 e 2200 Hz é o bit 0, a 1200 bit/s.',
  },
  {
    pergunta: 'Qual a velocidade da comunicação HART?',
    certa: '1200 bit/s',
    erradas: ['31,25 kbit/s', '2200 bit/s', '9600 bit/s'],
    explicacao: 'O HART fala a 1200 bit/s. 31,25 kbit/s é o Foundation Fieldbus H1.',
  },
  {
    pergunta: 'Qual a amplitude do sinal HART por cima da corrente 4–20 mA?',
    certa: '±0,5 mA (1 mA pico a pico)',
    erradas: ['±4 mA', '±0,05 mA', '±16 mA'],
    explicacao: 'O seno do HART tem ±0,5 mA: pequeno perto da faixa de 16 mA e com média zero, por isso não atrapalha a leitura analógica.',
  },
])

const maValor = geradorMaParaValor('hart-ma-valor', 'sinal', [
  TRANSMISSORES.pressao,
  TRANSMISSORES.pressaoKpa,
  TRANSMISSORES.temperatura,
  TRANSMISSORES.nivelMm,
])

// ---------------------------------------------------------------- onde ligar

const PONTOS_LIGACAO = [
  {
    onde: 'nos bornes do transmissor, em paralelo',
    o: 'Comunica: o resistor de 250 Ω fica entre as garras e a fonte',
  },
  {
    onde: 'sobre o resistor de 250 Ω do cartão, em paralelo',
    o: 'Comunica: o comunicador lê o sinal em cima do próprio resistor',
  },
  {
    onde: 'nos bornes da fonte de 24 V',
    o: 'Não comunica: a fonte tem impedância quase zero e engole o sinal',
  },
  {
    onde: 'em série, abrindo a malha',
    o: 'Não comunica e a corrente vai a 0 mA: o SDCD perde a medição',
  },
]

const ondeLigar = geradorCatalogo({
  id: 'com-onde-ligar',
  licao: 'ligacao',
  itens: PONTOS_LIGACAO,
  enunciado: (p) =>
    `Malha 4–20 mA em operação (fonte de 24 V e resistor de 250 Ω no cartão do SDCD). O comunicador HART é ligado ${p.onde}. O que acontece?`,
  resposta: (p) => p.o,
  explicacao: (p) =>
    `${p.o}. A regra: o comunicador entra em paralelo e, entre as garras e a fonte, precisa haver pelo menos ${R_MIN_HART} Ω (normalmente o resistor de 250 Ω do cartão).`,
})

const sinalVisto: GeradorPergunta = {
  id: 'com-sinal-visto',
  licao: 'ligacao',
  gerar(s) {
    const r = s.item([0, 0, 100, 150, 250, 250, 500])
    const a = analisarMalha(r, 24, 10.5)
    const ok = r >= R_MIN_HART
    const fmt = (v: number) => `${n(v)} mV`
    return {
      enunciado:
        r === 0
          ? 'Na bancada, a fonte de 24 V está ligada direto nos bornes do transmissor, sem resistor. Que sinal HART (pico a pico) o comunicador enxerga nos bornes?'
          : `Entre o ponto onde o comunicador está ligado e a fonte há ${r} Ω de resistência. Que sinal HART (pico a pico) ele enxerga?`,
      ...alternativasNumero(a.sinalMv, [r === 0 ? 250 : r / 2, r === 0 ? 500 : r * 2, r === 0 ? 24 : r * 4], fmt),
      explicacao: `O transmissor varia a corrente em 1 mA pico a pico; a tensão aparece sobre a resistência da malha: 1 mA × ${r} Ω = ${fmt(a.sinalMv)}. ${ok ? `Com ${R_MIN_HART} Ω ou mais, o comunicador enxerga bem.` : r === 0 ? 'Sem resistência a fonte engole o sinal: ponha um resistor de 250 Ω em série.' : `Abaixo de ${R_MIN_HART} Ω o sinal fica fraco demais: some resistência em série.`}`,
    }
  },
}

// ---------------------------------------------------------------- resistor de 250 Ω

const rMax: GeradorPergunta = {
  id: 'com-r-maxima',
  licao: 'resistor',
  gerar(s) {
    const v = s.item([18, 20, 24, 24, 26, 28, 30])
    const vMin = s.item([10.5, 11, 11.9, 12, 10.8])
    const r = rMaxima(v, vMin)
    const fmt = (x: number) => `${n(x)} Ω`
    return {
      enunciado: `A fonte da malha tem ${v} V e o transmissor precisa de ${dec(vMin, 1)} V nos bornes. Qual a resistência máxima da malha (resistor + cabo) para ele chegar a ${I_MAX_MA} mA?`,
      ...alternativasNumero(r, [((v - vMin) / 20) * 1000, (v / I_MAX_MA) * 1000, ((v + vMin) / I_MAX_MA) * 1000], fmt),
      explicacao: `Sobra para a malha ${v} − ${dec(vMin, 1)} = ${dec(v - vMin, 1)} V. A conta se faz com ${I_MAX_MA} mA, a corrente mais alta que o transmissor manda (alarme alto): R = ${dec(v - vMin, 1)} V / ${I_MAX_MA} mA = ${fmt(r)}. ${r >= 250 ? `O resistor de 250 Ω cabe e sobram ${n(r - 250)} Ω para o cabo e outros instrumentos da malha.` : 'Nem o resistor de 250 Ω cabe: use uma fonte de tensão maior.'}`,
    }
  },
}

const tensao250: GeradorPergunta = {
  id: 'com-tensao-250',
  licao: 'resistor',
  gerar(s) {
    const ma = s.entre(4, 20, 0.5)
    const v = (ma / 1000) * 250
    const fmt = (x: number) => `${n(x, 2)} V`
    return {
      enunciado: `Com ${dec(ma, 1)} mA na malha, qual a tensão sobre o resistor de 250 Ω do cartão?`,
      ...alternativasNumero(v, [(ma - 4) * 0.25, ma / 250, 24 - v], fmt),
      explicacao: `V = I × R = ${dec(ma, 1)} mA × 250 Ω = ${fmt(v)}. Por isso o resistor de 250 Ω transforma 4–20 mA em 1–5 V para o cartão.`,
    }
  },
}

const tensaoTx: GeradorPergunta = {
  id: 'com-tensao-tx',
  licao: 'resistor',
  gerar(s) {
    const v = s.item([20, 24, 26])
    const r = s.item([250, 250, 350, 500, 600])
    const ma = s.item([4, 12, 20, 22])
    const vTx = v - (ma / 1000) * r
    const fmt = (x: number) => `${n(x, 1)} V`
    return {
      enunciado: `Fonte de ${v} V e ${r} Ω na malha (resistor + cabo). Com o transmissor em ${ma} mA, quanta tensão sobra nos bornes dele?`,
      ...alternativasNumero(vTx, [v, v - ((ma === I_MAX_MA ? 4 : I_MAX_MA) / 1000) * r, (ma / 1000) * r], fmt),
      explicacao: `A malha consome ${ma} mA × ${r} Ω = ${n((ma / 1000) * r, 1)} V. Sobram ${v} − ${n((ma / 1000) * r, 1)} = ${fmt(vTx)} nos bornes. O pior caso é com a corrente máxima (${I_MAX_MA} mA): é ali que o transmissor tem de continuar acima da tensão mínima dele.`,
    }
  },
}

// ---------------------------------------------------------------- erros comuns

const erros = geradorAlternado('com-erros', 'erros', [
  geradorCatalogo({
    id: 'com-erros',
    itens: ERROS,
    enunciado: (e) => `Qual erro com o comunicador provoca isto: “${e.acontece}”`,
    resposta: (e) => e.titulo,
    parecido: (a, b) => a.tipo === b.tipo,
    explicacao: (e) => `${e.titulo}. Como fazer certo: ${minuscula(e.certo)}`,
  }),
  geradorCatalogo({
    id: 'com-erros',
    itens: ERROS,
    enunciado: (e) => `Erro comum: “${e.titulo}”. Qual é o jeito certo?`,
    resposta: (e) => e.certo,
    explicacao: (e) => `O que acontece quando se erra: ${minuscula(e.acontece)}`,
  }),
])

// ---------------------------------------------------------------- comunicador no Fieldbus

const ESCRITAS_FF = [
  { o: 'mudar o CHANNEL do bloco AI', certo: 'Pôr o AI em OOS' },
  { o: 'mudar o XD_SCALE do bloco AI', certo: 'Pôr o AI em OOS' },
  { o: 'trocar o L_TYPE do AI para raiz quadrada', certo: 'Pôr o AI em OOS' },
  {
    o: 'mudar a unidade de pressão no Transducer Block',
    certo: 'Pôr o TB em OOS',
  },
  { o: 'fazer o zero trim do sensor', certo: 'Pôr o TB em OOS' },
  {
    o: 'mudar o FSTATE_VAL (posição de segurança) da AO',
    certo: 'Pôr a AO em OOS',
  },
  { o: 'mudar o IO_OPTS da AO', certo: 'Pôr a AO em OOS' },
  {
    o: 'escrever direto o OUT do PID para posicionar a válvula',
    certo: 'Pôr o PID em Man',
  },
]

const escritaFF = geradorCatalogo({
  id: 'com-ff-escrita',
  licao: 'fieldbus',
  itens: ESCRITAS_FF,
  enunciado: (e) => `Com o comunicador num segmento FF, você vai ${e.o}. O que fazer antes (com a malha já combinada com a operação)?`,
  resposta: (e) => e.certo,
  conflita: (a, b) => a.certo === b.certo,
  explicacao: (e) =>
    `${e.certo}. Parâmetros de configuração e calibração só aceitam escrita com o bloco em OOS; o OUT do PID só aceita escrita em Man. Depois, volte o bloco ao modo normal e confira ACTUAL = TARGET.`,
})

const folgaFonte: GeradorPergunta = {
  id: 'com-ff-consumo',
  licao: 'fieldbus',
  gerar(s) {
    const fonte = s.item([250, 300, 350, 400])
    const nEq = s.inteiro(6, 12)
    const i = s.item([17, 18, 20, 22, 25])
    const usado = nEq * i
    const sobra = fonte - usado - 12
    const fmt = (v: number) => `${n(v)} mA`
    return {
      enunciado: `O condicionador fornece até ${fonte} mA e o segmento tem ${nEq} equipamentos de ${i} mA. Ligando um comunicador que puxa cerca de 12 mA, quanto sobra de corrente?`,
      ...alternativasNumero(sobra, [fonte - usado, fonte - usado + 12, fonte - nEq * 12], fmt),
      explicacao: `Consumo: ${nEq} × ${i} = ${usado} mA, mais 12 mA do comunicador = ${usado + 12} mA. Sobram ${fonte} − ${usado + 12} = ${fmt(sobra)}. ${sobra < 0 ? 'Falta corrente: o comunicador pode derrubar o segmento.' : 'Há folga para o comunicador entrar como visitante.'}`,
    }
  },
}

/** Modelos por lição da aba (mesmas chaves de VERIFICACAO). */
export const GERADORES: Record<string, GeradorPergunta[]> = {
  sinal: [oscilacao, fatosHart, maValor],
  ligacao: [ondeLigar, sinalVisto],
  resistor: [rMax, tensao250, tensaoTx],
  erros: [erros],
  fieldbus: [escritaFF, geradorModos('com-ff-modo', 'fieldbus'), geradorEndereco('com-ff-endereco', 'fieldbus'), folgaFonte],
}
