<script lang="ts">
  // Prática: escolha o fluido de processo e o tipo de medição e veja a selagem pela N-1882 rev. F
  // (Anexo E). A decisão vem de selagem.ts, a mesma lógica das perguntas geradas.
  import { EXEMPLOS, FAMILIAS, recomendar, ROTULO_CONDICAO, SERVICO_PADRAO, SOLUCOES, type Condicao, type Familia, type Medicao, type Servico } from '../selagem'

  let servico = $state<Servico>({ ...SERVICO_PADRAO })
  let exemplo = $state('')

  const rec = $derived(recomendar(servico))
  const info = $derived(SOLUCOES[rec.solucao])
  const fam = $derived(FAMILIAS[servico.familia])

  function usarExemplo(id: string) {
    exemplo = id
    const e = EXEMPLOS.find((x) => x.id === id)
    if (e) servico = { ...e.servico }
  }
  function mudar<K extends keyof Servico>(campo: K, valor: Servico[K]) {
    servico[campo] = valor
    exemplo = ''
  }

  const GRUPOS: { rotulo: string; ids: Familia[] }[] = [
    { rotulo: 'Gás e vapor', ids: ['gas', 'gas-natural', 'gas-com-agua', 'vapor-dagua'] },
    { rotulo: 'Água e soluções', ids: ['agua', 'agua-acida', 'soda', 'amina'] },
    { rotulo: 'Hidrocarbonetos e óleos', ids: ['glp', 'hc-leve-estavel', 'nafta-leve-instavel', 'hc-instavel', 'hc-pesado', 'hc-com-agua', 'hc-frio', 'oleo-servico'] },
    { rotulo: 'Outros', ids: ['enxofre', 'outro'] },
  ]
  const MEDICOES: { id: Medicao; rotulo: string }[] = [
    { id: 'pressao', rotulo: 'Pressão' },
    { id: 'vazao', rotulo: 'Vazão e ΔP' },
    { id: 'nivel', rotulo: 'Nível' },
  ]
  const condicoes = $derived(fam.condicoes.filter((c: Condicao) => c !== 'fundoQuente' || servico.medicao === 'nivel'))

  // ---------- desenho ----------
  const acima = $derived(rec.transmissor === 'acima')
  const nivel = $derived(servico.medicao === 'nivel')
  const umaPerna = $derived(servico.medicao === 'pressao')
  const letra = $derived(servico.medicao === 'vazao' ? 'FT' : servico.medicao === 'nivel' ? 'LT' : 'PT')
  const HC = new Set<Familia>(['glp', 'hc-leve-estavel', 'nafta-leve-instavel', 'hc-instavel', 'hc-pesado', 'hc-com-agua', 'hc-frio', 'oleo-servico', 'enxofre'])
  const corProcesso = $derived(
    servico.familia === 'vapor-dagua' ? 'var(--p-vapor)' : fam.fase === 'gas' ? 'var(--p-gas)' : HC.has(servico.familia) ? 'var(--p-nafta)' : 'var(--fluido)',
  )
  /** Cor do que enche a linha entre o elemento e o transmissor. */
  const corLinha = $derived(
    rec.solucao === 'seco' ? 'var(--tubo)' : rec.solucao === 'proprio' || rec.solucao === 'sem-selagem' ? corProcesso : info.cor,
  )
  const comInterface = $derived(rec.elemento === 'pote' || rec.elemento === 'te' || rec.elemento === 'pote-condensado')
  const naoPrevisto = $derived(rec.solucao === 'na')

  interface Perna {
    rotulo: 'H' | 'L'
    /** Pontos do trecho processo → elemento (cheio de processo). */
    antes: string
    /** Pontos do trecho elemento → transmissor (cheio de selante). */
    depois: string
    /** Posição do elemento. */
    ex: number
    ey: number
    /** Porta do transmissor. */
    px: number
    py: number
  }

  const TX_ALT = 34
  const geo = $derived.by(() => {
    const txY = acima ? 12 : 240 - 12 - TX_ALT
    const portaY = acima ? txY + TX_ALT : txY
    const pernas: Perna[] = []
    if (nivel) {
      // vaso à esquerda; tomadas na parede direita (x = 86)
      const vasoY = acima ? 64 : 14
      const vasoH = 160
      const tomadas = acima ? { L: vasoY + 22, H: vasoY + vasoH - 22 } : { L: vasoY + 22, H: vasoY + vasoH - 26 }
      // com o transmissor acima, a perna de alta (tomada de baixo) vai por fora para não cruzar a de baixa
      const xs = acima ? { H: 236, L: 150 } : { H: 150, L: 236 }
      for (const r of ['H', 'L'] as const) {
        const y = tomadas[r]
        const x = xs[r]
        pernas.push({
          rotulo: r,
          antes: `86,${y} ${x},${y}`,
          depois: `${x},${y} ${x},${portaY}`,
          ex: x,
          ey: y,
          px: x,
          py: portaY,
        })
      }
      return { txY, portaY, pernas, vaso: { y: vasoY, h: vasoH }, tuboY: 0 }
    }
    const tuboY = acima ? 206 : 34
    const xs = umaPerna ? [{ r: 'H' as const, x: 193 }] : [{ r: 'H' as const, x: 150 }, { r: 'L' as const, x: 236 }]
    const elY = acima ? tuboY - 42 : tuboY + 42
    for (const { r, x } of xs) {
      pernas.push({ rotulo: r, antes: `${x},${tuboY} ${x},${elY}`, depois: `${x},${elY} ${x},${portaY}`, ex: x, ey: elY, px: x, py: portaY })
    }
    return { txY, portaY, pernas, vaso: null, tuboY }
  })
  const txX = $derived(umaPerna ? 163 : 124)
  const txL = $derived(umaPerna ? 60 : 138)
