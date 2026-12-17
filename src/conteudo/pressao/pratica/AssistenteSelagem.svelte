<script lang="ts">
  // Prática: descreva o serviço e veja qual selagem usar. A decisão vem de selagem.ts,
  // a mesma lógica das perguntas geradas, para que lição, assistente e quiz concordem.
  import { EXEMPLOS, recomendar, SERVICO_PADRAO, SOLUCOES, type Base, type Fase, type Medicao, type Servico } from '../selagem'

  let servico = $state<Servico>({ ...SERVICO_PADRAO })
  let exemplo = $state('')

  const rec = $derived(recomendar(servico))
  const info = $derived(SOLUCOES[rec.solucao])

  function usarExemplo(id: string) {
    exemplo = id
    const e = EXEMPLOS.find((x) => x.id === id)
    if (e) servico = { ...e.servico }
  }
  function mudar<K extends keyof Servico>(campo: K, valor: Servico[K]) {
    servico[campo] = valor
    exemplo = ''
  }

  const FASES: { id: Fase; rotulo: string }[] = [
    { id: 'liquido', rotulo: 'Líquido' },
    { id: 'vapor', rotulo: 'Vapor d’água' },
    { id: 'gas-seco', rotulo: 'Gás seco' },
    { id: 'gas-umido', rotulo: 'Gás úmido' },
  ]
  const MEDICOES: { id: Medicao; rotulo: string }[] = [
    { id: 'vazao', rotulo: 'Vazão (placa, venturi)' },
    { id: 'nivel', rotulo: 'Nível' },
    { id: 'pressao', rotulo: 'Pressão' },
  ]
  const BASES: { id: Base; rotulo: string }[] = [
    { id: 'hidrocarboneto', rotulo: 'Hidrocarboneto' },
    { id: 'aquoso', rotulo: 'Água ou solução aquosa' },
    { id: 'oxidante', rotulo: 'Oxidante forte (cloro, oxigênio)' },
  ]
  type Marca = 'corrosivo' | 'viscoso' | 'congela' | 'vaporiza' | 'vacuo'
  const MARCAS: { id: Marca; rotulo: string }[] = [
    { id: 'corrosivo', rotulo: 'Corrosivo ou tóxico' },
    { id: 'viscoso', rotulo: 'Viscoso ou solidifica' },
    { id: 'congela', rotulo: 'Pode congelar no inverno' },
    { id: 'vaporiza', rotulo: 'Vaporiza na linha (leve ou quente)' },
    { id: 'vacuo', rotulo: 'Opera em vácuo' },
  ]
  const marcasVisiveis = $derived(
    servico.fase === 'liquido'
      ? MARCAS
      : servico.fase === 'vapor'
        ? MARCAS.filter((m) => m.id === 'congela')
        : MARCAS.filter((m) => m.id === 'corrosivo'),
  )
  const mostraBase = $derived(servico.fase === 'liquido' || servico.fase === 'gas-umido')

  // ---------- desenho ----------
  const acima = $derived(rec.transmissor === 'acima')
  const nivel = $derived(servico.medicao === 'nivel')
  const umaPerna = $derived(servico.medicao === 'pressao')
  const letra = $derived(servico.medicao === 'vazao' ? 'FT' : servico.medicao === 'nivel' ? 'LT' : 'PT')
  const corProcesso = $derived(
    servico.fase === 'vapor' ? 'var(--p-vapor)' : servico.fase === 'liquido' ? 'var(--fluido)' : 'var(--p-gas)',
  )
  /** Cor do que enche a linha entre o elemento e o transmissor. */
  const corLinha = $derived(
    rec.solucao === 'seco' ? 'var(--tubo)' : rec.solucao === 'proprio' ? corProcesso : info.cor,
  )
  const comInterface = $derived(rec.elemento === 'pote' || rec.elemento === 'te' || rec.elemento === 'pote-condensado' || rec.elemento === 'outro')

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
  <label class="exemplos">
    <span>Comece por um serviço típico</span>
    <select value={exemplo} onchange={(e) => usarExemplo(e.currentTarget.value)}>
      <option value="">Escolha um exemplo ou descreva abaixo</option>
      {#each EXEMPLOS as e (e.id)}<option value={e.id}>{e.nome[0].toUpperCase() + e.nome.slice(1)}</option>{/each}
    </select>
  </label>

  <div class="layout">
    <div class="perguntas">
      <fieldset>
        <legend>O que passa na tomada?</legend>
        <div class="opcoes">
          {#each FASES as o (o.id)}<button aria-pressed={servico.fase === o.id} onclick={() => mudar('fase', o.id)}>{o.rotulo}</button>{/each}
        </div>
      </fieldset>
      <fieldset>
        <legend>O que o transmissor mede?</legend>
        <div class="opcoes">
          {#each MEDICOES as o (o.id)}<button aria-pressed={servico.medicao === o.id} onclick={() => mudar('medicao', o.id)}>{o.rotulo}</button>{/each}
        </div>
      </fieldset>
      {#if servico.fase === 'gas-umido'}
        <fieldset>
          <legend>Dá para instalar o transmissor acima das tomadas?</legend>
          <div class="opcoes">
            <button aria-pressed={servico.acimaPossivel} onclick={() => mudar('acimaPossivel', true)}>Sim</button>
            <button aria-pressed={!servico.acimaPossivel} onclick={() => mudar('acimaPossivel', false)}>Não</button>
          </div>
        </fieldset>
      {/if}
      {#if mostraBase}
        <fieldset>
          <legend>{servico.fase === 'gas-umido' ? 'De que é o condensado?' : 'De que é o líquido?'}</legend>
          <div class="opcoes">
            {#each BASES as o (o.id)}<button aria-pressed={servico.base === o.id} onclick={() => mudar('base', o.id)}>{o.rotulo}</button>{/each}
          </div>
        </fieldset>
      {/if}
      <fieldset>
        <legend>Marque o que vale para o serviço</legend>
        <div class="opcoes">
          {#each marcasVisiveis as m (m.id)}
            <button aria-pressed={servico[m.id]} onclick={() => mudar(m.id, !servico[m.id])}>{servico[m.id] ? '✓ ' : ''}{m.rotulo}</button>
          {/each}
        </div>
      </fieldset>
    </div>

    <div class="resultado" aria-live="polite">
      <svg viewBox="0 0 300 240" role="img" aria-label="Arranjo: {info.nome}, transmissor {rec.transmissor} das tomadas">
        <!-- processo -->
        {#if geo.vaso}
          <rect x="14" y={geo.vaso.y} width="72" height={geo.vaso.h} rx="10" class="vaso" />
          {#if servico.fase === 'liquido' || servico.fase === 'vapor'}
            <rect x="16" y={geo.vaso.y + geo.vaso.h * 0.45} width="68" height={geo.vaso.h * 0.55 - 2} rx="8" fill={servico.fase === 'vapor' ? '#5eaee8' : corProcesso} opacity="0.55" />
          {/if}
          <text x="50" y={geo.vaso.y + 16} class="peq meio">vaso</text>
        {:else}
          <line x1="8" y1={geo.tuboY} x2="292" y2={geo.tuboY} stroke={corProcesso} stroke-width="14" opacity="0.5" stroke-linecap="round" />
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
            <polyline points={p.antes} class="linha" stroke={comInterface ? corProcesso : corLinha} class:vazia={rec.solucao === 'seco'} />
            <polyline points={p.depois} class="linha" stroke={corLinha} class:vazia={rec.solucao === 'seco'} class:duvida={rec.solucao === 'reavaliar'} />
            {#if rec.elemento === 'pote' || rec.elemento === 'pote-condensado'}
              <rect x={p.ex - 9} y={p.ey - 14} width="18" height="28" rx="4" class="pote" />
              <rect x={p.ex - 7} y={rec.selanteMaisPesado ? p.ey : p.ey - 12} width="14" height="12" fill={corLinha} />
              <rect x={p.ex - 7} y={rec.selanteMaisPesado ? p.ey - 12 : p.ey} width="14" height="12" fill={corProcesso} opacity="0.7" />
              <line x1={p.ex - 7} y1={p.ey} x2={p.ex + 7} y2={p.ey} class="interface" />
            {:else if rec.elemento === 'te' || rec.elemento === 'outro'}
              <circle cx={p.ex} cy={p.ey} r="6" class="te" />
              <line x1={p.ex} y1={p.ey} x2={p.ex + 14} y2={p.ey} class="te-ramal" />
              <circle cx={p.ex + 16} cy={p.ey} r="3" class="tampao" />
            {:else if rec.elemento === 'sifao'}
              <circle cx={p.ex} cy={p.ey} r="11" fill="none" stroke={corLinha} stroke-width="5" />
            {/if}
          {/if}
          <text x={p.px - 12} y={acima ? p.py + 14 : p.py - 6} class="peq forte">{p.rotulo}</text>
        {/each}

        <!-- transmissor -->
        <rect x={txX} y={geo.txY} width={txL} height={TX_ALT} rx="7" class="tx" />
        <text x={txX + txL / 2} y={geo.txY + 22} class="tag meio">{letra}</text>
        {#if rec.solucao === 'reavaliar'}<text x="72" y="124" class="aviso meio">ultrassônico</text><text x="72" y="138" class="aviso meio">ou Coriolis?</text>{/if}
      </svg>

      <ul class="legenda">
        {#if rec.solucao !== 'seco' && rec.solucao !== 'proprio'}
          <li><i style="background:{corProcesso}"></i>processo</li>
          <li><i style="background:{rec.elemento === 'selo' ? info.cor : corLinha}"></i>{rec.elemento === 'selo' ? 'enchimento do selo' : 'selante'}</li>
        {:else if rec.solucao === 'proprio'}
          <li><i style="background:{corProcesso}"></i>o próprio processo enche as linhas</li>
        {:else}
          <li><i class="vazio"></i>linhas com o próprio gás</li>
        {/if}
      </ul>

      <div class="cartao-res" style="--cor:{info.cor}">
        <p class="nome">{info.nome}</p>
        <p class="resumo">{info.resumo}</p>
        <p><strong>Arranjo:</strong> {rec.arranjo}</p>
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
        Ferramenta de estudo. A selagem de um instrumento real é a da folha de dados e dos detalhes de instalação do
        projeto.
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
  .exemplos {
    display: grid;
    gap: 0.3rem;
    font-size: 0.9rem;
    color: var(--texto-2);
  }
  .exemplos select {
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
  .linha.duvida {
    stroke-dasharray: 6 5;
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
