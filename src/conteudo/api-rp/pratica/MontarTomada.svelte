<script lang="ts">
  // Prática: montar a ligação de um transmissor ao processo e ver se a medição fica confiável.
  type Fluido = 'liquido' | 'gas' | 'vapor'
  type Tomada = 'topo' | 'lateral' | 'fundo'
  type Posicao = 'acima' | 'abaixo'

  let fluido = $state<Fluido>('liquido')
  let tomada = $state<Tomada>('topo')
  let posicao = $state<Posicao>('acima')

  type Diag = { ok: boolean; problema?: 'bolha' | 'condensado' | 'sujeira' | 'quente'; texto: string }

  const diag = $derived.by((): Diag => {
    if (fluido === 'liquido') {
      if (tomada === 'topo') return { ok: false, problema: 'bolha', texto: 'Gás e ar que viajam no topo do tubo entram na linha de impulso e ficam presos: a coluna de líquido fica incompleta e a leitura desvia.' }
      if (tomada === 'fundo') return { ok: false, problema: 'sujeira', texto: 'No fundo do tubo se acumulam sedimentos e borra, que entopem a tomada com o tempo.' }
      if (posicao === 'acima') return { ok: false, problema: 'bolha', texto: 'Com o transmissor acima, bolhas sobem pela linha e ficam presas no instrumento. Monte abaixo da tomada.' }
      return { ok: true, texto: 'Correto: tomada lateral e transmissor abaixo. Qualquer bolha sobe de volta para o processo e a linha fica sempre cheia de líquido.' }
    }
    if (fluido === 'gas') {
      if (tomada === 'fundo') return { ok: false, problema: 'condensado', texto: 'Líquido e condensado que escorrem no fundo do tubo entram direto na linha de impulso.' }
      if (posicao === 'abaixo') return { ok: false, problema: 'condensado', texto: 'Com o transmissor abaixo, o condensado desce e se acumula nas linhas, criando colunas de líquido que somam pressão falsa.' }
      return { ok: true, texto: `Correto: tomada ${tomada === 'topo' ? 'no topo' : 'na metade superior'} e transmissor acima. O condensado escorre de volta para a tubulação.` }
    }
    if (tomada === 'fundo') return { ok: false, problema: 'sujeira', texto: 'No fundo se acumulam condensado sujo e incrustações que entopem a tomada.' }
    if (posicao === 'acima') return { ok: false, problema: 'quente', texto: 'Acima da tomada as pernas não se mantêm cheias de água: o vapor quente chega ao transmissor e as colunas ficam desiguais.' }
    if (tomada === 'topo') return { ok: false, problema: 'condensado', texto: 'Em vapor, a tomada no topo dificulta formar e manter a perna de condensado. O usual é tomada lateral com potes de condensado no mesmo nível.' }
    return { ok: true, texto: 'Correto: tomada lateral, potes de condensado e transmissor abaixo. As pernas cheias de água protegem o sensor e têm alturas iguais.' }
  })

  const COR: Record<Fluido, string> = { liquido: 'var(--fluido)', gas: 'var(--p-gas)', vapor: 'var(--p-vapor)' }
  const yTomada = $derived(tomada === 'topo' ? 80 : tomada === 'lateral' ? 100 : 120)
  const xTomada = $derived(tomada === 'lateral' ? 260 : 200)
  const yTx = $derived(posicao === 'acima' ? 20 : 200)
  const caminho = $derived(
    tomada === 'lateral'
      ? `M${xTomada} ${yTomada} H300 V${yTx + (posicao === 'acima' ? 20 : 0)}`
      : `M200 ${yTomada} V${tomada === 'topo' ? 60 : 140} H300 V${yTx + (posicao === 'acima' ? 20 : 0)}`,
  )
  const erro = $derived(diag.ok ? 0 : diag.problema === 'bolha' ? -6 : diag.problema === 'condensado' ? 9 : diag.problema === 'quente' ? 7 : 0)
</script>

