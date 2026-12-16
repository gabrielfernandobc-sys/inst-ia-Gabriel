<script lang="ts">
  // Lição: o sinal HART (FSK 1200/2200 Hz, ±0,5 mA) andando por cima da corrente 4–20 mA.
  import Destaque from '../../aula/Destaque.svelte'
  import { usarRelogio } from '../../../lib/calculos/relogio.svelte'

  const relogio = usarRelogio()
  let ma = $state(12)
  let filtro = $state(false)
  let ampliar = $state(true)

  // Bits que o transmissor está respondendo (sequência fixa que rola na tela)
  const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1]
  const LARG_BIT = 46 // px por bit no gráfico
  const X0 = 44
  const X1 = 412
  const yDe = (v: number) => 160 - (v / 24) * 140

  const onda = $derived.by(() => {
    const desl = (relogio.s * 40) % (BITS.length * LARG_BIT)
    const amp = (ampliar ? 3 : 0.5) // mA no gráfico (ampliado para enxergar)
    const pts: string[] = []
    let fase = 0
    for (let x = X0; x <= X1; x += 1.5) {
      const pos = x - X0 + desl
      const bit = BITS[Math.floor(pos / LARG_BIT) % BITS.length]
      const ciclosPorBit = bit ? 1 : 2200 / 1200
      fase += ((2 * Math.PI * ciclosPorBit) / LARG_BIT) * 1.5
      const v = ma + (filtro ? 0 : amp * Math.sin(fase))
      pts.push(`${x.toFixed(1)},${yDe(v).toFixed(1)}`)
    }
    return { pts: pts.join(' '), desl }
  })
  const rotulosBits = $derived.by(() => {
    const desl = onda.desl
    const r: { x: number; b: number }[] = []
    const primeiro = Math.floor(desl / LARG_BIT)
    for (let i = primeiro; i < primeiro + 10; i++) {
      const x = X0 + i * LARG_BIT - desl + LARG_BIT / 2
      if (x > X0 && x < X1) r.push({ x, b: BITS[i % BITS.length] })
    }
    return r
  })
</script>

<p>
  O HART põe uma conversa digital <strong>por cima</strong> da corrente 4–20 mA, sem atrapalhar a medição. O transmissor continua
  mandando a corrente analógica, e o comunicador e o transmissor trocam dados variando essa corrente em ±0,5 mA, rápido demais para
  o SDCD perceber.
</p>

<figure class="figura cartao">
  <svg viewBox="0 0 420 200" role="img" aria-label="Corrente da malha em {ma} mA com o sinal HART por cima">
    {#each [4, 8, 12, 16, 20] as v (v)}
      <line x1={X0} x2={X1} y1={yDe(v)} y2={yDe(v)} class="grade" />
      <text x={X0 - 6} y={yDe(v) + 3} class="eixo" text-anchor="end">{v}</text>
    {/each}
    <text x="8" y="14" class="eixo">mA</text>
    <line x1={X0} x2={X1} y1={yDe(ma)} y2={yDe(ma)} class="media" />
    <polyline points={onda.pts} class="onda" />
    {#if !filtro}
      {#each rotulosBits as b (b.x)}
        <text x={b.x} y={yDe(ma) - (ampliar ? 26 : 12)} class="bit" class:um={b.b === 1} text-anchor="middle">{b.b}</text>
      {/each}
    {/if}
    <text x={X1} y="192" class="eixo" text-anchor="end">
      {filtro ? 'O SDCD lê só a média: ' : 'Média do sinal = '}{ma.toLocaleString('pt-BR')} mA
    </text>
  </svg>
  <figcaption>
    Bit 1 = 1200 Hz (um ciclo por bit) · bit 0 = 2200 Hz (quase dois ciclos por bit). {ampliar ? 'A onda está ampliada 6 vezes para dar para ver.' : 'Em escala real: ±0,5 mA.'}
  </figcaption>
</figure>

<div class="controles cartao">
  <label class="controle-faixa">
    <span>Corrente analógica: <strong>{ma.toLocaleString('pt-BR')} mA</strong></span>
    <input type="range" min="4" max="20" step="0.5" bind:value={ma} />
  </label>
  <div class="opcoes">
    <button aria-pressed={!filtro} onclick={() => (filtro = false)}>O que passa no fio</button>
    <button aria-pressed={filtro} onclick={() => (filtro = true)}>O que o SDCD lê</button>
    <button aria-pressed={ampliar} onclick={() => (ampliar = !ampliar)}>Ampliar a onda</button>
  </div>
</div>

<h2>O que vale guardar</h2>
<ul class="fatos">
  <li><strong>FSK (padrão Bell 202):</strong> 1200 Hz é o bit 1 e 2200 Hz é o bit 0, a 1200 bit/s.</li>
  <li><strong>Média zero:</strong> o seno sobe e desce o mesmo tanto, então a média da corrente não muda e a leitura analógica fica intacta.</li>
  <li><strong>Mestre e escravo:</strong> o transmissor só fala quando perguntado. Podem existir dois mestres: o primário (SDCD ou multiplexador HART) e o secundário (o comunicador de mão).</li>
  <li><strong>Endereço 0:</strong> numa malha 4–20 mA comum o transmissor fica no endereço 0 e é lá que o comunicador procura.</li>
  <li><strong>O comunicador lê tensão:</strong> os ±0,5 mA só viram sinal legível passando por uma resistência. É por isso que a malha precisa de pelo menos 230 Ω (normalmente 250 Ω).</li>
</ul>

<Destaque tipo="campo" titulo="Por que isso importa na hora de ligar">
  <p>
    O comunicador não mede a corrente: ele mede a <strong>tensão</strong> que o sinal HART cria em cima da resistência da malha. Sem
    resistência entre o comunicador e a fonte, não há tensão para ler. As próximas lições mostram onde ligar e quando colocar o resistor.
  </p>
</Destaque>

<style>
  .figura {
    margin: 1rem 0;
  }
  .figura svg {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    margin-top: 0.4rem;
    color: var(--texto-2);
    font-size: 0.85rem;
    text-align: center;
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo {
    fill: var(--texto-2);
    font: 10px var(--fonte);
  }
  .media {
    stroke: var(--texto-2);
    stroke-dasharray: 5 4;
  }
  .onda {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .bit {
    fill: var(--fluido);
    font: 700 11px var(--fonte-mono);
  }
  .bit.um {
    fill: var(--ok);
  }
  @media (max-width: 520px) {
    .eixo {
      font-size: 14px;
    }
    .bit {
      font-size: 15px;
    }
  }
  .controles {
    display: grid;
    gap: 0.75rem;
  }
  .fatos {
    padding-left: 1.2rem;
    color: var(--texto-2);
  }
  .fatos li {
    margin-bottom: 0.4rem;
  }
  .fatos strong {
    color: var(--texto);
  }
  h2 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1.15rem;
  }
</style>
