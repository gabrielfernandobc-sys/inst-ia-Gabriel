<script lang="ts">
  // Terminadores e condicionador: escolha quantos terminadores e o tipo de alimentação
  // e veja o sinal no osciloscópio (amplitude, reflexões) e a leitura em mV p-p.
  import { fmt } from '../../lib/fieldbus/anim'
  import { classificarSinal } from '../../lib/fieldbus/diagnostico'
  import { amplitudeSinal } from '../../lib/fieldbus/segmento'
  import Osciloscopio from './Osciloscopio.svelte'

  let terminadores = $state(2)
  let condicionador = $state(true)

  const amplitude = $derived(amplitudeSinal(terminadores, condicionador))
  const reflexao = $derived(!condicionador ? 0 : terminadores === 0 ? 0.9 : terminadores === 1 ? 0.55 : terminadores >= 3 ? 0.12 : 0)
  const onda = $derived({ amplitude, reflexao, ruido: 12, jitter: terminadores === 2 ? 0.2 : terminadores === 0 ? 2.5 : 1 })
  const cls = $derived(classificarSinal(amplitude))
  const impedancia = $derived(terminadores === 0 ? 'sem carga (só os equipamentos)' : `${fmt(100 / terminadores, 0)} Ω`)

  const explicacao = $derived.by(() => {
    if (!condicionador)
      return 'Fonte comum: a impedância dela é quase zero para o sinal. A variação de corrente do equipamento não vira tensão e ninguém se entende, mesmo com 24 V nos bornes.'
    if (terminadores === 0) return 'Sem terminadores o sinal fica enorme e “toca” (reflexões) a cada transição. Erros de bit o tempo todo.'
    if (terminadores === 1) return 'Com um só, a carga é 100 Ω: o sinal dobra e aparecem reflexões depois das transições. Comunicação intermitente.'
    if (terminadores === 2) return 'Correto: 100 Ω em cada ponta, 50 Ω no total. Sinal limpo, perto de 600 mV p-p.'
    return 'Três terminadores dão ~33 Ω: o sinal cai para 2/3. Ainda pode funcionar, mas sobra pouca folga contra ruído.'
  })

  // desenho do tronco com os terminadores
  const posicoes = [30, 290, 160]
</script>

<div class="term-cena">
  <div class="controles">
    <div>
      <span class="rotulo">Terminadores no tronco</span>
      <div class="opcoes" role="group" aria-label="Número de terminadores">
        {#each [0, 1, 2, 3] as n (n)}
          <button aria-pressed={terminadores === n} onclick={() => (terminadores = n)}>{n}</button>
        {/each}
      </div>
    </div>
    <div>
      <span class="rotulo">Alimentação</span>
      <div class="opcoes" role="group" aria-label="Tipo de alimentação">
        <button aria-pressed={condicionador} onclick={() => (condicionador = true)}>Condicionador FF</button>
        <button aria-pressed={!condicionador} onclick={() => (condicionador = false)}>Fonte comum 24 V</button>
      </div>
    </div>
  </div>

  <svg class="tronco-svg" viewBox="0 0 320 54" role="img" aria-label="Tronco com {terminadores} terminadores">
    <rect class="fonte" class:errada={!condicionador} x="2" y="6" width="22" height="22" rx="3" />
    <text class="rot" x="13" y="44">{condicionador ? 'cond.' : 'fonte'}</text>
    <line class="cabo" x1="24" y1="17" x2="318" y2="17" />
    {#each [70, 120, 200, 250] as x (x)}
      <line class="spur" x1={x} y1="17" x2={x} y2="34" />
      <circle class="equip" cx={x} cy="40" r="6" />
    {/each}
    {#each posicoes.slice(0, terminadores) as x, i (i)}
      <g class="t" class:extra={i === 2}>
        <rect x={x - 7} y="2" width="14" height="11" rx="2" />
        <text x={x} y="10.5">T</text>
      </g>
    {/each}
  </svg>

  <Osciloscopio {onda} mvDiv={amplitude > 1400 ? 500 : 250} rotulo="{terminadores} T · {condicionador ? 'condicionador' : 'fonte comum'}" />

  <div class="leituras">
    <div class="leitura {cls.faixa}">
      <span>Sinal</span>
      <strong>{amplitude} mV p-p</strong>
    </div>
    <div class="leitura">
      <span>Carga vista pelo sinal</span>
      <strong>{condicionador ? impedancia : '≈ 0 Ω (fonte)'}</strong>
    </div>
  </div>
  <p class="passo" aria-live="polite">{explicacao}</p>
</div>

<style>
  .term-cena {
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    display: grid;
    gap: 0.7rem;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem 1.4rem;
  }
  .rotulo {
    display: block;
    margin-bottom: 0.3rem;
    font-size: 0.82rem;
    color: var(--texto-2);
    font-weight: 600;
  }
  .tronco-svg {
    width: 100%;
    height: auto;
  }
  .fonte {
    fill: var(--superficie-2);
    stroke: var(--ok);
  }
  .fonte.errada {
    stroke: var(--perigo);
  }
  .cabo {
    stroke: var(--fluido);
    stroke-width: 4;
  }
  .spur {
    stroke: var(--fluido);
    stroke-width: 1.6;
  }
  .equip {
    fill: var(--superficie);
    stroke: var(--texto-2);
  }
  .t rect {
    fill: var(--destaque);
  }
  .t.extra rect {
    fill: var(--perigo);
  }
  .t text {
    font: 700 8px var(--fonte);
    fill: #0f1720;
    text-anchor: middle;
  }
  .rot {
    font: 8px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .leituras {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .leitura {
    display: grid;
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .leitura span {
    font-size: 0.78rem;
    color: var(--texto-2);
  }
  .leitura strong {
    font-family: var(--fonte-mono);
  }
  .leitura.bom {
    border-color: var(--ok);
  }
  .leitura.atencao {
    border-color: var(--destaque);
  }
  .leitura.ruim {
    border-color: var(--perigo);
  }
  .passo {
    margin: 0;
    min-height: 3.9em;
    font-size: 0.92rem;
  }
</style>
