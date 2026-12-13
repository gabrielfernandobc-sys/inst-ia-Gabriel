// Módulo "Vazão".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Deprimogenios from './licoes/Deprimogenios.svelte'
import Fundamentos from './licoes/Fundamentos.svelte'
import InstalacaoFiscal from './licoes/InstalacaoFiscal.svelte'
import OutrosMedidores from './licoes/OutrosMedidores.svelte'
import PlacaOrificio from './pratica/PlacaOrificio.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Da placa de orifício ao Coriolis: como cada medidor de vazão funciona, quando usar cada um numa refinaria, por que a placa precisa de extração de raiz quadrada e o que muda quando a medição é fiscal.',
  licoes: comVerificacao([
    {
      id: 'fundamentos',
      titulo: 'Fundamentos de vazão',
      resumo: 'Volumétrica x mássica, perfil de velocidade e Reynolds.',
      duracaoMin: 5,
      componente: Fundamentos,
      pontosChave: [
        'Mássica = volumétrica × densidade. Gases mudam muito de volume com P e T.',
        'Escoamento turbulento tem perfil achatado; a maioria dos medidores espera isso.',
        'Curvas e válvulas deformam o perfil: respeite os trechos retos.',
      ],
    },
    {
      id: 'deprimogenios',
      titulo: 'Placa de orifício e deprimogênios',
      resumo: 'ΔP ∝ Q², extração de raiz, rangeabilidade e cuidados.',
      duracaoMin: 7,
      componente: Deprimogenios,
      pontosChave: [
        'Q = k·√ΔP: com 50% de vazão, o ΔP é 25%.',
        'Extraia a raiz quadrada no transmissor ou no SDCD, nunca nos dois.',
        'Rangeabilidade de ~3:1 a 4:1; abaixo de ~25–30% a exatidão cai.',
        'Canto vivo da placa voltado para montante.',
      ],
    },
    {
      id: 'outros-medidores',
      titulo: 'Coriolis, magnético, vórtex e ultrassônico',
      resumo: 'Princípios, aplicações e limitações de cada um.',
      duracaoMin: 7,
      componente: OutrosMedidores,
      pontosChave: [
        'Coriolis: vazão mássica e densidade, alta exatidão.',
        'Magnético: só líquidos condutivos, não mede hidrocarbonetos.',
        'Vórtex: vapor e gases; tem vazão mínima.',
        'Ultrassônico: diâmetros grandes e gás natural.',
      ],
    },
    {
      id: 'instalacao-fiscal',
      titulo: 'Instalação e medição fiscal',
      resumo: 'Trechos retos, tubo cheio, compensação e regras de custódia.',
      duracaoMin: 5,
      componente: InstalacaoFiscal,
      pontosChave: [
        'Trecho reto, tubo cheio e válvula de controle a jusante.',
        'Compense P e T em gases e vapor para obter massa.',
        'Medição fiscal segue regulamento ANP/Inmetro, com calibração rastreável e lacres.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'placa-orificio',
      titulo: 'Simulador de placa de orifício',
      resumo: 'Mude a vazão e veja o ΔP, o perfil de pressão, o efeito da extração de raiz e a incerteza em vazões baixas.',
      componente: PlacaOrificio,
    },
  ],
  quiz,
}

export default conteudo
