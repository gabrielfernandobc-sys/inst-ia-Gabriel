<script lang="ts">
  // Perfis de velocidade laminar e turbulento com setas proporcionais à velocidade.
  const ys = Array.from({ length: 9 }, (_, i) => -1 + i * 0.25)
  const lam = (r: number) => 1 - r * r
  const turb = (r: number) => Math.pow(1 - Math.abs(r), 1 / 7)
</script>

<svg viewBox="0 0 440 150" role="img" aria-label="Comparação de perfis de velocidade laminar e turbulento">
  {#each [{ x: 20, nome: 'Laminar', f: lam }, { x: 240, nome: 'Turbulento', f: turb }] as p (p.nome)}
    <g transform="translate({p.x} 0)">
      <text x="90" y="14" class="t">{p.nome}</text>
      <line x1="0" y1="30" x2="180" y2="30" class="parede" />
      <line x1="0" y1="130" x2="180" y2="130" class="parede" />
      {#each ys as r (r)}
        {@const y = 80 + r * 46}
        {@const L = 20 + p.f(r) * 120}
        <line x1="20" y1={y} x2={L} y2={y} class="seta" />
        <circle cx="20" cy={y} r="2.5" class="part"><animate attributeName="cx" values="20;{L}" dur="{2.2 - p.f(r) * 1.2}s" repeatCount="indefinite" /></circle>
      {/each}
      <path d={ys.map((r, i) => `${i ? 'L' : 'M'}${20 + p.f(r) * 120} ${80 + r * 46}`).join(' ')} class="perfil" />
    </g>
  {/each}
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .t { fill: var(--destaque); font: 700 12px var(--fonte); text-anchor: middle; }
  .parede { stroke: var(--tubo); stroke-width: 4; }
  .seta { stroke: var(--borda); stroke-width: 1.5; }
  .part { fill: var(--fluido); }
  .perfil { fill: none; stroke: var(--fluido); stroke-width: 2; }
</style>
