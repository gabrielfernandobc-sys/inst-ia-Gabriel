<script lang="ts">
  // Cavitação: na vena contracta a pressão cai abaixo da pressão de vapor; bolhas nascem e implodem quando ela se recupera.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(1)
  const perfil = (x: number) => { // pressão relativa ao longo da válvula (x de 0 a 1)
    if (x < 0.35) return 1
    if (x < 0.5) return 1 - ((x - 0.35) / 0.15) * 0.85
    return 0.15 + Math.min(1, (x - 0.5) / 0.3) * 0.45
  }
  const PV = 0.3
  const X0 = 20, L = 400
  const px = (x: number) => X0 + x * L
  const py = (p: number) => 190 - p * 70
  const caminho = Array.from({ length: 101 }, (_, i) => i / 100).map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(perfil(x)).toFixed(1)}`).join(' ')
  const bolhas = $derived(Array.from({ length: 6 }, (_, k) => {
    const x = 0.45 + ((relogio.t * 0.25 + k / 6) % 1) * 0.3
    const r = x < 0.6 ? 2 + (x - 0.45) * 30 : Math.max(0, 6.5 - (x - 0.6) * 60)
    return { k, x, r, y: 60 + (k % 3) * 12 - 12, estouro: x > 0.6 && r < 2.5 }
  }))
</script>

<svg viewBox="0 0 440 215" role="img" aria-label="Perfil de pressão através da válvula, abaixo da pressão de vapor na vena contracta, com bolhas formando e implodindo">
  <path d="M20 30 H170 L200 50 H220 L250 30 H420 M20 90 H170 L200 70 H220 L250 90 H420" class="parede" />
  {#each bolhas as b (b.k)}
    {#if b.r > 0.5}<circle cx={px(b.x)} cy={b.y} r={b.r} class="bolha" class:estouro={b.estouro} />{/if}
  {/each}
  <text x={px(0.47)} y="108" class="t">bolhas nascem</text>
  <text x={px(0.72)} y="108" class="t perigo">implodem: erosão</text>
  <line x1={X0} y1={py(PV)} x2={X0 + L} y2={py(PV)} class="pv" />
  <text x={X0 + L} y={py(PV) - 4} class="t fim">pressão de vapor</text>
  <path d={caminho} class="perfil" />
  <text x={X0} y="210" class="t esq">pressão ao longo da válvula</text>
</svg>

<style>
  .parede { fill: none; stroke: var(--texto-2); stroke-width: 3; }
  .bolha { fill: var(--superficie); stroke: var(--fluido); stroke-width: 1.5; }
  .bolha.estouro { stroke: var(--perigo); fill: var(--perigo); }
  .pv { stroke: var(--perigo); stroke-dasharray: 5 4; }
  .perfil { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .fim { text-anchor: end; }
  .perigo { fill: var(--perigo); font-weight: 700; }
</style>
