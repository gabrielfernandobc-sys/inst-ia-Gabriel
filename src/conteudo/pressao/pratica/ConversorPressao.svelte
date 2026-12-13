<script lang="ts">
  // Conversor de unidades de pressão, com referência manométrica ou absoluta.
  const PATM = 101.325 // kPa
  const UNIDADES = [
    { id: 'kPa', nome: 'kPa', fator: 1 },
    { id: 'bar', nome: 'bar', fator: 100 },
    { id: 'kgf', nome: 'kgf/cm²', fator: 98.0665 },
    { id: 'psi', nome: 'psi', fator: 6.894757 },
    { id: 'mca', nome: 'mH₂O (m.c.a.)', fator: 9.80665 },
    { id: 'mmHg', nome: 'mmHg', fator: 0.1333224 },
    { id: 'MPa', nome: 'MPa', fator: 1000 },
  ]
  let valor = $state(10)
  let unidade = $state('kgf')
  let ref = $state<'g' | 'a'>('g')

  const fatorDe = (id: string) => UNIDADES.find((u) => u.id === id)!.fator
  const kpaG = $derived(valor * fatorDe(unidade) - (ref === 'a' ? PATM : 0))
  const kpaA = $derived(kpaG + PATM)
  const f = (n: number) => n.toLocaleString('pt-BR', { maximumSignificantDigits: 5 })
</script>

<div class="conv cartao">
  <div class="entrada">
    <label>Valor <input type="number" step="any" bind:value={valor} /></label>
    <label>Unidade
      <select bind:value={unidade}>{#each UNIDADES as u (u.id)}<option value={u.id}>{u.nome}</option>{/each}</select>
    </label>
    <div class="opcoes" role="group" aria-label="Referência">
      <button aria-pressed={ref === 'g'} onclick={() => (ref = 'g')}>manométrica (g)</button>
      <button aria-pressed={ref === 'a'} onclick={() => (ref = 'a')}>absoluta (a)</button>
    </div>
  </div>
  <div class="tabela-rolagem">
    <table class="tabela">
      <thead><tr><th>Unidade</th><th>Manométrica</th><th>Absoluta</th></tr></thead>
      <tbody>
        {#each UNIDADES as u (u.id)}
          <tr class:sel={u.id === unidade}><td>{u.nome}</td><td>{f(kpaG / u.fator)}</td><td>{f(kpaA / u.fator)}</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if kpaA < 0}<p class="aviso">Pressão absoluta negativa não existe: confira a referência.</p>
  {:else if kpaG < 0}<p class="nota">Manométrica negativa = vácuo (abaixo da atmosfera).</p>{/if}
</div>

<style>
  .conv { display: grid; gap: 0.75rem; padding: 1rem; margin: 1rem 0; }
  .entrada { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; }
  label { display: grid; gap: 0.2rem; font-size: 0.85rem; color: var(--texto-2); }
  input, select { font: inherit; padding: 0.4rem 0.5rem; border-radius: 8px; border: 1px solid var(--borda); background: var(--superficie-2); color: var(--texto); width: 9rem; }
  tr.sel td { color: var(--destaque); font-weight: 700; }
  td:not(:first-child) { font-family: var(--fonte-mono); text-align: right; }
  .aviso { color: var(--perigo); margin: 0; }
  .nota { color: var(--texto-2); margin: 0; }
</style>
