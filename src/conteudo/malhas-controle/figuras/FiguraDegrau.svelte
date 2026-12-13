<script lang="ts">
  // Teste em malha aberta: degrau na saída e leitura de tempo morto (θ), constante de tempo (τ) e ganho (K).
  import { usarTempo } from '../../../lib/tempo.svelte'

  const FIM = 40, T0 = 4, THETA = 3, TAU = 8, K = 0.6
  const W = 420, H = 210
  const px = (t: number) => 40 + (t / FIM) * (W - 60)
  const pyPv = (v: number) => 120 - v * 120
  const pyMv = (v: number) => 190 - v * 40
  const pv = (t: number) => (t < T0 + THETA ? 0 : K * (1 - Math.exp(-(t - T0 - THETA) / TAU)))
  const relogio = usarTempo(FIM)
  const agora = $derived(Math.min(FIM, (relogio.t % 16) * 3))
  const curva = $derived(
    Array.from({ length: Math.floor(agora * 4) + 1 }, (_, i) => i / 4).map((t, i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${pyPv(pv(t)).toFixed(1)}`).join(' '),
  )
  const t63 = T0 + THETA + TAU
</script>

<svg viewBox="0 0 {W} {H}" role="img" aria-label="Curva de reação ao degrau com tempo morto, constante de tempo e ganho do processo">
  <text x="8" y="70" class="rot esq">PV</text>
  <text x="8" y="175" class="rot esq">MV</text>
  <line x1={px(0)} y1={pyPv(0)} x2={px(FIM)} y2={pyPv(0)} class="eixo" />
  <line x1={px(0)} y1={pyMv(0)} x2={px(FIM)} y2={pyMv(0)} class="eixo" />
  <path d="M{px(0)} {pyMv(0)} H{px(Math.min(agora, T0))} {agora > T0 ? `V${pyMv(1)} H${px(agora)}` : ''}" class="mv" />
  <path d={curva} class="pv" />
  {#if agora > T0 + THETA}
    <line x1={px(T0)} x2={px(T0 + THETA)} y1={pyPv(0) + 10} y2={pyPv(0) + 10} class="cota" />
    <text x={px(T0 + THETA / 2)} y={pyPv(0) + 24} class="rot">θ morto</text>
  {/if}
  {#if agora > t63}
    <line x1={px(T0 + THETA)} x2={px(t63)} y1={pyPv(K * 0.632)} y2={pyPv(K * 0.632)} class="cota" />
    <line x1={px(t63)} x2={px(t63)} y1={pyPv(0)} y2={pyPv(K * 0.632)} class="guia" />
    <text x={px(T0 + THETA + TAU / 2)} y={pyPv(K * 0.632) - 6} class="rot">τ (63%)</text>
  {/if}
  {#if agora > 34}
    <line x1={px(36)} x2={px(36)} y1={pyPv(0)} y2={pyPv(K)} class="cota" />
    <text x={px(36) + 6} y={pyPv(K / 2)} class="rot esq">K = ΔPV/ΔMV</text>
  {/if}
</svg>

<style>
  .eixo { stroke: var(--borda); stroke-width: 1.5; }
  .mv { fill: none; stroke: var(--fluido); stroke-width: 2.5; }
  .pv { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .cota { stroke: var(--ok); stroke-width: 2; }
  .guia { stroke: var(--ok); stroke-dasharray: 3 3; }
  .rot { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
</style>
