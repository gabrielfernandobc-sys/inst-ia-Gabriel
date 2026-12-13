<script lang="ts">
  // Três montagens típicas: líquido (transmissor abaixo), gás (acima) e vapor (abaixo, com potes).
  const casos = [
    { x: 20, nome: 'Líquido', cor: 'var(--fluido)', acima: false, potes: false },
    { x: 200, nome: 'Gás', cor: 'var(--p-gas)', acima: true, potes: false },
    { x: 380, nome: 'Vapor', cor: 'var(--p-vapor)', acima: false, potes: true },
  ]
</script>

<svg viewBox="0 0 540 230" role="img" aria-label="Montagens de transmissor: abaixo da tubulação para líquido, acima para gás, abaixo com potes de condensado para vapor">
  {#each casos as c (c.nome)}
    <g transform="translate({c.x} 0)">
      <text x="70" y="16" class="titulo">{c.nome}</text>
      <rect x="10" y="100" width="120" height="22" rx="4" class="tubo" />
      <rect x="10" y="104" width="120" height="14" style:fill={c.cor} opacity="0.55" />
      {#if c.acima}
        <path d="M50 100 V60 L58 40" class="imp" />
        <path d="M90 100 V60 L82 40" class="imp" />
        <rect x="50" y="22" width="40" height="20" rx="3" class="tx" />
        <text x="70" y="36" class="l">PDT</text>
        <text x="70" y="160" class="nota">acima, linhas subindo:</text>
        <text x="70" y="174" class="nota">condensado volta ao tubo</text>
        <circle cx="54" cy="70" r="2.5" class="gota"><animate attributeName="cy" values="60;98" dur="1.6s" repeatCount="indefinite" /></circle>
      {:else}
        {#if c.potes}
          <rect x="34" y="104" width="10" height="10" class="pote" />
          <rect x="96" y="104" width="10" height="10" class="pote" />
        {/if}
        <path d="M44 111 H40 V160 L58 188" class="imp" />
        <path d="M96 111 H100 V160 L82 188" class="imp" />
        <rect x="50" y="186" width="40" height="20" rx="3" class="tx" />
        <text x="70" y="200" class="l">PDT</text>
        <text x="70" y="222" class="nota">{c.potes ? 'abaixo, pernas cheias de água' : 'abaixo, linhas descendo'}</text>
        {#if !c.potes}
          <circle cx="40" cy="150" r="2.5" class="bolha"><animate attributeName="cy" values="160;114" dur="1.8s" repeatCount="indefinite" /></circle>
        {/if}
      {/if}
    </g>
  {/each}
</svg>

<style>
  svg { width: 100%; height: auto; display: block; }
  .titulo { fill: var(--destaque); font: 700 13px var(--fonte); text-anchor: middle; }
  .tubo { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 2; }
  .imp { fill: none; stroke: var(--texto-2); stroke-width: 2; }
  .tx { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .pote { fill: var(--superficie); stroke: var(--texto); }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .nota { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .gota { fill: var(--fluido); }
  .bolha { fill: none; stroke: var(--texto); }
</style>
