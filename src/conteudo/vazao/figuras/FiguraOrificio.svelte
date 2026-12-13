<script lang="ts">
  // Escoamento pela placa de orifício: o jato se estreita (vena contracta), a pressão cai e se recupera em parte.
  const linhas = [-30, -18, -6, 6, 18, 30]
  const caminho = (y0: number) => {
    const yv = y0 * 0.35
    return `M10 ${90 + y0} L130 ${90 + y0} C165 ${90 + y0} 175 ${90 + yv} 205 ${90 + yv} C260 ${90 + yv} 300 ${90 + y0} 410 ${90 + y0}`
  }
</script>

<svg viewBox="0 0 420 220" role="img" aria-label="Placa de orifício: linhas de corrente se estreitam após a placa e a pressão cai entre as tomadas de alta e de baixa">
  <rect x="10" y="50" width="400" height="80" class="tubo" />
  <rect x="150" y="50" width="6" height="26" class="placa" />
  <rect x="150" y="104" width="6" height="26" class="placa" />
  {#each linhas as y0, i (y0)}
    <path d={caminho(y0)} class="corrente" />
    {#each [0, 1, 2] as k (k)}
      <circle r="2.6" class="part">
        <animateMotion dur="3s" begin="{-(k + i * 0.33)}s" repeatCount="indefinite" path={caminho(y0)} keyPoints="0;0.33;0.55;1" keyTimes="0;0.45;0.6;1" calcMode="linear" />
      </circle>
    {/each}
  {/each}
  <line x1="120" y1="50" x2="120" y2="30" class="tomada" /><text x="120" y="24" class="t">H</text>
  <line x1="190" y1="50" x2="190" y2="30" class="tomada" /><text x="190" y="24" class="t">L</text>
  <text x="205" y="146" class="t">vena contracta</text>
  <!-- perfil de pressão -->
  <path d="M10 170 H140 C160 170 175 206 200 206 C240 206 270 186 410 186" class="pressao" />
  <text x="20" y="164" class="t esq">pressão</text>
  <line x1="120" y1="170" x2="120" y2="206" class="dp" />
  <line x1="190" y1="170" x2="190" y2="206" class="dp" />
  <text x="156" y="216" class="t dpt">ΔP</text>
  <text x="400" y="202" class="t fim">perda permanente</text>
</svg>

<style>
  .tubo { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 3; }
  .placa { fill: var(--texto); }
  .corrente { fill: none; stroke: var(--fluido); stroke-width: 1; opacity: 0.35; }
  .part { fill: var(--fluido); }
  .tomada { stroke: var(--texto-2); stroke-width: 3; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .fim { text-anchor: end; }
  .pressao { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .dp { stroke: var(--perigo); stroke-dasharray: 3 3; }
  .dpt { fill: var(--perigo); font-weight: 700; }
</style>
