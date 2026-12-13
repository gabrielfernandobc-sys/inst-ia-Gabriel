<script lang="ts">
  // Prática: simulador de votação (1oo1, 1oo2, 2oo2, 2oo3) com falhas injetadas nos transmissores.
  type Estado = 'ok' | 'travado' | 'espurio'
  const ARQ = [
    { id: '1oo1', n: 1, m: 1 },
    { id: '1oo2', n: 2, m: 1 },
    { id: '2oo2', n: 2, m: 2 },
    { id: '2oo3', n: 3, m: 2 },
  ]
  const ROTULO: Record<Estado, string> = { ok: 'Normal', travado: 'Falha perigosa (travado)', espurio: 'Falha segura (sinal alto falso)' }

  let arq = $state('2oo3')
  let pressaoAlta = $state(false)
  let estados = $state<Estado[]>(['ok', 'ok', 'ok'])

  const a = $derived(ARQ.find((x) => x.id === arq)!)
  const votos = $derived(
    estados.slice(0, a.n).map((e) => (e === 'espurio' ? true : e === 'travado' ? false : pressaoAlta)),
  )
  const trip = $derived(votos.filter(Boolean).length >= a.m)
  const situacao = $derived(
    trip && pressaoAlta ? 'correto' : trip ? 'espurio' : pressaoAlta ? 'falhou' : 'normal',
  )
  const MSG = {
    correto: ['ok', 'Trip correto: a SIF protegeu o processo.'],
    espurio: ['alerta', 'Trip espúrio: parada sem necessidade. Seguro, mas custa produção.'],
    falhou: ['perigo', 'A SIF NÃO atuou com pressão alta! Situação perigosa.'],
    normal: ['neutro', 'Processo normal, SIF em vigilância.'],
  } as const

  function ciclar(i: number) {
    const ordem: Estado[] = ['ok', 'travado', 'espurio']
    estados[i] = ordem[(ordem.indexOf(estados[i]) + 1) % 3]
  }
</script>

