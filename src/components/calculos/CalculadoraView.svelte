<script lang="ts">
  // Uma calculadora: formulário com unidades, animação do cálculo passo a passo e resultados.
  import { untrack } from 'svelte'
  import type { Calculadora, EntradaNumero, Opcoes, Saida, Valores } from '../../lib/calculos/tipos'
  import { converter, deSI, num, paraSI, UNIDADES } from '../../lib/calculos/unidades'
  import { reduzMovimento } from '../../lib/calculos/relogio.svelte'
  import { registrarAba } from '../../lib/progresso.svelte'
  import Cena from './Cena.svelte'
  import Mostradores from './Mostradores.svelte'

  let { calc }: { calc: Calculadora } = $props()

  // ---------- Estado do formulário (salvo neste aparelho) ----------
  const CHAVE = 'instrumentacao:calculos:v1'
  type Salvo = { textos: Record<string, string>; unidades: Record<string, string>; opcoes: Opcoes }
  function lerSalvo(): Salvo | undefined {
    try {
      return JSON.parse(localStorage.getItem(CHAVE) ?? '{}')[calc.id]
    } catch {
      return undefined
    }
  }
  const salvo = untrack(() => lerSalvo())
  const numeros = untrack(() => calc.entradas.filter((e): e is EntradaNumero => e.tipo !== 'opcao'))

  let textos = $state<Record<string, string>>(
    Object.fromEntries(numeros.map((e) => [e.id, salvo?.textos?.[e.id] ?? String(e.padrao).replace('.', ',')])),
  )
  let unidades = $state<Record<string, string>>(
    Object.fromEntries(numeros.map((e) => [e.id, salvo?.unidades?.[e.id] ?? e.unidade])),
  )
  let opcoes = $state<Opcoes>(
    untrack(() => Object.fromEntries(calc.entradas.flatMap((e) => (e.tipo === 'opcao' ? [[e.id, salvo?.opcoes?.[e.id] ?? e.padrao]] : [])))),
  )

  function salvar() {
    try {
      const tudo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}')
      tudo[calc.id] = { textos, unidades, opcoes }
      localStorage.setItem(CHAVE, JSON.stringify(tudo))
    } catch {
      /* armazenamento indisponível: segue sem salvar */
    }
  }

  const visiveis = $derived(calc.entradas.filter((e) => !e.se || e.se(opcoes)))

  function lerNumero(s: string): number {
    const t = s.trim().replace(/\s/g, '').replace(',', '.')
    if (t === '' || t === '-' || t === '.') return NaN
    return Number(t)
  }

  /** Mensagem de erro de cada campo visível, se houver */
  const erros = $derived.by(() => {
    const r: Record<string, string> = {}
    for (const e of visiveis) {
      if (e.tipo === 'opcao') continue
      const x = lerNumero(textos[e.id])
      if (!Number.isFinite(x)) r[e.id] = 'Digite um número'
      else {
        const si = paraSI(x, e.dim, unidades[e.id])
        if (e.min !== undefined && si < e.min - 1e-12) r[e.id] = e.min <= 1 ? 'Precisa ser maior que zero' : 'Valor muito baixo'
        else if (e.max !== undefined && si > e.max) r[e.id] = 'Valor muito alto'
      }
    }
    return r
  })
  const valido = $derived(Object.keys(erros).length === 0)

  function trocarUnidade(e: EntradaNumero, nova: string) {
    const x = lerNumero(textos[e.id])
    if (Number.isFinite(x)) {
      const y = converter(x, e.dim, unidades[e.id], nova)
      textos[e.id] = num(y, 6).replace(/\./g, '')
    }
    unidades[e.id] = nova
  }

  // ---------- Cálculo e animação ----------
  const DURACAO = 3200
  let saida = $state<Saida>()
  let t = $state(0)
  let animando = $state(false)
  let desatualizado = $state(false)
  let erroCalculo = $state('')
  let unidadesRes = $state<Record<number, string>>({})
  let raf = 0
  let cenaEl = $state<HTMLElement>()

  function valoresSI(): Valores {
    const v: Valores = {}
    for (const e of numeros) {
      const x = lerNumero(textos[e.id])
      if (Number.isFinite(x)) v[e.id] = paraSI(x, e.dim, unidades[e.id])
    }
    return v
  }

  function calcular() {
    if (!valido) return
    salvar()
    erroCalculo = ''
    try {
      saida = calc.calcular(valoresSI(), { ...opcoes })
      registrarAba('calculos', calc.id)
    } catch (err) {
      saida = undefined
      erroCalculo = 'Não foi possível calcular com esses valores. Confira as entradas.'
      console.error(err)
      return
    }
    unidadesRes = {}
    desatualizado = false
    animar()
    requestAnimationFrame(() => {
      if (window.matchMedia('(max-width: 899px)').matches) cenaEl?.scrollIntoView({ behavior: reduzMovimento() ? 'auto' : 'smooth', block: 'start' })
    })
  }

  function animar() {
    cancelAnimationFrame(raf)
    if (reduzMovimento() || saida?.semAnimacao) {
      t = 1
      animando = false
      return
    }
    animando = true
    t = 0
    const inicio = performance.now()
    const passo = (agora: number) => {
      const x = Math.min(1, (agora - inicio) / DURACAO)
      t = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2 // suave no início e no fim
      if (x < 1) raf = requestAnimationFrame(passo)
      else animando = false
    }
    raf = requestAnimationFrame(passo)
  }

  $effect(() => () => cancelAnimationFrame(raf))

  // Qualquer mudança depois do cálculo marca o resultado como antigo
  $effect(() => {
    JSON.stringify(textos)
    JSON.stringify(unidades)
    JSON.stringify(opcoes)
    if (untrack(() => saida)) desatualizado = true
  })

  const nPassos = $derived(saida?.passos.length ?? 0)
  const passosVisiveis = $derived(animando ? Math.min(nPassos, Math.floor(t * (nPassos + 0.6))) : nPassos)
  const mostrarResultados = $derived(!animando && t >= 1)
