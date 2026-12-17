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
    q('Nível de uma esfera de GLP por ΔP: qual selagem costuma ser usada nas pernas?', ['Glicerina com água, transmissor abaixo dos potes', 'O próprio GLP nas linhas', 'Água pura', 'Nenhuma: perna seca'], 'O GLP vaporiza na linha e a perna molhada com ele não fica estável. A glicerina com água não se mistura com hidrocarboneto e é mais pesada, por isso o transmissor fica abaixo.'),
    q('Por que não usar glicerina para selar um transmissor de nível de soda cáustica ou de amina?', ['Ela se dissolve em soluções aquosas e a selagem se perde', 'Ela congela a 0 °C', 'Ela é mais leve que a soda', 'A N-1882 proíbe glicerina em qualquer serviço'], 'Glicerina se mistura com água, aminas e glicóis. Em processo aquoso usa-se selo diafragma ou um selante imiscível em água, como silicone ou fluorado.'),
    q('Num FT de vazão com pernas seladas, por que os potes de selagem ficam na mesma elevação?', ['Para as colunas de selante serem iguais e se anularem', 'Para facilitar a drenagem', 'Para o transmissor ficar mais perto da placa', 'Por estética da montagem'], 'Colunas iguais nas duas pernas se cancelam no ΔP. Um desnível entre as interfaces vira erro de zero.'),
  ],
  'calibracao': [
    q('Transmissor 0–10 bar, 4–20 mA. Quanto deve marcar com 5 bar?', ['12 mA', '10 mA', '8 mA', '16 mA'], 'I = 4 + 16 × 5/10 = 12 mA.'),
    q('O erro é o mesmo em todos os pontos. Que ajuste resolve?', ['Zero', 'Span', 'Histerese', 'Damping'], 'Erro constante é deslocamento de zero. Erro que cresce com a pressão é de span.'),
  ],
}
