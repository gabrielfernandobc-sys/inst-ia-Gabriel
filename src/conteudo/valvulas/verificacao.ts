import { q } from '../verificacao-util'

export const verificacao = {
  'tipos-corpo': [
    q('Qual destas é válvula de bloqueio, não de controle?', ['Gaveta', 'Globo com gaiola', 'Segmento esférico em V', 'Borboleta de alta performance'], 'A gaveta só serve aberta ou fechada; no meio do curso ela vibra e sofre erosão.'),
    q('Qual classe de vazamento na sede é praticamente estanque, com vedação macia?', ['Classe VI', 'Classe IV', 'Classe II', 'Classe I'], 'A Classe VI é medida em bolhas por minuto e usa vedação resiliente.'),
  ],
  'atuadores-falha': [
    q('Atuador "ar para abrir" com diafragma e mola. Sem ar, a válvula:', ['Fecha (FC)', 'Abre (FO)', 'Fica onde está (FL)', 'Oscila'], 'A mola empurra para o lado oposto ao do ar: se o ar abre, a mola fecha.'),
    q('Água de resfriamento do condensador de topo normalmente é:', ['FO', 'FC', 'FL', 'FI'], 'Perder o resfriamento faz a pressão subir. Falhar aberta mantém a coluna segura.'),
  ],
  'posicionadores': [
    q('A PV oscila em forma de serra e a sintonia não resolve. Suspeito principal:', ['Agarramento da válvula', 'Ganho baixo', 'Característica linear', 'Classe de vazamento'], 'Stiction faz a haste "pular" depois que o sinal acumula, gerando o padrão em serra.'),
    q('Quem leva a válvula de uma SDV à posição segura no trip?', ['A solenoide, cortando o ar do atuador', 'O posicionador aumentando o sinal', 'O operador no campo', 'A chave de fim de curso'], 'A solenoide despressuriza o atuador e a mola faz o resto.'),
  ],
  'dimensionamento-cv': [
    q('Kv = 40, ΔP = 4 bar, água (G = 1). Qual a vazão?', ['80 m³/h', '160 m³/h', '40 m³/h', '20 m³/h'], 'Q = Kv × √(ΔP/G) = 40 × √4 = 80 m³/h.'),
    q('Ruído de "cascalho" e erosão logo depois da sede indicam:', ['Cavitação', 'Característica linear', 'Atuador subdimensionado', 'Classe VI'], 'Bolhas de vapor colapsando quando a pressão se recupera causam ruído e erosão.'),
  ],
}
