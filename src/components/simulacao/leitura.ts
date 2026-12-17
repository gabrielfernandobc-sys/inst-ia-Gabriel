// Valores mostrados sobre cada peça durante a simulação.
export interface Leitura {
  /** Valor principal (ex.: "60,1 m³/h"). */
  valor?: string
  /** Linhas extras (faceplate do controlador). */
  linhas?: string[]
  /** Tanque: nível 0–100. */
  nivel?: number
  /** Válvula: abertura 0–100. */
  abertura?: number
  /** Bomba girando. */
  girando?: boolean
  /** Trocador: 0–1, quanto está aquecendo. */
  calor?: number
  /** Controlador em manual. */
  manual?: boolean
  alerta?: boolean
  /** Transmissor: visor em alarme (sinal fora de 4–20 mA ou status Bad). */
  ruim?: boolean
  /** Transmissor com o comunicador de campo preso nele. */
  comunicador?: boolean
}
