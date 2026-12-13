<script lang="ts">
  // Cromatografia: a amostra entra na coluna, os componentes andam em velocidades diferentes e saem como picos.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const COMP = [
    { nome: 'metano', cor: 'var(--fluido)', vel: 1.0, area: 1 },
    { nome: 'etano', cor: 'var(--ok)', vel: 0.72, area: 0.7 },
    { nome: 'propano', cor: 'var(--destaque)', vel: 0.52, area: 0.5 },
  ]
  const CICLO = 16
  const relogio = usarTempo(9)
  const tc = $derived(relogio.t % CICLO)
  const L = 300 // comprimento da coluna em px
  const pos = (v: number, t: number) => Math.min(L + 40, t * v * 45)
  const sinal = (t: number) => COMP.reduce((s, c) => { const tr = L / (c.vel * 45); return s + c.area * Math.exp(-((t - tr) ** 2) / (2 * (0.18 + tr * 0.03) ** 2)) }, 0)
  const crom = $derived(Array.from({ length: Math.floor(tc * 20) + 1 }, (_, i) => i / 20).map((t, i) => `${i ? 'L' : 'M'}${(60 + t * 22).toFixed(1)} ${(205 - sinal(t) * 60).toFixed(1)}`).join(' '))
</script>

<svg viewBox="0 0 440 228" role="img" aria-label="Componentes da amostra se separando na coluna e formando picos no cromatograma">
  <text x="20" y="34" class="t esq">injeção</text>
  <rect x="60" y="40" width={L} height="22" rx="11" class="coluna" />
  <text x={60 + L / 2} y="80" class="t">coluna (forno com temperatura controlada)</text>
  {#each COMP as c (c.nome)}
    {@const x = 60 + pos(c.vel, tc)}
    {#if x < 60 + L + 4}<ellipse cx={x} cy="51" rx={6 + pos(c.vel, tc) * 0.03} ry="7" style:fill={c.cor} class="banda" />{/if}
  {/each}
  <rect x={64 + L} y="38" width="34" height="26" rx="4" class="det" />
  <text x={81 + L} y="55" class="t">TCD</text>
  <line x1="60" y1="205" x2="420" y2="205" class="eixo" />
  <path d={crom} class="crom" />
  {#each COMP as c (c.nome)}
    {@const tr = L / (c.vel * 45)}
    {#if tc > tr + 0.3}<text x={60 + tr * 22} y={205 - c.area * 60 - 8} class="t" style:fill={c.cor}>{c.nome}</text>{/if}
  {/each}
  <text x="420" y="222" class="t fim">tempo de retenção →</text>
</svg>

<style>
  .coluna { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .banda { opacity: 0.85; }
  .det { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .eixo { stroke: var(--borda); stroke-width: 1.5; }
  .crom { fill: none; stroke: var(--texto); stroke-width: 2; }
  .t { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .fim { text-anchor: end; }
</style>
