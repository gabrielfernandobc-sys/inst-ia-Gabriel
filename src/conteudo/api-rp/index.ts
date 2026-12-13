// Módulo "Práticas API para instrumentação".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Alivio from './licoes/Alivio.svelte'
import Medicao from './licoes/Medicao.svelte'
import Panorama from './licoes/Panorama.svelte'
import Sistemas from './licoes/Sistemas.svelte'
import MontarTomada from './pratica/MontarTomada.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Conheça as publicações da API que guiam a instrumentação de refinaria: a série RP 55x (medição, transmissão, válvulas, controle, analisadores e fornos), as normas de alívio de pressão (Std 520/521) e a prevenção de transbordamento de tanques (Std 2350). Tudo explicado com palavras próprias e exemplos de campo.',
  licoes: comVerificacao([
    {
      id: 'panorama',
      titulo: 'O que a API publica para instrumentação',
      resumo: 'RP x Std, e um mapa das publicações mais usadas.',
      duracaoMin: 5,
      componente: Panorama,
      pontosChave: [
        'RP é prática recomendada ("should"); vira obrigatória quando citada em contrato ou regulamento.',
        'RP 551 medição, 552 transmissão, 553 válvulas, 554 controle, 555 analisadores, 556 fornos.',
        'Std 520/521 alívio de pressão; Std 2350 transbordamento de tanques; Std 670 proteção de máquinas.',
      ],
    },
    {
      id: 'medicao',
      titulo: 'RP 551: instalando instrumentos de medição',
      resumo: 'Linhas de impulso, posição do transmissor, selos e poços.',
      duracaoMin: 7,
      componente: Medicao,
      pontosChave: [
        'Linha de impulso deve ter uma só fase.',
        'Líquido: tomada lateral, transmissor abaixo. Gás: tomada no topo, transmissor acima.',
        'Vapor: tomada lateral com potes de condensado e transmissor abaixo.',
        'Inclinação contínua, manifold, selo diafragma e aquecimento quando necessário.',
      ],
    },
    {
      id: 'sistemas',
      titulo: 'RP 554, 555 e 556: controle, analisadores e fornos',
      resumo: 'SDCD, sistemas de amostragem e intertravamentos de forno.',
      duracaoMin: 7,
      componente: Sistemas,
      pontosChave: [
        'RP 554: ciclo do sistema de controle, segregação do SIS, alarmes e redundância.',
        'RP 555: o sistema de amostragem e o tempo de atraso decidem o sucesso do analisador.',
        'RP 556: BMS do forno, purga antes do acendimento e cortes de combustível.',
      ],
    },
    {
      id: 'alivio',
      titulo: 'Alívio de pressão e tanques',
      resumo: 'PSV, PMTA, blowdown, cenários de alívio e API 2350.',
      duracaoMin: 6,
      componente: Alivio,
      pontosChave: [
        'A pressão de ajuste de uma única PSV não passa da PMTA.',
        'Blowdown é a diferença entre abertura e fechamento.',
        'Std 521 estuda cenários: saída bloqueada, fogo, falha de utilidades, falha de controle.',
        'Bloqueios de PSV ficam travados abertos e controlados.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'tomadas',
      titulo: 'Monte a ligação do transmissor',
      resumo: 'Escolha o fluido, a tomada e a posição do transmissor e veja se a medição fica confiável.',
      componente: MontarTomada,
    },
  ],
  quiz,
}

export default conteudo
