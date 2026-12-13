<script lang="ts">
  // Prática: calibração de um transmissor 0–10 bar com erro de zero e de span escondidos.
  const LRV = 0
  const URV = 10
  const TOL = 0.25 // % do span
  const HIST = 0.012 // mA de histerese (não ajustável)
  const PONTOS = [0, 25, 50, 75, 100]

  type Linha = { sobe?: number; desce?: number }

  const sorteio = (min: number, max: number) => (Math.random() < 0.5 ? -1 : 1) * (min + Math.random() * (max - min))
  let offset = $state(sorteio(0.08, 0.2)) // mA
  let ganho = $state(1 + sorteio(0.008, 0.02))
  let atual = $state<number | null>(null)
  let anterior = $state<number | null>(null)
  let fase = $state<'as-found' | 'as-left'>('as-found')
  let tabela = $state<Record<number, Linha>>({})
  let asFound = $state<Record<number, Linha> | null>(null)
  let mensagem = $state('Aplique os pontos subindo (0 → 100%) e depois descendo, para registrar o "como encontrado".')

  const pressao = (pct: number) => LRV + ((URV - LRV) * pct) / 100
  const esperado = (pct: number) => 4 + (16 * pct) / 100
  const leitura = (pct: number, descendo: boolean) => 4 + 16 * (pct / 100) * ganho + offset + (descendo ? HIST : 0)
  const erroPct = (pct: number, mA: number) => ((mA - esperado(pct)) / 16) * 100

  let descendo = $state(false)
  let inicioCiclo = true // após limpar a tabela, o próximo ponto conta como subida
  const mAAtual = $derived(atual === null ? null : leitura(atual, descendo))

  function aplicar(pct: number) {
    anterior = atual
    atual = pct
    const desc = !inicioCiclo && anterior !== null && pct < anterior
    inicioCiclo = false
    descendo = desc
    const linha = tabela[pct] ?? {}
    tabela[pct] = desc ? { ...linha, desce: leitura(pct, true) } : { ...linha, sobe: leitura(pct, false) }
  }

  const completa = $derived(PONTOS.every((p) => tabela[p]?.sobe !== undefined) && PONTOS.slice(0, -1).every((p) => tabela[p]?.desce !== undefined))
  const piorErro = $derived(
    Math.max(0, ...PONTOS.flatMap((p) => [tabela[p]?.sobe, tabela[p]?.desce].filter((v): v is number => v !== undefined).map((v) => Math.abs(erroPct(p, v))))),
  )
  const aprovado = $derived(completa && piorErro <= TOL)

  function trimZero() {
    offset = 0
    tabela = {}
    inicioCiclo = true
    mensagem = 'Zero ajustado em 4,000 mA. Agora confira o 100% e, se precisar, ajuste o span.'
  }
  function trimSpan() {
    ganho = (16 - offset) / 16
    tabela = {}
    inicioCiclo = true
    mensagem = offset === 0
      ? 'Span ajustado. Faça o ciclo completo de novo para o "como deixado".'
      : 'Span ajustado com o zero ainda errado: o 100% bateu, mas o 0% continua fora. Ajuste o zero e confira o span de novo.'
  }

  function registrarAsFound() {
    asFound = tabela
    fase = 'as-left'
    mensagem = completa && piorErro <= TOL
      ? 'O instrumento já estava dentro da tolerância: nenhum ajuste necessário. Faça o ciclo de novo para registrar o "como deixado".'
      : `Erro máximo de ${f(piorErro, 2)}% do span, acima de ±${f(TOL, 2)}%. Vá ao 0% e ajuste o zero, depois ao 100% e ajuste o span.`
    tabela = {}
    atual = null
    anterior = null
    inicioCiclo = true
    descendo = false
  }

  function novoInstrumento() {
    offset = sorteio(0.08, 0.2)
    ganho = 1 + sorteio(0.008, 0.02)
    tabela = {}
    asFound = null
    atual = null
    anterior = null
    fase = 'as-found'
    inicioCiclo = true
    descendo = false
    mensagem = 'Novo transmissor na bancada. Comece pelo "como encontrado".'
  }

  const f = (n: number, c = 3) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<div class="cal">
  <p class="msg cartao">{mensagem}</p>

  <div class="bancada">
    <div class="cartao leitura">
      <small>Calibrador aplica</small>
      <strong>{atual === null ? '—' : f(pressao(atual), 2) + ' bar'}</strong>
      <small>Multímetro lê</small>
      <strong class:fora={atual !== null && mAAtual !== null && Math.abs(erroPct(atual, mAAtual)) > TOL}>{mAAtual === null ? '—' : f(mAAtual) + ' mA'}</strong>
      <small>{atual === null ? 'Transmissor 0–10 bar, 4–20 mA' : `esperado ${f(esperado(atual))} mA · ${descendo ? 'descendo' : 'subindo'}`}</small>
    </div>
    <div class="botoes">
      <span class="rot">Aplicar ponto</span>
      <div class="opcoes" role="group" aria-label="Pontos de calibração">
        {#each PONTOS as p (p)}<button aria-pressed={atual === p} onclick={() => aplicar(p)}>{p}%</button>{/each}
      </div>
      {#if fase === 'as-left' || asFound}
        <div class="ajustes">
          <button class="botao botao-secundario" disabled={atual !== 0} onclick={trimZero}>Ajustar zero (no 0%)</button>
          <button class="botao botao-secundario" disabled={atual !== 100} onclick={trimSpan}>Ajustar span (no 100%)</button>
        </div>
      {/if}
    </div>
  </div>

  <div class="tabela-rolagem">
    <table class="tabela">
      <thead><tr><th>%</th><th>bar</th><th>esperado (mA)</th><th>subindo (mA)</th><th>erro %</th><th>descendo (mA)</th><th>erro %</th></tr></thead>
      <tbody>
        {#each PONTOS as p (p)}
          {@const l = tabela[p]}
          <tr>
            <td>{p}</td><td>{f(pressao(p), 1)}</td><td>{f(esperado(p))}</td>
            <td>{l?.sobe !== undefined ? f(l.sobe) : ''}</td>
            <td class:fora={l?.sobe !== undefined && Math.abs(erroPct(p, l.sobe)) > TOL}>{l?.sobe !== undefined ? f(erroPct(p, l.sobe), 2) : ''}</td>
            <td>{l?.desce !== undefined ? f(l.desce) : p === 100 ? '—' : ''}</td>
            <td class:fora={l?.desce !== undefined && Math.abs(erroPct(p, l.desce)) > TOL}>{l?.desce !== undefined ? f(erroPct(p, l.desce), 2) : ''}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="rodape">
    {#if fase === 'as-found'}
      <button class="botao" disabled={!completa} onclick={registrarAsFound}>Registrar "como encontrado"</button>
      {#if !completa}<small>Faltam pontos: suba de 0 a 100% e desça até 0%.</small>{/if}
    {:else if completa}
      <p class="resultado" class:ok={aprovado}>
        Como deixado: erro máximo {f(piorErro, 2)}% do span. {aprovado ? 'Aprovado (tolerância ±0,25%).' : 'Ainda fora da tolerância.'}
      </p>
    {/if}
    <button class="botao botao-secundario" onclick={novoInstrumento}>Outro transmissor</button>
  </div>

  <details>
    <summary>Experimente</summary>
    <ol>
      <li>Faça o "como encontrado" completo. O erro é igual em todos os pontos (zero) ou cresce com a pressão (span)?</li>
      <li>Ajuste o span antes do zero e veja o que acontece com o 0%.</li>
      <li>Repare que subida e descida diferem um pouco: é a histerese, que o ajuste não elimina.</li>
    </ol>
  </details>
</div>

<style>
  .cal { display: grid; gap: 0.75rem; }
  .msg { margin: 0; padding: 0.75rem 1rem; }
  .bancada { display: grid; gap: 1rem; }
  @media (min-width: 700px) { .bancada { grid-template-columns: 260px 1fr; } }
  .leitura { display: grid; gap: 0.1rem; padding: 0.9rem; }
  .leitura small { color: var(--texto-2); font-size: 0.8rem; }
  .leitura strong { font: 700 1.4rem var(--fonte-mono); }
  .botoes { display: grid; gap: 0.6rem; align-content: start; }
  .rot { color: var(--texto-2); font-size: 0.85rem; }
  .ajustes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  td { font-family: var(--fonte-mono); text-align: right; }
  .fora { color: var(--perigo); font-weight: 700; }
  .rodape { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
  .rodape small { color: var(--texto-2); }
  .resultado { margin: 0; font-weight: 600; color: var(--perigo); }
  .resultado.ok { color: var(--ok); }
</style>
