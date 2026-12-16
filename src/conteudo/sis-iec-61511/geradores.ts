// Perguntas geradas na hora para SIS / IEC 61511: SIL, LOPA, PFDavg, votação e ciclo de vida.
import { geradorCatalogo } from '../../lib/quiz/catalogo'
import { alternativasNumero, alternativasTexto, cientifico, dec, n, plural, razao } from '../../lib/quiz/formato'
import type { GeradorPergunta } from '../tipos'

/** SIL pela PFDavg em baixa demanda (0 = não chega a SIL 1). Fronteiras exatas contam para o SIL menor. */
export function silDaPfd(pfd: number): number {
  if (pfd >= 0.1) return 0
  if (pfd >= 0.01) return 1
  if (pfd >= 0.001) return 2
  if (pfd >= 0.0001) return 3
  return 4
}

const SILS = ['SIL 1', 'SIL 2', 'SIL 3', 'SIL 4']
const FAIXA_PFD = ['', 'de 0,01 a 0,1', 'de 0,001 a 0,01', 'de 0,0001 a 0,001', 'de 0,00001 a 0,0001']
const FAIXA_RRF = ['', '10 a 100', '100 a 1.000', '1.000 a 10.000', '10.000 a 100.000']
const MANTISSAS = [1.5, 2, 2.5, 3, 4, 5, 6, 8]

// --- Partes da SIF -------------------------------------------------------------------------
const ARTIGO = { sensor: 'o sensor', logica: 'a lógica', final: 'o elemento final', bpcs: '' }
const PARTES = {
  sensor: 'Sensor: mede e detecta a condição perigosa',
  logica: 'Lógica: decide se a SIF atua',
  final: 'Elemento final: leva o processo ao estado seguro',
  bpcs: 'Não é da SIF: faz parte do controle básico (SDCD)',
}
const EQUIPAMENTOS: { nome: string; parte: keyof typeof PARTES }[] = [
  { nome: 'um transmissor de pressão dedicado ao SIS, separado do transmissor do controle', parte: 'sensor' },
  { nome: 'uma chave de nível muito baixo (LSLL) ligada ao SIS', parte: 'sensor' },
  { nome: 'um detector de chama do forno ligado ao SIS', parte: 'sensor' },
  { nome: 'três transmissores de temperatura votando 2oo3', parte: 'sensor' },
  { nome: 'o CLP de segurança certificado', parte: 'logica' },
  { nome: 'a lógica de intertravamento montada com relés de segurança', parte: 'logica' },
  { nome: 'a válvula de bloqueio (SDV) com atuador de retorno por mola', parte: 'final' },
  { nome: 'a solenoide que despressuriza o atuador da válvula de bloqueio', parte: 'final' },
  { nome: 'o contator que desliga o motor da bomba no trip', parte: 'final' },
  { nome: 'o controlador PIC do SDCD que regula a pressão no dia a dia', parte: 'bpcs' },
  { nome: 'a válvula de controle da malha de nível do SDCD', parte: 'bpcs' },
]
const parteSif = geradorCatalogo({
  id: 'sis-parte-sif',
  licao: 'o-que-e-sis',
  itens: EQUIPAMENTOS,
  enunciado: (e) => `Numa função instrumentada de segurança, ${e.nome} é qual parte?`,
  resposta: (e) => PARTES[e.parte],
  conflita: (a, b) => a.parte === b.parte,
  explicacao: (e) =>
    e.parte === 'bpcs'
      ? 'Equipamentos do controle básico não entram na SIF: a falha deles costuma ser justamente o evento iniciador. A SIF precisa de sensor, lógica e elemento final próprios.'
      : `Toda SIF tem três partes: sensor, lógica e elemento final. ${e.nome[0].toUpperCase()}${e.nome.slice(1)} é ${ARTIGO[e.parte]}.`,
})

// --- SIL pela PFD ou pelo RRF --------------------------------------------------------------
const silPelaPfd: GeradorPergunta = {
  id: 'sis-sil-pfd',
  licao: 'sil-lopa',
  gerar(s) {
    const sil = s.item([1, 1, 2, 2, 3])
    const porRrf = s.chance()
    // valores longe das fronteiras: 1,5 a 8 vezes a potência de 10 da faixa
    const rrf = porRrf ? s.item(MANTISSAS) * 10 ** sil : 0
    const pfd = porRrf ? 1 / rrf : s.item(MANTISSAS) * 10 ** -(sil + 1)
    const valor = porRrf ? `um fator de redução de risco (RRF) de ${n(rrf)}` : `uma PFDavg de ${dec(pfd)}`
    return {
      enunciado: `Uma SIF de baixa demanda tem ${valor}. Em que faixa de SIL ela está?`,
      ...alternativasTexto(SILS[sil - 1], SILS.filter((x) => x !== SILS[sil - 1])),
      explicacao: `${porRrf ? `PFDavg = 1 / RRF = 1 / ${n(rrf)} ≈ ${dec(pfd)}. ` : `RRF = 1 / PFDavg ≈ ${n(1 / pfd)}. `}SIL ${sil} vai de PFDavg ${FAIXA_PFD[sil]} (RRF de ${FAIXA_RRF[sil]}).`,
    }
  },
}

