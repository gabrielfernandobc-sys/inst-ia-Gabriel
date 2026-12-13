<script lang="ts">
  // Interativo: o usuário escolhe ou digita um tag e vê cada letra explicada.
  import { untrack } from 'svelte'
  import { detectarModificadores } from '../../lib/isa/letras'
  import DecomporTag from './DecomporTag.svelte'

  let { exemplos = ['FIC-101', 'PDT-110', 'LAHH-113', 'TSHH-205', 'PSV-112', 'FQI-301', 'AT-111'] }: { exemplos?: string[] } =
    $props()

  let texto = $state(untrack(() => exemplos[0]))

  const analise = $derived.by(() => {
    const m = texto.toUpperCase().trim().match(/^([A-Z]{1,6})(?:[-\s]*([0-9A-Z]{1,8}))?$/)
    if (!m) return null
    return { letras: m[1], numero: m[2] ?? '', mods: detectarModificadores(m[1]) }
  })
</script>

<div class="explicador">
  <label>
    <span>Digite um tag ou toque num exemplo</span>
    <input bind:value={texto} maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" />
  </label>
  <div class="chips">
    {#each exemplos as ex (ex)}
      <button class:ativo={texto === ex} onclick={() => (texto = ex)}>{ex}</button>
    {/each}
  </div>
  <div class="saida" aria-live="polite">
    {#if analise}
      <DecomporTag letras={analise.letras} numero={analise.numero} modificadores={analise.mods} />
    {:else}
      <p class="erro">Use letras seguidas do número, como <code>LIC-201</code>.</p>
    {/if}
  </div>
</div>

<style>
  .explicador {
    display: grid;
    gap: 0.75rem;
    width: 100%;
    text-align: left;
  }
  label {
    display: grid;
    gap: 0.3rem;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  input {
    padding: 0.6rem 0.75rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--fundo);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 1.1rem;
    text-transform: uppercase;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .chips button {
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    background: var(--superficie-2);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 0.85rem;
    cursor: pointer;
  }
  .chips .ativo {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .saida {
    padding: 0.9rem;
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .erro {
    margin: 0;
    color: var(--texto-2);
  }
</style>
