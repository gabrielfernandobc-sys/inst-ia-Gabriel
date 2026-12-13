<script lang="ts">
  // Dente de serra da PFD de uma SIF 1oo1 em 4 anos, com intervalo de teste ajustável.
  let meses = $state(12)
  const lambda = 0.02 // falhas perigosas não detectadas por ano (didático)
  const anos = 4
  const W = 480
  const H = 160
  const maxPfd = (lambda * 4) // escala fixa: TI máximo de 48 meses
  const x = (t: number) => 40 + (t / anos) * (W - 50)
  const y = (p: number) => H - 20 - (p / maxPfd) * (H - 40)
  const caminho = $derived.by(() => {
    const ti = meses / 12
    let d = `M${x(0)} ${y(0)}`
    for (let t = 0; t < anos - 1e-9; t += ti) {
      const fim = Math.min(t + ti, anos)
      d += ` L${x(fim)} ${y(lambda * (fim - t))}`
      if (fim < anos) d += ` L${x(fim)} ${y(0)}`
    }
    return d
  })
  const media = $derived((lambda * (meses / 12)) / 2)
  const sil = $derived(media < 0.001 ? 'SIL 3' : media < 0.01 ? 'SIL 2' : media < 0.1 ? 'SIL 1' : 'abaixo de SIL 1')
</script>

<div class="pfd">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="Gráfico de PFD em dente de serra">
    <line x1="40" y1={H - 20} x2={W - 10} y2={H - 20} class="eixo" />
    <line x1="40" y1="10" x2="40" y2={H - 20} class="eixo" />
    {#each [0, 1, 2, 3, 4] as a (a)}<text x={x(a)} y={H - 6} class="rot">{a}a</text>{/each}
    <line x1="40" x2={W - 10} y1={y(media)} y2={y(media)} class="media" />
    <text x={W - 12} y={y(media) - 4} class="rot fim">PFDavg</text>
    <path d={caminho} class="curva" />
  </svg>
  <label class="controle-faixa">
    <span>Intervalo de teste: <strong>{meses} meses</strong> · PFDavg ≈ <strong>{media.toFixed(4)}</strong> ({sil}, com λ<sub>DU</sub> = 0,02/ano)</span>
    <input type="range" min="3" max="48" step="3" bind:value={meses} />
  </label>
</div>

<style>
  .pfd { display: grid; gap: 0.6rem; width: 100%; }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--borda); }
  .rot { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .fim { text-anchor: end; fill: var(--destaque); }
  .media { stroke: var(--destaque); stroke-dasharray: 5 4; }
  .curva { fill: none; stroke: var(--perigo); stroke-width: 2; }
</style>