<div class="vot">
  <div class="barra-opcoes">
    <div class="opcoes" role="group" aria-label="Arquitetura">
      {#each ARQ as x (x.id)}
        <button aria-pressed={arq === x.id} onclick={() => (arq = x.id)}>{x.id}</button>
      {/each}
    </div>
    <label class="chave">
      <input type="checkbox" bind:checked={pressaoAlta} />
      <span>Pressão real do processo <strong>{pressaoAlta ? 'ALTA (perigo)' : 'normal'}</strong></span>
    </label>
  </div>

  <svg viewBox="0 0 440 230" role="img" aria-label="Transmissores votando na lógica do SIS, que comanda a válvula de bloqueio">
    <rect x="10" y="20" width="70" height="190" rx="10" class="vaso" class:alta={pressaoAlta} />
    <text x="45" y="120" class="rotv">V-201</text>
    {#each [0, 1, 2] as i (i)}
      {@const y = 45 + i * 65}
      {@const usado = i < a.n}
      <g class:apagado={!usado}>
        <line x1="80" y1={y} x2="110" y2={y} class="imp" />
        <circle cx="132" cy={y} r="20" class="balao est-{estados[i]}" />
        <text x="132" y={y - 2} class="l">PT</text>
        <text x="132" y={y + 11} class="n">20{i + 1}{'ABC'[i]}</text>
        {#if usado}
          <path d="M152 {y} C200 {y} 220 115 250 115" class="sinal" class:on={votos[i]} />
        {/if}
      </g>
    {/each}
    <rect x="250" y="88" width="64" height="54" rx="6" class="logica" class:trip />
    <text x="282" y="112" class="l">{a.id}</text>
    <text x="282" y="128" class="n">{votos.filter(Boolean).length}/{a.n} votos</text>
    <path d="M314 115 H380 V140" class="sinal" class:on={trip} />
    <rect x="368" y="140" width="24" height="14" class="logica" />
    <path d="M362 165 v22 l18 -11 Z M398 165 v22 l-18 -11 Z" class="valv" class:fechada={trip} />
    <text x="380" y="210" class="n">SDV {trip ? 'FECHADA' : 'aberta'}</text>
  </svg>

  <div class="transmissores">
    {#each [0, 1, 2] as i (i)}
      <button class="tx est-{estados[i]}" disabled={i >= a.n} onclick={() => ciclar(i)}>
        <span class="tag-mono">PT-20{i + 1}{'ABC'[i]}</span>
        <span>{ROTULO[estados[i]]}</span>
        <small>toque para mudar</small>
      </button>
    {/each}
  </div>

  <p class="resultado {MSG[situacao][0]}" aria-live="polite">{MSG[situacao][1]}</p>

  <details>
    <summary>Desafios</summary>
    <ol>
      <li>Em 1oo1, trave o transmissor e coloque pressão alta. O que acontece?</li>
      <li>Em 1oo2, injete uma falha segura com pressão normal. E em 2oo3?</li>
      <li>Em 2oo3, qual a pior combinação de falhas que ainda protege o processo?</li>
    </ol>
  </details>
</div>

<style>
  .vot { display: grid; gap: 0.75rem; }
  .barra-opcoes { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; justify-content: space-between; }
  .chave { display: flex; gap: 0.5rem; align-items: center; }
  .chave input { accent-color: var(--perigo); width: 18px; height: 18px; }
  svg { width: 100%; max-width: 560px; margin: 0 auto; display: block; }
  .vaso { fill: color-mix(in srgb, var(--fluido) 20%, var(--superficie)); stroke: var(--texto-2); stroke-width: 2; transition: fill 0.3s; }
  .vaso.alta { fill: color-mix(in srgb, var(--perigo) 35%, var(--superficie)); animation: pulsar 0.8s ease-in-out infinite alternate; }
  .rotv { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .imp { stroke: var(--texto-2); stroke-width: 2; }
  .balao { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .balao.est-travado { stroke: var(--perigo); stroke-dasharray: 4 3; }
  .balao.est-espurio { stroke: var(--destaque); stroke-dasharray: 4 3; }
  .apagado { opacity: 0.25; }
  .l { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; }
  .n { fill: var(--texto-2); font: 600 9px var(--fonte-mono); text-anchor: middle; }
  .sinal { fill: none; stroke: var(--borda); stroke-width: 2; stroke-dasharray: 6 4; transition: stroke 0.2s; }
  .sinal.on { stroke: var(--perigo); animation: correr 0.6s linear infinite; }
  .logica { fill: var(--superficie-2); stroke: var(--texto); stroke-width: 1.6; transition: fill 0.2s; }
  .logica.trip { fill: color-mix(in srgb, var(--perigo) 30%, var(--superficie)); }
  .valv { fill: var(--ok); stroke: var(--texto); stroke-width: 1.4; transition: fill 0.3s; }
  .valv.fechada { fill: var(--perigo); }
  .transmissores { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.5rem; }
  .tx { display: grid; gap: 0.15rem; padding: 0.6rem; border: 1px solid var(--borda); border-radius: 10px; background: var(--superficie); color: var(--texto); font: inherit; text-align: left; cursor: pointer; }
  .tx:disabled { opacity: 0.4; cursor: default; }
  .tx.est-travado { border-color: var(--perigo); }
  .tx.est-espurio { border-color: var(--destaque); }
  .tx small { color: var(--texto-2); }
  .resultado { margin: 0; padding: 0.7rem; border-radius: 10px; font-weight: 600; background: var(--superficie-2); }
  .resultado.ok { background: color-mix(in srgb, var(--ok) 15%, transparent); }
  .resultado.alerta { background: var(--destaque-fundo); }
  .resultado.perigo { background: color-mix(in srgb, var(--perigo) 20%, transparent); }
  @keyframes correr { to { stroke-dashoffset: -20; } }
  @keyframes pulsar { to { fill: color-mix(in srgb, var(--perigo) 55%, var(--superficie)); } }
  @media (prefers-reduced-motion: reduce) { .sinal.on, .vaso.alta { animation: none; } }
</style>
