// Exercícios "Monte a malha" usados nas lições. Cada um é uma planta pequena, com distratores no almoxarifado.
import type { ExercicioMalha } from '../../components/aula/monte-malha'

export const malhaVazao: ExercicioMalha = {
  titulo: 'Monte a malha de vazão da carga',
  largura: 440,
  altura: 220,
  processo: {
    tubos: [[10, 180, 430, 180]],
    tomadas: [[100, 166, 100, 132]],
    rotulos: [{ x: 12, y: 205, txt: 'carga das bombas', ancora: 'start' }, { x: 428, y: 205, txt: 'para o forno', ancora: 'end' }],
  },
  pecas: [
    { id: 'fe', nome: 'Placa de orifício', tipo: 'placa' },
    { id: 'ft', nome: 'Transmissor de vazão', tipo: 'balao', letras: 'FT', numero: '104' },
    { id: 'fic', nome: 'Controlador no SDCD', tipo: 'balao', letras: 'FIC', numero: '104', local: 'central', funcao: 'compartilhado' },
    { id: 'fv', nome: 'Válvula de controle', tipo: 'valvula' },
    { id: 'lt', nome: 'Transmissor de nível', tipo: 'balao', letras: 'LT', numero: '104' },
    { id: 'tic', nome: 'Controlador de temperatura', tipo: 'balao', letras: 'TIC', numero: '104', local: 'central', funcao: 'compartilhado' },
  ],
  posicoes: [
    { id: 'p-fe', x: 100, y: 180, pede: 'fe', dica: 'Na linha vai o elemento que cria a queda de pressão medida.' },
    { id: 'p-ft', x: 100, y: 110, pede: 'ft', dica: 'Ligado às tomadas da placa fica quem mede e transmite a vazão.' },
    { id: 'p-fic', x: 230, y: 50, pede: 'fic', dica: 'Na sala de controle fica quem compara a vazão com o setpoint.' },
    { id: 'p-fv', x: 330, y: 180, pede: 'fv', dica: 'Mais adiante na linha fica o elemento final, que muda a vazão.' },
  ],
  ligacoes: [
    { de: 'p-ft', para: 'p-fic', via: [[100, 50]] },
    { de: 'p-fic', para: 'p-fv', via: [[330, 50]] },
  ],
  final: 'Malha fechada! O FT mede, o FIC compara com o setpoint e manda a FV abrir ou fechar.',
}

export const malhaNivel: ExercicioMalha = {
  titulo: 'Monte a malha de nível do vaso',
  largura: 440,
  altura: 230,
  processo: {
    equipamentos: [{ x: 40, y: 30, w: 110, h: 150, rotulo: 'V-201', nivel: 0.5 }],
    tubos: [[95, 180, 95, 205], [95, 205, 430, 205], [10, 45, 40, 45]],
    tomadas: [[150, 165, 200, 165], [200, 165, 200, 142], [150, 45, 200, 45], [200, 45, 200, 98]],
    rotulos: [{ x: 428, y: 224, txt: 'para a próxima unidade', ancora: 'end' }],
  },
  pecas: [
    { id: 'lt', nome: 'Transmissor de nível', tipo: 'balao', letras: 'LT', numero: '201' },
    { id: 'lic', nome: 'Controlador no SDCD', tipo: 'balao', letras: 'LIC', numero: '201', local: 'central', funcao: 'compartilhado' },
    { id: 'lv', nome: 'Válvula de controle', tipo: 'valvula' },
    { id: 'ft', nome: 'Transmissor de vazão', tipo: 'balao', letras: 'FT', numero: '201' },
    { id: 'pi', nome: 'Manômetro', tipo: 'balao', letras: 'PI', numero: '201' },
  ],
  posicoes: [
    { id: 'p-lt', x: 200, y: 120, pede: 'lt', dica: 'Ligado às duas tomadas do vaso fica quem mede o nível pela pressão diferencial.' },
    { id: 'p-lic', x: 300, y: 60, pede: 'lic', dica: 'Na sala de controle fica quem compara o nível com o setpoint.' },
    { id: 'p-lv', x: 330, y: 205, pede: 'lv', dica: 'Na saída do vaso fica quem ajusta quanto líquido sai.' },
  ],
  ligacoes: [
    { de: 'p-lt', para: 'p-lic', via: [[240, 120], [240, 60]] },
    { de: 'p-lic', para: 'p-lv', via: [[330, 60]] },
  ],
  final: 'Pronto! Nível alto, o LIC abre a LV na saída (ação direta); nível baixo, ela fecha.',
}

