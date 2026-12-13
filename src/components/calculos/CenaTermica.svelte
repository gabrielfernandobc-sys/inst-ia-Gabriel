<script lang="ts">
  // Cena de temperatura: o processo esquenta e o sensor responde (termopar, RTD, termistor, pirômetro).
  import type { CenaTermica } from '../../lib/calculos/tipos'
  import { num } from '../../lib/calculos/unidades'
  import { corTemperatura, usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { cena, t }: { cena: CenaTermica; t: number } = $props()
  const relogio = usarRelogio()

  const T = $derived(cena.de + (cena.ate - cena.de) * t)
  const cor = $derived(corTemperatura(T))
  const v = $derived(cena.variante)
  const fluxo = $derived((relogio.s * (10 + 60 * t)) % 24)
  const ondas = $derived([0, 1, 2, 3].map((i) => 70 + (((relogio.s * 70 + i * 52) % 208) + 208) % 208))
  const fios = $derived(cena.fios ?? 2)
</script>

<svg viewBox="0 0 360 220" role="img" aria-label="Sensor de temperatura respondendo ao aquecimento do processo">
  {#if v === 'pirometro'}
    <rect x="16" y="30" width="44" height="160" rx="4" fill={cor} stroke="var(--texto-2)" />
    <text x="38" y="208" class="rot" text-anchor="middle">superfície</text>
    {#each ondas as x, i (i)}
      <path d="M{x} 110 q6 -{6 + 6 * t} 12 0 t12 0" fill="none" stroke={cor} stroke-width="2.5" opacity={0.25 + 0.75 * t} />
    {/each}
    <path d="M282 96 H336 V124 H312 L304 160 H292 L298 124 H282 Z" class="instr" />
    <circle cx="282" cy="110" r="10" fill="var(--superficie)" stroke="var(--texto-2)" />
    <text x="314" y="114" class="instr-t">TT</text>
    <text x="300" y="80" class="rot-f">{num(T, 0)} °C</text>
  {:else}
    <!-- processo aquecido -->
    <rect x="10" y="36" width="120" height="150" rx="10" fill={cor} opacity="0.85" stroke="var(--texto-2)" />
    <text x="70" y="204" class="rot" text-anchor="middle">processo · {num(T, 0)} °C</text>
    <!-- poço/bainha -->
    <rect x="56" y="104" width="120" height="14" rx="7" fill="var(--superficie-2)" stroke="var(--texto-2)" />
    <rect x="176" y="92" width="34" height="38" rx="5" fill="var(--superficie)" stroke="var(--texto-2)" />
    <text x="193" y="146" class="rot" text-anchor="middle">cabeçote</text>

    {#if v === 'termopar'}
      <circle cx="66" cy="111" r="5" fill="var(--destaque)" />
      <text x="40" y="96" class="rot-f">junta quente</text>
      <path d="M66 108 H193 M193 108 C 240 108, 240 70, 286 70" fill="none" stroke="var(--perigo)" stroke-width="2.5" />
      <path d="M66 114 H193 M193 114 C 250 114, 250 90, 286 90" fill="none" stroke="var(--texto)" stroke-width="2.5" />
      <path d="M193 108 C 240 108, 240 70, 286 70" fill="none" stroke="var(--destaque)" stroke-width="2.5" stroke-dasharray="3 21" stroke-dashoffset={-fluxo} />
      <rect x="286" y="58" width="22" height="44" rx="3" fill="var(--superficie-2)" stroke="var(--texto-2)" />
      <text x="297" y="118" class="rot" text-anchor="middle">junta de</text>
      <text x="297" y="130" class="rot" text-anchor="middle">referência</text>
      <rect x="314" y="64" width="40" height="32" rx="5" class="instr" />
      <text x="334" y="77" class="instr-t">TT</text>
      <text x="334" y="89" class="instr-t">mV</text>
      <text x="230" y="64" class="rot">+</text>
      <text x="236" y="122" class="rot">−</text>
    {:else if v === 'rtd' || v === 'ntc'}
      {#if v === 'rtd'}
        <path d="M60 111 l4 -5 l4 10 l4 -10 l4 10 l4 -10 l4 10 l4 -5" fill="none" stroke="var(--destaque)" stroke-width="2" />
        <text x="44" y="96" class="rot-f">Pt100</text>
      {:else}
        <circle cx="70" cy="111" r="7" fill="var(--destaque)" />
        <text x="50" y="96" class="rot-f">NTC</text>
      {/if}
      {#each Array.from({ length: fios }, (_, i) => i) as i (i)}
        {@const yy = 60 + i * 18}
        <path d="M193 {100 + i * 4} C 230 {100 + i * 4}, 240 {yy}, 300 {yy}" fill="none" stroke={i % 2 ? 'var(--texto)' : 'var(--perigo)'} stroke-width="2" />
        <rect x="244" y={yy - 4 + (i === 0 ? 1 : 0)} width="16" height="8" rx="2" fill="var(--superficie-2)" stroke="var(--texto-2)" opacity="0.9" />
      {/each}
      <text x="236" y={60 + fios * 18 + 8} class="rot">R do fio</text>
      <rect x="300" y="50" width="48" height={fios * 18 + 10} rx="5" class="instr" />
      <text x="324" y={60 + fios * 9} class="instr-t">TT</text>
      <text x="324" y={72 + fios * 9} class="instr-t">{fios} fios</text>
      <path d="M193 104 C 230 104, 240 60, 300 60" fill="none" stroke="var(--destaque)" stroke-width="2" stroke-dasharray="3 21" stroke-dashoffset={-fluxo} />
    {/if}
  {/if}
</svg>
