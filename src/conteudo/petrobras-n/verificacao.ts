import { q } from '../verificacao-util'

export const verificacao = {
  'como-funcionam': [
    q('Quando uma N- passa a ser obrigatória num projeto?', ['Quando é citada na especificação ou no contrato', 'Sempre, em qualquer empresa', 'Nunca, são só recomendações', 'Só se for revisão A'], 'As N- viram requisito contratual quando citadas na especificação do projeto.'),
    q('O que indica a letra depois do número (ex.: rev. D)?', ['A revisão da norma', 'A disciplina', 'O nível de sigilo', 'A unidade de aplicação'], 'As normas Petrobras são revisadas e identificadas por letra.'),
  ],
  projeto: [
    q('Em qual documento você encontra faixa, serviço e tipo de todos os tags?', ['Lista de instrumentos', 'Típico de instalação', 'Planta de arranjo', 'Carimbo do P&ID'], 'A lista de instrumentos reúne todos os tags do projeto com seus dados principais.'),
    q('Como montar tomadas, manifold e materiais de um transmissor está no:', ['Detalhe típico de instalação', 'Diagrama de malha', 'Fluxograma de processo', 'Prontuário NR-13'], 'O típico de instalação (N-2791) mostra a montagem e a lista de materiais.'),
  ],
  simbologia: [
    q('Qual norma padroniza os símbolos de fluxogramas na Petrobras?', ['N-58', 'N-1710', 'N-2595', 'N-858'], 'A N-58 traz os símbolos gráficos para fluxogramas de processo e de engenharia.'),
    q('Ao receber um P&ID, qual a primeira coisa a conferir no carimbo?', ['Revisão e status do documento', 'Nome do desenhista', 'Escala', 'Cor da linha'], 'Trabalhar com revisão errada é uma das causas mais comuns de erro.'),
  ],
  seguranca: [
    q('Detecção de H₂S e gás inflamável em instalações terrestres é tema da:', ['N-2914', 'N-2900', 'N-1882', 'N-1522'], 'A N-2914 trata de sistemas de detecção e alarme de fogo e gás.'),
    q('"Racionalização" no gerenciamento de alarmes significa:', ['Revisar cada alarme para que tenha causa, consequência e ação definidas', 'Desligar todos os alarmes de baixa prioridade', 'Duplicar alarmes no SIS', 'Mudar a cor dos alarmes'], 'Alarme sem ação definida é ruído; a racionalização elimina e ajusta.'),
  ],
}
