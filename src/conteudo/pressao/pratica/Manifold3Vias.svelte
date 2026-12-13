<script lang="ts">
  // Prática: operar um manifold de 3 vias num transmissor de vazão por placa de orifício.
  const P_ESTATICA = 20 // bar no processo
  const DP_PROC = 120 // mbar gerados pela placa
  const FAIXA = 250 // mbar

  let alta = $state(false)
  let baixa = $state(false)
  let equal = $state(false)
  let historico = $state<string[]>([])
  let alerta = $state('')
  let tarefa = $state<'operar' | 'zero'>('operar')

  // Pressões vistas por cada lado do sensor (bar). Lados isolados ficam com o que tinham antes.
  let pH = $state(0)
  let pL = $state(0)

  function recalcular() {
    let novoH = pH
    let novoL = pL
    if (alta) novoH = P_ESTATICA + DP_PROC / 1000
    if (baixa) novoL = P_ESTATICA
    if (equal) {
      if (alta && !baixa) novoL = novoH
      else if (baixa && !alta) novoH = novoL
      else if (!alta && !baixa) { const m = (novoH + novoL) / 2; novoH = m; novoL = m }
    }
    pH = novoH
    pL = novoL
  }

  const dp = $derived(equal ? 0 : (pH - pL) * 1000) // mbar
  const atalho = $derived(alta && baixa && equal)
  const leituraPct = $derived(atalho ? 0 : Math.max(-10, Math.min(110, (dp / FAIXA) * 100)))

  function mexer(v: 'alta' | 'baixa' | 'equal') {
    if (v === 'alta') alta = !alta
    if (v === 'baixa') baixa = !baixa
    if (v === 'equal') equal = !equal
    const nome = { alta: 'bloqueio de alta', baixa: 'bloqueio de baixa', equal: 'equalizadora' }[v]
    const estado = (v === 'alta' ? alta : v === 'baixa' ? baixa : equal) ? 'aberta' : 'fechada'
    historico = [...historico, `${nome[0].toUpperCase()}${nome.slice(1)} ${estado}`]
    recalcular()
    avaliar()
  }

  function avaliar() {
    alerta = ''
    if (atalho) alerta = 'Atalho entre alta e baixa: o fluido passa pelo manifold e a leitura vai a zero. Feche a equalizadora.'
    else if (Math.abs(pH - pL) > 1) alerta = `Sensor com ${(Math.abs(pH - pL)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} bar de um lado só: risco de sobrecarga e de deslocar o zero. A equalizadora devia estar aberta.`
    if (alerta) errosSequencia++
  }

  const emOperacao = $derived(alta && baixa && !equal)
  const zeroOk = $derived(!baixa && alta && equal)
  const concluida = $derived(tarefa === 'operar' ? emOperacao : zeroOk)
  let errosSequencia = $state(0)

  function iniciar(t: 'operar' | 'zero') {
    tarefa = t
    historico = []
    alerta = ''
    errosSequencia = 0
    if (t === 'operar') { alta = false; baixa = false; equal = false; pH = 0; pL = 0 }
    else { alta = true; baixa = true; equal = false; pH = P_ESTATICA + DP_PROC / 1000; pL = P_ESTATICA }
  }

  const f = (n: number, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<div class="mf">
  <div class="opcoes" role="group" aria-label="Tarefa">
    <button aria-pressed={tarefa === 'operar'} onclick={() => iniciar('operar')}>Tarefa 1: colocar em operação</button>
    <button aria-pressed={tarefa === 'zero'} onclick={() => iniciar('zero')}>Tarefa 2: conferir o zero</button>
  </div>
  <p class="enunciado">
    {tarefa === 'operar'
      ? 'O FT acabou de voltar da oficina, com as três válvulas fechadas. A linha está a 20 bar. Coloque em operação sem submeter o sensor a pressão de um lado só.'
      : 'O FT está em operação. Isole e equalize para ler o zero sem tirar a linha de operação.'}
  </p>

  <div class="grade">
    <svg viewBox="0 0 320 220" role="img" aria-label="Manifold de 3 vias com bloqueio de alta, bloqueio de baixa e equalizadora">
      <line x1="20" y1="30" x2="300" y2="30" class="tubo" />
      <text x="160" y="20" class="mini">linha de processo, 20 bar · placa de orifício</text>
      <line x1="160" y1="18" x2="160" y2="42" class="placa" />
      <path d="M110 30 V80" class="imp" class:cheia={true} />
      <path d="M210 30 V80" class="imp" class:cheia={true} />
      <path d="M110 80 V170" class="imp" class:cheia={alta} />
      <path d="M210 80 V170" class="imp" class:cheia={baixa} />
      <path d="M110 125 H210" class="imp" class:cheia={equal && (alta || baixa)} />
      {#each [{ id: 'alta', x: 110, y: 95, ab: alta, r: 'H' }, { id: 'baixa', x: 210, y: 95, ab: baixa, r: 'L' }, { id: 'equal', x: 160, y: 125, ab: equal, r: 'EQ' }] as v (v.id)}
        <g class="valv" class:aberta={v.ab} role="button" tabindex="0" aria-label="Válvula {v.r} {v.ab ? 'aberta' : 'fechada'}"
          onclick={() => mexer(v.id as 'alta' | 'baixa' | 'equal')}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && mexer(v.id as 'alta' | 'baixa' | 'equal')}>
          <circle cx={v.x} cy={v.y} r="13" />
          <line x1={v.x - 9} y1={v.y} x2={v.x + 9} y2={v.y} transform="rotate({v.ab ? 90 : 0} {v.x} {v.y})" />
          <text x={v.x + (v.id === 'equal' ? 0 : -24)} y={v.y + (v.id === 'equal' ? 28 : 4)} class="rot">{v.r}</text>
        </g>
      {/each}
      <rect x="90" y="170" width="140" height="36" rx="6" class="tx" class:erro={!!alerta} />
      <text x="160" y="193" class="l">FT · {atalho ? '0' : f(leituraPct)}%</text>
    </svg>

    <div class="painel">
      <div class="leituras">
        <div class="cartao"><small>Lado de alta</small><strong>{f(pH, 2)} bar</strong></div>
        <div class="cartao"><small>Lado de baixa</small><strong>{f(pL, 2)} bar</strong></div>
        <div class="cartao"><small>ΔP no sensor</small><strong>{f(dp)} mbar</strong></div>
      </div>
      <p class="dica-toque">Toque nas válvulas para abrir ou fechar.</p>
      {#if alerta}<p class="alerta">{alerta}</p>{/if}
      {#if concluida}
        <p class="ok">
          {tarefa === 'operar'
            ? errosSequencia === 0 ? 'Em operação, sem nenhum susto no sensor. Sequência correta!' : 'Em operação, mas o sensor passou por uma situação de risco no caminho. Tente de novo.'
            : 'Zero conferido: baixa isolada e equalizadora aberta. Agora feche a equalizadora e reabra a baixa.'}
        </p>
      {/if}
      {#if historico.length}
        <ol class="hist">{#each historico as h, i (i)}<li>{h}</li>{/each}</ol>
      {/if}
      <button class="botao botao-secundario" onclick={() => iniciar(tarefa)}>Recomeçar</button>
    </div>
  </div>
</div>

<style>
  .mf { display: grid; gap: 0.75rem; }
  .enunciado { margin: 0; }
  .grade { display: grid; gap: 1rem; align-items: start; }
  @media (min-width: 760px) { .grade { grid-template-columns: 320px 1fr; } }
  svg { width: 100%; max-width: 340px; display: block; margin: 0 auto; }
  .tubo { stroke: var(--fluido); stroke-width: 10; opacity: 0.5; }
  .placa { stroke: var(--texto); stroke-width: 3; }
  .imp { fill: none; stroke: var(--tubo); stroke-width: 5; transition: stroke 0.3s; }
  .imp.cheia { stroke: var(--fluido); }
  .valv { cursor: pointer; }
  .valv circle { fill: var(--superficie); stroke: var(--perigo); stroke-width: 3; }
  .valv line { stroke: var(--perigo); stroke-width: 4; stroke-linecap: round; transition: transform 0.25s; }
  .valv.aberta circle, .valv.aberta line { stroke: var(--ok); }
  .valv:focus { outline: none; }
  .valv:focus-visible circle { stroke-width: 5; }
  .rot { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .mini { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .tx.erro { stroke: var(--perigo); }
  .l { fill: var(--texto); font: 700 13px var(--fonte-mono); text-anchor: middle; }
  .painel { display: grid; gap: 0.6rem; }
  .leituras { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); }
  .leituras .cartao { display: grid; padding: 0.6rem; }
  .leituras small { color: var(--texto-2); font-size: 0.8rem; }
  .leituras strong { font: 700 1.15rem var(--fonte-mono); }
  .dica-toque { margin: 0; color: var(--texto-2); font-size: 0.85rem; }
  .alerta { margin: 0; padding: 0.5rem 0.75rem; border-left: 4px solid var(--perigo); background: var(--superficie-2); border-radius: 4px; }
  .ok { margin: 0; padding: 0.5rem 0.75rem; border-left: 4px solid var(--ok); background: var(--superficie-2); border-radius: 4px; }
  .hist { margin: 0; padding-left: 1.2rem; color: var(--texto-2); font-size: 0.85rem; }
</style>