<div class="montar">
  <div class="escolhas">
    <div><p class="rot">Fluido</p>
      <div class="opcoes">
        {#each [['liquido', 'Líquido'], ['gas', 'Gás'], ['vapor', 'Vapor d’água']] as [v, r] (v)}
          <button aria-pressed={fluido === v} onclick={() => (fluido = v as Fluido)}>{r}</button>
        {/each}
      </div>
    </div>
    <div><p class="rot">Tomada na tubulação</p>
      <div class="opcoes">
        {#each [['topo', 'Topo'], ['lateral', 'Lateral'], ['fundo', 'Fundo']] as [v, r] (v)}
          <button aria-pressed={tomada === v} onclick={() => (tomada = v as Tomada)}>{r}</button>
        {/each}
      </div>
    </div>
    <div><p class="rot">Transmissor</p>
      <div class="opcoes">
        {#each [['acima', 'Acima da tomada'], ['abaixo', 'Abaixo da tomada']] as [v, r] (v)}
          <button aria-pressed={posicao === v} onclick={() => (posicao = v as Posicao)}>{r}</button>
        {/each}
      </div>
    </div>
  </div>

  <svg viewBox="0 0 420 240" role="img" aria-label="Montagem escolhida: tomada {tomada}, transmissor {posicao}">
    <!-- tubo em corte -->
    <circle cx="200" cy="100" r="20" class="tubo" />
    <circle cx="200" cy="100" r="16" style:fill={COR[fluido]} opacity="0.5" />
    {#if fluido === 'liquido'}<ellipse cx="200" cy="86" rx="9" ry="3" class="gasTopo" />{/if}
    {#if fluido !== 'liquido'}<ellipse cx="200" cy="114" rx="10" ry="3" class="liqFundo" />{/if}
    <text x="200" y="150" class="legenda">corte da tubulação</text>
    <path d={caminho} class="impulso" />
    <path d={caminho} class="impulso-fluido" style:stroke={fluido === 'liquido' || fluido === 'vapor' ? 'var(--fluido)' : 'var(--p-gas)'} />
    {#if fluido === 'vapor' && tomada === 'lateral'}<rect x="280" y="94" width="12" height="12" class="pote" />{/if}
    {#if diag.problema === 'bolha'}
      <circle cx="300" cy={posicao === 'acima' ? 50 : 150} r="6" class="bolha" />
    {:else if diag.problema === 'condensado' || diag.problema === 'quente'}
      <rect x="295" y={posicao === 'acima' ? 30 : 170} width="10" height="22" class="poca" />
    {:else if diag.problema === 'sujeira'}
      <circle cx="200" cy="124" r="5" class="sujeira" />
    {/if}
    <rect x="280" y={yTx} width="40" height="20" rx="3" class="tx" class:erro={!diag.ok} />
    <text x="300" y={yTx + 14} class="l">PT</text>
    <!-- mostrador -->
    <g transform="translate(340 90)">
      <rect width="72" height="54" rx="6" class="display" />
      <text x="36" y="18" class="legenda">leitura</text>
      <text x="36" y="40" class="valor" class:erro={!diag.ok}>{(50 + erro).toFixed(0)}%</text>
    </g>
    <text x="376" y="160" class="legenda">real: 50%</text>
  </svg>

  <p class="diag" class:ok={diag.ok} aria-live="polite"><strong>{diag.ok ? '✓ Boa montagem.' : '✗ Problema.'}</strong> {diag.texto}</p>
  <p class="nota">Desafio: encontre a montagem correta para os três fluidos.</p>
</div>

<style>
  .montar { display: grid; gap: 0.75rem; }
  .escolhas { display: grid; gap: 0.6rem; }
  @media (min-width: 760px) { .escolhas { grid-template-columns: repeat(3, auto); justify-content: start; gap: 1.5rem; } }
  .rot { margin: 0 0 0.3rem; font-size: 0.82rem; color: var(--texto-2); }
  svg { width: 100%; max-width: 560px; margin: 0 auto; display: block; }
  .tubo { fill: var(--superficie-2); stroke: var(--tubo); stroke-width: 4; }
  .gasTopo { fill: var(--superficie); }
  .liqFundo { fill: var(--fluido); }
  .impulso { fill: none; stroke: var(--texto-2); stroke-width: 6; stroke-linejoin: round; }
  .impulso-fluido { fill: none; stroke-width: 2.5; stroke-dasharray: 5 5; animation: f 1.5s linear infinite; }
  .pote { fill: var(--superficie); stroke: var(--texto); }
  .bolha { fill: var(--superficie); stroke: var(--perigo); stroke-width: 2; animation: tremer 0.6s ease-in-out infinite alternate; }
  .poca { fill: var(--fluido); stroke: var(--perigo); stroke-width: 1.5; }
  .sujeira { fill: var(--p-residuo); stroke: var(--perigo); }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .tx.erro { stroke: var(--perigo); }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .display { fill: var(--superficie-2); stroke: var(--borda); }
  .legenda { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .valor { fill: var(--ok); font: 700 20px var(--fonte-mono); text-anchor: middle; }
  .valor.erro { fill: var(--perigo); }
  .diag { margin: 0; padding: 0.75rem; border-radius: 10px; border-left: 4px solid var(--perigo); background: color-mix(in srgb, var(--perigo) 10%, transparent); }
  .diag.ok { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 12%, transparent); }
  .nota { margin: 0; font-size: 0.85rem; color: var(--texto-2); }
  @keyframes f { to { stroke-dashoffset: -20; } }
  @keyframes tremer { to { transform: translateY(-2px); } }
  @media (prefers-reduced-motion: reduce) { .impulso-fluido, .bolha { animation: none; } }
</style>
