<script lang="ts">
  // Explorador de modos e status: escolha o target de AI, PID e AO, provoque falhas e veja
  // o modo atual (Actual) de cada bloco, o status em cada ligação e o que a válvula faz.
  import type { Modo } from '../../lib/fieldbus/blocos'
  import { caminhoLigacao, geometria } from '../../lib/fieldbus/desenho'
  import { avaliarMalha, CENARIO_PADRAO, type CenarioMalha, type Qualidade } from '../../lib/fieldbus/modos'
  import BlocoFF from './BlocoFF.svelte'

  let c = $state<CenarioMalha>({ ...CENARIO_PADRAO })
  const e = $derived(avaliarMalha(c))

  const ai = geometria('ai', 14, 64, 84)
  const pid = geometria('pid', 150, 34, 96, ['IN', 'BKCAL_IN'], ['OUT'])
  const ao = geometria('ao', 280, 64, 104, ['CAS_IN'], ['OUT', 'BKCAL_OUT'])

  const cor = (q: Qualidade) => (q === 'Bad' ? 'var(--perigo)' : q === 'Uncertain' ? 'var(--destaque)' : 'var(--ok)')
  const ALVOS: { bloco: 'alvoAI' | 'alvoPID' | 'alvoAO'; nome: string; modos: Modo[] }[] = [
    { bloco: 'alvoAI', nome: 'AI (FT-103)', modos: ['OOS', 'Man', 'Auto'] },
    { bloco: 'alvoPID', nome: 'PID (FV-104)', modos: ['OOS', 'Man', 'Auto'] },
    { bloco: 'alvoAO', nome: 'AO (FV-104)', modos: ['OOS', 'Man', 'Auto', 'Cas'] },
  ]
  const FALHAS: { campo: keyof CenarioMalha; nome: string; invertido?: boolean }[] = [
    { campo: 'sensorFalhou', nome: 'Sensor do FT-103 aberto' },
    { campo: 'transmissorSemComunicacao', nome: 'FT-103 fora da live list' },
    { campo: 'rbTransmissor', nome: 'RB do FT-103 em OOS', invertido: true },
    { campo: 'rbPosicionador', nome: 'RB do FV-104 em OOS', invertido: true },
    { campo: 'tracking', nome: 'Tracking do PID (TRK_IN_D)' },
  ]
  const ativa = (f: (typeof FALHAS)[number]) => (f.invertido ? !c[f.campo] : !!c[f.campo])
  function alternar(f: (typeof FALHAS)[number]) {
    ;(c[f.campo] as boolean) = !c[f.campo]
  }
  const curto = (q: Qualidade) => (q === 'Bad' ? 'Bad' : q === 'Uncertain' ? 'Unc.' : q === 'Good (Cascade)' ? 'GC' : 'GNC')
</script>

