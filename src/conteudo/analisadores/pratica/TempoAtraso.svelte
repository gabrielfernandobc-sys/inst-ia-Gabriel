<script lang="ts">
  // Prática: calcular o tempo de atraso de um sistema de amostragem, com e sem fast loop.
  let metros = $state(60)
  let diam = $state(6) // mm, diâmetro interno
  let vazaoAnalisador = $state(1) // L/min
  let fastLoop = $state(false)
  let vazaoFast = $state(15) // L/min
  let condic = $state(30) // s no condicionamento
  let ciclo = $state(240) // s de ciclo de análise

  const volume = $derived(Math.PI * ((diam / 1000) / 2) ** 2 * metros * 1000) // litros
  const vazaoLinha = $derived(fastLoop ? vazaoFast : vazaoAnalisador)
  const transporte = $derived((volume / vazaoLinha) * 60) // s
  const total = $derived(transporte + condic + ciclo)
  const fmt = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`)
  const partes = $derived([
    { nome: 'Transporte', s: transporte, cor: 'var(--fluido)' },
    { nome: 'Condicionamento', s: condic, cor: 'var(--destaque)' },
    { nome: 'Ciclo de análise', s: ciclo, cor: 'var(--ok)' },
  ])
</script>

<div class="atraso">
  <div class="controles">
    <label class="controle-faixa"><span>Comprimento da linha: <strong>{metros} m</strong></span><input type="range" min="5" max="200" step="5" bind:value={metros} /></label>
    <label class="controle-faixa"><span>Diâmetro interno do tubo: <strong>{diam} mm</strong></span><input type="range" min="2" max="15" step="1" bind:value={diam} /></label>
    <label class="controle-faixa"><span>Vazão para o analisador: <strong>{vazaoAnalisador} L/min</strong></span><input type="range" min="0.2" max="5" step="0.1" bind:value={vazaoAnalisador} /></label>
    <label class="chave"><input type="checkbox" bind:checked={fastLoop} /> Usar fast loop</label>
    {#if fastLoop}
      <label class="controle-faixa"><span>Vazão do fast loop: <strong>{vazaoFast} L/min</strong></span><input type="range" min="2" max="60" step="1" bind:value={vazaoFast} /></label>
    {/if}
    <label class="controle-faixa"><span>Condicionamento: <strong>{condic} s</strong> · Ciclo do analisador: <strong>{fmt(ciclo)}</strong></span>
      <input type="range" min="30" max="900" step="30" bind:value={ciclo} aria-label="Ciclo do analisador" /></label>
  </div>

  <div class="cartao resultado" aria-live="polite">
    <p>Volume da linha: <strong>{volume.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L</strong></p>
    <p class="total">Atraso total: <strong>{fmt(total)}</strong></p>
    <div class="barra-total">
      {#each partes as p (p.nome)}<span style:flex-grow={p.s} style:background={p.cor} title="{p.nome}: {fmt(p.s)}"></span>{/each}
    </div>
    <ul class="leg">
      {#each partes as p (p.nome)}<li><span class="amostra" style:background={p.cor}></span>{p.nome}: {fmt(p.s)}</li>{/each}
    </ul>
    {#if !fastLoop && transporte > 120}
      <p class="dica">O transporte está dominando. Ligue o fast loop e veja o efeito.</p>
    {/if}
  </div>
</div>

<style>
  .atraso { display: grid; gap: 1rem; }
  @media (min-width: 760px) { .atraso { grid-template-columns: 1fr 1fr; align-items: start; } }
  .controles { display: grid; gap: 0.6rem; }
  .chave { display: flex; gap: 0.5rem; align-items: center; }
  .chave input { accent-color: var(--destaque); width: 18px; height: 18px; }
  .resultado p { margin: 0.3rem 0; }
  .total { font-size: 1.2rem; }
  .barra-total { display: flex; height: 18px; border-radius: 6px; overflow: hidden; margin: 0.5rem 0; }
  .barra-total span { transition: flex-grow 0.3s; }
  .leg { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.2rem; font-size: 0.88rem; }
  .amostra { display: inline-block; width: 10px; height: 10px; margin-right: 0.4rem; border-radius: 2px; }
  .dica { color: var(--destaque); font-weight: 600; }
</style>
