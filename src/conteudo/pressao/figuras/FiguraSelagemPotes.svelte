<script lang="ts">
  // FT por placa com pernas seladas com glicerina: perna de alta perde selante por um dreno,
  // a leitura cai, e a reposição pelo tê de enchimento traz o ΔP de volta.
  import { usarTempo } from '../../../lib/tempo.svelte'
  import { erroPerdaSelante } from '../selagem'

  const D_SEL = 1.26 // glicerina
  const D_PROC = 0.76 // nafta pesada instável (Anexo E: glicerina)
  const DP_REAL = 1250 // mmH2O
  const SPAN = 2500
  const PERDA_MAX = 300 // mm
  const PX_MAX = 60 // px de linha que esvaziam

  const FASES = [
    { nome: 'Selado: interfaces na mesma elevação, o FT lê só o ΔP da placa', dur: 4 },
    { nome: 'Dreno da perna de alta passando: a glicerina sai e a nafta ocupa o lugar', dur: 4 },
    { nome: 'Coluna mais leve na alta: o FT lê menos que o ΔP real', dur: 3 },
    { nome: 'Reposição pelo tê de enchimento, com purga do ar: o zero volta', dur: 4 },
    { nome: 'Selado de novo', dur: 1 },
  ]
  const TOTAL = FASES.reduce((s, f) => s + f.dur, 0)
  const relogio = usarTempo(9)
  const estado = $derived.by(() => {
    let r = relogio.t % TOTAL
    for (let i = 0; i < FASES.length; i++) {
      if (r < FASES[i].dur) return { i, p: r / FASES[i].dur }
      r -= FASES[i].dur
    }
    return { i: 0, p: 0 }
  })
  const suave = (x: number) => x * x * (3 - 2 * x)
  // fração da perda máxima (0 a 1)
  const fracao = $derived(estado.i === 1 ? suave(estado.p) : estado.i === 2 ? 1 : estado.i === 3 ? 1 - suave(estado.p) : 0)
  const perdaMm = $derived(fracao * PERDA_MAX)
  const erro = $derived(erroPerdaSelante(D_SEL, D_PROC, perdaMm, 'alta'))
  const lido = $derived(DP_REAL + erro)
  const pct = $derived((erro / SPAN) * 100)

  // geometria
  const XH = 150
  const XL = 290
  const Y_INT = 85 // interface normal, dentro do pote
  const Y_FUNDO_POTE = 100
  const yi = $derived(Y_INT + fracao * PX_MAX) // interface da perna de alta

  const f = (v: number, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<svg viewBox="0 0 440 262" role="img" aria-label="Transmissor de vazão com potes de selagem com glicerina; a perna de alta perde selante, a leitura cai e volta ao normal depois da reposição">
  <!-- linha de processo e placa -->
  <line x1="20" y1="36" x2="420" y2="36" class="tubo" />
  <line x1="220" y1="22" x2="220" y2="50" class="placa" />
  <text x="220" y="16" class="t">nafta pesada instável (0,76) · placa de orifício</text>

  <!-- tomadas cheias de processo -->
  <line x1={XH} y1="44" x2={XH} y2="72" class="proc" />
  <line x1={XL} y1="44" x2={XL} y2="72" class="proc" />

  <!-- potes: processo em cima, glicerina embaixo -->
  {#each [{ x: XH, y: Math.min(yi, Y_FUNDO_POTE) }, { x: XL, y: Y_INT }] as p (p.x)}
    <rect x={p.x - 12} y="70" width="24" height={p.y - 70} class="proc-f" />
    <rect x={p.x - 12} y={p.y} width="24" height={Y_FUNDO_POTE - p.y} class="sel-f" />
    <rect x={p.x - 12} y="70" width="24" height="30" rx="3" class="pote" />
    <!-- tê de enchimento no topo do pote -->
    <rect x={p.x + 12} y="73" width="9" height="6" class="te" />
  {/each}
  <line x1="120" y1={Y_INT} x2="320" y2={Y_INT} class="cota" />
  <text x="220" y={Y_INT - 4} class="t">mesma elevação</text>

  <!-- perna de alta: processo acima da interface, glicerina abaixo -->
  {#if yi > Y_FUNDO_POTE}
    <line x1={XH} y1={Y_FUNDO_POTE} x2={XH} y2={yi} class="proc" />
  {/if}
  <path d="M{XH} {Math.max(yi, Y_FUNDO_POTE)} V196 H190" class="sel" />
  <path d="M{XL} {Y_FUNDO_POTE} V196 H250" class="sel" />

  <!-- dreno da perna de alta, pingando na fase 2 -->
  <line x1={XH} y1="176" x2={XH - 16} y2="176" class="dreno" />
  {#if estado.i === 1}
    {#each [0, 0.33, 0.66] as k (k)}
      <circle cx={XH - 18} cy={180 + ((estado.p * 3 + k) % 1) * 26} r="2.6" class="gota" />
    {/each}
  {/if}
  <!-- reposição pelo tê, na fase 4 -->
  {#if estado.i === 3}
    <path d="M{XH + 30} 62 L{XH + 22} 74" class="seta" />
    <text x={XH + 32} y="58" class="t-esq">enchendo</text>
  {/if}

  <!-- transmissor -->
  <rect x="190" y="180" width="60" height="34" rx="6" class="tx" class:erro={Math.abs(pct) > 0.5} />
  <text x="220" y="201" class="l">FT</text>
  <text x="196" y="228" class="t-esq">H</text>
  <text x="238" y="228" class="t-esq">L</text>

  <!-- legenda à esquerda -->
  <rect x="20" y="112" width="12" height="12" class="sel-f" />
  <text x="36" y="122" class="t-esq">glicerina (1,26)</text>
  <rect x="20" y="130" width="12" height="12" class="proc-f" />
  <text x="36" y="140" class="t-esq">nafta (0,76)</text>

  <!-- leitura -->
  <rect x="318" y="110" width="112" height="66" rx="8" class="caixa" />
  <text x="374" y="127" class="t">ΔP real {f(DP_REAL)}</text>
  <text x="374" y="146" class="v" class:ruim={Math.abs(pct) > 0.5}>lido {f(lido)}</text>
  <text x="374" y="166" class="t">erro {pct < -0.05 ? '−' : ''}{f(Math.abs(pct), 1)}% da faixa</text>

  <rect x="10" y="234" width="420" height="24" rx="6" class="faixa" />
  <text x="220" y="250" class="legenda">{FASES[estado.i].nome}</text>
</svg>

<style>
  .tubo { stroke: var(--p-nafta); stroke-width: 14; opacity: 0.75; }
  .placa { stroke: var(--texto); stroke-width: 3; }
  .proc { stroke: var(--p-nafta); stroke-width: 6; }
  .proc-f { fill: var(--p-nafta); opacity: 0.85; }
  .sel { fill: none; stroke: #a78bfa; stroke-width: 6; }
  .sel-f { fill: #a78bfa; }
  .pote { fill: none; stroke: var(--texto-2); stroke-width: 2; }
  .te { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 1.5; }
  .cota { stroke: var(--texto-2); stroke-width: 1; stroke-dasharray: 4 4; }
  .dreno { stroke: var(--texto-2); stroke-width: 4; }
  .gota { fill: #a78bfa; }
  .seta { stroke: #a78bfa; stroke-width: 3; stroke-linecap: round; }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .tx.erro { stroke: var(--perigo); }
  .l { fill: var(--texto); font: 700 13px var(--fonte-mono); text-anchor: middle; }
  .t { fill: var(--texto-2); font: 10.5px var(--fonte); text-anchor: middle; }
  .t-esq { fill: var(--texto-2); font: 10.5px var(--fonte); text-anchor: start; }
  .caixa { fill: var(--superficie-2); stroke: var(--borda); }
  .v { fill: var(--texto); font: 700 13px var(--fonte-mono); text-anchor: middle; }
  .v.ruim { fill: var(--perigo); }
  .faixa { fill: var(--superficie); stroke: var(--borda); }
  .legenda { fill: var(--destaque); font: 700 11.5px var(--fonte); text-anchor: middle; }
</style>
