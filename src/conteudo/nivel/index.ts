// Módulo "Nível".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import DeslocadorInterface from './licoes/DeslocadorInterface.svelte'
import PressaoDiferencial from './licoes/PressaoDiferencial.svelte'
import RadarUltrassom from './licoes/RadarUltrassom.svelte'
import TanqueDp from './pratica/TanqueDp.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Nível por pressão diferencial (com perna seca, perna molhada e calibração com elevação de zero), radar livre e guiado, ultrassom, deslocador e medição de interface em vasos separadores, com um simulador para ver cada erro acontecer.',
  licoes: comVerificacao([
    {
      id: 'pressao-diferencial',
      titulo: 'Nível por pressão diferencial',
      resumo: 'h = ΔP/(ρg), densidade, perna seca, perna molhada e calibração.',
      duracaoMin: 8,
      componente: PressaoDiferencial,
      pontosChave: [
        'O transmissor mede pressão; o nível depende da densidade de calibração.',
        'Em vaso pressurizado, o lado de baixa vai ao topo para cancelar a pressão do gás.',
        'Perna molhada exige elevação de zero (ΔP negativo com vaso vazio).',
        'Condensado na perna seca faz o nível lido cair; perna molhada vazia faz subir.',
      ],
    },
    {
      id: 'radar-ultrassom',
      titulo: 'Radar e ultrassom',
      resumo: 'Tempo de trânsito, radar livre x guiado e constante dielétrica.',
      duracaoMin: 6,
      componente: RadarUltrassom,
      pontosChave: [
        'Medem distância pelo tempo de ida e volta do pulso; não dependem da densidade.',
        'Radar guiado vai melhor com espuma, vapor, vasos pequenos e interface.',
        'Produtos com baixa constante dielétrica refletem pouco a micro-onda.',
      ],
    },
    {
      id: 'deslocador-interface',
      titulo: 'Deslocador, boia e interface',
      resumo: 'Empuxo, indicadores magnéticos e medição de interface água-óleo.',
      duracaoMin: 6,
      componente: DeslocadorInterface,
      pontosChave: [
        'Deslocador mede o empuxo (Arquimedes) e depende da densidade.',
        'Interface pode ser medida por DP, deslocador submerso, radar guiado ou sondas capacitivas.',
        'Emulsão faz medidores diferentes discordarem.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'tanque-dp',
      titulo: 'Simulador de nível por pressão diferencial',
      resumo: 'Mude nível e densidade, troque a montagem e simule falhas de perna seca e molhada.',
      componente: TanqueDp,
    },
  ],
  quiz,
}

export default conteudo