// --- LOPA --------------------------------------------------------------------------------------
const CAMADAS = [
  { nome: 'alarme com resposta do operador', pfd: 0.1 },
  { nome: 'PSV dimensionada para o cenário', pfd: 0.01 },
  { nome: 'outra malha de controle, independente da que falhou', pfd: 0.1 },
  { nome: 'dique de contenção', pfd: 0.01 },
]
const INICIADORES = [
  'falha da malha de controle de pressão',
  'falha da bomba de carga',
  'abertura indevida de uma válvula manual',
  'falha da malha de nível do vaso',
]
const lopa: GeradorPergunta = {
  id: 'sis-lopa',
  licao: 'sil-lopa',
  gerar(s) {
    // frequências fora das potências de 10 evitam RRF exatamente na fronteira entre dois SIL
    for (;;) {
      const f0 = s.item([0.2, 0.3, 0.5, 2])
      const camadas = s.itens(CAMADAS, s.inteiro(1, 2))
      const tol = s.item([1e-4, 1e-5, 1e-6])
      const residual = camadas.reduce((acc, c) => acc * c.pfd, f0)
      const rrf = residual / tol
      const sil = rrf <= 1 ? 0 : Math.ceil(Math.log10(rrf)) - 1
      // RRF entre 1 e 10 não pede SIL (cai na zona de outras camadas): fica fora da pergunta
      if (sil > 3 || (rrf > 1 && rrf < 10) || (sil === 0 && s.chance(0.7))) continue
      const opcoes = ['Não precisa de SIF', 'SIL 1', 'SIL 2', 'SIL 3']
      const lista = camadas.map((c) => `${c.nome} (PFD ${dec(c.pfd)})`).join(' e ')
      return {
        enunciado: `LOPA: o evento iniciador (${s.item(INICIADORES)}) acontece ${f0 >= 2 ? `${n(f0)} vezes` : `${n(f0, 1)} vez`} por ano. Camadas independentes que já existem: ${lista}. A frequência tolerável é ${cientifico(tol)} por ano. Qual SIL a SIF precisa ter?`,
        ...alternativasTexto(opcoes[sil], opcoes.filter((_, i) => i !== sil)),
        explicacao:
          `Sem SIF: ${f0 >= 2 ? n(f0) : n(f0, 1)} × ${camadas.map((c) => dec(c.pfd)).join(' × ')} = ${cientifico(residual)} por ano. ` +
          (sil === 0
            ? `Já está abaixo do tolerável (${cientifico(tol)}): as camadas existentes bastam.`
            : `Para chegar a ${cientifico(tol)}, falta reduzir ${n(rrf)} vezes (RRF). RRF de ${FAIXA_RRF[sil]} é SIL ${sil}.`),
      }
    }
  },
}

// --- PFDavg pela taxa de falhas e intervalo de teste -----------------------------------------
const pfdPorTeste: GeradorPergunta = {
  id: 'sis-pfd-ti',
  licao: 'arquiteturas',
  gerar(s) {
    const lambda = s.item([0.002, 0.004, 0.005, 0.01, 0.02])
    const meses = s.item([6, 12, 24, 36, 48])
    const ti = meses / 12
    const pfd = (lambda * ti) / 2
    const fmt = (v: number) => cientifico(v, 2)
    return {
      enunciado: `Uma SIF 1oo1 tem λDU = ${n(lambda, 3)} por ano e teste de prova a cada ${meses} meses. Qual a PFDavg aproximada?`,
      ...alternativasNumero(pfd, [lambda * ti, (lambda * meses) / 2, lambda / ti / 2, lambda * ti * 2], fmt),
      explicacao: `PFDavg ≈ λDU × TI / 2, com TI em anos: ${n(lambda, 3)} × ${n(ti, 1)} / 2 = ${fmt(pfd)}. Sem dividir por 2 você teria o valor no fim do intervalo, não a média.`,
    }
  },
}

const mudarIntervalo: GeradorPergunta = {
  id: 'sis-ti-mudanca',
  licao: 'arquiteturas',
  gerar(s) {
    const [t1, t2] = s.itens([6, 12, 24, 36, 48], 2)
    const pfd1 = s.item([1, 2, 3, 4, 5, 6]) * 10 ** -s.inteiro(2, 3)
    const pfd2 = (pfd1 * t2) / t1
    const fmt = (v: number) => cientifico(v, 2)
    return {
      enunciado: `Uma SIF 1oo1 tem PFDavg = ${fmt(pfd1)} com teste de prova a cada ${t1} meses. Se o teste passar a ser feito a cada ${t2} meses, a PFDavg fica em torno de:`,
      ...alternativasNumero(pfd2, [(pfd1 * t1) / t2, pfd1, pfd1 * (t2 / t1) ** 2], fmt),
      explicacao: `Na 1oo1, a PFDavg é proporcional ao intervalo de teste (λDU × TI / 2). O intervalo foi multiplicado por ${razao(t2 / t1)}, então ${fmt(pfd1)} × ${razao(t2 / t1)} = ${fmt(pfd2)}.`,
    }
  },
}

