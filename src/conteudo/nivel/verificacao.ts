import { q } from '../verificacao-util'

export const verificacao = {
  'pressao-diferencial': [
    q('2 m de água (densidade 1,0) geram aproximadamente quanto de pressão?', ['19,6 kPa', '2 kPa', '196 kPa', '0,2 kPa'], 'ΔP = ρ·g·h = 1.000 × 9,81 × 2 ≈ 19.600 Pa = 19,6 kPa.'),
    q('Transmissor montado abaixo da tomada de alta precisa de:', ['Supressão de zero', 'Elevação de zero', 'Extração de raiz', 'Nada'], 'A coluna na linha de alta soma uma pressão fixa que precisa ser descontada: supressão de zero.'),
  ],
  'radar-ultrassom': [
    q('O radar mede a distância até o produto pelo:', ['Tempo de ida e volta do pulso', 'Peso da coluna', 'Empuxo', 'Calor do produto'], 'Distância = velocidade × tempo / 2.'),
    q('Para medir interface água/óleo, qual radar serve?', ['Radar de onda guiada', 'Radar livre', 'Ultrassom', 'Nenhum'], 'No guiado, parte do pulso reflete na superfície e parte na interface.'),
  ],
  'deslocador-interface': [
    q('Se o produto fica mais denso, o empuxo sobre o deslocador:', ['Aumenta', 'Diminui', 'Não muda', 'Zera'], 'Empuxo = densidade × volume submerso × g. Mais denso, mais empuxo.'),
    q('Por que visores de vidro estão sendo trocados por indicadores magnéticos?', ['Robustez e menor risco de vazamento', 'Custam menos sempre', 'Medem densidade', 'Dispensam instalação'], 'O indicador magnético não tem vidro em contato com o processo.'),
  ],
}
