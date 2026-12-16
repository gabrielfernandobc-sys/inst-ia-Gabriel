<script lang="ts" module>
  // Lição: erros comuns com comunicador, cada um com a cena animada do que acontece e como fazer certo.
  // ERROS é exportado para as perguntas geradas do "Verifique o que entendeu".
  import { bloco, equipamento, mudarModo } from '../../../lib/comunicadores/ff'
  import type { Aparelho } from '../../../lib/comunicadores/ligacao'
  import type { Simulacao } from '../../../lib/comunicadores/simulacao.svelte'

  export interface Erro {
    id: string
    titulo: string
    tipo: 'ligacao' | 'operacao' | 'ff' | 'seguranca'
    perigo?: boolean
    aparelho?: Aparelho
    cena?: (s: Simulacao) => void
    acontece: string
    certo: string
  }

  export const ERROS: Erro[] = [
    {
      id: 'fonte',
      titulo: 'Garras nos bornes da fonte',
      tipo: 'ligacao',
      aparelho: '475',
      cena: (s) => {
        s.ponto = 'fonte'
      },
      acontece: 'A fonte tem impedância quase zero para o sinal HART: o comunicador vê praticamente 0 mV e diz que não achou o equipamento.',
      certo: 'Ligue nos bornes do transmissor ou sobre o resistor de 250 Ω, onde há resistência entre as garras e a fonte.',
    },
    {
      id: 'sem-resistor',
      titulo: 'Fonte de bancada sem resistor',
      tipo: 'ligacao',
      aparelho: '475',
      cena: (s) => {
        s.trocarCenario('bancada')
      },
      acontece: 'Com a fonte ligada direto no transmissor, a malha tem 0 Ω. O transmissor funciona, mas o HART não aparece em lugar nenhum.',
      certo: 'Coloque um resistor de 250 Ω em série (o 475 tem um no kit) ou, no Trex, use HART + pwr ou o resistor interno em série.',
    },
    {
      id: 'serie',
      titulo: 'Comunicador em série, abrindo a malha',
      tipo: 'ligacao',
      perigo: true,
      aparelho: '475',
      cena: (s) => {
        s.ponto = 'serie'
      },
      acontece:
        'Os bornes HART não passam corrente contínua: a malha abre, o transmissor apaga e o SDCD vê falha (BAD, abaixo de 3,6 mA). Pode disparar alarme ou intertravamento.',
      certo: 'Comunicador sempre em paralelo. Série só com os bornes de mA (para medir corrente) ou no Trex com o resistor interno ligado.',
    },
    {
      id: 'ma',
      titulo: 'Bornes de mA em paralelo com a malha',
      tipo: 'ligacao',
      perigo: true,
      aparelho: 'trex',
      cena: (s) => {
        s.borne = 'ma'
      },
      acontece: 'O amperímetro tem resistência quase zero: em paralelo vira um curto. A corrente dispara, o fusível pode queimar e a medição some do SDCD.',
      certo: 'Para medir corrente, abra a malha e ligue os bornes de mA em série. Para conversar, use os bornes HART em paralelo.',
    },
    {
      id: 'hart-pwr',
      titulo: 'HART + pwr numa malha já energizada',
      tipo: 'ligacao',
      perigo: true,
      aparelho: 'trex',
      cena: (s) => {
        s.borne = 'hart-pwr'
      },
      acontece: 'Ficam duas fontes na mesma malha. O manual do comunicador manda não somar alimentação externa à que ele fornece.',
      certo: 'HART + pwr só para transmissor desligado da malha (bancada). Na malha energizada, use os bornes HART.',
    },
    {
      id: 'borne-ff',
      titulo: 'Borne errado: FF num transmissor HART',
      tipo: 'ligacao',
      aparelho: '475',
      cena: (s) => {
        s.borne = 'ff'
      },
      acontece: 'Os bornes FF só falam Foundation Fieldbus. O comunicador não acha nada.',
      certo: 'Confira o protocolo na placa do transmissor e use o borne HART (garra vermelha no HART, preta no comum).',
    },
    {
      id: 'automatico',
      titulo: 'Mexer na saída com a malha em automático',
      tipo: 'operacao',
      perigo: true,
      aparelho: '475',
      cena: (s) => {
        s.conexao = 'hart'
        s.hart.correnteFixa = 20
      },
      acontece:
        'Teste de malha, trim do D/A ou mudança de range mexem na corrente. O SDCD acha que o processo mudou: aqui ele lê 250 kPa com o processo em 100 kPa, e o controle reage.',
      certo: 'Combine com a operação, ponha a malha em manual (ou bypass do intertravamento com autorização) e respeite o aviso "Loop should be removed from automatic control".',
    },
    {
      id: 'zero-pressao',
      titulo: 'Zero trim com pressão aplicada',
      tipo: 'operacao',
      aparelho: '475',
      cena: (s) => {
        s.conexao = 'hart'
        s.hart.sensorZeroKpa = -58
      },
      acontece:
        'Se a tomada não foi isolada e ventilada, o transmissor "zera" a pressão do processo. Aqui o zero foi feito com 58 kPa aplicados: ele passa a ler 58 kPa a menos.',
      certo: 'Isole, ventile (ou equalize no manifold) e só então faça o zero trim. Re-range não é calibração: para corrigir o sensor, use trim.',
    },
    {
      id: 'send',
      titulo: 'Esquecer o SEND',
      tipo: 'operacao',
      acontece:
        'No 475, o valor alterado fica em amarelo com asterisco até você tocar SEND. Se sair sem enviar, o transmissor continua com o valor antigo.',
      certo: 'Depois de editar, toque SEND e confirme. No Trex, use o botão Enviar que aparece na barra de baixo.',
    },
    {
      id: 'ff-oos',
      titulo: 'FF: bloco esquecido em OOS',
      tipo: 'ff',
      perigo: true,
      aparelho: '475',
      cena: (s) => {
        s.trocarCenario('ff')
        s.borne = 'ff'
        s.conexao = 'ff'
        const pt = equipamento(s.seg, 'PT-201')
        mudarModo(pt, bloco(pt, 'tb'), 'OOS')
      },
      acontece: 'Depois da calibração o TB ficou em OOS: o AI publica status Bad, o PID do posicionador vai para Man e a malha fica sem controle.',
      certo: 'Ao terminar, volte cada bloco para o modo normal (MODE_BLK › TARGET) e confira o ACTUAL e o status Good no SDCD.',
    },
    {
      id: 'ff-pwr',
      titulo: 'FF: alimentar um segmento já energizado',
      tipo: 'ff',
      perigo: true,
      aparelho: 'trex',
      cena: (s) => {
        s.trocarCenario('ff')
        s.borne = 'ff-pwr'
      },
      acontece: 'FF pwr serve para alimentar um equipamento sozinho. Num segmento com fonte e terminadores, pode derrubar a comunicação de todos os equipamentos.',
      certo: 'No segmento energizado, use só os bornes FF, em paralelo, sem acrescentar terminador.',
    },
    {
      id: 'area',
      titulo: 'Comunicador comum em área classificada',
      tipo: 'seguranca',
      perigo: true,
      acontece: 'Um aparelho sem certificação pode ser fonte de ignição. Abrir tampa à prova de explosão energizada também é proibido sem liberação.',
      certo: 'Use comunicador com certificação compatível com a área (versão intrinsecamente segura), siga a permissão de trabalho e, se precisar, ligue pelos bornes no painel, em área segura.',
    },
  ]