// --- Votação MooN -----------------------------------------------------------------------------
const ARRANJOS = [
  [1, 1],
  [1, 2],
  [2, 2],
  [2, 3],
  [1, 3],
] as const
const NUMEROS = ['Nenhum', 'Um', 'Dois', 'Três']
const votacao: GeradorPergunta = {
  id: 'sis-votacao',
  licao: 'arquiteturas',
  gerar(s) {
    const [m, nn] = s.item(ARRANJOS)
    const tipo = s.item(['atuar', 'oculta', 'espuria'] as const)
    const nome = `${m}oo${nn}`
    const certo = tipo === 'atuar' ? m : tipo === 'oculta' ? nn - m : m - 1
    const pergunta = {
      atuar: `Numa votação ${nome}, quantos sensores precisam indicar perigo para a SIF atuar?`,
      oculta: `Numa votação ${nome}, quantos sensores podem estar com falha perigosa oculta (não atuariam) sem a SIF perder a função?`,
      espuria: `Numa votação ${nome}, quantos sensores podem dar falha segura (sinal falso de perigo) sem derrubar a unidade?`,
    }[tipo]
    const porque = {
      atuar: `"${m} de ${nn}": dos ${nn} sensores, ${m === nn ? 'todos' : m} precisam indicar perigo.`,
      oculta:
        nn === m
          ? `A SIF só atua se ${m === 1 ? 'o único sensor funcionar' : `os ${nn} sensores funcionarem`}: nenhum pode estar com falha oculta.`
          : `A SIF atua se ${m} dos ${nn} sensores funcionarem: ${plural(nn - m, 'pode', 'podem')} falhar sem que a proteção se perca.`,
      espuria:
        m === 1
          ? 'Basta um sensor indicar perigo para o trip sair: qualquer sinal falso derruba a unidade.'
          : `O trip só sai com ${m} sensores indicando perigo: ${plural(m - 1, 'sinal falso ainda não basta', 'sinais falsos ainda não bastam')}.`,
    }[tipo]
    return {
      enunciado: pergunta,
      ...alternativasTexto(NUMEROS[certo], NUMEROS.filter((_, i) => i !== certo)),
      explicacao: `${porque} Por isso a 1oo2 é muito segura mas desarma à toa, a 2oo2 evita trip falso mas protege menos, e a 2oo3 equilibra as duas coisas.`,
    }
  },
}

// --- Ciclo de vida ------------------------------------------------------------------------------
const ATIVIDADES: { o: string; fase: string }[] = [
  { o: 'o HAZOP que identifica os cenários perigosos e suas consequências', fase: 'Análise de perigos e riscos' },
  { o: 'a LOPA que decide quais cenários precisam de SIF e com qual SIL', fase: 'Alocação das funções' },
  { o: 'o documento com limite de trip, estado seguro, tempo de resposta e SIL de cada SIF', fase: 'Especificação (SRS)' },
  { o: 'o cálculo de PFD e a escolha da arquitetura (1oo2, 2oo3...)', fase: 'Projeto e engenharia' },
  { o: 'a programação da lógica do CLP de segurança', fase: 'Projeto e engenharia' },
  { o: 'o TAF na fábrica e a validação em campo de que a SIF faz o que foi especificado', fase: 'Instalação, comissionamento e validação' },
  { o: 'o teste de prova periódico e a gestão de bypass', fase: 'Operação e manutenção' },
  { o: 'o registro de demandas e falhas da SIF', fase: 'Operação e manutenção' },
  { o: 'aumentar o setpoint de trip a pedido do processo, passando por gestão de mudança', fase: 'Modificação' },
  { o: 'retirar uma SIF que deixou de ser necessária, com análise de impacto', fase: 'Descomissionamento' },
]
const cicloFase = geradorCatalogo({
  id: 'sis-ciclo-fase',
  licao: 'ciclo-de-vida',
  itens: ATIVIDADES,
  enunciado: (a) => `No ciclo de vida de segurança da IEC 61511, em que fase fica ${a.o}?`,
  resposta: (a) => a.fase,
  conflita: (a, b) => a.fase === b.fase,
  explicacao: (a) => `${a.o[0].toUpperCase()}${a.o.slice(1)} é parte da fase "${a.fase}". O ciclo vai da análise de perigos até o descomissionamento, e toda mudança volta à fase adequada.`,
})

export const geradores: GeradorPergunta[] = [parteSif, silPelaPfd, lopa, pfdPorTeste, mudarIntervalo, votacao, cicloFase]
