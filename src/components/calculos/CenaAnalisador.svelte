<script lang="ts">
  // Cena de analisadores: eletrodo de pH, célula de condutividade, zircônia, gás, espelho resfriado e calibração.
  import type { CenaAnalisador } from '../../lib/calculos/tipos'
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { cena, t }: { cena: CenaAnalisador; t: number } = $props()
  const relogio = usarRelogio()
  const v = $derived(cena.variante)
  const s = $derived(relogio.s)

  // Sequência R2 (quase aleatória e bem espalhada)
  const pontos = Array.from({ length: 22 }, (_, i) => ({
    x: ((0.5 + i * 0.7548776662) % 1) * 140,
    y: ((0.5 + i * 0.5698402910) % 1) * 90,
    f: 0.6 + ((i * 13) % 10) / 10,
    sinal: i % 2,
  }))
</script>

<svg viewBox="0 0 360 230" role="img" aria-label="Analisador em funcionamento">
  {#if v === 'ph'}
    <path d="M100 70 V196 Q100 206 110 206 H250 Q260 206 260 196 V70" fill="none" stroke="var(--texto-2)" stroke-width="3" />
    <rect x="102" y="100" width="156" height="104" fill="var(--fluido)" opacity="0.3" />
    {#each pontos as p, i (i)}
      <text x={110 + ((p.x + Math.sin(s * p.f + i) * 6) % 140)} y={112 + p.y + Math.cos(s * p.f + i) * 4} class="rot" opacity={i < 6 + 16 * t ? 1 : 0.15}>H⁺</text>
    {/each}
    <rect x="164" y="24" width="14" height="150" rx="6" fill="var(--superficie)" stroke="var(--texto-2)" />
    <circle cx="171" cy="178" r="13" fill="var(--superficie)" stroke="var(--destaque)" stroke-width="2.5" opacity="0.9" />
    <text x="266" y="196" class="rot">bulbo de vidro</text>
    <rect x="272" y="20" width="60" height="34" rx="5" class="instr" />
    <text x="302" y="34" class="instr-t">AT pH</text>
    <text x="302" y="47" class="instr-t">mV</text>
    <path d="M171 24 V14 H302 V20" fill="none" stroke="var(--destaque)" stroke-dasharray="4 3" />
  {:else if v === 'condutividade'}
    <rect x="90" y="40" width="180" height="150" rx="8" fill="var(--fluido)" opacity="0.25" stroke="var(--texto-2)" />
    <rect x="120" y="60" width="8" height="110" fill="var(--texto)" />
    <rect x="232" y="60" width="8" height="110" fill="var(--texto)" />
    <text x="116" y="54" class="rot-f">−</text>
    <text x="230" y="54" class="rot-f">+</text>
    {#each pontos.slice(0, 16) as p, i (i)}
      {@const ida = ((s * (8 + 40 * t) + p.x) % 96) / 96}
      <text x={p.sinal ? 228 - ida * 96 : 132 + ida * 96} y={70 + p.y} class="rot-f" fill={p.sinal ? 'var(--destaque)' : 'var(--ok)'}>{p.sinal ? '+' : '−'}</text>
    {/each}
    <text x="180" y="208" class="rot" text-anchor="middle">íons carregam a corrente entre as placas</text>
  {:else if v === 'zirconia'}
    <rect x="172" y="40" width="16" height="150" fill="var(--p-nafta)" opacity="0.8" />
    <line x1="170" y1="40" x2="170" y2="190" stroke="var(--texto)" stroke-width="2" />
    <line x1="190" y1="40" x2="190" y2="190" stroke="var(--texto)" stroke-width="2" />
    <text x="40" y="34" class="rot-f">gás de combustão</text>
    <text x="210" y="34" class="rot-f">ar de referência</text>
    {#each pontos.slice(0, 5) as p, i (i)}
      <g transform="translate({40 + ((p.x + s * 6) % 110)} {60 + p.y * 1.3})"><circle r="3" fill="var(--perigo)" /><circle cx="6" r="3" fill="var(--perigo)" /></g>
    {/each}
    {#each pontos.slice(0, 18) as p, i (i)}
      <g transform="translate({206 + ((p.x + s * 6) % 120)} {56 + p.y * 1.4})"><circle r="3" fill="var(--perigo)" /><circle cx="6" r="3" fill="var(--perigo)" /></g>
    {/each}
    {#each [0, 1, 2, 3] as i (i)}
      {@const f = ((s * (0.4 + t) + i / 4) % 1)}
      <text x={190 - f * 24} y={70 + i * 32} class="rot" fill="var(--destaque)">O²⁻</text>
    {/each}
    <rect x="150" y="196" width="60" height="26" rx="5" class="instr" />
    <text x="180" y="213" class="instr-t">mV</text>
    <text x="196" y="206" class="rot" text-anchor="start" dx="20">célula a ~700 °C</text>
  {:else if v === 'umidade'}
    <rect x="110" y="150" width="140" height="10" fill="var(--texto-2)" />
    <text x="180" y="178" class="rot" text-anchor="middle">espelho resfriado</text>
    <line x1="80" y1="60" x2="180" y2="150" stroke="var(--destaque)" stroke-width="2" />
    <line x1="180" y1="150" x2="280" y2="60" stroke="var(--destaque)" stroke-width="2" opacity={1 - 0.7 * t} />
    <rect x="60" y="44" width="30" height="20" rx="4" class="instr" />
    <rect x="270" y="44" width="30" height="20" rx="4" class="instr" />
    <text x="56" y="38" class="rot">luz</text>
    <text x="262" y="38" class="rot">detector</text>
    {#each pontos.slice(0, Math.round(20 * t)) as p, i (i)}
      <circle cx={116 + p.x * 0.9} cy={148 - (i % 3)} r={1.5 + (i % 3)} fill="var(--fluido)" />
    {/each}
    <text x="180" y="204" class="rot" text-anchor="middle">o orvalho aparece quando o espelho chega ao ponto de orvalho</text>
  {:else if v === 'calibracao'}
    {#each [{ x: 50, n: 'zero' }, { x: 120, n: 'span' }] as c, i (i)}
      <rect x={c.x} y="80" width="34" height="110" rx="14" fill="var(--superficie-2)" stroke={(i === 0) === t < 0.5 ? 'var(--destaque)' : 'var(--texto-2)'} stroke-width="2" />
      <text x={c.x + 17} y="206" class="rot" text-anchor="middle">{c.n}</text>
      <path d="M{c.x + 17} 80 V54 H250" fill="none" stroke="var(--texto-2)" stroke-width="2" />
    {/each}
    <path d="M{t < 0.5 ? 67 : 137} 80 V54 H250" fill="none" stroke="var(--destaque)" stroke-width="2.5" stroke-dasharray="4 8" stroke-dashoffset={-s * 30} />
    <rect x="250" y="34" width="80" height="44" rx="6" class="instr" />
    <text x="290" y="54" class="instr-t">AT</text>
    <text x="290" y="68" class="instr-t">{t < 0.5 ? 'zero' : 'span'}</text>
  {:else}
    <ellipse cx="120" cy="115" rx="90" ry="70" fill="var(--superficie-2)" opacity="0.6" />
    {#each pontos as p, i (i)}
      <circle cx={50 + ((p.x + Math.sin(s + i) * 6) % 140)} cy={60 + p.y * 1.2 + Math.cos(s * p.f) * 4} r="3.5" fill={i < 2 + 20 * t ? 'var(--destaque)' : 'var(--texto-2)'} opacity={i < 2 + 20 * t ? 1 : 0.25} />
    {/each}
    <text x="120" y="204" class="rot" text-anchor="middle">laranja: moléculas do gás medido</text>
    <path d="M210 115 H260" stroke="var(--texto-2)" stroke-width="3" />
    <rect x="260" y="90" width="76" height="50" rx="6" class="instr" />
    <text x="298" y="112" class="instr-t">AT</text>
    <text x="298" y="126" class="instr-t">ppm</text>
  {/if}
</svg>
