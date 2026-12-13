<script lang="ts">
  // Prática: malha PID em um processo de 1ª ordem com tempo morto (K = 1, τ = 10 s, θ = 2 s).
  import { onDestroy, onMount } from 'svelte'

  const K = 1
  const TAU = 10
  const THETA = 2
  const DT = 0.05 // s de simulação por passo
  const JANELA = 120 // s mostrados no gráfico
  const AMOSTRA = 0.5 // s entre pontos do gráfico

  type Ponto = { t: number; pv: number; sp: number; mv: number }

  // Parâmetros do controlador
  let kc = $state(0.8)
  let ti = $state(10)
  let td = $state(0)
  let usaI = $state(true)
  let usaD = $state(false)
  let auto = $state(true)
  let ruido = $state(false)
  let velocidade = $state(4)
  let rodando = $state(true)

  // Estado do processo
  let sp = $state(50)
  let mvManual = $state(50)
  let perturbacao = $state(0)
  let pv = $state(50)
  let mv = $state(50)
  let t = $state(0)
  let pontos = $state<Ponto[]>([])

  let integral = 50 // parcela integral, já em % de saída (começa no bias)
  let pvAnterior = 50
  let filaMv: number[] = Array(Math.round(THETA / DT)).fill(50)
  let proximaAmostra = 0

  // Avaliação do último degrau de SP
  let degrau = $state<{ t0: number; de: number; para: number; pico: number; ultimoFora: number } | null>(null)

  const limitar = (v: number) => Math.max(0, Math.min(100, v))

  function passo() {
    const medido = pv + (ruido ? (Math.random() - 0.5) * 1.2 : 0)
    const erro = sp - medido
    if (auto) {
      const p = kc * erro
      const d = usaD ? (-kc * td * (medido - pvAnterior)) / DT : 0
      // anti-windup por integração condicional: só integra se a saída não está saturada no mesmo sentido
      const tentativa = integral + (usaI ? (kc * erro * DT) / ti : 0)
      const saida = p + tentativa + d
      if (!usaI || (saida <= 100 && saida >= 0) || (saida > 100 && erro < 0) || (saida < 0 && erro > 0)) integral = tentativa
      mv = limitar(p + integral + d)
    } else {
      mv = mvManual
      integral = mv - kc * erro // rastreamento: troca para automático sem salto (bumpless)
    }
    pvAnterior = medido

    filaMv.push(mv)
    const mvAtrasada = filaMv.shift() ?? mv
    pv += ((K * mvAtrasada + perturbacao - pv) / TAU) * DT
    t += DT

    if (degrau) {
      const passoSp = degrau.para - degrau.de
      const sobre = (pv - degrau.para) * Math.sign(passoSp)
      if (sobre > degrau.pico) degrau.pico = sobre
      if (Math.abs(pv - degrau.para) > Math.abs(passoSp) * 0.05) degrau.ultimoFora = t
    }

    if (t >= proximaAmostra) {
      proximaAmostra = t + AMOSTRA
      pontos.push({ t, pv, sp, mv })
      while (pontos.length && pontos[0].t < t - JANELA) pontos.shift()
    }
  }

  let quadro = 0
  let ultimo = 0
  function laco(agora: number) {
    if (rodando) {
      const real = Math.min(0.1, (agora - (ultimo || agora)) / 1000)
      const n = Math.round((real * velocidade) / DT)
      for (let i = 0; i < n; i++) passo()
    }
    ultimo = agora
    quadro = requestAnimationFrame(laco)
  }

  onMount(() => {
    quadro = requestAnimationFrame(laco)
  })
  onDestroy(() => cancelAnimationFrame(quadro))

  function mudarSp(novo: number) {
    if (!auto) { sp = novo; return }
    degrau = { t0: t, de: sp, para: novo, pico: 0, ultimoFora: t }
    sp = novo
  }

  function reiniciar() {
    sp = 50; mvManual = 50; perturbacao = 0; pv = 50; mv = 50; t = 0
    integral = 50; pvAnterior = 50; proximaAmostra = 0
    filaMv = Array(Math.round(THETA / DT)).fill(50)
    pontos = []
    degrau = null
  }

  function preset(nome: 'lambda' | 'agressivo' | 'lento' | 'soP') {
    usaD = false; td = 0
    if (nome === 'lambda') { kc = 0.8; ti = 10; usaI = true }
    if (nome === 'agressivo') { kc = 3.5; ti = 3; usaI = true }
    if (nome === 'lento') { kc = 0.3; ti = 30; usaI = true }
    if (nome === 'soP') { kc = 2; usaI = false }
    reiniciar()
  }

  // Gráfico
  const W = 600
  const H = 220
  const x = (tt: number) => W - ((t - tt) / JANELA) * W
  const y = (v: number) => H - (limitar(v) / 100) * H
  const linha = (campo: 'pv' | 'sp' | 'mv') => pontos.map((p) => `${x(p.t).toFixed(1)},${y(p[campo]).toFixed(1)}`).join(' ')
  const linhaPv = $derived(linha('pv'))
  const linhaSp = $derived(linha('sp'))
  const linhaMv = $derived(linha('mv'))

  const avaliacao = $derived.by(() => {
    if (!degrau) return null
    const tamanho = Math.abs(degrau.para - degrau.de)
    if (tamanho < 0.01) return null
    const sobressinal = Math.max(0, (degrau.pico / tamanho) * 100)
    const decorrido = t - degrau.t0
    const acomodou = t - degrau.ultimoFora > 15
    return { sobressinal, acomodacao: degrau.ultimoFora - degrau.t0, decorrido, acomodou }
  })
  const f = (n: number, c = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })
</script>

<div class="sim">
  <div class="opcoes" role="group" aria-label="Sintonias prontas">
    <button onclick={() => preset('lambda')}>Sintonia lambda (boa)</button>
    <button onclick={() => preset('agressivo')}>Agressiva demais</button>
    <button onclick={() => preset('lento')}>Lenta demais</button>
    <button onclick={() => preset('soP')}>Só proporcional</button>
  </div>

  <div class="grafico cartao">
    <svg viewBox="0 0 {W} {H}" role="img" aria-label="Tendência de PV, SP e MV nos últimos 120 segundos">
      {#each [25, 50, 75] as g (g)}<line x1="0" x2={W} y1={y(g)} y2={y(g)} class="grade" /><text x="4" y={y(g) - 3} class="eixo">{g}%</text>{/each}
      <polyline points={linhaMv} class="mv" />
      <polyline points={linhaSp} class="sp" />
      <polyline points={linhaPv} class="pv" />
    </svg>
    <div class="legenda">
      <span class="l-pv">PV {f(pv)}%</span>
      <span class="l-sp">SP {f(sp)}%</span>
      <span class="l-mv">MV {f(mv)}%</span>
      <span>erro {f(sp - pv)}</span>
      <span class="modo" class:manual={!auto}>{auto ? 'AUTO' : 'MAN'}</span>
    </div>
  </div>

  <div class="acoes">
    <button class="botao" onclick={() => mudarSp(sp >= 55 ? 50 : 60)}>Degrau no SP ({sp >= 55 ? '→ 50' : '→ 60'}%)</button>
    <button class="botao" onclick={() => (perturbacao = perturbacao === 0 ? -15 : 0)}>
      {perturbacao === 0 ? 'Aplicar perturbação (−15%)' : 'Retirar perturbação'}
    </button>
    <button class="botao botao-secundario" onclick={() => (auto = !auto)}>{auto ? 'Passar para manual' : 'Voltar para automático'}</button>
    <button class="botao botao-secundario" onclick={() => (rodando = !rodando)}>{rodando ? 'Pausar' : 'Continuar'}</button>
    <button class="botao botao-secundario" onclick={reiniciar}>Reiniciar</button>
  </div>

  {#if avaliacao}
    <p class="avaliacao" class:bom={avaliacao.acomodou && avaliacao.sobressinal < 10}>
      Último degrau: sobressinal <strong>{f(avaliacao.sobressinal, 0)}%</strong> ·
      {#if avaliacao.acomodou}acomodou (±5%) em <strong>{f(avaliacao.acomodacao, 0)} s</strong>{:else}ainda se acomodando ({f(avaliacao.decorrido, 0)} s){/if}
    </p>
  {/if}

  <div class="painel">
    <label class="controle-faixa"><span>Ganho Kc: <strong>{f(kc, 2)}</strong> (banda proporcional {f(100 / kc, 0)}%)</span>
      <input type="range" min="0.1" max="5" step="0.05" bind:value={kc} /></label>
    <label class="controle-faixa"><span><input type="checkbox" bind:checked={usaI} /> Integral Ti: <strong>{f(ti, 1)} s</strong> ({f(60 / ti, 1)} repetições/min)</span>
      <input type="range" min="1" max="60" step="0.5" bind:value={ti} disabled={!usaI} /></label>
    <label class="controle-faixa"><span><input type="checkbox" bind:checked={usaD} /> Derivativo Td: <strong>{f(td, 1)} s</strong> (sobre a PV)</span>
      <input type="range" min="0" max="5" step="0.1" bind:value={td} disabled={!usaD} /></label>
    {#if !auto}
      <label class="controle-faixa"><span>Saída manual (MV): <strong>{mvManual}%</strong></span>
        <input type="range" min="0" max="100" bind:value={mvManual} /></label>
    {/if}
    <div class="linha">
      <label class="chave"><input type="checkbox" bind:checked={ruido} /> Ruído na medição</label>
      <div class="opcoes" role="group" aria-label="Velocidade">
        {#each [1, 4, 8] as v (v)}<button aria-pressed={velocidade === v} onclick={() => (velocidade = v)}>{v}×</button>{/each}
      </div>
    </div>
  </div>

  <details>
    <summary>Experimente</summary>
    <ol>
      <li>Com "Só proporcional", dê um degrau no SP. A PV para antes do SP: isso é o <em>offset</em>. Ligue a integral e veja sumir.</li>
      <li>Com "Agressiva demais", dê um degrau. Conte as oscilações. Reduza Kc até ficarem só uma ou duas.</li>
      <li>Passe para manual, mude a saída, volte para automático: a MV não dá salto (transferência sem solavanco).</li>
      <li>Ligue o ruído e depois o derivativo com Td = 3 s. Repare como a MV fica nervosa.</li>
      <li>Desafio: com a perturbação aplicada, consiga sobressinal abaixo de 10% e acomodação abaixo de 30 s no degrau de SP.</li>
    </ol>
  </details>
</div>

<style>
  .sim { display: grid; gap: 0.75rem; }
  .grafico { padding: 0.5rem; }
  svg { width: 100%; display: block; background: var(--superficie-2); border-radius: 6px; }
  .grade { stroke: var(--borda); stroke-dasharray: 3 4; }
  .eixo { fill: var(--texto-2); font: 10px var(--fonte-mono); }
  polyline { fill: none; stroke-width: 2.2; stroke-linejoin: round; }
  .pv { stroke: var(--destaque); }
  .sp { stroke: var(--ok); stroke-dasharray: 6 4; }
  .mv { stroke: var(--fluido); stroke-width: 1.6; opacity: 0.85; }
  .legenda { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; padding: 0.4rem 0.2rem 0; font: 600 0.85rem var(--fonte-mono); color: var(--texto-2); }
  .l-pv { color: var(--destaque); }
  .l-sp { color: var(--ok); }
  .l-mv { color: var(--fluido); }
  .modo { margin-left: auto; padding: 0 0.5rem; border-radius: 4px; background: var(--ok); color: #fff; }
  .modo.manual { background: var(--perigo); }
  .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .avaliacao { margin: 0; padding: 0.5rem 0.75rem; border-left: 4px solid var(--fluido); background: var(--superficie-2); border-radius: 4px; }
  .avaliacao.bom { border-color: var(--ok); }
  .painel { display: grid; gap: 0.75rem; }
  .painel input[type='checkbox'] { accent-color: var(--destaque); vertical-align: middle; }
  .linha { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; justify-content: space-between; }
  .chave { display: flex; gap: 0.5rem; align-items: center; }
</style>