</script>

<div class="as">
  <label class="campo">
    <span>Comece por um serviço típico</span>
    <select value={exemplo} onchange={(e) => usarExemplo(e.currentTarget.value)}>
      <option value="">Escolha um exemplo ou descreva abaixo</option>
      {#each EXEMPLOS as e (e.id)}<option value={e.id}>{e.nome[0].toUpperCase() + e.nome.slice(1)}</option>{/each}
    </select>
  </label>

  <div class="layout">
    <div class="perguntas">
      <fieldset>
        <legend>Fluido de processo</legend>
        <select class="familia" value={servico.familia} onchange={(e) => mudar('familia', e.currentTarget.value as Familia)} aria-label="Fluido de processo">
          {#each GRUPOS as g (g.rotulo)}
            <optgroup label={g.rotulo}>
              {#each g.ids as id (id)}<option value={id}>{FAMILIAS[id].nome}</option>{/each}
            </optgroup>
          {/each}
        </select>
        <p class="exemplos-fam">Ex.: {fam.exemplos}</p>
      </fieldset>
      <fieldset>
        <legend>Tipo de medição</legend>
        <div class="opcoes">
          {#each MEDICOES as o (o.id)}<button aria-pressed={servico.medicao === o.id} onclick={() => mudar('medicao', o.id)}>{o.rotulo}</button>{/each}
        </div>
      </fieldset>
      {#if condicoes.length}
        <fieldset>
          <legend>Condições do serviço</legend>
          <div class="opcoes">
            {#each condicoes as c (c)}
              <button aria-pressed={servico[c]} onclick={() => mudar(c, !servico[c])}>{servico[c] ? '✓ ' : ''}{ROTULO_CONDICAO[c]}</button>
            {/each}
          </div>
          {#if servico.familia === 'enxofre'}<p class="exemplos-fam">Desmarcado: equipamento acima da superfície.</p>{/if}
        </fieldset>
      {/if}
    </div>

    <div class="resultado" aria-live="polite">
      <svg viewBox="0 0 300 240" role="img" aria-label="Arranjo: {info.nome}, transmissor {rec.transmissor} das tomadas">
        {#if naoPrevisto}
          <text x="150" y="112" class="aviso meio">Combinação não prevista</text>
          <text x="150" y="130" class="aviso meio">no Anexo E</text>
        {:else}
          <!-- processo -->
          {#if geo.vaso}
            <rect x="14" y={geo.vaso.y} width="72" height={geo.vaso.h} rx="10" class="vaso" />
            <rect x="16" y={geo.vaso.y + geo.vaso.h * 0.45} width="68" height={geo.vaso.h * 0.55 - 2} rx="8" fill={corProcesso} opacity="0.55" />
            <text x="50" y={geo.vaso.y + 16} class="peq meio">vaso</text>
          {:else}
            <line x1="8" y1={geo.tuboY} x2="292" y2={geo.tuboY} stroke={corProcesso} stroke-width="14" opacity="0.6" stroke-linecap="round" />
            {#if servico.medicao === 'vazao'}<line x1="193" y1={geo.tuboY - 12} x2="193" y2={geo.tuboY + 12} class="placa" />{/if}
            <text x="10" y={acima ? geo.tuboY + 24 : geo.tuboY - 12} class="peq">{servico.medicao === 'vazao' ? 'tubulação · placa de orifício' : 'tubulação'}</text>
          {/if}

          <!-- pernas -->
          {#each geo.pernas as p (p.rotulo)}
            {#if rec.elemento === 'selo'}
              <polyline points={p.antes} class="cap" />
              <polyline points={p.depois} class="cap" />
              {#if geo.vaso}
                <rect x="86" y={p.ey - 9} width="8" height="18" rx="2" class="selo" />
              {:else}
                <rect x={p.ex - 10} y={acima ? geo.tuboY - 16 : geo.tuboY + 8} width="20" height="8" rx="2" class="selo" />
              {/if}
            {:else}
              {#if rec.aquecimento}
                <polyline points={p.antes} class="traco" transform="translate(5 5)" />
                <polyline points={p.depois} class="traco" transform="translate(5 0)" />
              {/if}
              <polyline points={p.antes} class="linha" stroke={comInterface ? corProcesso : corLinha} class:vazia={rec.solucao === 'seco'} />
              <polyline points={p.depois} class="linha" stroke={corLinha} class:vazia={rec.solucao === 'seco'} />
              {#if rec.elemento === 'pote' || rec.elemento === 'pote-condensado'}
                <rect x={p.ex - 9} y={p.ey - 14} width="18" height="28" rx="4" class="pote" />
                <rect x={p.ex - 7} y={p.ey} width="14" height="12" fill={corLinha} />
                <rect x={p.ex - 7} y={p.ey - 12} width="14" height="12" fill={corProcesso} opacity="0.7" />
                <line x1={p.ex - 7} y1={p.ey} x2={p.ex + 7} y2={p.ey} class="interface" />
              {:else if rec.elemento === 'te'}
                <circle cx={p.ex} cy={p.ey} r="6" class="te" />
                <line x1={p.ex} y1={p.ey} x2={p.ex + 14} y2={p.ey} class="te-ramal" />
                <circle cx={p.ex + 16} cy={p.ey} r="3" class="tampao" />
              {:else if rec.elemento === 'sifao'}
                <circle cx={p.ex} cy={p.ey} r="11" fill="none" stroke={corLinha} stroke-width="5" />
              {/if}
              {#if rec.purga}
                {@const py = geo.vaso ? p.ey - 10 : p.ey + (acima ? 22 : -22)}
                <line x1={p.ex + 30} y1={py} x2={p.ex + 9} y2={py} class="seta-purga" />
                <polygon points="{p.ex + 4},{py} {p.ex + 11},{py - 4} {p.ex + 11},{py + 4}" class="ponta-purga" />
              {/if}
            {/if}
            <text x={p.px - 12} y={acima ? p.py + 14 : p.py - 6} class="peq forte">{p.rotulo}</text>
          {/each}
          {@const rotX = geo.vaso ? 296 : 10}
          {@const rotY = geo.vaso ? 12 : acima ? 110 : 150}
          {#if rec.purga}<text x={rotX} y={rotY} class="peq" class:fim={!!geo.vaso}>← {rec.purga === 'nitrogenio' ? 'purga com N₂' : 'purga'}</text>{/if}
          {#if rec.aquecimento}<text x={rotX} y={rotY + (rec.purga ? 13 : 0)} class="peq quente" class:fim={!!geo.vaso}>┆ aquecimento</text>{/if}

          <!-- transmissor -->
          <rect x={txX} y={geo.txY} width={txL} height={TX_ALT} rx="7" class="tx" />
          <text x={txX + txL / 2} y={geo.txY + 22} class="tag meio">{letra}</text>
        {/if}
      </svg>

      {#if !naoPrevisto}
        <ul class="legenda">
          {#if rec.solucao === 'seco'}
            <li><i class="vazio"></i>linhas com o próprio gás</li>
          {:else if rec.solucao === 'proprio' || rec.solucao === 'sem-selagem'}
            <li><i style="background:{corProcesso}"></i>o próprio processo nas linhas</li>
          {:else}
            <li><i style="background:{corProcesso}"></i>processo</li>
            <li><i style="background:{info.cor}"></i>{rec.elemento === 'selo' ? 'enchimento do selo' : `selante: ${info.nome.toLowerCase()}`}</li>
          {/if}
        </ul>
      {/if}

      <div class="cartao-res" style="--cor:{info.cor}">
        <p class="nome">{info.nome}</p>
        <p class="resumo">{info.resumo}</p>
        <p><strong>Arranjo:</strong> {rec.arranjo}</p>
        {#if rec.alternativa}<p><strong>Alternativa:</strong> {rec.alternativa}</p>{/if}
        <p class="sub">Por quê</p>
        <ul>{#each rec.motivos as m (m)}<li>{m}</li>{/each}</ul>
        {#if rec.cuidados.length}
          <p class="sub">Cuidados</p>
          <ul>{#each rec.cuidados as c (c)}<li>{c}</li>{/each}</ul>
        {/if}
        <p class="sub">Base na norma</p>
        <ul class="norma">{#each rec.norma as n (n)}<li>{n}</li>{/each}</ul>
      </div>
      <p class="aviso-final">
        Ferramenta de estudo, com resumo próprio da N-1882 rev. F. A selagem de um instrumento real é a da folha de dados
        e dos detalhes de instalação do projeto; confira sempre o Anexo E da revisão aplicável.
      </p>
    </div>
  </div>
</div>

<style>
  .as {
    display: grid;
    gap: 1rem;
    grid-template-columns: minmax(0, 1fr);
  }
  .campo {
    display: grid;
    gap: 0.3rem;
    font-size: 0.9rem;
    color: var(--texto-2);
  }
  .campo select,
  .familia {
    font: inherit;
    font-size: 0.95rem;
    color: var(--texto);
    background: var(--superficie);
    border: 1px solid var(--borda);
    border-radius: 10px;
    padding: 0.55rem 0.6rem;
    width: 100%;
    min-width: 0;
    text-overflow: ellipsis;
  }
  .layout {
    display: grid;
    gap: 1rem;
    align-items: start;
  }
  @media (min-width: 860px) {
    .layout {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
    }
  }
  .perguntas {
    display: grid;
    gap: 0.75rem;
  }
  fieldset {
    border: 1px solid var(--borda);
    border-radius: 12px;
    padding: 0.6rem 0.75rem 0.75rem;
    margin: 0;
    background: var(--superficie);
  }
  legend {
    font-weight: 650;
    font-size: 0.92rem;
    padding: 0 0.3rem;
  }
  .resultado {
    display: grid;
    gap: 0.6rem;
  }
  svg {
    width: 100%;
    max-width: 360px;
    margin: 0 auto;
    display: block;
    background: var(--superficie);
    border: 1px solid var(--borda);
    border-radius: 12px;
  }
  .vaso {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 2.5;
  }
  .placa {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .linha {
    fill: none;
    stroke-width: 6;
    stroke-linejoin: round;
    transition: stroke 0.3s;
  }
  .linha.vazia {
    stroke-width: 4;
    stroke-dasharray: 2 5;
    stroke-linecap: round;
  }
  .traco {
    fill: none;
    stroke: #f97316;
    stroke-width: 1.6;
    stroke-dasharray: 3 3;
  }
  .seta-purga {
    stroke: var(--texto-2);
    stroke-width: 1.5;
  }
  .ponta-purga {
    fill: var(--texto-2);
  }
  .fim {
    text-anchor: end;
  }
  .quente {
    fill: #f97316;
  }
  .exemplos-fam {
    margin: 0.4rem 0 0;
    font-size: 0.82rem;
    color: var(--texto-2);
  }
  .cap {
    fill: none;
    stroke: #fbbf24;
    stroke-width: 2.5;
    stroke-linejoin: round;
  }
  .selo {
    fill: #fbbf24;
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .pote {
    fill: var(--superficie-2);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .interface {
    stroke: var(--texto);
    stroke-width: 1;
    stroke-dasharray: 2 2;
  }
  .te {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .te-ramal {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .tampao {
    fill: var(--texto);
  }
  .tx {
    fill: var(--superficie-2);
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .tag {
    fill: var(--texto);
    font: 700 13px var(--fonte-mono);
  }
  .peq {
    fill: var(--texto-2);
    font: 10px var(--fonte);
  }
  .forte {
    font-weight: 700;
    fill: var(--texto);
  }
  .aviso {
    fill: var(--texto-2);
    font: italic 11px var(--fonte);
  }
  .meio {
    text-anchor: middle;
  }
  .legenda {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  .legenda i {
    display: inline-block;
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 3px;
    margin-right: 0.35rem;
    vertical-align: -0.12rem;
  }
  .legenda i.vazio {
    border: 2px dotted var(--tubo);
  }
  .cartao-res {
    border: 1px solid var(--borda);
    border-left: 5px solid var(--cor);
    border-radius: 12px;
    padding: 0.8rem 1rem;
    background: color-mix(in srgb, var(--cor) 7%, var(--superficie));
  }
  .cartao-res p {
    margin: 0.35rem 0;
  }
  .cartao-res ul {
    margin: 0.2rem 0 0.4rem;
    padding-left: 1.2rem;
  }
  .cartao-res li {
    margin: 0.2rem 0;
  }
  .nome {
    font-size: 1.1rem;
    font-weight: 700;
  }
  .resumo {
    color: var(--texto-2);
  }
  .sub {
    font-weight: 650;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--texto-2);
  }
  .norma li {
    font-size: 0.88rem;
  }
  .aviso-final {
    margin: 0;
    font-size: 0.82rem;
    color: var(--texto-2);
  }
</style>
