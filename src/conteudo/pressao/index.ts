// Módulo "Pressão".
import { comVerificacao, type ConteudoModulo } from '../tipos'
import Calibracao from './licoes/Calibracao.svelte'
import FluidoSelagem from './licoes/FluidoSelagem.svelte'
import InstalacaoManifold from './licoes/InstalacaoManifold.svelte'
import Transmissores from './licoes/Transmissores.svelte'
import UnidadesReferencias from './licoes/UnidadesReferencias.svelte'
import AssistenteSelagem from './pratica/AssistenteSelagem.svelte'
import CalibracaoTransmissor from './pratica/CalibracaoTransmissor.svelte'
import Manifold3Vias from './pratica/Manifold3Vias.svelte'
import { quiz } from './quiz'
import { verificacao } from './verificacao'

const conteudo: ConteudoModulo = {
  introducao:
    'Pressão manométrica, absoluta e diferencial, unidades de campo, manômetros, transmissores e selos diafragma, instalação de tomadas e manifolds, escolha do fluido de selagem de transmissores de ΔP e calibração com as found e as left. Inclui um manifold de 3 vias para operar, um assistente de selagem e uma bancada de calibração.',
  licoes: comVerificacao([
    {
      id: 'unidades-referencias',
      titulo: 'Unidades e referências',
      resumo: 'Manométrica, absoluta e diferencial, vácuo e conversão de unidades.',
      duracaoMin: 6,
      componente: UnidadesReferencias,
      pontosChave: [
        'Absoluta = manométrica + atmosférica (≈ 1,013 bar).',
        'Manométrica negativa é vácuo.',
        '1 kgf/cm² ≈ 0,98 bar ≈ 14,2 psi; 1 bar = 100 kPa.',
        'Confira a referência (g ou a) na folha de dados e no transmissor.',
      ],
    },
    {
      id: 'transmissores',
      titulo: 'Manômetros e transmissores',
      resumo: 'Bourdon, sensores capacitivo, piezorresistivo e ressonante, selos e HART.',
      duracaoMin: 7,
      componente: Transmissores,
      pontosChave: [
        'Manômetro indica no local; transmissor envia sinal ao SDCD ou ao SIS.',
        'Opere o manômetro perto do meio da escala; glicerina amortece pulsação.',
        'Selo diafragma isola fluidos difíceis, mas o capilar sofre com a temperatura.',
        'HART permite ler diagnósticos e configurar sem interromper o 4–20 mA.',
      ],
    },
    {
      id: 'instalacao-manifold',
      titulo: 'Tomadas, linhas de impulso e manifolds',
      resumo: 'Posição da tomada por fluido, manifold de 2, 3 e 5 vias e a sequência certa.',
      duracaoMin: 7,
      componente: InstalacaoManifold,
      pontosChave: [
        'Gás: transmissor acima da tomada. Líquido e vapor: abaixo.',
        'Manifold de 3 vias: bloqueio de alta, bloqueio de baixa e equalizadora.',
        'Para pôr em operação: abrir equalizadora, abrir alta, fechar equalizadora, abrir baixa.',
        'Nunca deixe a equalizadora aberta com os dois bloqueios abertos.',
      ],
    },
    {
      id: 'fluido-selagem',
      titulo: 'Fluido de selagem em transmissores de ΔP',
      resumo: 'Glicerina, água, o próprio fluido, fluido específico ou selo diafragma: como decidir, com a N-1882.',
      duracaoMin: 9,
      componente: FluidoSelagem,
      pontosChave: [
        'Líquido limpo e estável: o próprio fluido. Vapor: condensado (água).',
        'Hidrocarboneto que vaporiza ou congela: glicerina com água (50 a 60%), transmissor abaixo do tê.',
        'Glicerina se dissolve em água e aminas; cloro e oxigênio pedem fluorado.',
        'Selante mais pesado: transmissor abaixo. Mais leve: acima. Potes na mesma elevação.',
        'Selo diafragma em viscoso, corrosivo ou vácuo, mas evitado em vazão (N-1882).',
      ],
    },
    {
      id: 'calibracao',
      titulo: 'Calibração',
      resumo: 'LRV, URV e span, roteiro de 5 pontos, as found, as left e rastreabilidade.',
      duracaoMin: 7,
      componente: Calibracao,
      pontosChave: [
        'I = 4 + 16 × (P − LRV) / span.',
        'Pontos subindo e descendo revelam a histerese.',
        'Ajuste primeiro o zero, depois o span, e confira de novo.',
        'Padrão mais exato e rastreável à RBC; registre as found e as left.',
      ],
    },
  ], verificacao),
  praticas: [
    {
      id: 'manifold-3-vias',
      titulo: 'Manifold de 3 vias',
      resumo: 'Coloque um transmissor em operação e confira o zero sem estressar o sensor.',
      componente: Manifold3Vias,
    },
    {
      id: 'assistente-selagem',
      titulo: 'Assistente: qual selagem usar?',
      resumo: 'Descreva o serviço e veja a selagem, o arranjo, os cuidados e os itens da N-1882.',
      componente: AssistenteSelagem,
    },
    {
      id: 'calibracao-transmissor',
      titulo: 'Calibração de transmissor',
      resumo: 'Faça o as found, ajuste zero e span e emita um as left aprovado.',
      componente: CalibracaoTransmissor,
    },
  ],
  quiz,
}

export default conteudo
