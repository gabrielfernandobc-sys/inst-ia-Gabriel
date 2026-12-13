<script lang="ts">
  // Prática: nível por pressão diferencial, com mudança de densidade e falhas de perna seca/molhada.
  type Modo = 'aberto' | 'seca' | 'molhada'
  const H = 4 // m de faixa (tomada de alta no fundo, tomada de baixa no topo)
  const G = 9.81
  const RHO_CAL = 0.8
  const RHO_SELO = 1.0
  const H_COND = 1.5 // m de condensado acumulado na perna seca (falha)

  let modo = $state<Modo>('seca')
  let nivel = $state(50) // %
  let rho = $state(0.8)
  let falha = $state(false)

  const L = $derived((nivel / 100) * H)
  const kpa = (r: number, h: number) => r * G * h // r em g/cm³ ⇒ kPa
  const pAlta = $derived(kpa(rho, L))
  const pBaixa = $derived(
    modo === 'aberto' ? 0 : modo === 'seca' ? (falha ? kpa(1.0, H_COND) : 0) : falha ? 0 : kpa(RHO_SELO, H),
  )
  const dp = $derived(pAlta - pBaixa)
  const lrv = $derived(modo === 'molhada' ? -kpa(RHO_SELO, H) : 0)
  const urv = $derived(lrv + kpa(RHO_CAL, H))
  const indicadoBruto = $derived(((dp - lrv) / (urv - lrv)) * 100)
  const indicado = $derived(Math.max(-25, Math.min(125, indicadoBruto)))
  const mA = $derived(4 + 16 * Math.max(-0.0125, Math.min(1.0375, indicadoBruto / 100))) // saturação típica 3,8–20,5 mA
  const erro = $derived(indicadoBruto - nivel)

  const ROTULO_FALHA: Record<Modo, string> = {
    aberto: '',
    seca: 'Gás condensou: 1,5 m de condensado na perna seca',
    molhada: 'Perna molhada esvaziou (vazamento ou dreno aberto)',
  }
  const f = (n: number, c = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<div class="dp">
  <div class="opcoes" role="group" aria-label="Montagem">
    <button aria-pressed={modo === 'aberto'} onclick={() => { modo = 'aberto'; falha = false }}>Tanque aberto</button>
    <button aria-pressed={modo === 'seca'} onclick={() => { modo = 'seca'; falha = false }}>Vaso pressurizado · perna seca</button>
    <button aria-pressed={modo === 'molhada'} onclick={() => { modo = 'molhada'; falha = false }}>Vaso pressurizado · perna molhada</button>
  </div>

  <div class="grade-dp">
    <svg viewBox="0 0 300 260" role="img" aria-label="Vaso com transmissor de nível por pressão diferencial">
      <rect x="40" y="30" width="130" height="200" rx={modo === 'aberto' ? 4 : 30} class="vaso" />
      {#if modo === 'aberto'}<rect x="38" y="26" width="134" height="8" class="topo-aberto" />{/if}
      <clipPath id="clip-dp"><rect x="40" y="30" width="130" height="200" rx={modo === 'aberto' ? 4 : 30} /></clipPath>
      <rect x="40" y={230 - nivel * 2} width="130" height={nivel * 2} clip-path="url(#clip-dp)" class="liq" style:opacity={0.35 + (rho - 0.6) * 0.8} />
      <text x="105" y="135" class="val">{nivel}%</text>
      <!-- tomada de alta -->
      <path d="M170 220 H240 V236" class="imp" />
      <text x="248" y="214" class="mini">H</text>
      <!-- tomada de baixa -->
      {#if modo !== 'aberto'}
        <path d="M170 40 H262 V236" class="imp" class:cheia={modo === 'molhada' && !falha} />
        {#if modo === 'seca' && falha}<rect x="258" y={236 - H_COND * 40} width="8" height={H_COND * 40 - 4} class="cond" />{/if}
        <text x="270" y="60" class="mini">L</text>
      {:else}
        <text x="270" y="230" class="mini">L: atmosfera</text>
      {/if}
      <rect x="230" y="236" width="44" height="20" rx="3" class="tx" class:erro={Math.abs(erro) > 2} />
      <text x="252" y="250" class="l">LT</text>
    </svg>

    <div class="painel">
      <label class="controle-faixa"><span>Nível real: <strong>{nivel}%</strong> ({f(L, 2)} m de {H} m)</span>
        <input type="range" min="0" max="100" bind:value={nivel} /></label>
      <label class="controle-faixa"><span>Densidade real do líquido: <strong>{f(rho, 2)}</strong> (calibrado para {f(RHO_CAL, 2)})</span>
        <input type="range" min="0.6" max="1.1" step="0.01" bind:value={rho} /></label>
      {#if modo !== 'aberto'}
        <label class="chave"><input type="checkbox" bind:checked={falha} /> Simular falha: {ROTULO_FALHA[modo]}</label>
      {/if}

      <div class="leituras">
        <div class="cartao"><small>ΔP medido</small><strong>{f(dp)} kPa</strong><span>faixa {f(lrv)} a {f(urv)} kPa</span></div>
        <div class="cartao"><small>Sinal</small><strong>{f(mA, 2)} mA</strong><span>{indicadoBruto > 103 ? 'saturado alto' : indicadoBruto < -1 ? 'saturado baixo' : '4–20 mA'}</span></div>
        <div class="cartao" class:erro={Math.abs(erro) > 2}><small>Nível indicado</small><strong>{f(indicado)}%</strong><span>erro {erro >= 0 ? '+' : ''}{f(erro)} pontos</span></div>
      </div>
    </div>
  </div>

  <details>
    <summary>Experimente</summary>
    <ol>
      <li>Tanque aberto: troque a densidade de 0,80 para 0,70 com nível em 80%. Quanto o indicado erra?</li>
      <li>Perna seca: simule o condensado. O nível lido sobe ou desce? Por quê?</li>
      <li>Perna molhada: veja que o ΔP é negativo com o vaso vazio. Depois esvazie a perna.</li>
    </ol>
  </details>
</div>

<style>
  .dp { display: grid; gap: 0.75rem; }
  .grade-dp { display: grid; gap: 1rem; align-items: start; }
  @media (min-width: 760px) { .grade-dp { grid-template-columns: 300px 1fr; } }
  svg { width: 100%; max-width: 320px; margin: 0 auto; display: block; }
  .vaso { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .topo-aberto { fill: var(--fundo); }
  .liq { fill: var(--p-diesel); transition: y 0.3s, height 0.3s; }
  .val { fill: var(--texto); font: 700 18px var(--fonte-mono); text-anchor: middle; }
  .imp { fill: none; stroke: var(--texto-2); stroke-width: 4; }
  .imp.cheia { stroke: var(--fluido); }
  .cond { fill: var(--fluido); }
  .mini { fill: var(--texto-2); font: 10px var(--fonte); }
  .tx { fill: var(--superficie); stroke: var(--ok); stroke-width: 2; }
  .tx.erro { stroke: var(--perigo); }
  .l { fill: var(--texto); font: 700 10px var(--fonte-mono); text-anchor: middle; }
  .painel { display: grid; gap: 0.75rem; }
  .chave { display: flex; gap: 0.5rem; align-items: flex-start; }
  .chave input { accent-color: var(--perigo); width: 18px; height: 18px; flex: none; }
  .leituras { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
  .leituras .cartao { display: grid; gap: 0.1rem; padding: 0.7rem; }
  .leituras small, .leituras span { color: var(--texto-2); font-size: 0.8rem; }
  .leituras strong { font: 700 1.3rem var(--fonte-mono); }
  .leituras .erro { border-color: var(--perigo); }
  .leituras .erro strong { color: var(--perigo); }
</style>
