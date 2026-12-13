// Tipos dos símbolos de instrumentação (estilo ISA 5.1), usados nas aulas, nos
// diagramas e nas figuras do quiz.

/** Onde o instrumento fica e se o operador tem acesso a ele. */
export type LocalInstrumento =
  | 'campo' // montado no campo, junto ao processo
  | 'central' // sala de controle, acessível ao operador
  | 'central-oculto' // sala de controle, atrás do painel / sem acesso do operador
  | 'local' // painel local ou auxiliar, acessível
  | 'local-oculto' // painel local, sem acesso do operador

/** Que tipo de equipamento executa a função. */
export type TipoFuncao =
  | 'discreto' // instrumento físico dedicado
  | 'compartilhado' // função no SDCD (display e controle compartilhados)
  | 'computador' // função de computador (cálculo, otimização)
  | 'logico' // controlador lógico programável / lógica de intertravamento

export type TipoSinal =
  | 'processo'
  | 'eletrico'
  | 'pneumatico'
  | 'dados'
  | 'capilar'
  | 'hidraulico'

export const ROTULO_LOCAL: Record<LocalInstrumento, string> = {
  campo: 'No campo, junto ao processo (balão sem linha)',
  central: 'Sala de controle, acessível ao operador (uma linha cheia)',
  'central-oculto': 'Sala de controle, sem acesso do operador (uma linha tracejada)',
  local: 'Painel local ou auxiliar, acessível (duas linhas cheias)',
  'local-oculto': 'Painel local, sem acesso do operador (duas linhas tracejadas)',
}

export const ROTULO_FUNCAO: Record<TipoFuncao, string> = {
  discreto: 'Instrumento dedicado, um equipamento físico (círculo)',
  compartilhado: 'Função no SDCD, com tela e controle compartilhados (círculo dentro do quadrado)',
  computador: 'Função de computador, como cálculo ou otimização (hexágono)',
  logico: 'Lógica programável, como CLP ou sistema instrumentado de segurança (losango no quadrado)',
}

export const ROTULO_SINAL: Record<TipoSinal, string> = {
  processo: 'Linha de processo (tubulação)',
  eletrico: 'Sinal elétrico, como 4–20 mA (tracejada)',
  pneumatico: 'Sinal pneumático, ar de instrumento (traços duplos inclinados)',
  dados: 'Link de dados ou sinal de software entre sistemas (pequenos círculos)',
  capilar: 'Tubo capilar, como de um sistema de selo (xis)',
  hidraulico: 'Sinal hidráulico (marcas em L)',
}
