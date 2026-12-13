// Módulo "Válvulas de controle".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import AtuadoresFalha from './licoes/AtuadoresFalha.svelte'
import DimensionamentoCv from './licoes/DimensionamentoCv.svelte'
import Posicionadores from './licoes/Posicionadores.svelte'
import TiposCorpo from './licoes/TiposCorpo.svelte'
import CaracteristicaValvula from './pratica/CaracteristicaValvula.svelte'
import FalhaSegura from './pratica/FalhaSegura.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'O elemento final da malha: tipos de corpo e classes de vazamento, atuadores e posição de falha, posicionadores e agarramento, Cv, característica de vazão, cavitação e flashing. Com um atuador animado, cenários de falha segura e um simulador de característica instalada.',
  licoes: comVerificacao([
    {
      id: 'tipos-corpo',
      titulo: 'Tipos de corpo e internos',
      resumo: 'Globo, borboleta, esfera e excêntrica; trim e classes de vazamento.',
      duracaoMin: 6,
      componente: TiposCorpo,
      pontosChave: [
        'Globo: controle preciso e muitos internos; rotativas: capacidade e custo em diâmetros grandes.',
        'Gaveta e macho são de bloqueio, não de controle.',
        'Classe IV deixa passar um pouco; Classe VI é praticamente estanque.',
        'Não use a válvula de controle como bloqueio para manutenção.',
      ],
    },
    {
      id: 'atuadores-falha',
      titulo: 'Atuadores e posição de falha',
      resumo: 'Diafragma-mola, pistão e elétrico; FC, FO, FL e como escolher.',
      duracaoMin: 6,
      componente: AtuadoresFalha,
      pontosChave: [
        'Ar para abrir = falha fechada (FC); ar para fechar = falha aberta (FO).',
        'A posição de falha é a que leva a unidade à condição mais segura.',
        'Gás de forno costuma ser FC; água de resfriamento, FO.',
        'Trocar FC por FO exige rever a ação do controlador.',
      ],
    },
    {
      id: 'posicionadores',
      titulo: 'Posicionadores e acessórios',
      resumo: 'Malha de posição, diagnóstico digital, stiction, solenoide e partial stroke.',
      duracaoMin: 6,
      componente: Posicionadores,
      pontosChave: [
        'O posicionador compara sinal e posição e corrige o ar no atuador.',
        'Agarramento gera oscilação em serra que sintonia não resolve.',
        'A solenoide do SIS corta o ar e leva a válvula à posição segura.',
        'Partial stroke ajuda, mas não substitui o teste completo.',
      ],
    },
    {
      id: 'dimensionamento-cv',
      titulo: 'Cv, característica e cavitação',
      resumo: 'Cv e Kv, Q = Kv·√(ΔP/G), característica inerente e instalada, cavitação.',
      duracaoMin: 7,
      componente: DimensionamentoCv,
      pontosChave: [
        'Kv ≈ 0,865 × Cv; Q = Kv·√(ΔP/G) para líquidos.',
        'Igual porcentagem é a característica mais usada em processo.',
        'Com pouca queda na válvula, a característica instalada se distorce.',
        'Trabalhar entre 20% e 80% de abertura; cavitação e flashing causam erosão.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'falha-segura',
      titulo: 'Atuador e falha segura',
      resumo: 'Mexa no sinal, corte o ar e escolha a posição de falha em seis válvulas da refinaria.',
      componente: FalhaSegura,
    },
    {
      id: 'caracteristica',
      titulo: 'Característica inerente x instalada',
      resumo: 'Veja a curva da válvula mudar com a queda de pressão do sistema e calcule a vazão.',
      componente: CaracteristicaValvula,
    },
  ],
  quiz,
}

export default conteudo
