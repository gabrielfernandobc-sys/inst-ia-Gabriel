<script lang="ts">
  // Duas válvulas recebendo o mesmo sinal; quando falta ar, a FC fecha e a FO abre.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const relogio = usarTempo(2)
  const CICLO = 10
  const tc = $derived(relogio.t % CICLO)
  const semAr = $derived(tc > 6)
  const sinal = $derived(0.5 + 0.3 * Math.sin(relogio.t * 1.2))
  const abFC = $derived(semAr ? 0 : sinal)
  const abFO = $derived(semAr ? 1 : 1 - sinal)
  const valvs = $derived([
    { x: 110, nome: 'Ar para abrir: FC', ab: abFC },
    { x: 330, nome: 'Ar para fechar: FO', ab: abFO },
  ])
</script>

<svg viewBox="0 0 440 210" role="img" aria-label="Válvulas FC e FO modulando e indo para a posição de falha quando o ar é cortado">
  <line x1="20" y1="20" x2="420" y2="20" class="ar" class:corte={semAr} />
  <text x="220" y="14" class="t" class:alerta={semAr}>{semAr ? 'SEM AR DE INSTRUMENTO' : 'ar de instrumento normal'}</text>
  {#each valvs as v (v.nome)}
    <line x1={v.x} y1="20" x2={v.x} y2="40" class="ar" class:corte={semAr} />
    <path d="M{v.x - 50} 80 Q{v.x} 30 {v.x + 50} 80 Z" class="atuador" />
    <line x1={v.x} y1="80" x2={v.x} y2={150 - v.ab * 26} class="haste" />
    <path d="M{v.x - 90} 160 H{v.x - 40} L{v.x - 30} 140 H{v.x + 30} L{v.x + 40} 160 H{v.x + 90} M{v.x - 90} 190 H{v.x - 40} L{v.x - 30} 175 H{v.x + 30} L{v.x + 40} 190 H{v.x + 90}" class="corpo" />
    <rect x={v.x - 15} y={150 - v.ab * 26} width="30" height="12" rx="3" class="obt" />
    <rect x={v.x - 22} y="170" width="44" height="5" class="sede" />
    {#if v.ab > 0.05}<path d="M{v.x - 90} 175 H{v.x - 35} Q{v.x} {175 - v.ab * 18} {v.x + 35} 175 H{v.x + 90}" class="fluxo" style:stroke-width={1 + v.ab * 5} />{/if}
    <text x={v.x} y="206" class="t forte">{v.nome} · {Math.round(v.ab * 100)}%</text>
  {/each}
</svg>

<style>
  .ar { stroke: var(--fluido); stroke-width: 4; transition: stroke 0.3s; }
  .ar.corte { stroke: var(--perigo); stroke-dasharray: 6 6; }
  .atuador { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .haste { stroke: var(--texto); stroke-width: 4; }
  .corpo { fill: none; stroke: var(--texto-2); stroke-width: 2.5; }
  .obt { fill: var(--texto); transition: y 0.5s; }
  .sede { fill: var(--texto-2); }
  .fluxo { fill: none; stroke: var(--fluido); opacity: 0.7; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .forte { fill: var(--texto); font-weight: 600; }
  .alerta { fill: var(--perigo); font-weight: 700; }
</style>
