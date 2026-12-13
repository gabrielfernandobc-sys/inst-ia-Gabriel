<script lang="ts">
  // Prática: classificar vasos pela NR-13 (classe do fluido × grupo de potencial de risco).
  type Classe = 'A' | 'B' | 'C' | 'D'
  const TABELA: Record<Classe, string[]> = {
    A: ['I', 'I', 'II', 'III', 'III'],
    B: ['I', 'II', 'III', 'IV', 'IV'],
    C: ['I', 'II', 'III', 'IV', 'V'],
    D: ['II', 'III', 'IV', 'V', 'V'],
  }
  const EXEMPLOS = [
    { nome: 'Vaso de topo da destilação (nafta e gás)', classe: 'A' as Classe, p: 0.25, v: 30 },
    { nome: 'Pulmão de ar de instrumentos', classe: 'C' as Classe, p: 0.8, v: 3 },
    { nome: 'Esfera de GLP', classe: 'A' as Classe, p: 1.5, v: 3000 },
    { nome: 'Vaso de óleo combustível a 150 °C', classe: 'B' as Classe, p: 0.6, v: 8 },
    { nome: 'Separador de vapor de baixa pressão', classe: 'C' as Classe, p: 0.35, v: 2 },
  ]

  let classe = $state<Classe>('A')
  let p = $state(0.25) // MPa
  let v = $state(30) // m³
  let modo = $state<'livre' | 'desafio'>('desafio')
  let idx = $state(0)
  let resposta = $state<string | null>(null)

  const pv = $derived(p * v)
  const grupo = $derived(pv >= 100 ? 1 : pv >= 30 ? 2 : pv >= 2.5 ? 3 : pv >= 1 ? 4 : 5)
  const categoria = $derived(TABELA[classe][grupo - 1])
  const mostrar = $derived(modo === 'livre' || resposta !== null)
  const aplica = $derived(classe === 'A' || p * 1000 * v > 8)

  function carregar(i: number) {
    idx = i
    const e = EXEMPLOS[i]
    classe = e.classe
    p = e.p
    v = e.v
    resposta = null
  }
  carregar(0)
  const fmt = (n: number, c = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: c })
</script>

<div class="cls">
  <div class="opcoes" role="group" aria-label="Modo">
    <button aria-pressed={modo === 'desafio'} onclick={() => { modo = 'desafio'; carregar(idx) }}>Desafio: vasos da refinaria</button>
    <button aria-pressed={modo === 'livre'} onclick={() => { modo = 'livre'; resposta = null }}>Calculadora livre</button>
  </div>

  {#if modo === 'desafio'}
    <section class="cartao">
      <p class="sobre">Vaso {idx + 1} de {EXEMPLOS.length}</p>
      <h3>{EXEMPLOS[idx].nome}</h3>
      <p>Fluido classe <strong>{classe}</strong> · P = <strong>{fmt(p)} MPa</strong> · V = <strong>{fmt(v)} m³</strong></p>
      <p>Qual a categoria NR-13?</p>
      <div class="opcoes">
        {#each ['I', 'II', 'III', 'IV', 'V'] as c (c)}
          <button aria-pressed={resposta === c} onclick={() => (resposta = c)}>{c}</button>
        {/each}
      </div>
      {#if resposta}
        <p class="fb" class:ok={resposta === categoria} aria-live="polite">
          {resposta === categoria ? '✓ Certo!' : `✗ A categoria é ${categoria}.`}
          P·V = {fmt(p)} × {fmt(v)} = {fmt(pv)} → grupo {grupo}. Classe {classe} + grupo {grupo} = categoria {categoria}.
        </p>
        {#if idx < EXEMPLOS.length - 1}
          <button class="botao" onclick={() => carregar(idx + 1)}>Próximo vaso →</button>
        {:else}
          <button class="botao botao-secundario" onclick={() => carregar(0)}>Recomeçar</button>
        {/if}
      {/if}
    </section>
  {:else}
    <section class="cartao livre">
      <label><span>Classe do fluido</span>
        <select bind:value={classe}>
          <option value="A">A: inflamável, H₂, tóxico ≤ 20 ppm…</option>
          <option value="B">B: combustível &lt; 200 °C, tóxico &gt; 20 ppm</option>
          <option value="C">C: vapor d’água, ar comprimido, asfixiante simples</option>
          <option value="D">D: outros</option>
        </select>
      </label>
      <label class="controle-faixa"><span>Pressão máxima de operação: <strong>{fmt(p)} MPa</strong> ({fmt(p * 10.197, 1)} kgf/cm²)</span>
        <input type="range" min="0.01" max="5" step="0.01" bind:value={p} /></label>
      <label class="controle-faixa"><span>Volume interno: <strong>{fmt(v, 1)} m³</strong></span>
        <input type="range" min="0.1" max="200" step="0.1" bind:value={v} /></label>
      <p>P·V = <strong>{fmt(pv)}</strong> MPa·m³ → grupo <strong>{grupo}</strong> → categoria <strong>{categoria}</strong>
        {#if !aplica}<br /><span class="fora">Atenção: P·V = {fmt(p * 1000 * v)} kPa·m³ ≤ 8 e fluido não é classe A: este vaso fica fora do campo de aplicação.</span>{/if}
      </p>
    </section>
  {/if}

  <div class="tabela-rolagem">
    <table class="tabela matriz" aria-label="Tabela de categorias NR-13">
      <thead><tr><th>Classe \ Grupo</th>{#each [1, 2, 3, 4, 5] as g (g)}<th class:col={g === grupo && mostrar}>{g}</th>{/each}</tr></thead>
      <tbody>
        {#each Object.entries(TABELA) as [c, linha] (c)}
          <tr class:lin={c === classe && mostrar}>
            <th>{c}</th>
            {#each linha as cat, i (i)}
              <td class:alvo={c === classe && i + 1 === grupo && mostrar}>{cat}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="nota">Grupos (P em MPa, V em m³): 1: P·V ≥ 100 · 2: 30 a 100 · 3: 2,5 a 30 · 4: 1 a 2,5 · 5: menor que 1. Exemplos didáticos.</p>
</div>

<style>
  .cls { display: grid; gap: 0.75rem; }
  h3 { margin: 0.2rem 0 0.5rem; font-size: 1.05rem; }
  .sobre { margin: 0; color: var(--texto-2); font-size: 0.85rem; }
  .fb { padding: 0.6rem; border-radius: 8px; background: color-mix(in srgb, var(--perigo) 12%, transparent); }
  .fb.ok { background: color-mix(in srgb, var(--ok) 14%, transparent); }
  .livre { display: grid; gap: 0.6rem; }
  label { display: grid; gap: 0.25rem; }
  select { padding: 0.5rem; border-radius: 8px; border: 1px solid var(--borda); background: var(--superficie-2); color: var(--texto); font: inherit; }
  .fora { color: var(--perigo); font-size: 0.88rem; }
  .matriz td, .matriz th { text-align: center; }
  .matriz th.col, .matriz tr.lin th { color: var(--destaque); }
  .matriz td { transition: background 0.3s, transform 0.3s; }
  .matriz td.alvo { background: var(--destaque); color: #1a1204; font-weight: 800; }
  .nota { margin: 0; font-size: 0.82rem; color: var(--texto-2); }
</style>
