<script lang="ts">
  // A pressão de um vaso sobe e desce; as setas mostram a mesma pressão lida como absoluta e como manométrica.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const PATM = 1.013
  const relogio = usarTempo(1.2)
  const pAbs = $derived(1.4 + 1.2 * Math.sin(relogio.t * 0.7)) // 0,2 a 2,6 bara
  const pG = $derived(pAbs - PATM)
  const y = (p: number) => 180 - p * 58
  const f = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
</script>

<svg viewBox="0 0 420 200" role="img" aria-label="Pressão variando: leitura absoluta medida a partir do vácuo e manométrica medida a partir da atmosfera">
  <line x1="10" y1={y(0)} x2="410" y2={y(0)} class="vacuo" />
  <text x="410" y={y(0) + 14} class="t fim">vácuo perfeito (0 absoluto)</text>
  <line x1="10" y1={y(PATM)} x2="410" y2={y(PATM)} class="atm" />
  <text x="410" y={y(PATM) - 6} class="t fim">atmosfera (1,013 bar abs)</text>

  <line x1="120" y1={y(0)} x2="120" y2={y(pAbs)} class="seta a" />
  <text x="126" y={y(pAbs) - 8} class="t a">{f(pAbs)} bara</text>
  <line x1="250" y1={y(PATM)} x2="250" y2={y(pAbs)} class="seta" class:g={pG >= 0} class:v={pG < 0} />
  <text x="256" y={y(pAbs) - 8} class="t" class:g={pG >= 0} class:v={pG < 0}>{f(pG)} barg {pG < 0 ? '(vácuo)' : ''}</text>
  <line x1="60" x2="300" y1={y(pAbs)} y2={y(pAbs)} class="nivel" />
  <circle cx="60" cy={y(pAbs)} r="6" class="ponto" />
</svg>

<style>
  .vacuo { stroke: var(--texto-2); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .atm { stroke: var(--fluido); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .seta { stroke-width: 5; }
  .a { stroke: var(--destaque); fill: var(--destaque); }
  .g { stroke: var(--ok); fill: var(--ok); }
  .v { stroke: var(--perigo); fill: var(--perigo); }
  .t { fill: var(--texto-2); font: 12px var(--fonte); }
  .t.a { fill: var(--destaque); }
  .t.g { fill: var(--ok); }
  .t.v { fill: var(--perigo); }
  .t.a, .t.g, .t.v { stroke: none; font-weight: 700; font-family: var(--fonte-mono); }
  .fim { text-anchor: end; }
  .nivel { stroke: var(--texto); stroke-width: 1; stroke-dasharray: 2 3; }
  .ponto { fill: var(--texto); }
</style>
