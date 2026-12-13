<script lang="ts">
  // Prática: simulador de placa de orifício. Mostra ΔP ∝ Q², o perfil de pressão e o efeito da extração de raiz.
  let vazao = $state(70) // % da vazão máxima
  let raiz = $state(true)
  const erroDp = 0.1 // erro do transmissor em % do span de ΔP (didático)

  const dp = $derived((vazao / 100) ** 2 * 100) // % do span de ΔP
  const lida = $derived(raiz ? Math.sqrt(dp / 100) * 100 : dp)
  // incerteza da vazão (% do valor lido) devida ao erro de ΔP: dQ/Q = ½ dΔP/ΔP
  const incerteza = $derived(dp > 0 ? Math.min(99, (0.5 * erroDp) / dp * 100) : 99)

  // partículas: velocidade proporcional à vazão; mais rápidas no orifício
  let fase = $state(0)
  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0
    let ant = performance.now()
    const loop = (t: number) => {
      fase = (fase + ((t - ant) / 1000) * (vazao / 100) * 0.6) % 1
      ant = t
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  })
  const particulas = Array.from({ length: 24 }, (_, i) => ({ off: i / 24, y: (((i * 37) % 11) / 10 - 0.5) * 0.8 }))
  // posição x (0–1) → x na tela, com "aceleração" perto do orifício (x=0.5)
  function xTela(u: number) {
    return 20 + u * 400
  }
  function yTela(u: number, y: number) {
    const aperto = 1 - 0.55 * Math.exp(-(((u - 0.52) / 0.06) ** 2))
    return 70 + y * 44 * aperto
  }
  // perfil de pressão ao longo do tubo
  const perfil = $derived.by(() => {
    const d = dp / 100
    const pts: string[] = []
    for (let i = 0; i <= 80; i++) {
      const u = i / 80
      let p = 1
      if (u > 0.45) {
        const queda = d * Math.min(1, (u - 0.45) / 0.1)
        const rec = u > 0.58 ? d * 0.6 * Math.min(1, (u - 0.58) / 0.25) : 0
        p = 1 - queda + rec
      }
      pts.push(`${i ? 'L' : 'M'}${xTela(u)} ${190 - p * 50}`)
    }
    return pts.join(' ')
  })
</script>

<div class="placa">
  <svg viewBox="0 0 440 230" role="img" aria-label="Escoamento através de uma placa de orifício e o perfil de pressão ao longo do tubo">
    <rect x="20" y="22" width="400" height="96" class="tubo" />
    <rect x="226" y="22" width="6" height="26" class="placa-m" />
    <rect x="226" y="92" width="6" height="26" class="placa-m" />
    {#each particulas as p, i (i)}
      {@const u = (p.off + fase) % 1}
      <circle cx={xTela(u)} cy={yTela(u, p.y)} r="2.6" class="part" />
    {/each}
    <!-- tomadas -->
    <line x1="200" y1="22" x2="200" y2="8" class="imp" /><line x1="258" y1="22" x2="258" y2="8" class="imp" />
    <text x="200" y="6" class="mini">H</text><text x="258" y="6" class="mini">L</text>
    <!-- perfil de pressão -->
    <text x="20" y="132" class="mini esq">Pressão ao longo do tubo</text>
    <line x1="20" y1="190" x2="420" y2="190" class="eixo" />
    <path d={perfil} class="curva" />
    <text x="420" y="214" class="mini dir">perda permanente ≈ {(dp * 0.4).toFixed(0)}% do ΔP máx.</text>
    <text x="240" y="226" class="mini">vena contracta</text>
  </svg>

  <label class="controle-faixa">
    <span>Vazão real: <strong>{vazao}%</strong> da máxima</span>
    <input type="range" min="0" max="100" step="1" bind:value={vazao} />
  </label>

  <div class="leituras">
    <div class="cartao"><small>ΔP medido pelo FT</small><strong>{dp.toFixed(1)}%</strong><span>do span</span></div>
    <div class="cartao" class:erro={!raiz && vazao > 0 && vazao < 100}><small>Vazão indicada no SDCD</small><strong>{lida.toFixed(1)}%</strong><span>{raiz ? 'com extração de raiz' : 'sem raiz: ERRADO'}</span></div>
    <div class="cartao" class:erro={incerteza > 2}><small>Incerteza só pelo erro do FT (±{erroDp}% do span)</small><strong>±{incerteza.toFixed(incerteza < 1 ? 2 : 1)}%</strong><span>do valor lido</span></div>
  </div>

  <label class="chave"><input type="checkbox" bind:checked={raiz} /> Extração de raiz quadrada ligada</label>

  <details>
    <summary>Experimente</summary>
    <ol>
      <li>Leve a vazão para 50%. Quanto vale o ΔP?</li>
      <li>Desligue a extração de raiz e veja o erro em 50%. Em que pontos a leitura sem raiz coincide com a real?</li>
      <li>Reduza a vazão até a incerteza passar de 2%. É por isso que a placa tem rangeabilidade de cerca de 3:1 a 4:1.</li>
    </ol>
  </details>
</div>

<style>
  .placa { display: grid; gap: 0.75rem; }
  svg { width: 100%; max-width: 620px; margin: 0 auto; display: block; }
  .tubo { fill: color-mix(in srgb, var(--fluido) 10%, var(--superficie)); stroke: var(--tubo); stroke-width: 3; }
  .placa-m { fill: var(--texto-2); }
  .part { fill: var(--fluido); }
  .imp { stroke: var(--texto-2); stroke-width: 2; }
  .mini { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .dir { text-anchor: end; }
  .eixo { stroke: var(--borda); }
  .curva { fill: none; stroke: var(--perigo); stroke-width: 2; }
  .leituras { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
  .leituras .cartao { display: grid; gap: 0.1rem; padding: 0.7rem; }
  .leituras small, .leituras span { color: var(--texto-2); font-size: 0.8rem; }
  .leituras strong { font: 700 1.5rem var(--fonte-mono); }
  .leituras .erro { border-color: var(--perigo); }
  .leituras .erro strong { color: var(--perigo); }
  .chave { display: flex; gap: 0.5rem; align-items: center; }
  .chave input { accent-color: var(--destaque); width: 18px; height: 18px; }
</style>
