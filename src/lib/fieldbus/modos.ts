// Modo atual (MODE_BLK.Actual) e status de uma malha FF típica: AI no transmissor,
// PID e AO no posicionador (controle no campo). Regras simplificadas da FF-891 para ensino.
import type { Modo } from './blocos'

export interface CenarioMalha {
  alvoAI: Modo
  alvoPID: Modo
  alvoAO: Modo
  /** Resource block do transmissor em Auto. */
  rbTransmissor: boolean
  /** Resource block do posicionador em Auto. */
  rbPosicionador: boolean
  /** Sensor aberto / falha no transdutor do transmissor. */
  sensorFalhou: boolean
  /** Transmissor sumiu da live list (cabo, tensão, defeito). */
  transmissorSemComunicacao: boolean
  /** TRK_IN_D do PID ativo (tracking). */
  tracking: boolean
}

export type Qualidade = 'Good (Cascade)' | 'Good (Non-Cascade)' | 'Uncertain' | 'Bad'

export interface EstadoBloco {
  alvo: Modo
  atual: Modo
  motivo: string
}

export interface EstadoMalha {
  ai: EstadoBloco
  pid: EstadoBloco
  ao: EstadoBloco
  /** Status que chega no PID.IN. */
  statusIn: { qualidade: Qualidade; sub: string }
  /** Status que chega na AO.CAS_IN. */
  statusCasIn: { qualidade: Qualidade; sub: string }
  /** Status do BKCAL_OUT da AO, que volta ao PID. */
  statusBkcal: { qualidade: Qualidade; sub: string }
  /** O que a válvula faz. */
  valvula: string
}

export const CENARIO_PADRAO: CenarioMalha = {
  alvoAI: 'Auto',
  alvoPID: 'Auto',
  alvoAO: 'Cas',
  rbTransmissor: true,
  rbPosicionador: true,
  sensorFalhou: false,
  transmissorSemComunicacao: false,
  tracking: false,
}

