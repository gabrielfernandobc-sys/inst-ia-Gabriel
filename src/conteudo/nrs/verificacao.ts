import { q } from '../verificacao-util'

export const verificacao = {
  'nr-10': [
    q('Qual destes passos vem ANTES de constatar a ausência de tensão?', ['Impedimento de reenergização (bloqueio e etiqueta)', 'Aterramento temporário', 'Proteção dos elementos vizinhos', 'Sinalização final'], 'Primeiro se secciona e bloqueia; só então se mede para constatar que não há tensão.'),
    q('A nova NR-10 obriga permissão de trabalho para:', ['Atividades elétricas não rotineiras', 'Qualquer leitura de instrumento', 'Só trabalhos em alta tensão', 'Nenhuma atividade'], 'A PT passa a ser obrigatória para atividades não rotineiras, vinculada à análise de risco.'),
  ],
  'nr-13-vasos': [
    q('P = 1,2 MPa e V = 2 m³. Em que grupo de potencial de risco o vaso fica?', ['Grupo 4 (P·V = 2,4)', 'Grupo 3', 'Grupo 5', 'Grupo 2'], 'P·V = 2,4 MPa·m³, entre 1 e 2,5: grupo 4.'),
    q('Um vaso de GLP é de que classe de fluido?', ['A', 'B', 'C', 'D'], 'GLP é inflamável: classe A.'),
  ],
  'nr-13-caldeiras': [
    q('Caldeira a 1.200 kPa com 5 m³. Categoria?', ['B', 'A', 'Fora da NR-13', 'C'], 'Abaixo de 1.960 kPa, acima de 60 kPa, volume > 100 L e P·V > 6: categoria B.'),
    q('Que perigo o intertravamento de nível baixo da caldeira evita?', ['Superaquecimento dos tubos por falta de água', 'Sobrepressão do vapor', 'Arraste de água para a turbina', 'Vazamento de gás'], 'Sem água, os tubos superaquecem e podem romper.'),
  ],
}