</script>

<script lang="ts">
  import CenaErro from '../CenaErro.svelte'

  const TIPOS = { ligacao: 'Ligação', operacao: 'Operação', ff: 'Fieldbus', seguranca: 'Segurança' }
  let aberto = $state<string | null>('fonte')
</script>

<p>
  Os erros abaixo aparecem com frequência em campo e em oficina. Abra cada um para ver a cena do que acontece e como fazer do jeito
  certo. Depois, tente reproduzir (e corrigir) nos simuladores do 475 e do Trex.
</p>

<div class="lista">
  {#each ERROS as e (e.id)}
    <section class="cartao erro" class:perigo={e.perigo}>
      <button class="cab" aria-expanded={aberto === e.id} onclick={() => (aberto = aberto === e.id ? null : e.id)}>
        <span class="tipo">{TIPOS[e.tipo]}</span>
        <strong>{e.perigo ? '⚠ ' : ''}{e.titulo}</strong>
        <span class="seta" aria-hidden="true">{aberto === e.id ? '−' : '+'}</span>
      </button>
      {#if aberto === e.id}
        <div class="corpo">
          {#if e.cena && e.aparelho}
            {#key e.id}<CenaErro aparelho={e.aparelho} configurar={e.cena} />{/key}
          {:else if e.id === 'send'}
            <div class="mock">
              <div class="mock-tit">Basic setup › Range values</div>
              <div class="mock-l"><span>1 PV LRV</span><span>0.00 kPa</span></div>
              <div class="mock-l"><span>2 PV URV</span><span class="pend">200.00 kPa*</span></div>
              <div class="mock-sk"><span>HELP</span><span class="send">SEND</span><span>HOME</span><span>BACK</span></div>
            </div>
          {/if}
          <p><strong>O que acontece:</strong> {e.acontece}</p>
          <p><strong>Como fazer certo:</strong> {e.certo}</p>
        </div>
      {/if}
    </section>
  {/each}
</div>

<style>
  .lista {
    display: grid;
    gap: 0.5rem;
    margin: 1rem 0;
  }
  .erro {
    padding: 0;
    overflow: hidden;
    border-left: 4px solid var(--destaque);
  }
  .erro.perigo {
    border-left-color: var(--perigo);
  }
  .cab {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    width: 100%;
    padding: 0.8rem 1rem;
    border: 0;
    background: none;
    color: var(--texto);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .cab strong {
    flex: 1;
  }
  .tipo {
    flex: none;
    padding: 0.1rem 0.5rem;
    border-radius: 99px;
    background: var(--superficie-2);
    color: var(--texto-2);
    font-size: 0.72rem;
    font-weight: 700;
  }
  .seta {
    color: var(--destaque);
    font-size: 1.3rem;
    line-height: 1;
  }
  .corpo {
    display: grid;
    gap: 0.5rem;
    padding: 0 1rem 1rem;
  }
  .corpo p {
    margin: 0;
    color: var(--texto-2);
  }
  .corpo strong {
    color: var(--texto);
  }
  .mock {
    max-width: 300px;
    margin: 0 auto;
    border-radius: 6px;
    overflow: hidden;
    background: #e8edf2;
    color: #10202f;
    font: 13px var(--fonte);
  }
  .mock-tit {
    padding: 0.3rem 0.5rem;
    background: #1d4f8f;
    color: #fff;
    font-weight: 600;
  }
  .mock-l {
    display: flex;
    justify-content: space-between;
    padding: 0.35rem 0.5rem;
    font-family: var(--fonte-mono);
  }
  .pend {
    padding: 0 0.2rem;
    background: #ffe46b;
  }
  .mock-sk {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2px;
    padding: 3px;
    background: #9fb0c3;
    font: 700 11px var(--fonte);
    text-align: center;
  }
  .mock-sk span {
    padding: 0.3rem 0;
    background: #eef2f6;
  }
  .mock-sk .send {
    background: #f2c94c;
  }
</style>
