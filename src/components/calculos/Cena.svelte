<script lang="ts">
  // Escolhe a cena animada certa para cada calculadora.
  import type { Cena } from '../../lib/calculos/tipos'
  import CenaAnalisador from './CenaAnalisador.svelte'
  import CenaMalha from './CenaMalha.svelte'
  import CenaPressao from './CenaPressao.svelte'
  import CenaTanque from './CenaTanque.svelte'
  import CenaTermica from './CenaTermica.svelte'
  import CenaTubo from './CenaTubo.svelte'

  let { cena, t }: { cena: Cena; t: number } = $props()
</script>

<div class="cena">
  {#if cena.tipo === 'tanque'}
    <CenaTanque {cena} {t} />
  {:else if cena.tipo === 'tubo'}
    <CenaTubo {cena} {t} />
  {:else if cena.tipo === 'termica'}
    <CenaTermica {cena} {t} />
  {:else if cena.tipo === 'pressao'}
    <CenaPressao {cena} {t} />
  {:else if cena.tipo === 'analisador'}
    <CenaAnalisador {cena} {t} />
  {:else}
    <CenaMalha {cena} {t} />
  {/if}
</div>

<style>
  .cena {
    display: grid;
    place-items: center;
    padding: 0.25rem;
    border-radius: 10px;
    background: var(--fundo);
  }
  .cena :global(svg) {
    width: 100%;
    max-width: 460px;
    height: auto;
    display: block;
  }
  .cena :global(.rot) {
    fill: var(--texto-2);
    font: 11px var(--fonte);
  }
  .cena :global(.rot-f) {
    fill: var(--texto);
    font: 700 11px var(--fonte-mono);
  }
  .cena :global(.cota) {
    stroke: var(--texto-2);
    stroke-width: 1;
    stroke-dasharray: 3 3;
    fill: none;
  }
  .cena :global(.parede) {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
    stroke-width: 2;
  }
  .cena :global(.instr) {
    fill: var(--superficie);
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .cena :global(.instr-t) {
    fill: var(--texto);
    font: 700 10px var(--fonte-mono);
    text-anchor: middle;
  }
</style>
