<script lang="ts">
  // Prática: característica inerente x instalada e cálculo de vazão com Kv.
  type Carac = 'linear' | 'igual' | 'rapida'
  const R = 50 // rangeabilidade da igual porcentagem
  const KV_MAX = 100 // m³/h·bar^-½ a 100% de abertura

  let carac = $state<Carac>('igual')
  let abertura = $state(50) // %
  let autoridade = $state(0.3) // fração da queda total que fica na válvula com 100% de abertura
  let dpTotal = $state(4) // bar disponíveis no sistema
  let g = $state(0.85) // densidade relativa

  const NOMES: Record<Carac, string> = { linear: 'Linear', igual: 'Igual porcentagem', rapida: 'Abertura rápida' }
  const c = (x: number, k: Carac = carac) => (x <= 0 ? 0 : k === 'linear' ? x : k === 'rapida' ? Math.sqrt(x) : Math.pow(R, x - 1))
  // vazão instalada normalizada pela vazão máxima
  // Q = Kv(x)·√(ΔPv/G), com ΔPv = ΔPtotal − perda na linha (∝ Q²). Normalizada para 1 com a válvula toda aberta.
  const qInst = (x: number, a: number) => {
    const cx = c(x)
    return cx / Math.sqrt(a + (1 - a) * cx * cx)
  }

  const x = $derived(abertura / 100)
  const kv = $derived(KV_MAX * c(x))
  const qMax = $derived(KV_MAX * Math.sqrt((autoridade * dpTotal) / g))
  const q = $derived(qMax * qInst(x, autoridade))
  const dpValvula = $derived(kv > 0 ? g * (q / kv) ** 2 : dpTotal)

  // ganho local da curva instalada (inclinação), para mostrar onde a malha fica sensível
  const ganho = $derived((qInst(Math.min(1, x + 0.02), autoridade) - qInst(Math.max(0, x - 0.02), autoridade)) / 0.04)

  const W = 300
  const H = 215
  const px = (v: number) => 30 + v * (W - 55)
  const py = (v: number) => H - 38 - v * (H - 55)
  const curva = (fn: (v: number) => number) =>
    Array.from({ length: 51 }, (_, i) => i / 50).map((v) => `${px(v).toFixed(1)},${py(fn(v)).toFixed(1)}`).join(' ')
  const inerente = $derived(curva((v) => c(v)))
  const instalada = $derived(curva((v) => qInst(v, autoridade)))
  const f = (n: number, d = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
</script>

<div class="cv">
  <div class="opcoes" role="group" aria-label="Característica">
    {#each Object.keys(NOMES) as k (k)}<button aria-pressed={carac === k} onclick={() => (carac = k as Carac)}>{NOMES[k as Carac]}</button>{/each}
  </div>

  <div class="grade">
    <div class="cartao grafico">
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Curva de vazão em função da abertura">
        <line x1={px(0)} y1={py(0)} x2={px(1)} y2={py(0)} class="eixo" />
        <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(1)} class="eixo" />
        {#each [0.25, 0.5, 0.75, 1] as v (v)}
          <line x1={px(0)} x2={px(1)} y1={py(v)} y2={py(v)} class="grade-l" />
          <text x={px(v)} y={H - 24} class="rot">{v * 100}%</text>
        {/each}
        <text x={px(0.5)} y={H - 6} class="rot">abertura da válvula</text>
        <text x="4" y={py(1) - 4} class="rot esq">vazão</text>
        <polyline points={inerente} class="inerente" />
        <polyline points={instalada} class="instalada" />
        <line x1={px(x)} x2={px(x)} y1={py(0)} y2={py(qInst(x, autoridade))} class="marca" />
        <circle cx={px(x)} cy={py(qInst(x, autoridade))} r="5" class="ponto" />
      </svg>
      <p class="legenda"><span class="l-inerente">- - inerente (ΔP constante)</span> <span class="l-instalada">— instalada</span></p>
    </div>

    <div class="painel">
      <label class="controle-faixa"><span>Abertura: <strong>{abertura}%</strong></span>
        <input type="range" min="0" max="100" bind:value={abertura} /></label>
      <label class="controle-faixa"><span>Queda na válvula com 100% aberta: <strong>{f(autoridade * 100, 0)}%</strong> da queda do sistema</span>
        <input type="range" min="0.05" max="1" step="0.05" bind:value={autoridade} /></label>
      <label class="controle-faixa"><span>ΔP disponível no sistema: <strong>{f(dpTotal)} bar</strong></span>
        <input type="range" min="0.5" max="10" step="0.5" bind:value={dpTotal} /></label>
      <label class="controle-faixa"><span>Densidade relativa: <strong>{f(g, 2)}</strong></span>
        <input type="range" min="0.5" max="1.2" step="0.01" bind:value={g} /></label>
      <div class="leituras">
        <div class="cartao"><small>Kv nesta abertura</small><strong>{f(kv)}</strong><span>Cv ≈ {f(kv / 0.865)}</span></div>
        <div class="cartao"><small>Vazão</small><strong>{f(q)} m³/h</strong><span>{f((q / qMax) * 100, 0)}% da máxima</span></div>
        <div class="cartao"><small>ΔP na válvula</small><strong>{f(dpValvula, 2)} bar</strong><span>Q = Kv·√(ΔP/G)</span></div>
        <div class="cartao" class:alerta={ganho > 2.5 || ganho < 0.3}><small>Ganho da válvula aqui</small><strong>{f(ganho, 2)}</strong><span>{ganho > 2.5 ? 'muito sensível' : ganho < 0.3 ? 'quase não responde' : 'faixa boa'}</span></div>
      </div>
    </div>
  </div>

  <details>
    <summary>Experimente</summary>
    <ol>
      <li>Com igual porcentagem e 100% da queda na válvula, a curva instalada é igual à inerente. Baixe para 20% e veja a curva virar quase linear.</li>
      <li>Com linear e pouca queda na válvula, a curva instalada vira "abertura rápida": acima de 50% quase não muda a vazão.</li>
      <li>Procure a faixa de abertura em que o ganho fica entre 0,5 e 2. É ali que a malha controla bem.</li>
    </ol>
  </details>
</div>

<style>
  .cv { display: grid; gap: 0.75rem; }
  .grade { display: grid; gap: 1rem; align-items: start; }
  @media (min-width: 760px) { .grade { grid-template-columns: 340px 1fr; } }
  .grafico { padding: 0.6rem; }
  svg { width: 100%; display: block; }
  .eixo { stroke: var(--texto-2); stroke-width: 1.5; }
  .grade-l { stroke: var(--borda); stroke-dasharray: 3 4; }
  .rot { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .rot.esq { text-anchor: start; }
  polyline { fill: none; stroke-width: 2.5; }
  .inerente { stroke: var(--texto-2); stroke-dasharray: 6 4; }
  .instalada { stroke: var(--destaque); }
  .marca { stroke: var(--destaque); stroke-dasharray: 2 3; }
  .ponto { fill: var(--destaque); }
  .legenda { margin: 0.3rem 0 0; display: flex; gap: 1rem; font-size: 0.85rem; }
  .l-inerente { color: var(--texto-2); }
  .l-instalada { color: var(--destaque); font-weight: 600; }
  .painel { display: grid; gap: 0.75rem; }
  .leituras { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
  .leituras .cartao { display: grid; gap: 0.1rem; padding: 0.6rem; }
  .leituras small, .leituras span { color: var(--texto-2); font-size: 0.8rem; }
  .leituras strong { font: 700 1.15rem var(--fonte-mono); }
  .leituras .alerta { border-color: var(--perigo); }
</style>
