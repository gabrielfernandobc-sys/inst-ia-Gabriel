import { q } from '../verificacao-util'

export const verificacao = {
  'malha-fechada': [
    q('SP = 200 °C e PV = 195 °C. Qual é o erro?', ['+5 °C', '−5 °C', '395 °C', 'Zero'], 'Erro = SP − PV = 200 − 195 = +5 °C.'),
    q('Num LIC que comanda a válvula de saída do vaso (abre com sinal), qual ação usar?', ['Direta', 'Reversa', 'Tanto faz', 'Nenhuma: nível não se controla'], 'Nível subiu, a saída tem que abrir mais: PV sobe, saída sobe. É ação direta.'),
  ],
  'acoes-pid': [
    q('Um controlador só P estabiliza com a PV um pouco abaixo do SP. Isso se chama:', ['Offset', 'Windup', 'Agarramento', 'Tempo morto'], 'Sem integral, o P precisa de algum erro para manter a saída diferente do bias. Esse erro residual é o offset.'),
    q('Banda proporcional de 50% corresponde a qual ganho?', ['2', '0,5', '50', '5'], 'Kc = 100 / BP = 100 / 50 = 2.'),
  ],
  'estrategias': [
    q('Na cascata TIC do forno → FIC do gás, quem é sintonizado primeiro?', ['O FIC (escravo)', 'O TIC (mestre)', 'Os dois juntos', 'Nenhum, a cascata dispensa sintonia'], 'O escravo precisa estar estável e rápido antes de receber o SP do mestre.'),
    q('Aumentar o gás do forno assim que a carga aumenta, sem esperar a temperatura cair, é:', ['Feedforward', 'Split range', 'Override', 'Ação direta'], 'Medir a perturbação e agir antes da PV sentir é a ideia do feedforward.'),
  ],
  'sintonia': [
    q('A malha oscila mesmo com ganho baixo. Antes de mexer na sintonia, verifique:', ['Agarramento e folga da válvula', 'A cor do balão no P&ID', 'O nome do tag', 'A data da última parada'], 'Válvula com stiction faz a malha oscilar com qualquer sintonia.'),
    q('Malha de vazão típica pede:', ['Ganho baixo, integral forte, sem D', 'Ganho alto e D forte', 'Só derivativo', 'Só P'], 'Vazão é rápida e ruidosa. D amplificaria o ruído.'),
  ],
}