export function avaliarMalha(c: CenarioMalha): EstadoMalha {
  // ---- AI (transmissor) ----
  let ai: EstadoBloco
  if (!c.rbTransmissor) ai = { alvo: c.alvoAI, atual: 'OOS', motivo: 'O RB do transmissor está em OOS: nenhum bloco do equipamento executa.' }
  else if (c.alvoAI === 'OOS') ai = { alvo: c.alvoAI, atual: 'OOS', motivo: 'Target em OOS (parado para configuração).' }
  else if (c.alvoAI === 'Man') ai = { alvo: c.alvoAI, atual: 'Man', motivo: 'Em Man o OUT fica com o valor escrito pelo operador.' }
  else ai = { alvo: c.alvoAI, atual: 'Auto', motivo: c.sensorFalhou ? 'Executa, mas a medição chega Bad do transdutor.' : 'Lendo o transdutor e publicando OUT.' }

  // ---- Status que chega ao PID.IN ----
  let statusIn: EstadoMalha['statusIn']
  if (c.transmissorSemComunicacao) statusIn = { qualidade: 'Bad', sub: 'No Communication (sem publicação)' }
  else if (ai.atual === 'OOS') statusIn = { qualidade: 'Bad', sub: 'Out of Service' }
  else if (c.sensorFalhou && ai.atual === 'Auto') statusIn = { qualidade: 'Bad', sub: 'Sensor Failure' }
  else if (ai.atual === 'Man') statusIn = { qualidade: 'Good (Non-Cascade)', sub: 'Constant (valor manual)' }
  else statusIn = { qualidade: 'Good (Non-Cascade)', sub: 'Non-specific' }
  const inBom = statusIn.qualidade !== 'Bad'

  // ---- PID e AO (posicionador). Primeiro: o PID publica algo útil? ----
  const pidParado = !c.rbPosicionador || c.alvoPID === 'OOS'

  let ao: EstadoBloco
  if (!c.rbPosicionador) ao = { alvo: c.alvoAO, atual: 'OOS', motivo: 'O RB do posicionador está em OOS.' }
  else if (c.alvoAO === 'OOS') ao = { alvo: c.alvoAO, atual: 'OOS', motivo: 'Target em OOS.' }
  else if (c.alvoAO === 'Man') ao = { alvo: c.alvoAO, atual: 'Man', motivo: 'Operador posiciona a válvula direto no OUT.' }
  else if (c.alvoAO === 'Auto') ao = { alvo: c.alvoAO, atual: 'Auto', motivo: 'Segue o SP local da AO, não o PID.' }
  else if (pidParado)
    ao = {
      alvo: c.alvoAO,
      atual: 'LO',
      motivo: 'CAS_IN ficou Bad (PID parado) por mais que FSTATE_TIME: a AO entrou em fault state.',
    }
  else ao = { alvo: c.alvoAO, atual: 'Cas', motivo: 'Recebendo o OUT do PID pelo CAS_IN.' }

  let statusBkcal: EstadoMalha['statusBkcal']
  if (ao.atual === 'OOS') statusBkcal = { qualidade: 'Bad', sub: 'Out of Service' }
  else if (ao.atual === 'Cas') statusBkcal = { qualidade: 'Good (Cascade)', sub: 'Non-specific' }
  else if (ao.atual === 'LO') statusBkcal = { qualidade: 'Good (Cascade)', sub: 'Local Override' }
  else statusBkcal = { qualidade: 'Good (Cascade)', sub: 'Not Invited (AO não aceita cascata)' }

  // ---- PID ----
  let pid: EstadoBloco
  if (!c.rbPosicionador) pid = { alvo: c.alvoPID, atual: 'OOS', motivo: 'O RB do posicionador está em OOS: PID e AO param juntos.' }
  else if (c.alvoPID === 'OOS') pid = { alvo: c.alvoPID, atual: 'OOS', motivo: 'Target em OOS.' }
  else if (ao.atual === 'OOS') pid = { alvo: c.alvoPID, atual: 'IMan', motivo: 'A AO está em OOS: BKCAL_IN Bad, o PID acompanha e espera.' }
  else if (c.tracking && c.alvoPID !== 'Man') pid = { alvo: c.alvoPID, atual: 'LO', motivo: 'TRK_IN_D ativo: a saída segue TRK_VAL.' }
  else if (c.alvoPID === 'Man') pid = { alvo: c.alvoPID, atual: 'Man', motivo: 'Operador escreve o OUT do PID.' }
  else if (ao.atual !== 'Cas')
    pid = {
      alvo: c.alvoPID,
      atual: 'IMan',
      motivo: 'A AO não está em Cas: o BKCAL_IN avisa e o PID fica em IMan, acompanhando a posição para não dar solavanco.',
    }
  else if (!inBom)
    pid = {
      alvo: c.alvoPID,
      atual: 'Man',
      motivo: 'IN chegou Bad: o PID não controla com medição ruim e cai para Man, segurando a última saída.',
    }
  else pid = { alvo: c.alvoPID, atual: c.alvoPID === 'Cas' ? 'Auto' : c.alvoPID, motivo: c.alvoPID === 'Cas' ? 'Sem CAS_IN ligado, fica em Auto com SP local.' : 'Controlando: compara IN com SP e manda OUT para a AO.' }

  let statusCasIn: EstadoMalha['statusCasIn']
  if (pid.atual === 'OOS') statusCasIn = { qualidade: 'Bad', sub: 'Out of Service' }
  else if (pid.atual === 'IMan') statusCasIn = { qualidade: 'Good (Cascade)', sub: 'Initialization Acknowledge' }
  else statusCasIn = { qualidade: 'Good (Cascade)', sub: 'Non-specific' }

  let valvula: string
  if (ao.atual === 'OOS') valvula = 'Parada na última posição (AO em OOS). Atenção: ninguém controla.'
  else if (ao.atual === 'LO') valvula = 'Em fault state: vai para FSTATE_VAL ou segura a posição, conforme IO_OPTS.'
  else if (ao.atual === 'Man') valvula = 'Na posição escrita pelo operador.'
  else if (ao.atual === 'Auto') valvula = 'No SP local da AO.'
  else if (pid.atual === 'Man') valvula = 'Segura a última saída do PID.'
  else if (pid.atual === 'LO') valvula = 'Segue o valor de tracking.'
  else valvula = 'Modulando conforme o PID.'

  return { ai, pid, ao, statusIn, statusCasIn, statusBkcal, valvula }
}
