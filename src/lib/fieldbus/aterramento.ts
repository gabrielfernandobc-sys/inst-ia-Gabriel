// Aterramento da blindagem de um segmento FF: modelo didático do laço de terra.
// Entre o terra do painel e o terra do campo sempre existe alguma diferença de potencial (ΔV);
// ela cresce muito quando uma carga grande parte, numa falta à terra ou numa descarga atmosférica.

export type LigacaoBlindagem = 'um-ponto' | 'dois-pontos' | 'capacitivo' | 'solta'

export const LIGACOES: { id: LigacaoBlindagem; nome: string; resumo: string }[] = [
  { id: 'um-ponto', nome: 'Um ponto (painel)', resumo: 'Blindagem aterrada só no painel; no campo, isolada.' },
  { id: 'dois-pontos', nome: 'Painel e campo', resumo: 'Blindagem aterrada nas duas pontas, sem equalização.' },
  { id: 'capacitivo', nome: 'Painel + capacitor no campo', resumo: 'Direto no painel e por um capacitor de poucos nF no campo.' },
  { id: 'solta', nome: 'Sem aterrar', resumo: 'Blindagem flutuando nas duas pontas.' },
]

/** Resistência do laço blindagem + malha de terra (Ω). */
export const R_LACO = 2
/** Capacitor do aterramento capacitivo no campo (F): ~5,7 nF nas barreiras Pepperl+Fuchs. */
export const C_CAMPO = 5.7e-9

export interface CondicaoTerra {
  ligacao: LigacaoBlindagem
  /** ΔV entre o terra do painel e o do campo (V, 60 Hz). */
  dV: number
  /** Um dos condutores com fuga para a blindagem (água, isolação danificada). */
  fuga: boolean
}

export interface ResultadoTerra {
  /** Corrente na blindagem (A). */
  correnteBlindagem: number
  /** Ruído no sinal (mV p-p). */
  ruido: number
  /** Desbalanço do par em relação à terra (%). */
  desbalanco: number
  /** Amplitude do sinal (mV p-p). */
  amplitude: number
  faixa: 'bom' | 'atencao' | 'ruim'
  texto: string
}

export function avaliarAterramento(c: CondicaoTerra): ResultadoTerra {
  let corrente = 0
  if (c.ligacao === 'dois-pontos') corrente = c.dV / R_LACO
  else if (c.ligacao === 'capacitivo') corrente = c.dV * 2 * Math.PI * 60 * C_CAMPO // µA: o capacitor bloqueia 60 Hz

  // ruído de fundo (acoplamento capacitivo do ambiente): drenado se a blindagem tem algum caminho para a terra
  let ruido = c.ligacao === 'solta' ? 70 : 12
  ruido += corrente * 42 // corrente na blindagem induz tensão no par
  let desbalanco = 2
  let amplitude = 600
  if (c.fuga) {
    // par desbalanceado: o ruído de modo comum vira ruído diferencial
    desbalanco = 40
    amplitude = 500
    ruido = ruido * 2.4 + c.dV * (c.ligacao === 'dois-pontos' ? 30 : 6)
  }
  ruido = Math.round(ruido)

  const faixa: ResultadoTerra['faixa'] = ruido >= 100 || desbalanco > 30 ? 'ruim' : ruido > 50 || desbalanco > 10 ? 'atencao' : 'bom'

  let texto: string
  if (c.fuga)
    texto =
      'Um condutor encostado na blindagem desbalanceia o par: o segmento ainda funciona, mas perde a imunidade a ruído. Uma segunda falta derruba tudo. O módulo de diagnóstico acusa como desbalanço (ground fault).'
  else if (c.ligacao === 'dois-pontos')
    texto =
      corrente > 0.5
        ? `Laço de terra: ${corrente.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} A circulando pela blindagem. Essa corrente induz ruído no par e as mensagens começam a corromper.`
        : 'Com os terras quase no mesmo potencial parece tudo bem, mas já há corrente circulando pela blindagem. Basta uma carga grande partir para o ruído aparecer.'
  else if (c.ligacao === 'capacitivo')
    texto =
      'O capacitor deixa passar a interferência de alta frequência para a terra do campo, mas bloqueia a corrente de 60 Hz: não há laço de terra. É o padrão das barreiras e couplers Pepperl+Fuchs no campo.'
  else if (c.ligacao === 'solta')
    texto = 'Sem caminho para a terra, a blindagem não drena nada e vira antena: o ruído capturado chega ao par.'
  else texto = 'Correto: a blindagem drena a interferência para um único ponto. Sem segundo ponto, não há laço e não circula corrente, mesmo com diferença entre os terras.'

  return { correnteBlindagem: corrente, ruido, desbalanco, amplitude, faixa, texto }
}
