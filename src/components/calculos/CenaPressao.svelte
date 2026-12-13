<script lang="ts">
  // Cena de pressão: coluna na linha de impulso, manômetros de coluna, Bourdon e referência absoluta.
  import type { CenaPressao } from '../../lib/calculos/tipos'
  import { num } from '../../lib/calculos/unidades'

  let { cena, t }: { cena: CenaPressao; t: number } = $props()
  const v = $derived(cena.variante)
  const f = $derived((cena.fracao ?? 0.8) * t)

  // Bourdon: 270° de varredura
  const angulo = (x: number) => (-225 + 270 * x) * (Math.PI / 180)
  const ponto = (x: number, r: number) => [180 + r * Math.cos(angulo(x)), 118 + r * Math.sin(angulo(x)) - 4]
  function arco(a: number, b: number, r: number) {
    const [x1, y1] = ponto(a, r)
    const [x2, y2] = ponto(b, r)
    return `M${x1} ${y1} A${r} ${r} 0 ${(b - a) * 270 > 180 ? 1 : 0} 1 ${x2} ${y2}`
  }
</script>

<svg viewBox="0 0 360 230" role="img" aria-label="Medição de pressão sendo aplicada aos poucos">
  {#if v === 'tomada'}
    {@const yProc = cena.sentido === -1 ? 180 : 36}
    {@const yTx = cena.sentido === -1 ? 40 : 176}
    <rect x="10" y={yProc - 14} width="340" height="28" fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="2" />
    <rect x="12" y={yProc - 12} width="336" height="24" fill="var(--fluido)" opacity={0.2 + 0.5 * t} />
    <line x1="150" y1={yProc + (cena.sentido === -1 ? -14 : 14)} x2="150" y2={yTx} stroke="var(--texto-2)" stroke-width="8" />
    <line x1="150" y1={yProc + (cena.sentido === -1 ? -14 : 14)} x2="150" y2={yTx} stroke="var(--fluido)" stroke-width="5" />
    <rect x="128" y={yTx - 2} width="44" height="30" rx="5" class="instr" />
    <text x="150" y={yTx + 11} class="instr-t">PT</text>
    <text x="150" y={yTx + 23} class="instr-t">{num(4 + 16 * t, 1)} mA</text>
    <line x1="190" y1={yProc} x2="190" y2={yTx + 10} class="cota" />
    <text x="196" y={(yProc + yTx) / 2} class="rot-f">h: coluna de líquido</text>
    <text x="196" y={(yProc + yTx) / 2 + 14} class="rot">soma ρ·g·h na leitura</text>
  {:else if v === 'coluna-u'}
    {@const h = 110 * f}
    <path d="M140 40 V180 Q140 200 160 200 H200 Q220 200 220 180 V40" fill="none" stroke="var(--texto-2)" stroke-width="16" stroke-linecap="round" />
    <path d="M140 {120 + h / 2} V180 Q140 200 160 200 H200 Q220 200 220 180 V{120 - h / 2}" fill="none" stroke="var(--fluido)" stroke-width="11" />
    <path d="M100 40 H140" stroke="var(--destaque)" stroke-width="3" />
    <text x="70" y="36" class="rot-f">P (alta)</text>
    <text x="226" y="34" class="rot">atm / baixa</text>
    <line x1="250" y1={120 - h / 2} x2="250" y2={120 + h / 2} stroke="var(--destaque)" stroke-width="1.5" />
    <line x1="228" y1={120 - h / 2} x2="256" y2={120 - h / 2} class="cota" />
    <line x1="132" y1={120 + h / 2} x2="256" y2={120 + h / 2} class="cota" />
    <text x="258" y="124" class="rot-f">h</text>
  {:else if v === 'inclinado'}
    {@const s = 0.08 + 0.85 * f}
    <rect x="30" y="130" width="60" height="60" rx="4" fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="2" />
    <rect x="32" y={150 + 10 * f} width="56" height={38 - 10 * f} fill="var(--fluido)" opacity="0.6" />
    <line x1="90" y1="180" x2="330" y2="60" stroke="var(--texto-2)" stroke-width="10" stroke-linecap="round" />
    <line x1="90" y1="180" x2={90 + 240 * s} y2={180 - 120 * s} stroke="var(--fluido)" stroke-width="6" stroke-linecap="round" />
    <text x="30" y="122" class="rot-f">P</text>
    <text x={90 + 240 * s} y={168 - 120 * s} class="rot-f">L</text>
    <path d="M140 180 A50 50 0 0 0 135 158" fill="none" stroke="var(--texto-2)" />
    <text x="146" y="174" class="rot">θ</text>
  {:else if v === 'manometro'}
    <circle cx="180" cy="114" r="96" fill="var(--superficie)" stroke="var(--texto-2)" stroke-width="3" />
    <path d={arco(0.25, 0.75, 80)} fill="none" stroke="var(--ok)" stroke-width="8" />
    <path d={arco(0.75, 1, 80)} fill="none" stroke="var(--perigo)" stroke-width="8" opacity="0.7" />
    {#each Array.from({ length: 11 }, (_, i) => i / 10) as x (x)}
      {@const [a1, b1] = ponto(x, 70)}
      {@const [a2, b2] = ponto(x, 86)}
      {@const [a3, b3] = ponto(x, 58)}
      <line x1={a1} y1={b1} x2={a2} y2={b2} stroke="var(--texto)" stroke-width="2" />
      <text x={a3} y={b3 + 4} class="rot" text-anchor="middle">{Math.round(x * 100)}</text>
    {/each}
    {@const [nx, ny] = ponto(Math.min(1, f), 76)}
    <line x1="180" y1="114" x2={nx} y2={ny} stroke="var(--destaque)" stroke-width="4" stroke-linecap="round" />
    <circle cx="180" cy="114" r="7" fill="var(--destaque)" />
    <text x="180" y="227" class="rot" text-anchor="middle">% do fundo de escala · verde: faixa recomendada</text>
  {:else}
    {@const yAtm = 140}
    {@const topo = yAtm - 100 * t}
    <line x1="120" y1="200" x2="120" y2="20" stroke="var(--texto-2)" stroke-width="2" />
    <text x="128" y="204" class="rot">0 absoluto (vácuo perfeito)</text>
    <line x1="110" y1={yAtm} x2="300" y2={yAtm} class="cota" />
    <text x="200" y={yAtm - 6} class="rot">pressão atmosférica local</text>
    <rect x="80" y={Math.min(topo, 200)} width="24" height={200 - Math.min(topo, 200)} fill="var(--fluido)" opacity="0.6" />
    <text x="20" y={topo + 4} class="rot-f">abs</text>
    <rect x="150" y={Math.min(topo, yAtm)} width="24" height={Math.abs(yAtm - topo)} fill="var(--destaque)" opacity="0.7" />
    <text x="180" y={(topo + yAtm) / 2 + 4} class="rot-f">manométrica</text>
  {/if}
</svg>