</script>

<div class="calc">
  <section class="cartao formulario" aria-labelledby="titulo-entradas">
    <h2 id="titulo-entradas">Dados de campo</h2>
    <form
      onsubmit={(ev) => {
        ev.preventDefault()
        calcular()
      }}
    >
      {#each visiveis as e (e.id)}
        {#if e.tipo === 'opcao'}
          <fieldset class="campo">
            <legend>{e.rotulo}</legend>
            {#if e.opcoes.length > 4}
              <select bind:value={opcoes[e.id]} aria-label={e.rotulo}>
                {#each e.opcoes as op (op.valor)}<option value={op.valor}>{op.rotulo}</option>{/each}
              </select>
            {:else}
              <div class="opcoes">
                {#each e.opcoes as op (op.valor)}
                  <button type="button" aria-pressed={opcoes[e.id] === op.valor} onclick={() => (opcoes[e.id] = op.valor)}>{op.rotulo}</button>
                {/each}
              </div>
            {/if}
            {#if e.dica}<small class="dica">{e.dica}</small>{/if}
          </fieldset>
        {:else}
          <div class="campo">
            <label for="c-{e.id}">{e.rotulo}</label>
            <div class="linha-campo" class:invalido={erros[e.id]}>
              <input
                id="c-{e.id}"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                bind:value={textos[e.id]}
                aria-invalid={erros[e.id] ? 'true' : undefined}
                aria-describedby={e.dica || erros[e.id] ? `d-${e.id}` : undefined}
              />
              {#if UNIDADES[e.dim].length > 1}
                <select aria-label="Unidade de {e.rotulo}" value={unidades[e.id]} onchange={(ev) => trocarUnidade(e, ev.currentTarget.value)}>
                  {#each UNIDADES[e.dim] as un (un.id)}<option value={un.id}>{un.simbolo}</option>{/each}
                </select>
              {:else if UNIDADES[e.dim][0].simbolo}
                <span class="un-fixa">{UNIDADES[e.dim][0].simbolo}</span>
              {/if}
            </div>
            {#if erros[e.id] || e.dica}
              <small id="d-{e.id}" class="dica" class:erro={erros[e.id]}>{erros[e.id] ?? e.dica}</small>
            {/if}
          </div>
        {/if}
      {/each}
      <button class="botao calcular" type="submit" disabled={!valido}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4v16l13-8Z" fill="currentColor" /></svg>
        {saida ? 'Calcular de novo' : 'Calcular e animar'}
      </button>
      {#if !valido}<p class="dica erro">Corrija os campos marcados para calcular.</p>{/if}
      {#if erroCalculo}<p class="dica erro" role="alert">{erroCalculo}</p>{/if}
    </form>
  </section>

  <section class="painel" bind:this={cenaEl} aria-live="polite">
    {#if !saida}
      <div class="cartao vazio">
        <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><path d="M10 54V10m0 44h44M18 44l10-12 8 6 14-18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <p>Preencha os dados de campo e toque em <strong>Calcular e animar</strong>. O app mostra a montagem, faz a conta passo a passo e entrega o resultado.</p>
      </div>
    {:else}
      {#if desatualizado}
        <p class="aviso-antigo">Você mudou os dados. <button class="link" onclick={calcular} disabled={!valido}>Calcular de novo</button></p>
      {/if}

      {#if !saida.semAnimacao}
        <div class="cartao cena-cartao">
          <Cena cena={saida.cena} {t} />
          <Mostradores itens={saida.mostradores} {t} />
          {#if saida.varia}
            <div class="controle-faixa varia">
              <label for="varia-{calc.id}">{saida.varia}: <strong>{Math.round(t * 100)}%</strong> da faixa</label>
              <input id="varia-{calc.id}" type="range" min="0" max="1" step="0.005" value={t} disabled={animando}
                oninput={(ev) => (t = Number(ev.currentTarget.value))} />
            </div>
          {/if}
          <button class="link repetir" onclick={animar} disabled={animando}>↻ Repetir animação</button>
        </div>
      {/if}

      {#if saida.passos.length}
        <div class="cartao">
          <h2>Passo a passo</h2>
          <ol class="passos">
            {#each saida.passos.slice(0, passosVisiveis) as p, i (i)}
              <li class="passo">
                <span class="passo-n">{i + 1}</span>
                <div>
                  <p class="passo-t">{p.titulo}</p>
                  <p class="formula">{p.formula}</p>
                  <p class="conta">{p.conta}</p>
                </div>
              </li>
            {/each}
          </ol>
        </div>
      {/if}

      {#if mostrarResultados || saida.semAnimacao}
        <div class="cartao resultados-cartao">
          <h2>Resultado</h2>
          <div class="resultados">
            {#each saida.resultados as r, i (i)}
              {@const un = unidadesRes[i] ?? r.unidade}
              <div class="res" class:destaque={r.destaque}>
                <small>{r.rotulo}</small>
                <div class="res-valor">
                  <strong>{num(deSI(r.valor, r.dim, un), r.casas)}</strong>
                  {#if !r.fixo && UNIDADES[r.dim].length > 1}
                    <select aria-label="Unidade de {r.rotulo}" value={un} onchange={(ev) => (unidadesRes[i] = ev.currentTarget.value)}>
                      {#each UNIDADES[r.dim] as u (u.id)}<option value={u.id}>{u.simbolo}</option>{/each}
                    </select>
                  {:else if UNIDADES[r.dim].find((u) => u.id === un)?.simbolo}
                    <span>{UNIDADES[r.dim].find((u) => u.id === un)?.simbolo}</span>
                  {/if}
                </div>
                {#if r.nota}<span class="nota">{r.nota}</span>{/if}
              </div>
            {/each}
          </div>
          {#if saida.avisos.length}
            <ul class="avisos">
              {#each saida.avisos as a, i (i)}<li>{a}</li>{/each}
            </ul>
          {/if}
        </div>

        {#if saida.tabela}
          <div class="cartao">
            <h2>{saida.tabela.titulo}</h2>
            <div class="tabela-rolagem">
              <table class="tabela">
                <thead><tr>{#each saida.tabela.colunas as c (c)}<th>{c}</th>{/each}</tr></thead>
                <tbody>
                  {#each saida.tabela.linhas as l, i (i)}<tr>{#each l as c, j (j)}<td>{c}</td>{/each}</tr>{/each}
                </tbody>
              </table>
            </div>
          </div>
        {/if}
      {/if}
    {/if}

    <details class="cartao hipoteses">
      <summary>Hipóteses e limites do cálculo</summary>
      <ul>{#each calc.hipoteses as h, i (i)}<li>{h}</li>{/each}</ul>
      {#if calc.norma}<p class="norma">Referência: {calc.norma}</p>{/if}
      <p class="norma">Ferramenta didática e de conferência. Para documento de projeto, use a folha de dados e o software do fabricante.</p>
    </details>
  </section>
</div>

<style>
  .calc {
    display: grid;
    gap: 1rem;
    align-items: start;
  }
  @media (min-width: 900px) {
    .calc {
      grid-template-columns: minmax(300px, 380px) 1fr;
    }
    .formulario {
      position: sticky;
      top: 4.5rem;
      max-height: calc(100dvh - 5.5rem);
      overflow-y: auto;
    }
  }
  h2 {
    font-size: 1rem;
    margin-bottom: 0.75rem;
  }
  form {
    display: grid;
    gap: 0.85rem;
  }
  .campo {
    display: grid;
    gap: 0.3rem;
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }
  .campo label,
  .campo legend {
    font-size: 0.88rem;
    font-weight: 600;
    padding: 0;
    margin-bottom: 0.3rem;
  }
  .linha-campo {
    display: flex;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--fundo);
    overflow: hidden;
  }
  .linha-campo:focus-within {
    border-color: var(--destaque);
  }
  .linha-campo.invalido {
    border-color: var(--perigo);
  }
  .linha-campo input {
    flex: 1;
    min-width: 0;
    padding: 0.6rem 0.7rem;
    border: 0;
    background: transparent;
    color: var(--texto);
    font: 600 1rem var(--fonte-mono);
    outline: none;
  }
  .linha-campo select,
  .un-fixa {
    flex: none;
    max-width: 45%;
    padding: 0 0.5rem;
    border: 0;
    border-left: 1px solid var(--borda);
    background: var(--superficie-2);
    color: var(--texto-2);
    font: inherit;
    font-size: 0.85rem;
  }
  .un-fixa {
    display: grid;
    place-items: center;
  }
  .campo > select {
    padding: 0.55rem 0.6rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
  }
  .dica {
    color: var(--texto-2);
    font-size: 0.78rem;
    line-height: 1.35;
  }
  .dica.erro,
  p.erro {
    color: var(--perigo);
  }
  .calcular {
    justify-content: center;
    padding: 0.8rem 1rem;
    font-size: 1rem;
  }
  .calcular:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .painel {
    display: grid;
    gap: 1rem;
    min-width: 0;
    scroll-margin-top: 4.5rem;
  }
  .vazio {
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 2rem 1.25rem;
    text-align: center;
    color: var(--texto-2);
  }
  .vazio p {
    max-width: 42ch;
    margin: 0;
  }
  .cena-cartao {
    display: grid;
    gap: 0.9rem;
  }
  .varia label {
    font-size: 0.88rem;
  }
  .link {
    padding: 0;
    border: 0;
    background: none;
    color: var(--destaque);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .link:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .repetir {
    justify-self: start;
    font-size: 0.9rem;
  }
  .aviso-antigo {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border: 1px dashed var(--destaque);
    border-radius: 10px;
    background: var(--destaque-fundo);
    font-size: 0.9rem;
  }
  .passos {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .passo {
    display: grid;
    grid-template-columns: 1.8rem 1fr;
    gap: 0.6rem;
    animation: entra 0.45s ease-out both;
  }
  .passo-n {
    display: grid;
    place-items: center;
    width: 1.8rem;
    height: 1.8rem;
    border-radius: 50%;
    background: var(--destaque-fundo);
    color: var(--destaque);
    font-weight: 700;
    font-size: 0.85rem;
  }
  .passo p {
    margin: 0;
  }
  .passo-t {
    font-weight: 650;
    font-size: 0.92rem;
  }
  .formula {
    font-family: var(--fonte-mono);
    font-size: 0.88rem;
    color: var(--destaque);
    overflow-wrap: anywhere;
  }
  .conta {
    font-family: var(--fonte-mono);
    font-size: 0.84rem;
    color: var(--texto-2);
    overflow-wrap: anywhere;
  }
  .resultados-cartao {
    animation: entra 0.5s ease-out both;
  }
  .resultados {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  .res {
    display: grid;
    gap: 0.15rem;
    align-content: start;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .res.destaque {
    border-color: var(--destaque);
    background: var(--destaque-fundo);
  }
  .res small {
    color: var(--texto-2);
    font-size: 0.8rem;
  }
  .res-valor {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .res-valor strong {
    font: 700 1.3rem var(--fonte-mono);
    overflow-wrap: anywhere;
  }
  .res.destaque strong {
    color: var(--destaque);
  }
  .res-valor select {
    padding: 0.15rem 0.3rem;
    border: 1px solid var(--borda);
    border-radius: 6px;
    background: var(--superficie);
    color: var(--texto-2);
    font: inherit;
    font-size: 0.8rem;
  }
  .res-valor span {
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .nota {
    color: var(--texto-2);
    font-size: 0.78rem;
  }
  .avisos {
    margin: 0.9rem 0 0;
    padding: 0.7rem 0.9rem 0.7rem 2rem;
    border: 1px solid var(--perigo);
    border-radius: 10px;
    background: color-mix(in srgb, var(--perigo) 10%, transparent);
    font-size: 0.88rem;
  }
  .hipoteses summary {
    cursor: pointer;
    font-weight: 600;
  }
  .hipoteses ul {
    margin: 0.6rem 0 0;
    padding-left: 1.2rem;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  .norma {
    margin: 0.6rem 0 0;
    font-size: 0.82rem;
    color: var(--texto-2);
  }
  @keyframes entra {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .passo,
    .resultados-cartao {
      animation: none;
    }
  }
</style>
