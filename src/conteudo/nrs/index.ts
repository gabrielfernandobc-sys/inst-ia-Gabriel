// Módulo "NR-10 e NR-13".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Nr10 from './licoes/Nr10.svelte'
import Nr13Caldeiras from './licoes/Nr13Caldeiras.svelte'
import Nr13Vasos from './licoes/Nr13Vasos.svelte'
import ClassificarVaso from './pratica/ClassificarVaso.svelte'
import Desenergizar from './pratica/Desenergizar.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'As normas regulamentadoras que mais tocam o dia a dia do instrumentista de refinaria: a NR-10 (eletricidade, incluindo a nova redação de 2026 que vale a partir de junho de 2027) e a NR-13 (vasos de pressão, caldeiras, tubulações e tanques), com foco no que a instrumentação precisa garantir.',
  licoes: comVerificacao([
    {
      id: 'nr-10',
      titulo: 'NR-10 para instrumentistas',
      resumo: 'Faixas de tensão, desenergização, treinamentos e a nova redação.',
      duracaoMin: 9,
      componente: Nr10,
      pontosChave: [
        'Nova NR-10 (Portaria MTE 737/2026) vale a partir de junho de 2027.',
        'Extra-baixa tensão: até 50 Vca / 120 Vcc (redação atual).',
        'Desenergizar: seccionar, impedir reenergização, constatar ausência de tensão, aterrar, proteger vizinhos, sinalizar.',
        'Nova redação traz treinamento de área classificada (16 h) e periódico de 16 h a cada 2 anos.',
      ],
    },
    {
      id: 'nr-13-vasos',
      titulo: 'NR-13: vasos de pressão',
      resumo: 'Quando se aplica, classe, grupo, categoria e itens obrigatórios.',
      duracaoMin: 8,
      componente: Nr13Vasos,
      pontosChave: [
        'Aplica-se a vasos com P·V > 8 (kPa·m³) ou com fluido classe A.',
        'Categoria = classe do fluido (A a D) × grupo de risco (P·V em MPa·m³, de 1 a 5).',
        'Obrigatórios: válvula de segurança com abertura ≤ PMTA e indicador de pressão.',
        'Certificados de calibração dos dispositivos de segurança entram na documentação.',
      ],
    },
    {
      id: 'nr-13-caldeiras',
      titulo: 'NR-13: caldeiras, tubulações e tanques',
      resumo: 'Categorias A e B e a instrumentação mínima da caldeira.',
      duracaoMin: 5,
      componente: Nr13Caldeiras,
      pontosChave: [
        'Categoria A: pressão de operação ≥ 1.960 kPa; B: entre 60 e 1.960 kPa (com limites de volume).',
        'Controle automático de nível com intertravamento contra falta de água é obrigatório.',
        'Válvula de segurança e indicador de pressão do vapor também.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'classificar-vaso',
      titulo: 'Classifique vasos pela NR-13',
      resumo: 'Desafio com vasos típicos de refinaria e calculadora de categoria.',
      componente: ClassificarVaso,
    },
    {
      id: 'desenergizar',
      titulo: 'Sequência de desenergização (NR-10)',
      resumo: 'Coloque os seis passos na ordem certa.',
      componente: Desenergizar,
    },
  ],
  quiz,
}

export default conteudo
