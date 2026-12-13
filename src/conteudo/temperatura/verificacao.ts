import { q } from '../verificacao-util'

export const verificacao = {
  termopares: [
    q('Junta quente e junta de referência na mesma temperatura. A tensão do termopar é:', ['Praticamente zero', 'Máxima', '41 mV', 'Negativa sempre'], 'O efeito Seebeck depende da diferença de temperatura entre as juntas.'),
    q('Para que serve a compensação de junta fria no transmissor?', ['Somar a temperatura dos bornes à leitura', 'Esfriar o termopar', 'Linearizar a Pt100', 'Filtrar ruído'], 'O transmissor mede a temperatura da referência e corrige a leitura.'),
  ],
  rtd: [
    q('Uma Pt100 lendo 119,4 Ω está a cerca de:', ['50 °C', '19 °C', '100 °C', '0 °C'], '(119,4 − 100) / 0,385 ≈ 50 °C.'),
    q('Qual ligação elimina totalmente o efeito dos cabos?', ['4 fios', '3 fios', '2 fios', 'Nenhuma'], 'A 4 fios, os fios de medição não conduzem corrente.'),
  ],
  'pocos-transmissores': [
    q('Produto aparece no cabeçote do sensor. O que suspeitar?', ['Poço termométrico furado: trate como vazamento', 'Condensação normal', 'Sensor descalibrado', 'Cabo invertido'], 'Não abra o cabeçote; o poço deixou de vedar o processo.'),
    q('O transmissor pode ser configurado para, em falha do sensor:', ['Levar a saída para um valor de falha (alto ou baixo)', 'Manter o último valor para sempre', 'Desligar a planta', 'Trocar o sensor sozinho'], 'A ação em falha (upscale/downscale) deve combinar com a filosofia da malha e do intertravamento.'),
  ],
}