export const malhaTemperatura: ExercicioMalha = {
  titulo: 'Monte o controle de temperatura do forno',
  largura: 440,
  altura: 230,
  processo: {
    equipamentos: [{ x: 170, y: 20, w: 100, h: 130, rotulo: 'forno' }],
    tubos: [[270, 50, 430, 50], [10, 200, 220, 200], [220, 200, 220, 150]],
    tomadas: [[350, 58, 350, 78]],
    rotulos: [{ x: 12, y: 222, txt: 'gás combustível', ancora: 'start' }, { x: 428, y: 40, txt: 'carga aquecida', ancora: 'end' }],
  },
  pecas: [
    { id: 'tt', nome: 'Transmissor de temperatura', tipo: 'balao', letras: 'TT', numero: '301' },
    { id: 'tic', nome: 'Controlador no SDCD', tipo: 'balao', letras: 'TIC', numero: '301', local: 'central', funcao: 'compartilhado' },
    { id: 'tv', nome: 'Válvula de controle', tipo: 'valvula' },
    { id: 'lt', nome: 'Transmissor de nível', tipo: 'balao', letras: 'LT', numero: '301' },
    { id: 'pi', nome: 'Manômetro', tipo: 'balao', letras: 'PI', numero: '301' },
  ],
  posicoes: [
    { id: 'p-tt', x: 350, y: 100, pede: 'tt', dica: 'No poço da saída do forno fica quem mede a temperatura da carga.' },
    { id: 'p-tic', x: 350, y: 175, pede: 'tic', dica: 'Na sala de controle fica quem compara a temperatura com o setpoint.' },
    { id: 'p-tv', x: 110, y: 200, pede: 'tv', dica: 'Na linha de gás combustível fica quem ajusta o calor do forno.' },
  ],
  ligacoes: [
    { de: 'p-tt', para: 'p-tic' },
    { de: 'p-tic', para: 'p-tv', via: [[110, 175]] },
  ],
  final: 'Funcionando! Temperatura baixa, o TIC abre o gás; alta, fecha. A ação é reversa.',
}

export const malhaSis: ExercicioMalha = {
  titulo: 'Monte a função de segurança (SIF) de pressão alta',
  largura: 440,
  altura: 230,
  processo: {
    equipamentos: [{ x: 280, y: 60, w: 120, h: 140, rotulo: 'V-501' }],
    tubos: [[10, 120, 280, 120]],
    tomadas: [[340, 60, 340, 42]],
    rotulos: [{ x: 12, y: 145, txt: 'entrada de gás', ancora: 'start' }],
  },
  pecas: [
    { id: 'pt', nome: 'Transmissor de pressão do SIS', tipo: 'balao', letras: 'PT', numero: '501' },
    { id: 'pz', nome: 'Lógica do SIS', tipo: 'balao', letras: 'PZ', numero: '501', local: 'central', funcao: 'logico' },
    { id: 'sdv', nome: 'Válvula de bloqueio (SDV)', tipo: 'valvula', onoff: true },
    { id: 'pic', nome: 'Controlador do SDCD', tipo: 'balao', letras: 'PIC', numero: '501', local: 'central', funcao: 'compartilhado' },
    { id: 'pv', nome: 'Válvula de controle', tipo: 'valvula' },
  ],
  posicoes: [
    { id: 'p-pt', x: 340, y: 22, pede: 'pt', dica: 'No topo do vaso fica o sensor dedicado à função de segurança.' },
    { id: 'p-pz', x: 180, y: 40, pede: 'pz', dica: 'A decisão de trip fica num sistema separado do SDCD: a lógica do SIS.' },
    { id: 'p-sdv', x: 90, y: 120, pede: 'sdv', dica: 'Na entrada fica o elemento final que corta a alimentação: uma válvula de bloqueio.' },
  ],
  ligacoes: [
    { de: 'p-pt', para: 'p-pz', via: [[290, 22], [290, 40]] },
    { de: 'p-pz', para: 'p-sdv', via: [[90, 40]] },
  ],
  final: 'SIF completa: sensor, lógica e elemento final independentes do controle. Pressão muito alta, a SDV fecha.',
}
