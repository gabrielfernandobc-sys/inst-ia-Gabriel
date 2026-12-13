import { q } from '../verificacao-util'

export const verificacao = {
  panorama: [
    q('Qual publicação trata de instalação de medidores de vazão, nível, pressão e temperatura?', ['API RP 551', 'API RP 556', 'API Std 2350', 'API Std 670'], 'A RP 551 é a de medição de processo.'),
    q('Proteção de máquinas (vibração, deslocamento axial) é assunto da:', ['API Std 670', 'API RP 555', 'API Std 521', 'API RP 553'], 'A Std 670 trata de sistemas de proteção de máquinas.'),
  ],
  medicao: [
    q('Por que a linha de impulso deve ter inclinação contínua?', ['Para não formar "barrigas" que prendem bolhas ou líquido', 'Para aumentar o sinal', 'Por estética', 'Para economizar tubo'], 'Pontos baixos acumulam líquido e pontos altos prendem gás, criando colunas que somam erro.'),
    q('Fluido viscoso que solidifica em temperatura ambiente. Que solução de instalação ajuda?', ['Selo diafragma e/ou aquecimento da linha', 'Linha de impulso mais longa', 'Transmissor acima da tomada', 'Retirar o manifold'], 'Selo diafragma isola o transmissor e o aquecimento evita que o produto solidifique nas linhas.'),
  ],
  sistemas: [
    q('O que deve acontecer antes de acender o piloto de um forno?', ['Purga da câmara de combustão', 'Abrir o gás principal', 'Bypass do detector de chama', 'Fechar a tiragem'], 'A purga retira gás acumulado; acender com gás na câmara causa explosão.'),
    q('Segundo a RP 555, a maior parte das falhas de analisadores vem:', ['Do sistema de amostragem', 'Do display do SDCD', 'Da alimentação elétrica', 'Do cabo de sinal'], 'Tomada, transporte e condicionamento da amostra concentram os problemas.'),
  ],
  alivio: [
    q('Uma PSV ajustada a 10 bar abre e fecha a 9,3 bar. O blowdown é:', ['7%', '93%', '0,7%', '10%'], 'Blowdown = (10 − 9,3) / 10 = 7% da pressão de ajuste.'),
    q('Por que as válvulas de bloqueio de uma PSV ficam travadas abertas?', ['Para que a PSV nunca fique isolada do equipamento', 'Para facilitar a calibração', 'Para reduzir a contrapressão', 'Por exigência estética'], 'PSV bloqueada é igual a não ter PSV.'),
  ],
}
