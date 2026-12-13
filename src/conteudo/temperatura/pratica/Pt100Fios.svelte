<script lang="ts">
  // Prática: erro de uma Pt100 ligada a 2, 3 ou 4 fios em função do comprimento e da bitola do cabo.
  const A = 3.9083e-3
  const B = -5.775e-7
  const rPt = (t: number) => 100 * (1 + A * t + B * t * t) // válida de 0 a 850 °C (aproximação abaixo de 0)
  const tDeR = (r: number) => (-A + Math.sqrt(A * A - 4 * B * (1 - r / 100))) / (2 * B)

  let temp = $state(150)
  let fios = $state<2 | 3 | 4>(2)
  let metros = $state(100)
  let secao = $state(1.0)
  let desigual = $state(false)

  const rFio = $derived((0.0175 * metros) / secao) // Ω por condutor, cobre
  const rSensor = $derived(rPt(temp))
  const rLida = $derived.by(() => {
    if (fios === 2) return rSensor + 2 * rFio
    if (fios === 3) {
      const r1 = rFio * (desigual ? 1.1 : 1) // fio de ida diferente (emenda, borne oxidado)
      return rSensor + r1 - rFio
    }
    return rSensor
  })
  const tLida = $derived(tDeR(rLida))
  const erro = $derived(tLida - temp)
  const f = (n: number, c = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<div class="pt">
  <div class="opcoes" role="group" aria-label="Número de fios">
    {#each [2, 3, 4] as n (n)}<button aria-pressed={fios === n} onclick={() => (fios = n as 2 | 3 | 4)}>{n} fios</button>{/each}
  </div>

  <svg viewBox="0 0 440 150" role="img" aria-label="Pt100 ligada ao transmissor com {fios} fios">
    <rect x="20" y="40" width="70" height="70" rx="8" class="sensor" />
    <path d="M35 75 h8 l4 -10 l6 20 l6 -20 l6 20 l4 -10 h8" class="resist" />
    <text x="55" y="128" class="t">Pt100 a {temp} °C</text>
    <text x="55" y="143" class="v">{f(rSensor)} Ω</text>
    {#each Array.from({ length: fios }) as _, i (i)}
      {@const y = 50 + i * (50 / Math.max(1, fios - 1))}
      <line x1="90" y1={y} x2="330" y2={y} class="fio" class:desigual={fios === 3 && desigual && i === 0} />
      <circle r="3" class="corrente"><animateMotion dur="1.6s" begin="{i * 0.2}s" repeatCount="indefinite" path="M90 {y} H330" /></circle>
    {/each}
    <text x="210" y="32" class="t">{metros} m de cabo · {f(secao, 1)} mm² · {f(rFio, 2)} Ω por fio</text>
    <rect x="330" y="35" width="90" height="80" rx="6" class="tx" class:erro={Math.abs(erro) > 0.5} />
    <text x="375" y="62" class="t">transmissor</text>
    <text x="375" y="82" class="v">{f(rLida)} Ω</text>
    <text x="375" y="102" class="v">{f(tLida, 1)} °C</text>
  </svg>

  <div class="controles">
    <label class="controle-faixa"><span>Temperatura real: <strong>{temp} °C</strong></span>
      <input type="range" min="0" max="500" step="5" bind:value={temp} /></label>
    <label class="controle-faixa"><span>Comprimento do cabo: <strong>{metros} m</strong></span>
      <input type="range" min="5" max="500" step="5" bind:value={metros} /></label>
    <div><p class="rot">Seção do condutor</p>
      <div class="opcoes">{#each [0.5, 1.0, 1.5, 2.5] as s (s)}<button aria-pressed={secao === s} onclick={() => (secao = s)}>{f(s, 1)} mm²</button>{/each}</div>
    </div>
    {#if fios === 3}
      <label class="chave"><input type="checkbox" bind:checked={desigual} /> Um dos fios com 10% a mais de resistência (emenda ruim, borne oxidado)</label>
    {/if}
  </div>

  <p class="resultado" class:ok={Math.abs(erro) <= 0.5} aria-live="polite">
    Erro causado pelo cabo: <strong>{erro >= 0 ? '+' : ''}{f(erro, 2)} °C</strong>.
    {#if fios === 2}A resistência dos dois fios ({f(2 * rFio)} Ω) soma direto ao sensor.
    {:else if fios === 3}{desigual ? 'A compensação a 3 fios só funciona se os fios forem iguais.' : 'Com fios iguais, o transmissor desconta a resistência do cabo.'}
    {:else}A 4 fios, a medição de tensão não passa corrente pelo cabo: erro zero.{/if}
  </p>
</div>

<style>
  .pt { display: grid; gap: 0.75rem; }
  svg { width: 100%; max-width: 620px; margin: 0 auto; display: block; }
  .sensor { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .resist { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .fio { stroke: var(--texto-2); stroke-width: 2.5; }
  .fio.desigual { stroke: var(--perigo); }
  .corrente { fill: var(--destaque); }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .tx.erro { stroke: var(--perigo); }
  .t { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .v { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .controles { display: grid; gap: 0.6rem; }
  .rot { margin: 0 0 0.3rem; font-size: 0.85rem; color: var(--texto-2); }
  .chave { display: flex; gap: 0.5rem; align-items: flex-start; }
  .chave input { accent-color: var(--perigo); width: 18px; height: 18px; flex: none; }
  .resultado { margin: 0; padding: 0.75rem; border-radius: 10px; border-left: 4px solid var(--perigo); background: color-mix(in srgb, var(--perigo) 10%, transparent); }
  .resultado.ok { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 12%, transparent); }
</style>
