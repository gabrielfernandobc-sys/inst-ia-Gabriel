<script lang="ts">
  // Prática: cromatógrafo animado. Componentes atravessam a coluna em tempos diferentes e formam picos.
  const COMP = [
    { nome: 'Hidrogênio', tr: 0.5, cor: '#94a3b8' },
    { nome: 'Metano', tr: 1.0, cor: '#38bdf8' },
    { nome: 'Etano', tr: 1.8, cor: '#4ade80' },
    { nome: 'Propano', tr: 2.7, cor: '#facc15' },
    { nome: 'i-Butano', tr: 3.6, cor: '#fb923c' },
    { nome: 'n-Butano', tr: 4.1, cor: '#f87171' },
  ]
  const AMOSTRAS: Record<string, { nome: string; c: number[] }> = {
    gc: { nome: 'Gás combustível de refinaria', c: [25, 45, 15, 9, 3, 3] },
    glp: { nome: 'GLP', c: [0, 0, 2, 58, 15, 25] },
    h2: { nome: 'Gás de reciclo rico em hidrogênio', c: [85, 9, 4, 1.5, 0.3, 0.2] },
  }
  const T_TOTAL = 5 // min de cromatograma
  const DUR = 7000 // ms de animação

  let amostra = $state('gc')
  let t = $state(0) // min decorridos
  let rodando = $state(false)
  const c = $derived(AMOSTRAS[amostra].c)

  function injetar() {
    if (rodando) return
    rodando = true
    t = 0
    const ini = performance.now()
    const passo = (agora: number) => {
      t = Math.min(T_TOTAL, ((agora - ini) / DUR) * T_TOTAL)
      if (t < T_TOTAL) requestAnimationFrame(passo)
      else rodando = false
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = T_TOTAL; rodando = false; return }
    requestAnimationFrame(passo)
  }

  const sigma = (tr: number) => 0.04 + tr * 0.025
  const sinal = (x: number) => COMP.reduce((s, k, i) => s + (c[i] / (sigma(k.tr) * 40)) * Math.exp(-0.5 * ((x - k.tr) / sigma(k.tr)) ** 2), 0)
  const maxSinal = $derived(Math.max(...Array.from({ length: 200 }, (_, i) => sinal((i / 200) * T_TOTAL)), 0.01))
  const W = 460
  const caminho = $derived.by(() => {
    const n = Math.max(2, Math.round((t / T_TOTAL) * 300))
    let d = ''
    for (let i = 0; i <= n; i++) {
      const x = (i / 300) * T_TOTAL
      d += `${i ? 'L' : 'M'}${20 + (x / T_TOTAL) * (W - 50)} ${170 - (sinal(x) / maxSinal) * 110}`
    }
    return d
  })
  // posição de cada banda na coluna (0 = injeção, 1 = detector)
  const posicao = (tr: number) => Math.min(1.05, t / tr)
</script>

<div class="cg">
  <div class="barra">
    <label>
      <span class="sr-only">Amostra</span>
      <select bind:value={amostra} disabled={rodando} onchange={() => (t = 0)}>
        {#each Object.entries(AMOSTRAS) as [id, a] (id)}<option value={id}>{a.nome}</option>{/each}
      </select>
    </label>
    <button class="botao" onclick={injetar} disabled={rodando}>{rodando ? 'Analisando…' : t > 0 ? '↻ Injetar de novo' : '▶ Injetar amostra'}</button>
  </div>

  <svg viewBox="0 0 {W} 60" role="img" aria-label="Coluna cromatográfica com os componentes se separando">
    <text x="4" y="14" class="mini">injeção</text>
    <text x={W - 4} y="14" class="mini dir">detector</text>
    <rect x="20" y="22" width={W - 40} height="20" rx="10" class="coluna" />
    {#each COMP as k, i (k.nome)}
      {#if c[i] > 0 && t > 0 && posicao(k.tr) < 1.04}
        <ellipse cx={20 + posicao(k.tr) * (W - 40)} cy="32" rx={6 + posicao(k.tr) * 10} ry="8" fill={k.cor} opacity={0.35 + Math.min(0.6, c[i] / 60)} />
      {/if}
    {/each}
    <text x={W / 2} y="56" class="mini">gás de arraste →</text>
  </svg>

  <svg viewBox="0 0 {W} 190" role="img" aria-label="Cromatograma: sinal do detector ao longo do tempo">
    <line x1="20" y1="170" x2={W - 10} y2="170" class="eixo" />
    {#each [0, 1, 2, 3, 4, 5] as m (m)}<text x={20 + (m / T_TOTAL) * (W - 50)} y="184" class="mini">{m} min</text>{/each}
    {#each COMP as k, i (k.nome)}
      {#if c[i] > 0 && t >= k.tr + sigma(k.tr)}
        <text x={20 + (k.tr / T_TOTAL) * (W - 50)} y={162 - (sinal(k.tr) / maxSinal) * 110 - (i % 2 ? 12 : 0)} class="mini rotulo" style:fill={k.cor}>{k.nome}</text>
      {/if}
    {/each}
    {#if t > 0}<path d={caminho} class="sinal" />{/if}
  </svg>

  {#if t >= T_TOTAL}
    <div class="tabela-rolagem">
      <table class="tabela">
        <thead><tr><th>Componente</th><th>Tempo de retenção</th><th>Concentração (% mol)</th></tr></thead>
        <tbody>
          {#each COMP as k, i (k.nome)}
            {#if c[i] > 0}<tr><td><span class="amostra" style:background={k.cor}></span>{k.nome}</td><td>{k.tr.toFixed(1)} min</td><td>{c[i].toLocaleString('pt-BR')}</td></tr>{/if}
          {/each}
        </tbody>
      </table>
    </div>
    <p class="nota">A concentração vem da área de cada pico comparada com a calibração. Note que picos que saem mais tarde ficam mais largos. Valores didáticos.</p>
  {/if}
</div>

<style>
  .cg { display: grid; gap: 0.75rem; }
  .barra { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
  select { padding: 0.55rem; border-radius: 8px; border: 1px solid var(--borda); background: var(--superficie-2); color: var(--texto); font: inherit; }
  svg { width: 100%; max-width: 640px; height: auto; margin: 0 auto; display: block; }
  .coluna { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 1.5; }
  .mini { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .mini:first-child { text-anchor: start; }
  .dir { text-anchor: end; }
  .rotulo { font-weight: 700; }
  .eixo { stroke: var(--borda); }
  .sinal { fill: none; stroke: var(--texto); stroke-width: 1.8; }
  .amostra { display: inline-block; width: 10px; height: 10px; margin-right: 0.4rem; border-radius: 2px; }
  .nota { margin: 0; font-size: 0.82rem; color: var(--texto-2); }
</style>
