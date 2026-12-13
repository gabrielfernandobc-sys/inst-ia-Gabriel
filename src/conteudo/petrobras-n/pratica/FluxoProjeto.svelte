<script lang="ts">
  // Prática: do P&ID ao campo. O usuário segue o "caminho" de um tag pelos documentos de projeto.
  const ETAPAS = [
    { doc: 'Fluxograma de engenharia (P&ID)', norma: 'N-58', faz: 'O tag FT-12101 nasce aqui, com balão, malha e ligação ao processo.', icone: '📐' },
    { doc: 'Lista de instrumentos', norma: 'N-2833', faz: 'O tag ganha uma linha: serviço, faixa, tipo de medidor e documentos relacionados.', icone: '📋' },
    { doc: 'Folha de dados', norma: 'N-2802', faz: 'Especificação de compra: fluido, condições de processo, material, sinal, certificação Ex.', icone: '🧾' },
    { doc: 'Detalhe típico de instalação', norma: 'N-2791 · N-1931', faz: 'Como montar: tomadas, linhas de impulso, manifold e materiais conforme o fluido.', icone: '🔩' },
    { doc: 'Diagrama de malha / interligação', norma: 'N-1883', faz: 'Do transmissor ao cartão do SDCD, borne a borne, com cabos e caixas de junção.', icone: '🔌' },
    { doc: 'Montagem e condicionamento', norma: 'N-858', faz: 'Instalação, teste de malha e calibração antes da partida.', icone: '✅' },
  ]
  let atual = $state(0)
  let auto = $state(false)
  $effect(() => {
    if (!auto) return
    const id = setInterval(() => { atual = (atual + 1) % ETAPAS.length }, 2600)
    return () => clearInterval(id)
  })
  const W = 560
  const passo = W / ETAPAS.length
</script>

<div class="fluxo">
  <div class="barra">
    <p>Siga o tag <strong class="tag-mono">FT-12101</strong> pelos documentos de projeto até o campo.</p>
    <button class="botao botao-secundario" onclick={() => (auto = !auto)}>{auto ? '⏸ Pausar' : '▶ Animar'}</button>
  </div>
  <svg viewBox="0 0 {W} 110" role="img" aria-label="Sequência de documentos: P&ID, lista de instrumentos, folha de dados, típico de instalação, diagrama de malha e montagem">
    <line x1={passo / 2} y1="45" x2={W - passo / 2} y2="45" class="trilho" />
    <line x1={passo / 2} y1="45" x2={passo / 2 + atual * passo} y2="45" class="feito" />
    {#each ETAPAS as e, i (e.doc)}
      <g class="no" class:ativo={i === atual} class:passou={i < atual} role="button" tabindex="0" aria-label={e.doc}
        onclick={() => { atual = i; auto = false }} onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { atual = i; auto = false } }}>
        <circle cx={passo / 2 + i * passo} cy="45" r={i === atual ? 24 : 18} />
        <text x={passo / 2 + i * passo} y="51" class="ic">{e.icone}</text>
        <text x={passo / 2 + i * passo} y="92" class="nm">{e.norma}</text>
      </g>
    {/each}
    <circle r="5" class="pulso" cx={passo / 2 + atual * passo} cy="45" />
  </svg>
  <section class="cartao detalhe" aria-live="polite">
    <p class="sobre">Etapa {atual + 1} de {ETAPAS.length} · {ETAPAS[atual].norma}</p>
    <h3>{ETAPAS[atual].doc}</h3>
    <p>{ETAPAS[atual].faz}</p>
    <div class="nav">
      <button class="botao botao-secundario" disabled={atual === 0} onclick={() => { atual--; auto = false }}>← Anterior</button>
      <button class="botao" disabled={atual === ETAPAS.length - 1} onclick={() => { atual++; auto = false }}>Próxima →</button>
    </div>
  </section>
  <p class="nota">Fluxo simplificado e didático. A divisão exata de documentos depende do projeto e da revisão das normas.</p>
</div>

<style>
  .fluxo { display: grid; gap: 0.75rem; }
  .barra { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: space-between; }
  .barra p { margin: 0; }
  svg { width: 100%; height: auto; }
  .trilho { stroke: var(--borda); stroke-width: 4; }
  .feito { stroke: var(--destaque); stroke-width: 4; transition: x2 0.5s; }
  .no { cursor: pointer; }
  .no circle { fill: var(--superficie-2); stroke: var(--borda); stroke-width: 2; transition: r 0.3s, fill 0.3s; }
  .no.passou circle { stroke: var(--destaque); }
  .no.ativo circle { fill: var(--destaque-fundo); stroke: var(--destaque); stroke-width: 3; }
  .ic { font-size: 16px; text-anchor: middle; pointer-events: none; }
  .nm { fill: var(--texto-2); font: 600 10px var(--fonte-mono); text-anchor: middle; }
  .no.ativo .nm { fill: var(--destaque); }
  .pulso { fill: var(--destaque); transition: cx 0.5s; opacity: 0.8; }
  .sobre { margin: 0; font-size: 0.85rem; color: var(--texto-2); }
  h3 { margin: 0.2rem 0 0.4rem; }
  .nav { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .nota { margin: 0; font-size: 0.82rem; color: var(--texto-2); }
</style>
