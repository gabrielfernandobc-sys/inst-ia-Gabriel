import { q } from '../verificacao-util'

export const verificacao = {
  'o-que-e-sis': [
    q('"Pressão muito alta no V-201 fecha a SDV-201" é um exemplo de:', ['Uma SIF', 'Um SIS inteiro', 'Uma malha de controle PID', 'Um alarme operacional'], 'É uma função de proteção específica, ou seja, uma SIF. O SIS reúne várias delas.'),
    q('Um bypass de SIF exige:', ['Autorização, registro, prazo e medida compensatória', 'Apenas avisar o operador', 'Nada, se for rápido', 'Desligar o SIS inteiro'], 'Bypass é a situação mais perigosa do dia a dia; precisa ser controlado formalmente.'),
  ],
  'sil-lopa': [
    q('Uma SIF com PFDavg = 0,005 está em qual SIL?', ['SIL 2', 'SIL 1', 'SIL 3', 'SIL 4'], 'SIL 2 vai de 0,001 a 0,01. 0,005 está nessa faixa (RRF = 200).'),
    q('Se a PFDavg é 0,02, o fator de redução de risco (RRF) é:', ['50', '0,02', '2', '200'], 'RRF = 1 / PFDavg = 1 / 0,02 = 50 (faixa de SIL 1).'),
  ],
  'ciclo-de-vida': [
    q('Qual fase identifica os cenários perigosos (por exemplo, com HAZOP)?', ['Análise de perigos e riscos', 'Operação e manutenção', 'Projeto e engenharia', 'Descomissionamento'], 'O ciclo começa pela análise de perigos e riscos, de onde saem os cenários que podem exigir SIF.'),
    q('Trocar o transmissor de uma SIF por outro modelo é:', ['Uma modificação, que passa por gestão de mudança', 'Manutenção de rotina sem registro', 'Proibido pela norma', 'Decisão só do fabricante'], 'Mudança de equipamento pode alterar taxas de falha e a PFD: é modificação e exige análise de impacto.'),
  ],
  arquiteturas: [
    q('Numa votação 2oo3, um transmissor trava (falha perigosa). A SIF ainda protege?', ['Sim, os outros dois ainda votam', 'Não, precisa dos três', 'Só se o operador agir', 'Só em SIL 3'], 'Com dois transmissores bons, ainda é possível reunir os dois votos necessários.'),
    q('Para reduzir a PFDavg de uma SIF 1oo1 sem trocar equipamento, você pode:', ['Diminuir o intervalo de teste de prova', 'Aumentar o intervalo de teste', 'Retirar o diagnóstico', 'Colocar em bypass'], 'PFDavg ≈ λDU × TI / 2: testar com mais frequência reduz a PFD média.'),
  ],
}
