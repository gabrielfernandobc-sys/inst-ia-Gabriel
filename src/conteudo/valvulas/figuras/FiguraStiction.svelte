<script lang="ts">
  // Agarramento: o sinal sobe em rampa, a haste fica presa e depois "pula"; a PV oscila em serra.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const FIM = 30
  const N = 300
  // sinal triangular, haste com banda morta de agarramento
  const sinal = Array.from({ length: N }, (_, i) => { const t = (i / N) * FIM; const p = (t % 10) / 10; return p < 0.5 ? 30 + p * 80 : 110 - p * 80 })
  const haste: number[] = []
  let pos = sinal[0]
  for (const s of sinal) { if (Math.abs(s - pos) > 8) pos = s; haste.push(pos) }
  const W = 420
  const px = (i: number) => 40 + (i / N) * (W - 60)
  const py = (v: number) => 190 - v * 1.5
  const relogio = usarTempo(FIM)
  const ate = $derived(Math.floor(((relogio.t % (FIM / 2 + 2)) / (FIM / 2)) * N))
  const linha = (arr: number[]) => arr.slice(0, Math.min(N, ate)).map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ')
</script>

<svg viewBox="0 0 {W} 210" role="img" aria-label="Gráfico com sinal do controlador em rampa e posição da haste em degraus por causa do agarramento">
  <line x1="40" y1="190" x2={W - 20} y2="190" class="eixo" />
  <path d={linha(sinal)} class="sinal" />
  <path d={linha(haste)} class="haste" />
  <rect x="50" y="10" width="12" height="4" class="l-sinal" /><text x="66" y="16" class="t">sinal do controlador</text>
  <rect x="200" y="10" width="12" height="4" class="l-haste" /><text x="216" y="16" class="t">posição real da haste</text>
  <text x={W / 2} y="206" class="t meio">tempo</text>
</svg>

<style>
  .eixo { stroke: var(--borda); stroke-width: 1.5; }
  .sinal { fill: none; stroke: var(--fluido); stroke-width: 2; stroke-dasharray: 5 3; }
  .haste { fill: none; stroke: var(--perigo); stroke-width: 2.5; }
  .l-sinal { fill: var(--fluido); }
  .l-haste { fill: var(--perigo); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); }
  .meio { text-anchor: middle; }
</style>
