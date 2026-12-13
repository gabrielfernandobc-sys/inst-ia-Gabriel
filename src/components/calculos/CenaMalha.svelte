<script lang="ts">
  // Cena da malha 4–20 mA: fonte, transmissor e carga, com a corrente circulando.
  import type { CenaMalha } from '../../lib/calculos/tipos'
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { cena, t }: { cena: CenaMalha; t: number } = $props()
  const relogio = usarRelogio()
  const desloc = $derived(-(relogio.s * (20 + 80 * t)) % 20)
  const caminho = 'M70 60 H290 V170 H70 Z'
</script>

<svg viewBox="0 0 360 230" role="img" aria-label="Malha de corrente 4 a 20 mA">
  <path d={caminho} fill="none" stroke="var(--texto-2)" stroke-width="2.5" />
  <path d={caminho} fill="none" stroke="var(--destaque)" stroke-width="3" stroke-dasharray="3 17" stroke-dashoffset={desloc} />
  <!-- fonte -->
  <rect x="44" y="95" width="52" height="40" rx="5" fill="var(--superficie)" stroke="var(--texto-2)" stroke-width="2" />
  <text x="70" y="113" class="instr-t">fonte</text>
  <text x="70" y="126" class="instr-t">24 Vcc</text>
  <!-- transmissor -->
  <rect x="262" y="92" width="56" height="46" rx="6" class="instr" />
  <text x="290" y="112" class="instr-t">TX</text>
  <text x="290" y="126" class="instr-t">{cena.variante === 'calibracao' ? 'teste' : '4–20 mA'}</text>
  <!-- carga -->
  <path d="M150 170 l6 -8 l8 16 l8 -16 l8 16 l8 -16 l8 16 l6 -8" fill="var(--fundo)" stroke="var(--texto)" stroke-width="2" />
  <text x="180" y="198" class="rot" text-anchor="middle">{cena.variante === 'carga' ? 'cabo + barreira + resistor' : 'resistor 250 Ω (1–5 V)'}</text>
  {#if cena.variante === 'calibracao'}
    <rect x="150" y="20" width="60" height="30" rx="5" fill="var(--superficie)" stroke="var(--ok)" stroke-width="2" />
    <text x="180" y="39" class="instr-t">padrão</text>
    <path d="M210 35 H290 V92" fill="none" stroke="var(--ok)" stroke-dasharray="4 3" />
  {/if}
  {#if cena.variante !== 'calibracao'}<text x="150" y="52" class="rot">corrente da malha</text>{/if}
</svg>
