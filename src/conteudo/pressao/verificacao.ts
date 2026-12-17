import { q } from '../verificacao-util'

export const verificacao = {
  'unidades-referencias': [
    q('Um manômetro mostra 5 barg. Qual é a pressão absoluta aproximada?', ['6 bara', '5 bara', '4 bara', '50 bara'], 'Absoluta = manométrica + atmosférica ≈ 5 + 1,013 ≈ 6 bara.'),
    q('Uma coluna opera a −0,7 barg. Isso significa:', ['Vácuo: abaixo da atmosfera', 'Pressão absoluta negativa', 'Erro do instrumento', 'Pressão diferencial'], 'Manométrica negativa é vácuo. A absoluta continua positiva (≈ 0,3 bara).'),
  ],
  'transmissores': [
    q('Por que usar manômetro com glicerina na descarga de bomba alternativa?', ['Amortecer pulsação e vibração', 'Medir temperatura', 'Aumentar a faixa', 'Dispensar calibração'], 'O líquido amortece o ponteiro e reduz o desgaste do mecanismo.'),
    q('Capilar de selo diafragma exposto ao sol pode causar:', ['Leitura que varia ao longo do dia', 'Aumento de vazão', 'Perda do sinal HART', 'Nada, o capilar é imune'], 'O óleo de enchimento dilata com a temperatura e altera a pressão no sensor.'),
  ],
  'instalacao-manifold': [
    q('Para medir pressão de gás, o transmissor deve ficar:', ['Acima da tomada', 'Abaixo da tomada', 'No nível da tomada sempre', 'Tanto faz'], 'Assim o condensado escorre de volta para o processo em vez de encher a linha de impulso.'),
    q('No manifold de 3 vias, qual é o primeiro passo para colocar em operação?', ['Abrir a equalizadora', 'Abrir o bloqueio de baixa', 'Abrir o dreno', 'Fechar a equalizadora'], 'Com a equalizadora aberta, ao abrir a alta os dois lados do sensor recebem a mesma pressão.'),
  ],
  'fluido-selagem': [
    q('Pela N-1882 rev. F, qual a selagem para nível de uma esfera de GLP?', ['Água', 'Glicerina', 'O próprio GLP', 'Selo diafragma remoto'], 'Para GLP, propano e butano sem água, o Anexo E indica o próprio fluido em pressão e vazão, mas água em nível.'),
    q('Transmissor de vazão de gás combustível. Qual a montagem preferencial pela N-1882 rev. F?', ['Acima das tomadas, sem selagem', 'Abaixo das tomadas, com glicerina', 'Abaixo das tomadas, com água', 'Com selo diafragma remoto'], 'A nota 1 do Anexo E e o item 14.6.6 preferem o transmissor acima, com as linhas drenando para o processo. Glicerina só se ele tiver de ficar abaixo.'),
    q('Num FT de vazão com pernas seladas, por que os potes de selagem ficam na mesma elevação?', ['Para as colunas de selante serem iguais e se anularem', 'Para facilitar a drenagem', 'Para o transmissor ficar mais perto da placa', 'Por estética da montagem'], 'Colunas iguais nas duas pernas se cancelam no ΔP. Um desnível entre as interfaces vira erro de zero.'),
  ],
  'calibracao': [
    q('Transmissor 0–10 bar, 4–20 mA. Quanto deve marcar com 5 bar?', ['12 mA', '10 mA', '8 mA', '16 mA'], 'I = 4 + 16 × 5/10 = 12 mA.'),
    q('O erro é o mesmo em todos os pontos. Que ajuste resolve?', ['Zero', 'Span', 'Histerese', 'Damping'], 'Erro constante é deslocamento de zero. Erro que cresce com a pressão é de span.'),
  ],
}