<div class="explorador">
  <svg viewBox="0 0 400 176" role="img" aria-label="AI em {e.ai.atual}, PID em {e.pid.atual}, AO em {e.ao.atual}">
    <rect class="equip" x="4" y="14" width="104" height="128" rx="8" />
    <text class="titulo" x="12" y="30">FT-103</text>
    <rect class="equip" x="132" y="14" width="264" height="128" rx="8" />
    <text class="titulo" x="140" y="30">FV-104</text>

    <path class="lig" style:stroke={cor(e.statusIn.qualidade)} d={caminhoLigacao(ai.saida('OUT'), pid.entrada('IN'), -8)} />
    <text class="st" x="124" y={pid.entrada('IN')[1] - 5} style:fill={cor(e.statusIn.qualidade)}>{curto(e.statusIn.qualidade)}</text>
    <path class="lig" style:stroke={cor(e.statusCasIn.qualidade)} d={caminhoLigacao(pid.saida('OUT'), ao.entrada('CAS_IN'))} />
    <text class="st" x="252" y={pid.saida('OUT')[1] - 6} style:fill={cor(e.statusCasIn.qualidade)}>{curto(e.statusCasIn.qualidade)}</text>
    <path class="lig volta" style:stroke={cor(e.statusBkcal.qualidade)} d="M{ao.saida('BKCAL_OUT')[0]} {ao.saida('BKCAL_OUT')[1]} h8 V132 H{pid.x - 10} V{pid.entrada('BKCAL_IN')[1]} H{pid.x}" />
    <text class="st" x="270" y="128" style:fill={cor(e.statusBkcal.qualidade)}>BKCAL {curto(e.statusBkcal.qualidade)}</text>

    <BlocoFF id="ai" x={ai.x} y={ai.y} largura={ai.largura} modo={e.ai.atual} falha={e.statusIn.qualidade === 'Bad'} />
    <BlocoFF id="pid" x={pid.x} y={pid.y} largura={pid.largura} entradas={pid.entradas} saidas={pid.saidas} modo={e.pid.atual} falha={e.pid.atual === 'OOS'} />
    <BlocoFF id="ao" x={ao.x} y={ao.y} largura={ao.largura} entradas={ao.entradas} saidas={ao.saidas} modo={e.ao.atual} falha={e.ao.atual === 'OOS' || e.ao.atual === 'LO'} />

    <text class="leg" x="6" y="162">GC = Good (Cascade) · GNC = Good (Non-Cascade) · status na ligação</text>
  </svg>

  <div class="painel">
    <div class="grupo">
      <h4>Target (o que o operador pediu)</h4>
      {#each ALVOS as a (a.bloco)}
        <div class="linha">
          <span>{a.nome}</span>
          <div class="opcoes" role="group" aria-label="Target do {a.nome}">
            {#each a.modos as m (m)}
              <button aria-pressed={c[a.bloco] === m} onclick={() => (c[a.bloco] = m)}>{m}</button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
    <div class="grupo">
      <h4>Provoque uma falha</h4>
      <div class="opcoes">
        {#each FALHAS as f (f.campo)}
          <button aria-pressed={ativa(f)} onclick={() => alternar(f)}>{f.nome}</button>
        {/each}
      </div>
      <button class="limpar" onclick={() => (c = { ...CENARIO_PADRAO })}>Voltar ao normal</button>
    </div>
  </div>

  <ul class="estado" aria-live="polite">
    <li><strong>AI</strong> target {e.ai.alvo} → atual <strong>{e.ai.atual}</strong>. {e.ai.motivo}</li>
    <li><strong>PID.IN</strong> chega {e.statusIn.qualidade} ({e.statusIn.sub}).</li>
    <li><strong>PID</strong> target {e.pid.alvo} → atual <strong>{e.pid.atual}</strong>. {e.pid.motivo}</li>
    <li><strong>AO</strong> target {e.ao.alvo} → atual <strong>{e.ao.atual}</strong>. {e.ao.motivo}</li>
    <li class="valv"><strong>Válvula:</strong> {e.valvula}</li>
  </ul>
</div>

<style>
  .explorador {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    display: grid;
    gap: 0.7rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .equip {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1.4;
    stroke-dasharray: 6 4;
  }
  .titulo {
    font: 700 10.5px var(--fonte);
    fill: var(--texto);
  }
  .lig {
    fill: none;
    stroke-width: 2.4;
    transition: stroke 0.3s;
  }
  .lig.volta {
    stroke-dasharray: 3 3;
  }
  .st {
    font: 700 9px var(--fonte-mono);
  }
  .leg {
    font: 8.5px var(--fonte);
    fill: var(--texto-2);
  }
  .painel {
    display: grid;
    gap: 0.8rem;
  }
  .grupo h4 {
    margin: 0 0 0.4rem;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem 0.6rem;
    margin-bottom: 0.4rem;
  }
  .linha > span {
    min-width: 7.5rem;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .opcoes button {
    font-size: 0.84rem;
  }
  .limpar {
    margin-top: 0.5rem;
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--borda);
    border-radius: 8px;
    background: transparent;
    color: var(--texto-2);
    font: inherit;
    font-size: 0.84rem;
    cursor: pointer;
  }
  .estado {
    margin: 0;
    padding: 0.7rem 0.9rem 0.7rem 1.8rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie-2);
    font-size: 0.88rem;
    display: grid;
    gap: 0.3rem;
  }
  .estado li {
    line-height: 1.45;
  }
  .valv {
    list-style: none;
    margin-left: -0.9rem;
    margin-top: 0.2rem;
  }
</style>
