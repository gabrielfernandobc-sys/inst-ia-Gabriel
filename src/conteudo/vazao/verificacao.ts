import { q } from '../verificacao-util'

export const verificacao = {
  fundamentos: [
    q('Por que gases costumam ser medidos em Nm³/h?', ['Porque assim a vazão fica nas condições de referência, independente de P e T', 'Porque é mais exato para líquidos', 'Porque o transmissor só aceita essa unidade', 'Porque Nm³ significa "nível"'], 'O volume de gás muda muito com pressão e temperatura; nas condições de referência, equivale a uma medida de massa.'),
    q('Um perfil de velocidade achatado indica escoamento:', ['Turbulento', 'Laminar', 'Parado', 'Bifásico'], 'No turbulento a mistura intensa achata o perfil; no laminar ele é parabólico.'),
  ],
  deprimogenios: [
    q('Se a vazão dobra, o ΔP numa placa de orifício:', ['Quadruplica', 'Dobra', 'Cai pela metade', 'Não muda'], 'ΔP ∝ Q²: 2² = 4.'),
    q('Por que o Venturi é escolhido mesmo sendo caro?', ['Pela baixa perda de carga permanente', 'Pela alta rangeabilidade', 'Por medir massa direto', 'Por dispensar trecho reto'], 'Entrada e saída cônicas recuperam a maior parte da pressão.'),
  ],
  'outros-medidores': [
    q('Para medir vazão de soda cáustica, uma boa opção é:', ['Medidor magnético', 'Vórtex de gás', 'Placa em linha de vapor', 'Pirômetro'], 'Soda é líquido condutivo: o magnético mede sem obstrução e sem perda de carga.'),
    q('Bolhas de gás num líquido medido por Coriolis causam:', ['Leitura instável e erro', 'Leitura mais exata', 'Nada', 'Troca automática para medir gás'], 'Gás arrastado perturba a vibração dos tubos.'),
  ],
  'instalacao-fiscal': [
    q('Medidor de líquido num ponto alto da linha corre o risco de:', ['Ficar com tubo parcialmente vazio ou com gás', 'Medir vazão a mais por pressão', 'Congelar', 'Nada'], 'Gás se acumula nos pontos altos; prefira trechos verticais com fluxo subindo.'),
    q('Num sistema de medição fiscal, intervir sem registro:', ['Pode invalidar a medição', 'É permitido se for rápido', 'Só precisa avisar depois', 'Não muda nada'], 'Lacres, registros e calibração rastreável fazem parte do sistema fiscal.'),
  ],
}
