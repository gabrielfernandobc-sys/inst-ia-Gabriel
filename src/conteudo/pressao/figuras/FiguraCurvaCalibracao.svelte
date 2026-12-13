<script lang="ts">
  // Pontos de calibração aplicados um a um: erro de zero, erro de span e o resultado depois do ajuste.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const CASOS = [
    { nome: 'Erro de zero: todos os pontos deslocados igualmente', off: 0.9, g: 1 },
    { nome: 'Erro de span: o erro cresce com a pressão', off: 0, g: 1.09 },
    { nome: 'Depois do ajuste: zero e span dentro da tolerância', off: 0.03, g: 1.002 },
  ]
  const PONTOS = [0, 2.5, 5, 7.5, 10]
  const relogio = usarTempo(5)
  const DUR = 5
  const caso = $derived(CASOS[Math.floor(relogio.t / DUR) % CASOS.length])
  const vis = $derived(Math.min(PONTOS.length, Math.floor((relogio.t % DUR) / 0.6) + 1))
  const W = 420, H = 220
  const px = (p: number) => 50 + p * 34
  const py = (mA: number) => H - 30 - (mA - 4) * 10
  const ideal = (p: number) => 4 + 1.6 * p
  const lido = (p: number) => 4 + 1.6 * p * caso.g + caso.off
</script>

<svg viewBox="0 0 {W} {H}" role="img" aria-label="Gráfico de calibração com a reta ideal e os pontos medidos">
  <line x1={px(0)} y1={py(4)} x2={px(10)} y2={py(4)} class="eixo" />
  <line x1={px(0)} y1={py(4)} x2={px(0)} y2={py(21.5)} class="eixo" />
  {#each PONTOS as p (p)}<text x={px(p)} y={H - 14} class="t">{p.toLocaleString('pt-BR')}</text>{/each}
  <text x={px(5)} y={H - 1} class="t">bar aplicado</text>
  {#each [4, 12, 20] as m (m)}<text x={px(0) - 8} y={py(m) + 4} class="t fim">{m}</text>{/each}
  <text x="14" y={py(12) - 14} class="t">mA</text>
  <line x1={px(0)} y1={py(ideal(0))} x2={px(10)} y2={py(ideal(10))} class="ideal" />
  <text x={px(10) + 4} y={py(20) + 4} class="t esq">ideal</text>
  {#each PONTOS.slice(0, vis) as p (p + caso.nome)}
    <line x1={px(p)} x2={px(p)} y1={py(ideal(p))} y2={py(lido(p))} class="erro" />
    <circle cx={px(p)} cy={py(lido(p))} r="5" class="ponto" class:ok={caso.off < 0.1 && caso.g < 1.01} />
  {/each}
  <text x={px(5)} y="16" class="caso">{caso.nome}</text>
</svg>

<style>
  .eixo { stroke: var(--texto-2); stroke-width: 1.5; }
  .ideal { stroke: var(--texto-2); stroke-dasharray: 6 4; stroke-width: 1.5; }
  .erro { stroke: var(--perigo); stroke-width: 2; }
  .ponto { fill: var(--perigo); animation: surgir 0.3s ease-out; }
  .ponto.ok { fill: var(--ok); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .fim { text-anchor: end; }
  .esq { text-anchor: start; }
  .caso { fill: var(--texto); font: 700 12px var(--fonte); text-anchor: middle; }
  @keyframes surgir { from { r: 0; } }
</style>
