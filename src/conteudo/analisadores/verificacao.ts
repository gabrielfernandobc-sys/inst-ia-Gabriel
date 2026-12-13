import { q } from '../verificacao-util'

export const verificacao = {
  amostragem: [
    q('Dobrar a vazão na linha de amostra faz o tempo de transporte:', ['Cair pela metade', 'Dobrar', 'Não mudar', 'Quadruplicar'], 'Tempo = volume / vazão.'),
    q('O condicionamento da amostra NÃO pode:', ['Mudar a composição que se quer medir', 'Filtrar partículas', 'Reduzir a pressão', 'Ajustar a vazão'], 'Ele prepara a amostra sem alterar o que será medido.'),
  ],
  cromatografia: [
    q('A área de um pico no cromatograma indica:', ['A concentração do componente', 'O nome do componente', 'A temperatura da coluna', 'O tempo de ciclo'], 'O tempo identifica, a área quantifica.'),
    q('Um detector universal, que responde a quase tudo, é o:', ['TCD', 'FID', 'Zircônia', 'pH'], 'O TCD mede a condutividade térmica; o FID é específico para compostos que queimam.'),
  ],
  'o2-h2s-ph': [
    q('O₂ muito baixo nos gases de um forno indica:', ['Risco de combustão incompleta', 'Desperdício de combustível', 'Forno apagado', 'Nada'], 'Pouco ar gera CO, fuligem e risco na câmara.'),
    q('O detector de H₂S de segurança (F&G) serve para:', ['Proteger pessoas no ambiente', 'Controlar a unidade de enxofre', 'Medir a qualidade do produto', 'Calibrar o cromatógrafo'], 'É diferente do analisador de processo, que mede a corrente para controle.'),
  ],
}
