<script lang="ts">
  // Mostra um tag "desmontado": cada letra com seu papel e significado.
  import { ROTULO_PAPEL, explicarLetras } from '../../lib/isa/letras'

  let {
    letras,
    numero = '',
    modificadores = 0,
  }: { letras: string; numero?: string; modificadores?: number } = $props()

  const partes = $derived(explicarLetras(letras, modificadores))
</script>

<div class="decompor">
  <p class="tag-mono grande">
    {#each partes as p, i (i)}<span class="letra {p.papel}">{p.letra}</span>{/each}{#if numero}<span class="hifen">-</span
      ><span class="letra numero">{numero}</span>{/if}
  </p>
  <dl>
    {#each partes as p, i (i)}
      <div class="linha {p.papel}">
        <dt class="tag-mono">{p.letra}</dt>
        <dd><small>{ROTULO_PAPEL[p.papel]}</small>{p.significado}</dd>
      </div>
    {/each}
    {#if numero}
      <div class="linha numero">
        <dt class="tag-mono">{numero}</dt>
        <dd><small>Número da malha</small>Todos os instrumentos da mesma malha compartilham o número.</dd>
      </div>
    {/if}
  </dl>
</div>

<style>
  .decompor {
    display: grid;
    gap: 0.6rem;
    --c-variavel: var(--fluido);
    --c-modificador-variavel: #a78bfa;
    --c-funcao: var(--destaque);
    --c-modificador-funcao: var(--perigo);
    --c-numero: var(--texto-2);
  }
  .grande {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .letra.variavel,
  .linha.variavel dt {
    color: var(--c-variavel);
  }
  .letra.modificador-variavel,
  .linha.modificador-variavel dt {
    color: var(--c-modificador-variavel);
  }
  .letra.funcao,
  .linha.funcao dt {
    color: var(--c-funcao);
  }
  .letra.modificador-funcao,
  .linha.modificador-funcao dt {
    color: var(--c-modificador-funcao);
  }
  .letra.numero,
  .linha.numero dt,
  .hifen {
    color: var(--c-numero);
  }
  dl {
    margin: 0;
    display: grid;
    gap: 0.35rem;
  }
  .linha {
    display: grid;
    grid-template-columns: 3.2rem 1fr;
    gap: 0.6rem;
    align-items: baseline;
  }
  dt {
    font-weight: 800;
    font-size: 1.05rem;
  }
  dd {
    margin: 0;
    font-size: 0.92rem;
  }
  dd small {
    display: block;
    color: var(--texto-2);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
</style>
