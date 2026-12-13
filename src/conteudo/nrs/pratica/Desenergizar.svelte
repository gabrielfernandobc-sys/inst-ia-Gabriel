<script lang="ts">
  // Prática: colocar na ordem os passos de desenergização da NR-10 (redação atual).
  const CORRETA = [
    'Seccionamento',
    'Impedimento de reenergização',
    'Constatação da ausência de tensão',
    'Aterramento temporário com equipotencialização',
    'Proteção dos elementos energizados na zona controlada',
    'Sinalização de impedimento de reenergização',
  ]
  const DICAS: Record<string, string> = {
    Seccionamento: 'Abrir o disjuntor ou chave que alimenta o circuito.',
    'Impedimento de reenergização': 'Cadeado e etiqueta pessoal no dispositivo de seccionamento.',
    'Constatação da ausência de tensão': 'Medir com detector testado antes e depois, em todas as fases.',
    'Aterramento temporário com equipotencialização': 'Só depois de constatar que não há tensão; protege contra reenergização acidental e tensões induzidas.',
    'Proteção dos elementos energizados na zona controlada': 'Anteparos e coberturas isolantes em partes vizinhas que continuam energizadas.',
    'Sinalização de impedimento de reenergização': 'Placas e avisos indicando a condição do circuito.',
  }
  function embaralhar<T>(l: T[]): T[] {
    const a = [...l]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
    return a
  }
  let disponiveis = $state(embaralhar(CORRETA))
  let escolhidos = $state<string[]>([])
  let erro = $state<string | null>(null)

  function escolher(p: string) {
    const esperado = CORRETA[escolhidos.length]
    if (p !== esperado) {
      erro = `"${p}" ainda não. Pense no que precisa estar garantido antes.`
      return
    }
    erro = null
    escolhidos = [...escolhidos, p]
    disponiveis = disponiveis.filter((d) => d !== p)
  }
  function reiniciar() { disponiveis = embaralhar(CORRETA); escolhidos = []; erro = null }
  const pronto = $derived(escolhidos.length === CORRETA.length)
</script>

<div class="des">
  <p>Toque nos passos na ordem em que devem ser feitos para considerar o circuito desenergizado.</p>
  <ol class="feitos">
    {#each CORRETA as _, i (i)}
      <li class:ok={escolhidos[i]}>
        <span class="num tag-mono">{i + 1}</span>
        {#if escolhidos[i]}<span><strong>{escolhidos[i]}</strong><br /><small>{DICAS[escolhidos[i]]}</small></span>{:else}<span class="vazio">…</span>{/if}
      </li>
    {/each}
  </ol>
  {#if !pronto}
    <div class="disp">
      {#each disponiveis as p (p)}<button onclick={() => escolher(p)}>{p}</button>{/each}
    </div>
    {#if erro}<p class="erro" aria-live="polite">{erro}</p>{/if}
  {:else}
    <p class="fim">✓ Sequência completa! Só agora a instalação é considerada desenergizada e liberada para o trabalho.</p>
    <button class="botao botao-secundario" onclick={reiniciar}>Fazer de novo</button>
  {/if}
  <p class="nota">Sequência da redação atual da NR-10. Confira o texto da nova redação (vigente a partir de junho de 2027).</p>
</div>

<style>
  .des { display: grid; gap: 0.75rem; }
  .feitos { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; }
  .feitos li { display: flex; gap: 0.6rem; align-items: flex-start; padding: 0.5rem 0.7rem; border: 1px dashed var(--borda); border-radius: 10px; }
  .feitos li.ok { border-style: solid; border-color: var(--ok); background: color-mix(in srgb, var(--ok) 10%, transparent); animation: entrar 0.3s ease-out; }
  .num { color: var(--texto-2); font-weight: 700; }
  .vazio { color: var(--texto-2); }
  small { color: var(--texto-2); }
  .disp { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .disp button { padding: 0.55rem 0.8rem; border: 1px solid var(--borda); border-radius: 10px; background: var(--superficie); color: var(--texto); font: inherit; cursor: pointer; }
  .disp button:hover { border-color: var(--destaque); }
  .erro { margin: 0; color: var(--perigo); }
  .fim { margin: 0; font-weight: 650; color: var(--ok); }
  .nota { margin: 0; font-size: 0.82rem; color: var(--texto-2); }
  @keyframes entrar { from { transform: translateX(-8px); opacity: 0; } }
</style>
