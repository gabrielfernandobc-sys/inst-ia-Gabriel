<script lang="ts">
  // Camadas de proteção concêntricas ("cebola"), do processo para fora.
  const camadas = [
    { r: 150, nome: 'Resposta de emergência da comunidade', cor: '#8b5cf6' },
    { r: 130, nome: 'Resposta de emergência da planta', cor: '#a78bfa' },
    { r: 110, nome: 'Mitigação: dique, F&G, dilúvio', cor: '#38bdf8' },
    { r: 90, nome: 'Alívio: PSV e disco de ruptura', cor: '#4ade80' },
    { r: 70, nome: 'SIS (SIFs)', cor: '#f87171' },
    { r: 50, nome: 'Alarmes e ação do operador', cor: '#facc15' },
    { r: 30, nome: 'Controle (SDCD)', cor: '#f5a524' },
  ]
</script>

<svg viewBox="0 0 320 320" role="img" aria-label="Camadas de proteção concêntricas: controle, alarmes, SIS, alívio, mitigação e resposta de emergência">
  {#each camadas as c, i (c.nome)}
    <circle cx="160" cy="160" r={c.r} fill={c.cor} fill-opacity="0.22" stroke={c.cor} stroke-width="2" class="anel" style:animation-delay="{(camadas.length - i) * 0.15}s" />
  {/each}
  <text x="160" y="164" class="centro">Processo</text>
  {#each camadas as c (c.nome)}
    <text x="160" y={160 - c.r + 13} class="nome">{c.nome}</text>
  {/each}
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .anel { transform-origin: 160px 160px; animation: surgir 0.6s ease-out both; }
  .centro { fill: var(--texto); font: 700 11px var(--fonte); text-anchor: middle; }
  .nome { fill: var(--texto); font: 600 8.5px var(--fonte); text-anchor: middle; }
  @keyframes surgir { from { transform: scale(0.6); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .anel { animation: none; } }
</style>
