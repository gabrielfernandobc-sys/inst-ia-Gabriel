// Módulo "Segurança funcional (ISA-84 / IEC 61511)".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Arquiteturas from './licoes/Arquiteturas.svelte'
import CicloVida from './licoes/CicloVida.svelte'
import OQueESis from './licoes/OQueESis.svelte'
import Sil from './licoes/Sil.svelte'
import Lopa from './pratica/Lopa.svelte'
import Votacao from './pratica/Votacao.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Entenda o que é um Sistema Instrumentado de Segurança, como se define o SIL de cada função, o ciclo de vida exigido pela IEC 61511 (ISA-84 nos EUA, N-2595 na Petrobras) e por que arquitetura e teste de prova decidem se a proteção funciona de verdade.',
  licoes: comVerificacao([
    {
      id: 'o-que-e-sis',
      titulo: 'SIS, SIF e as normas por trás',
      resumo: 'Controle não é proteção: sensor, lógica e elemento final independentes.',
      duracaoMin: 7,
      componente: OQueESis,
      pontosChave: [
        'SIS é o sistema de segurança; SIF é cada função de proteção dentro dele.',
        'Toda SIF tem sensor, lógica e elemento final, e leva o processo a um estado seguro.',
        'IEC 61508 é para fabricantes; IEC 61511 (ISA-84) é para usuários na indústria de processo.',
        'Independência do controle é regra; bypass exige autorização, prazo e medida compensatória.',
      ],
    },
    {
      id: 'sil-lopa',
      titulo: 'SIL e camadas de proteção (LOPA)',
      resumo: 'PFDavg, fator de redução de risco e como a LOPA chega ao SIL.',
      duracaoMin: 8,
      componente: Sil,
      pontosChave: [
        'SIL 1: RRF 10–100; SIL 2: 100–1.000; SIL 3: 1.000–10.000.',
        'PFDavg é a chance de a SIF falhar quando chamada; RRF = 1/PFDavg.',
        'LOPA: frequência do iniciador × PFD das camadas independentes, comparada ao tolerável.',
        'Camada só conta se for independente, específica, confiável e auditável.',
      ],
    },
    {
      id: 'ciclo-de-vida',
      titulo: 'Ciclo de vida de segurança',
      resumo: 'Da análise de risco ao descomissionamento, com SRS e testes.',
      duracaoMin: 6,
      componente: CicloVida,
      pontosChave: [
        'Fases: análise de risco, alocação, SRS, projeto, instalação/validação, operação, modificação, descomissionamento.',
        'A SRS é o documento de referência de cada SIF.',
        'Toda modificação passa por gestão de mudança e análise de impacto.',
        'Competência das pessoas é requisito da norma.',
      ],
    },
    {
      id: 'arquiteturas',
      titulo: 'Arquiteturas, falhas e teste de prova',
      resumo: '1oo2, 2oo3, falhas perigosas ocultas e PFDavg ≈ λDU·TI/2.',
      duracaoMin: 8,
      componente: Arquiteturas,
      pontosChave: [
        '1oo2 favorece segurança; 2oo2 favorece disponibilidade; 2oo3 equilibra as duas.',
        'Falha perigosa não detectada só aparece no teste de prova.',
        'Para 1oo1, PFDavg ≈ λDU × TI / 2: dobrar o intervalo dobra a PFD.',
        'Teste de ponta a ponta inclui a válvula, muitas vezes o elo mais fraco.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'lopa',
      titulo: 'Calcule o SIL com uma LOPA',
      resumo: 'Escolha o evento iniciador, a gravidade e as camadas existentes e veja que SIL a SIF precisa ter.',
      componente: Lopa,
    },
    {
      id: 'votacao',
      titulo: 'Simulador de votação 1oo2 / 2oo3',
      resumo: 'Injete falhas nos transmissores, mude a arquitetura e veja quando a SIF protege, falha ou dá trip espúrio.',
      componente: Votacao,
    },
  ],
  quiz,
}

export default conteudo
