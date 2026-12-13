<script lang="ts">
  // Tendência dos últimos 120 s de um controlador: PV, SP e MV em % da faixa.
  import type { PontoTendencia } from '../../lib/simulacao/motor'

  let { pontos, agora }: { pontos: PontoTendencia[]; agora: number } = $props()

  const W = 300
  const H = 110
  const JANELA = 120
  const x = (t: number) => W - ((agora - t) / JANELA) * W
  const y = (v: number) => H - (Math.max(0, Math.min(100, v)) / 100) * H
  const linha = (campo: 'pv' | 'sp' | 'mv') =>
    pontos
      .filter((p) => Number.isFinite(p[campo]))
      .map((p) => `${x(p.t).toFixed(1)},${y(p[campo]).toFixed(1)}`)
      .join(' ')
</script>

<figure class="tendencia">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="Tendência de PV, SP e MV nos últimos 120 segundos">
    {#each [25, 50, 75] as g (g)}<line x1="0" x2={W} y1={y(g)} y2={y(g)} class="grade" />{/each}
    <polyline points={linha('mv')} class="mv" />
    <polyline points={linha('sp')} class="sp" />
    <polyline points={linha('pv')} class="pv" />
  </svg>
  <figcaption><span class="l-pv">PV</span> <span class="l-sp">SP</span> <span class="l-mv">MV</span> · últimos 2 min, em % da faixa</figcaption>
</figure>

<style>
  .tendencia {
    margin: 0;
  }
  svg {
    width: 100%;
    height: auto;
    display: block;
    background: var(--fundo);
    border: 1px solid var(--borda);
    border-radius: 8px;
  }
  polyline {
    fill: none;
    stroke-width: 1.8;
    vector-effect: non-scaling-stroke;
  }
  .grade {
    stroke: var(--borda);
    stroke-dasharray: 2 4;
  }
  .pv {
    stroke: var(--fluido);
  }
  .sp {
    stroke: var(--destaque);
    stroke-dasharray: 5 3;
  }
  .mv {
    stroke: var(--ok);
    opacity: 0.8;
  }
  figcaption {
    font-size: 0.75rem;
    color: var(--texto-2);
    margin-top: 0.25rem;
  }
  .l-pv {
    color: var(--fluido);
    font-weight: 700;
  }
  .l-sp {
    color: var(--destaque);
    font-weight: 700;
  }
  .l-mv {
    color: var(--ok);
    font-weight: 700;
  }
</style>
