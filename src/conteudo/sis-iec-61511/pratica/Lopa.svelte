<script lang="ts">
  // Prática: LOPA simplificada. O usuário escolhe iniciador e camadas e vê a frequência cair em escala log.
  const INICIADORES = [
    { id: 'bpcs', nome: 'Falha da malha de controle de pressão (PIC)', f: 0.1 },
    { id: 'bomba', nome: 'Bloqueio indevido da saída (erro humano)', f: 0.01 },
    { id: 'valvula', nome: 'Válvula de controle trava aberta na entrada', f: 0.1 },
  ]
  const CAMADAS = [
    { id: 'alarme', nome: 'Alarme de pressão alta + ação do operador', pfd: 0.1, nota: 'Só vale se o alarme vier de transmissor independente e o operador tiver tempo de agir.' },
    { id: 'psv', nome: 'PSV dimensionada para o cenário', pfd: 0.01, nota: 'Vale se a PSV cobre esse cenário e é inspecionada.' },
    { id: 'ocupacao', nome: 'Probabilidade de pessoa presente (modificador)', pfd: 0.5, nota: 'Modificador condicional, não é camada de proteção. Use com critério.' },
  ]
  const TOLERAVEIS = [
    { id: 'fatal', nome: 'Fatalidade possível', f: 1e-5 },
    { id: 'grave', nome: 'Lesão grave', f: 1e-4 },
    { id: 'leve', nome: 'Lesão leve / perda de produção', f: 1e-3 },
  ]

  let ini = $state('bpcs')
  let ativas = $state<Record<string, boolean>>({ alarme: true, psv: true, ocupacao: false })
  let tol = $state('fatal')

  const fIni = $derived(INICIADORES.find((i) => i.id === ini)!.f)
  const fTol = $derived(TOLERAVEIS.find((t) => t.id === tol)!.f)
  const etapas = $derived.by(() => {
    const r = [{ nome: 'Evento iniciador', f: fIni }]
    let f = fIni
    for (const c of CAMADAS) if (ativas[c.id]) { f *= c.pfd; r.push({ nome: c.nome, f }) }
    return r
  })
  const fFinal = $derived(etapas[etapas.length - 1].f)
  const rrf = $derived(Number((fFinal / fTol).toPrecision(6)))
  const sil = $derived(rrf <= 1 ? 0 : rrf <= 10 ? 1 : rrf <= 100 ? 2 : rrf <= 1000 ? 3 : 4)

  // escala log de 1 (10^0) a 10^-7
  const larg = (f: number) => Math.max(2, ((Math.log10(f) + 7) / 7) * 100)
  const exp = (f: number) => {
    const e = Math.floor(Math.log10(f) + 1e-9)
    const m = Number((f / 10 ** e).toPrecision(3))
    const sup = String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)])
    return `${m === 1 ? '' : m.toLocaleString('pt-BR') + ' × '}10${sup}`
  }
</script>

<div class="lopa">
  <section class="cartao cenario">
    <h3>Cenário: sobrepressão no vaso separador V-201</h3>
    <p>Consequência: ruptura do vaso com liberação de hidrocarboneto inflamável.</p>
    <label>
      <span>Evento iniciador</span>
      <select bind:value={ini}>
        {#each INICIADORES as i (i.id)}<option value={i.id}>{i.nome} ({exp(i.f)}/ano)</option>{/each}
      </select>
    </label>
    <label>
      <span>Gravidade (define a frequência tolerável)</span>
      <select bind:value={tol}>
        {#each TOLERAVEIS as t (t.id)}<option value={t.id}>{t.nome}: {exp(t.f)}/ano</option>{/each}
      </select>
    </label>
    <fieldset>
      <legend>Camadas independentes existentes</legend>
      {#each CAMADAS as c (c.id)}
        <label class="camada">
          <input type="checkbox" bind:checked={ativas[c.id]} />
          <span><strong>{c.nome}</strong> · PFD {String(c.pfd).replace('.', ',')}<br /><small>{c.nota}</small></span>
        </label>
      {/each}
    </fieldset>
  </section>

  <section class="cartao grafico" aria-live="polite">
    <h3>Frequência do acidente (por ano, escala logarítmica)</h3>
    <div class="barras">
      {#each etapas as e, i (e.nome)}
        <div class="linha">
          <span class="rot">{i === 0 ? '' : '× '}{e.nome}</span>
          <div class="trilho">
            <div class="barra" style:width="{larg(e.f)}%"></div>
            <div class="tol" style:left="{larg(fTol)}%" title="Tolerável"></div>
          </div>
          <span class="val tag-mono">{exp(e.f)}</span>
        </div>
      {/each}
    </div>
    <p class="legenda"><span class="amostra"></span> linha vermelha = frequência tolerável ({exp(fTol)}/ano)</p>

    <div class="resultado" class:ok={sil === 0} class:alto={sil >= 3}>
      {#if sil === 0}
        <strong>Não precisa de SIF.</strong> As camadas existentes já levam o risco abaixo do tolerável.
      {:else}
        <strong>A SIF precisa reduzir o risco {Math.ceil(rrf).toLocaleString('pt-BR')} vezes → SIL {sil}.</strong>
        {#if sil >= 3} Isso é caro e difícil: vale rever o processo ou buscar outras camadas.{/if}
        {#if sil === 4} SIL 4 praticamente não é usado na indústria de processo.{/if}
      {/if}
    </div>
  </section>

  <p class="aviso">Valores didáticos e típicos. Numa LOPA real, frequências, PFDs e critérios de tolerabilidade vêm da metodologia da empresa.</p>
</div>

<style>
  .lopa { display: grid; gap: 0.75rem; }
  @media (min-width: 860px) { .lopa { grid-template-columns: 1fr 1.2fr; } .aviso { grid-column: 1 / -1; } }
  h3 { font-size: 1rem; margin-bottom: 0.5rem; }
  label { display: grid; gap: 0.25rem; margin: 0.6rem 0; }
  select { padding: 0.5rem; border-radius: 8px; border: 1px solid var(--borda); background: var(--superficie-2); color: var(--texto); font: inherit; }
  fieldset { border: 1px solid var(--borda); border-radius: 10px; padding: 0.5rem 0.75rem; }
  .camada { display: flex; gap: 0.6rem; align-items: flex-start; }
  .camada input { margin-top: 0.3rem; accent-color: var(--destaque); }
  small { color: var(--texto-2); }
  .barras { display: grid; gap: 0.6rem; }
  .linha { display: grid; grid-template-columns: 1fr; gap: 0.2rem; }
  .rot { font-size: 0.82rem; color: var(--texto-2); }
  .trilho { position: relative; height: 18px; border-radius: 6px; background: var(--superficie-2); }
  .barra { height: 100%; border-radius: 6px; background: linear-gradient(90deg, var(--destaque), var(--perigo)); transition: width 0.5s ease; }
  .tol { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--perigo); transition: left 0.4s; }
  .val { font-size: 0.8rem; }
  .legenda { font-size: 0.8rem; color: var(--texto-2); }
  .amostra { display: inline-block; width: 10px; height: 10px; background: var(--perigo); border-radius: 2px; }
  .resultado { margin-top: 0.75rem; padding: 0.75rem; border-radius: 10px; border-left: 4px solid var(--destaque); background: var(--destaque-fundo); }
  .resultado.ok { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 12%, transparent); }
  .resultado.alto { border-color: var(--perigo); background: color-mix(in srgb, var(--perigo) 12%, transparent); }
  .aviso { margin: 0; font-size: 0.82rem; color: var(--texto-2); }
</style>
