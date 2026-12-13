<script lang="ts">
  // Prática: explorar o P&ID tocando nos instrumentos, ou seguir o tour guiado malha a malha.
  import DecomporTag from '../../../components/isa/DecomporTag.svelte'
  import { ROTULO_FUNCAO, ROTULO_LOCAL } from '../../../components/isa/tipos'
  import { INSTRUMENTOS, MALHAS, PRODUTOS, membrosDaMalha, type Produto } from './dados'
  import PidDestilacao from './PidDestilacao.svelte'

  let selecionado = $state<string | null>(null)
  let malhaFixada = $state<string | null>(null)
  let tour = $state<number | null>(null)
  let tocou = $state(false)
  let legendaAberta = $state(false)

  const instrumento = $derived(INSTRUMENTOS.find((i) => i.tag === selecionado))
  const malhaAtiva = $derived(tour !== null ? MALHAS[tour].id : (malhaFixada ?? instrumento?.malha ?? null))
  const malha = $derived(MALHAS.find((m) => m.id === malhaAtiva))

  let painel = $state<HTMLElement>()

  // No computador, rola só o necessário para o painel de detalhes aparecer.
  $effect(() => {
    if (selecionado && painel && matchMedia('(min-width: 760px)').matches) {
      const r = painel.getBoundingClientRect()
      if (r.top > innerHeight - 120) painel.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  })

  function selecionar(tag: string) {
    tocou = true
    if (selecionado === tag) {
      selecionado = null
      return
    }
    selecionado = tag
    const m = INSTRUMENTOS.find((i) => i.tag === tag)?.malha
    if (tour !== null && m !== MALHAS[tour].id) tour = null
    malhaFixada = null
  }

  function iniciarTour() {
    tour = 0
    selecionado = null
    tocou = true
  }

  function irPara(n: number) {
    tour = Math.max(0, Math.min(MALHAS.length - 1, n))
    selecionado = null
  }

  function fechar() {
    selecionado = null
    malhaFixada = null
  }

  const cores: Produto[] = ['cru', 'quente', 'combustivel', 'vapor', 'topo', 'gas', 'nafta', 'querosene', 'diesel', 'residuo']
</script>

<div class="explorar">
  <div class="barra">
    {#if tour === null}
      <p class="instrucao">
        <span aria-hidden="true">👆</span> Toque num instrumento para ver tag, função e malha.
      </p>
      <button class="botao" onclick={iniciarTour}>▶ Tour guiado pelas malhas</button>
    {:else}
      <button class="botao botao-secundario" onclick={() => (tour = null)}>Sair do tour</button>
    {/if}
    <label class="filtro">
      <span class="sr-only">Destacar malha</span>
      <select
        value={malhaAtiva ?? ''}
        onchange={(e) => {
          const v = (e.currentTarget as HTMLSelectElement).value
          tour = null
          selecionado = null
          malhaFixada = v || null
        }}
      >
        <option value="">Destacar uma malha…</option>
        {#each MALHAS as m (m.id)}<option value={m.id}>{m.nome}</option>{/each}
      </select>
    </label>
  </div>

  {#if tour !== null && malha}
    <section class="tour cartao" aria-live="polite">
      <p class="passo">Malha {tour + 1} de {MALHAS.length} · <span class="tipo">{malha.tipo}</span></p>
      <h3>{malha.nome}</h3>
      <p>{malha.explicacao}</p>
      <div class="chips">
        {#each membrosDaMalha(malha.id) as m (m.tag)}
          <button class:ativo={selecionado === m.tag} onclick={() => selecionar(m.tag)}>{m.tag}</button>
        {/each}
      </div>
      <div class="nav">
        <button class="botao botao-secundario" disabled={tour === 0} onclick={() => irPara((tour ?? 0) - 1)}>← Anterior</button>
        {#if tour < MALHAS.length - 1}
          <button class="botao" onclick={() => irPara((tour ?? 0) + 1)}>Próxima malha →</button>
        {:else}
          <button class="botao" onclick={() => (tour = null)}>Concluir tour ✓</button>
        {/if}
      </div>
    </section>
  {/if}

  <div class="tela">
    <PidDestilacao {selecionado} {malhaAtiva} dica={!tocou} onselecionar={selecionar} />
  </div>
  <p class="rolar">Arraste para o lado para ver o diagrama inteiro.</p>

  <details class="legenda" bind:open={legendaAberta}>
    <summary>Legenda das cores e símbolos</summary>
    <ul class="cores">
      {#each cores as c (c)}
        <li><span class="amostra p-{c}"></span>{PRODUTOS[c]}</li>
      {/each}
    </ul>
    <p>
      Linhas tracejadas finas são sinais elétricos. Quando uma malha está em destaque, o pulso laranja mostra o
      sentido do sinal: do transmissor para o controlador e do controlador para a válvula. FC = falha fecha, FO =
      falha abre. Desenho didático e simplificado: não representa uma unidade real.
    </p>
  </details>

  {#if instrumento}
    <aside bind:this={painel} class="painel cartao" aria-live="polite" aria-label="Detalhes de {instrumento.tag}">
      <header>
        <div>
          <p class="tag-mono tag">{instrumento.tag}</p>
          <h3>{instrumento.nome}</h3>
        </div>
        <button class="fechar" onclick={fechar} aria-label="Fechar detalhes">✕</button>
      </header>
      <p>{instrumento.descricao}</p>

      <div class="grade-painel">
        <section>
          <h4>Lendo o tag</h4>
          <DecomporTag letras={instrumento.letras} numero={instrumento.numero} modificadores={instrumento.modificadores ?? 0} />
        </section>
        <section>
          <h4>Símbolo</h4>
          {#if instrumento.simbolo === 'balao'}
            <p><strong>Local:</strong> {ROTULO_LOCAL[instrumento.local ?? 'campo']}</p>
            <p><strong>Equipamento:</strong> {ROTULO_FUNCAO[instrumento.funcao ?? 'discreto']}</p>
          {:else if instrumento.simbolo === 'psv'}
            <p>Válvula de segurança com mola: entrada por baixo, descarga lateral para a tocha.</p>
          {:else}
            <p>
              Elemento final no campo, na própria tubulação.
              {instrumento.simbolo === 'valvula-onoff' ? 'Atuador on/off (abre ou fecha totalmente).' : 'Atuador modulante (abre de 0 a 100%).'}
            </p>
            {#if instrumento.falha}
              <p>
                <strong>Posição de falha:</strong>
                {instrumento.falha === 'FC' ? 'FC, falha fecha' : 'FO, falha abre'} (típica; definida pela análise de risco do projeto).
              </p>
            {/if}
          {/if}

          {#if malha}
            <h4>Malha</h4>
            <p><strong>{malha.nome}</strong> <span class="tipo">· {malha.tipo}</span></p>
            <div class="chips">
              {#each membrosDaMalha(malha.id) as m (m.tag)}
                <button class:ativo={selecionado === m.tag} onclick={() => selecionar(m.tag)}>{m.tag}</button>
              {/each}
            </div>
          {/if}
        </section>
      </div>

      {#if instrumento.campo}
        <p class="campo"><strong>🔧 No campo:</strong> {instrumento.campo}</p>
      {/if}
    </aside>
  {/if}
</div>

<style>
  .explorar {
    display: grid;
    gap: 0.75rem;
  }
  .barra {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
  }
  .instrucao {
    margin: 0;
    flex: 1 1 260px;
    color: var(--texto-2);
  }
  .filtro select {
    padding: 0.6rem 0.7rem;
    border-radius: 10px;
    border: 1px solid var(--borda);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    max-width: 100%;
  }
  .tour {
    border-left: 4px solid var(--destaque);
  }
  .tour h3 {
    font-size: 1.1rem;
    margin: 0.2rem 0 0.4rem;
  }
  .tour p {
    margin: 0.3rem 0;
  }
  .passo {
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .tipo {
    color: var(--destaque);
    font-weight: 600;
  }
  .nav {
    display: flex;
    gap: 0.5rem;
    justify-content: space-between;
    margin-top: 0.75rem;
  }
  .nav button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tela {
    overflow-x: auto;
    border: 1px solid var(--borda);
    border-radius: var(--raio);
    background:
      linear-gradient(var(--borda) 1px, transparent 1px) 0 0 / 40px 40px,
      linear-gradient(90deg, var(--borda) 1px, transparent 1px) 0 0 / 40px 40px,
      var(--fundo);
    background-blend-mode: normal;
    -webkit-overflow-scrolling: touch;
  }
  .tela :global(svg) {
    background: color-mix(in srgb, var(--fundo) 82%, transparent);
  }
  .rolar {
    margin: -0.4rem 0 0;
    font-size: 0.8rem;
    color: var(--texto-2);
  }
  .legenda summary {
    cursor: pointer;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .legenda p {
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .cores {
    list-style: none;
    padding: 0;
    margin: 0.6rem 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 0.35rem 1rem;
    font-size: 0.88rem;
  }
  .cores li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .amostra {
    width: 28px;
    height: 6px;
    border-radius: 3px;
    background: var(--cor);
  }
  .amostra.p-cru { --cor: var(--p-cru); }
  .amostra.p-quente { --cor: var(--p-quente); }
  .amostra.p-combustivel { --cor: var(--p-combustivel); }
  .amostra.p-vapor { --cor: var(--p-vapor); }
  .amostra.p-topo { --cor: var(--p-topo); }
  .amostra.p-gas { --cor: var(--p-gas); }
  .amostra.p-nafta { --cor: var(--p-nafta); }
  .amostra.p-querosene { --cor: var(--p-querosene); }
  .amostra.p-diesel { --cor: var(--p-diesel); }
  .amostra.p-residuo { --cor: var(--p-residuo); }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.4rem;
  }
  .chips button {
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--borda);
    border-radius: 99px;
    background: var(--superficie-2);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 0.82rem;
    cursor: pointer;
  }
  .chips .ativo {
    border-color: var(--destaque);
    color: var(--destaque);
  }

  .painel header {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: flex-start;
  }
  .painel .tag {
    margin: 0;
    color: var(--destaque);
    font-size: 1.3rem;
    font-weight: 800;
  }
  .painel h3 {
    font-size: 1.05rem;
  }
  .painel h4 {
    margin: 0.9rem 0 0.4rem;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--texto-2);
  }
  .painel p {
    margin: 0.4rem 0;
  }
  .fechar {
    flex: none;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 50%;
    border: 1px solid var(--borda);
    background: var(--superficie-2);
    color: var(--texto);
    cursor: pointer;
  }
  .grade-painel {
    display: grid;
    gap: 0 1.5rem;
  }
  .campo {
    margin-top: 0.9rem !important;
    padding: 0.7rem 0.85rem;
    border-radius: 10px;
    background: color-mix(in srgb, var(--fluido) 10%, var(--superficie-2));
    font-size: 0.92rem;
  }
  @media (min-width: 760px) {
    .grade-painel {
      grid-template-columns: 1fr 1fr;
    }
    .rolar {
      display: none;
    }
  }
  /* No celular, os detalhes sobem como uma folha sobre o diagrama. */
  @media (max-width: 759px) {
    .painel {
      position: fixed;
      left: 0.5rem;
      right: 0.5rem;
      bottom: calc(var(--altura-abas) + env(safe-area-inset-bottom) + 0.5rem);
      z-index: 20;
      max-height: 46dvh;
      overflow-y: auto;
      box-shadow: 0 -8px 30px rgb(0 0 0 / 0.35);
      animation: subir 0.22s ease-out;
    }
  }
  @keyframes subir {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
  }
</style>
