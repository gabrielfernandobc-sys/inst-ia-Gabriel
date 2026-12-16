<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import BancadaDiagnostico from '../BancadaDiagnostico.svelte'

  /** Caso da bancada aberto por link (#/fieldbus/diagnostico/<caso>). */
  let { caso }: { caso?: string } = $props()
  let bancada = $state<HTMLElement>()
  $effect(() => {
    // veio de um atalho "Ver na bancada": rola até ela depois que a troca de rota levou a página ao topo
    if (!caso || !bancada) return
    const alvo = bancada
    const id = requestAnimationFrame(() => alvo.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(id)
  })

  const ROTEIRO = [
    { titulo: 'Live list', texto: 'Quem sumiu? Se foi um só, o problema está no spur ou no equipamento. Se foram todos, está no tronco, no condicionador ou no host.' },
    { titulo: 'Tensão DC', texto: 'Meça nos bornes do equipamento mais distante, com o segmento em carga: precisa de 9 a 32 V. Compare com o projeto.' },
    { titulo: 'Sinal', texto: 'Compare o sinal de cada equipamento com o comissionamento. Todos mudaram juntos? É terminação. Só um? É o equipamento ou o spur dele.' },
    { titulo: 'Ruído e jitter', texto: 'Medidos entre as mensagens. Ruído alto com sinal normal aponta para blindagem e cabos de força.' },
    { titulo: 'Retransmissões', texto: 'Estatísticas do host ou do testador. Subindo com o tempo = mensagens corrompidas.' },
    { titulo: 'Teste a frio', texto: 'Segmento desligado e equipamentos desconectados: isolação entre condutores, blindagem e terra.' },
    { titulo: 'Blocos', texto: 'Actual diferente do Target, BLOCK_ERR e status das entradas. Muitas “falhas de rede” são configuração.' },
  ]

  const CONFIG = [
    { sintoma: 'Todos os blocos do equipamento em OOS', causa: 'Resource Block em OOS', acao: 'Coloque o RB em Auto (verifique por que estava em OOS: download incompleto, restart).' },
    { sintoma: 'AI com BLOCK_ERR “Block Configuration Error”', causa: 'CHANNEL errado ou 0, L_TYPE incoerente com as escalas, unidade da XD_SCALE diferente do TB', acao: 'Corrija com a AI em OOS e volte para Auto.' },
    { sintoma: 'PID parado em IMan', causa: 'AO fora de Cas (target errado, AO em OOS ou LO)', acao: 'Veja o modo da AO e a ligação BKCAL_OUT → BKCAL_IN.' },
    { sintoma: 'AO não vai para Cas', causa: 'CAS_IN sem ligação ou com status Bad (PID parado, publicação fora da agenda)', acao: 'Confira a ligação, o modo do PID e se a agenda foi baixada.' },
    { sintoma: 'Status Bad: No Communication', causa: 'Publicador fora da live list ou publicação não agendada', acao: 'Verifique a camada física do publicador e refaça o download da agenda.' },
    { sintoma: 'Valor com status Uncertain', causa: 'Sensor fora da faixa, valor de substituição ou TB em calibração', acao: 'Veja XD_ERROR no TB e a faixa do sensor.' },
    { sintoma: 'Host não reconhece o equipamento', causa: 'DD / DEV_REV não instalada no host', acao: 'Instale a DD da revisão do equipamento (MANUFAC_ID, DEV_TYPE, DEV_REV).' },
    { sintoma: 'Equipamento aparece em 0xF8–0xFB', causa: 'Não comissionado (endereço padrão)', acao: 'Atribua PD tag e endereço permanente pelo host.' },
    { sintoma: 'Válvula foi para posição de falha sozinha', causa: 'Fault state: CAS_IN Bad por mais que FSTATE_TIME, ou SET_FSTATE no RB', acao: 'Ache a causa da perda de comunicação; limpe com CLR_FSTATE se necessário.' },
    { sintoma: 'Malha lenta ou alarmes atrasados', causa: 'Macrociclo curto demais ou muitas publicações no segmento', acao: 'Revise a agenda, mova PID para o posicionador, divida o segmento.' },
  ]
</script>

<div class="prosa">
  <p>
    Diagnosticar fieldbus é medir as coisas certas na ordem certa. A rede tem duas camadas de problema: a
    <strong>física</strong> (tensão, sinal, ruído, terminação, aterramento) e a de <strong>configuração</strong>
    (blocos, modos, ligações, agenda). Comece sempre pela pergunta: caiu um equipamento ou caiu o segmento?
  </p>
  <h2>Roteiro de diagnóstico</h2>
</div>
<ol class="roteiro">
  {#each ROTEIRO as r (r.titulo)}
    <li><strong>{r.titulo}.</strong> {r.texto}</li>
  {/each}
</ol>

<div class="prosa"><h2>Valores de referência</h2></div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Medição</th><th>Bom</th><th>Atenção</th><th>Ruim</th></tr></thead>
    <tbody>
      <tr><td><strong>Tensão DC</strong> (nos bornes)</td><td>11 a 32 V</td><td>9 a 11 V (sem folga)</td><td>&lt; 9 V</td></tr>
      <tr><td><strong>Sinal</strong> (pico a pico)</td><td>350 a 700 mV</td><td>150 a 350 mV (terminador a mais?) · ≥ 800 mV (terminador faltando?)</td><td>&lt; 150 mV</td></tr>
      <tr><td><strong>Ruído</strong> (pico a pico)</td><td>até 25 mV excelente · 25 a 50 mV ok</td><td>50 a 100 mV</td><td>≥ 100 mV</td></tr>
      <tr><td><strong>Jitter</strong></td><td>baixo e estável</td><td>subindo com o tempo</td><td>alto (meio bit = 16 µs)</td></tr>
      <tr><td><strong>Retransmissões</strong></td><td>nenhuma</td><td>poucas</td><td>crescendo</td></tr>
      <tr><td><strong>Teste a frio</strong></td><td colspan="3">(+)–(−) &gt; 50 kΩ subindo · condutor–blindagem &gt; 20 MΩ · blindagem–terra &gt; 20 MΩ (com o ponto de aterramento solto)</td></tr>
    </tbody>
  </table>
</div>
<div class="prosa">
  <p class="obs">
    Faixas usadas em comissionamento com testadores de fieldbus. Os limites exatos de jitter e desbalanço variam
    com o fabricante do módulo de diagnóstico: use as faixas do seu equipamento e, principalmente, compare com a
    linha de base do comissionamento.
  </p>
</div>

<div class="ancora" bind:this={bancada}>
  <Figura legenda="Bancada de diagnóstico. Escolha a rede (com device couplers ou com barreira Ex). No desafio, leia as medições e escolha o defeito; no modo simular, veja como cada defeito aparece.">
    <BancadaDiagnostico inicial={caso} />
  </Figura>
</div>
<div class="prosa">
  <p class="obs">
    Não sabe por onde começar? O <a href={link('fieldbus/problemas')}>assistente de problemas típicos</a> leva do
    sintoma à causa provável. Aterramento e blindagem têm seção própria:
    <a href={link('fieldbus/aterramento')}>Aterramento</a>.
  </p>
</div>

<div class="prosa"><h2>Erros de configuração e de blocos</h2></div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Sintoma</th><th>Causa provável</th><th>O que fazer</th></tr></thead>
    <tbody>
      {#each CONFIG as c (c.sintoma)}
        <tr><td><strong>{c.sintoma}</strong></td><td>{c.causa}</td><td>{c.acao}</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="prosa">
  <h2>Ferramentas</h2>
  <ul>
    <li><strong>Multímetro</strong>: tensão DC nos bornes e teste a frio. Não mostra sinal nem ruído.</li>
    <li><strong>Testador de fieldbus portátil</strong>: tensão, sinal por endereço, ruído, live list e retransmissões, ligado em qualquer ponto do segmento.</li>
    <li><strong>Módulo de diagnóstico avançado</strong> no condicionador: monitora tudo isso o tempo todo e alarma no host.</li>
    <li><strong>Diagnóstico do host</strong>: live list, estatísticas de comunicação, modos e BLOCK_ERR de todos os blocos.</li>
    <li><strong>Osciloscópio</strong>: só com entrada diferencial ou isolada. A ponta de prova aterrada liga um dos condutores à terra e cria o defeito que você quer achar.</li>
  </ul>
</div>

<Destaque tipo="atencao" titulo="Antes de medir">
  <p>
    Em área classificada, use instrumento certificado e permissão de trabalho. Em segmento intrinsecamente seguro,
    só equipamento aprovado para o conceito usado (FISCO/Entity). E combine com a operação: abrir um terminador ou
    desligar um spur pode derrubar malhas em controle.
  </p>
</Destaque>

<Destaque tipo="dica" titulo="Guarde a linha de base">
  <p>
    No comissionamento, registre tensão, sinal de cada equipamento, ruído e retransmissões. Meses depois, a
    comparação com esses números mostra o defeito muito antes de a malha cair.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.diagnostico} geradores={GERADORES.diagnostico} grupo="fieldbus" id="diagnostico" />

<style>
  .roteiro {
    max-width: 72ch;
    display: grid;
    gap: 0.4rem;
    padding-left: 1.4rem;
  }
  .obs {
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .ancora {
    scroll-margin-top: 4.5rem;
  }
</style>
