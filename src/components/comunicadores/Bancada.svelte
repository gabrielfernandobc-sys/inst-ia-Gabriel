<script lang="ts">
  // Bancada animada: a malha 4–20 mA (ou o segmento FF) com o comunicador preso pelas garras.
  // Mostra a corrente circulando, os pacotes HART/FF quando há comunicação e o que dá errado
  // quando a ligação está errada. Os pontos A, B, C, D são clicáveis para mudar onde as garras ficam.
  import { bloco, equipamento, statusSaidaAi } from '../../lib/comunicadores/ff'
  import { paraUnidade, pvKpa, saidaRealMa, simboloUnidade } from '../../lib/comunicadores/hart'
  import { CENARIOS, pontosDoCenario, type Ponto } from '../../lib/comunicadores/ligacao'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { sim, interativo = true, rotulos = true }: { sim: Simulacao; interativo?: boolean; rotulos?: boolean } = $props()

  const relogio = usarRelogio()
  const r = $derived(sim.resultado)
  const ff = $derived(CENARIOS[sim.cenario].protocolo === 'ff')
  const temResistor = $derived(sim.cenario === 'campo' || (sim.cenario === 'bancada' && sim.resistorKit))
  const energizada = $derived(sim.cenario === 'campo' || sim.cenario === 'bancada')
  const pontos = $derived(pontosDoCenario(sim.cenario, sim.resistorKit))
  const fmt = (v: number, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })

  // Corrente da malha HART: zero se aberta ou sem fonte; curto com bornes de mA em paralelo
  const trexAlimentando = $derived(sim.cenario === 'solto' && sim.borne === 'hart-pwr')
  const malhaViva = $derived(!ff && (energizada || trexAlimentando) && !r.malhaAberta && !(r.perigo && sim.borne === 'ma'))
  const corrente = $derived(malhaViva ? saidaRealMa(sim.hart) : 0)
  const curto = $derived(r.perigo && sim.borne === 'ma')

  // Ponto onde cada garra prende
  type P = [number, number]
  const CLIPES: Record<Ponto, [P, P]> = {
    tx: [
      [284, 110],
      [284, 150],
    ],
    resistor: [
      [120, 60],
      [170, 60],
    ],
    fonte: [
      [50, 92],
      [50, 170],
    ],
    serie: [
      [212, 60],
      [232, 60],
    ],
    caixa: [
      [280, 84],
      [280, 96],
    ],
  }
  const HOTSPOTS: Record<Ponto, { x: number; y: number; letra: string }> = {
    tx: { x: 286, y: 130, letra: 'A' },
    resistor: { x: 145, y: 82, letra: 'B' },
    fonte: { x: 26, y: 131, letra: 'C' },
    serie: { x: 222, y: 40, letra: 'D' },
    caixa: { x: 258, y: 112, letra: 'B' },
  }
  const clipesFF: Record<string, [P, P]> = {
    tx: [
      [268, 168],
      [268, 184],
    ],
    caixa: CLIPES.caixa,
  }
  const clipes = $derived(ff ? (clipesFF[sim.ponto] ?? clipesFF.tx) : CLIPES[sim.ponto])
  const hotspots = $derived(
    pontos.map((p) => (ff && p === 'tx' ? { p, x: 252, y: 176, letra: 'A' } : { p, ...HOTSPOTS[p] })),
  )

  // Comunicador (desenho pequeno) e cabos. Cada ponto tem um jeito de levar o cabo até a garra
  // para não passar por cima do multímetro, do SDCD ou do transmissor.
  const COM: P = $derived(ff ? [150, 246] : [214, 246])
  const subirPrimeiro = $derived((ff && sim.ponto === 'caixa') || (!ff && (sim.ponto === 'fonte' || sim.ponto === 'resistor')))
  function controle(a: P, b: P): P {
    if (!subirPrimeiro) return [b[0], a[1] - 10]
    return [a[0], sim.ponto === 'resistor' ? b[1] + 20 : b[1]]
  }
  function curva(a: P, b: P): string {
    const c = controle(a, b)
    return `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`
  }
  function naCurva(a: P, b: P, u: number): P {
    const c = controle(a, b)
    const x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0]
    const y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]
    return [x, y]
  }
  const saidaV: P = $derived([COM[0] - 8, COM[1] - 12])
  const saidaP: P = $derived([COM[0] + 8, COM[1] - 12])

  // Pacotes: pergunta (do comunicador) e resposta (do equipamento)
  const conversando = $derived(sim.conexao !== null && r.ok)
  const pacotes = $derived.by(() => {
    if (!conversando) return []
    const t = relogio.s * 0.9
    const u = t % 1
    const ida = naCurva(saidaV, clipes[0], u)
    const volta = naCurva(saidaP, clipes[1], 1 - ((t + 0.5) % 1))
    return [ida, volta]
  })
  // Sinal engolido: pacotes que morrem na garra
  const engolido = $derived(!r.ok && sim.ligado && !r.perigo && (sim.ponto === 'fonte' || ((r.sinalMv ?? 1) < 100 && !ff)))

  // Fluxo de corrente (traços andando na malha)
  const deslocCorrente = $derived(-(relogio.s * (8 + corrente * 3)) % 20)
  const caminhoMalha = 'M50 92 V60 H270 V110 H300 M300 150 H270 V214 H152 M96 214 H50 V170'

  // Leitura do SDCD (configurado para a faixa original 0–250 kPa)
  const sdcdKpa = $derived(((corrente - 4) / 16) * 250)
  const rangeDiferente = $derived(Math.abs(sim.hart.lrvKpa) > 1e-6 || Math.abs(sim.hart.urvKpa - 250) > 1e-6)

  // Display do transmissor
  const lcdTx = $derived.by(() => {
    if (!malhaViva) return ['', '']
    if (sim.hart.correnteFixa !== null) return ['LOOP', `${fmt(sim.hart.correnteFixa, 2)} mA`]
    return [fmt(paraUnidade(pvKpa(sim.hart), sim.hart.unidade), 1), simboloUnidade(sim.hart.unidade)]
  })

  // FF
  const pt = $derived(equipamento(sim.seg, 'PT-201'))
  const fv = $derived(equipamento(sim.seg, 'FV-201'))
  const posicao = $derived(Number(bloco(fv, 'tb').p.POSICAO))
  const aiOut = $derived(Number(bloco(pt, 'ai').p.OUT))
  const statusAi = $derived(statusSaidaAi(sim.seg))
  const segmentoVivo = $derived(sim.cenario === 'ff' && !(r.perigo && (sim.borne === 'ma' || sim.borne === 'ff-pwr' || sim.borne === 'hart-pwr')))
  const ffSoltoVivo = $derived(sim.cenario === 'ff-solto' && sim.borne === 'ff-pwr')
  // Macrociclo: PT-201 publica AI.OUT, o FV-201 recebe no PID
  const fasePub = $derived((relogio.s % 1.6) / 1.6)
  const pubPonto = $derived.by((): P | null => {
    if (!segmentoVivo) return null
    const f = fasePub
    if (f < 0.25) return [300, 150 - (f / 0.25) * 50]
    if (f < 0.45) return [300 + ((f - 0.25) / 0.2) * 70, 100]
    if (f < 0.6) return [370, 100 + ((f - 0.45) / 0.15) * 40]
    return null
  })
  const tokenPonto = $derived.by((): P | null => {
    if (!segmentoVivo) return null
    const f = fasePub
    if (f < 0.65 || f > 0.98) return null
    const u = (f - 0.65) / 0.33
    return u < 0.35 ? [140, 48 + (u / 0.35) * 22] : [140 + ((u - 0.35) / 0.65) * 140, 70]
  })

  function escolherPonto(p: Ponto) {
    if (!interativo) return
    sim.ponto = p
    sim.verificarConexao()
  }

  const fluxoProcesso = $derived(-(relogio.s * 30) % 24)
</script>

<svg viewBox="0 0 420 270" class="bancada" role={interativo && rotulos ? 'group' : 'img'} aria-label="Bancada: {CENARIOS[sim.cenario].titulo}. {r.titulo}.">
  {#if !ff}
    <!-- ===== Malha HART ===== -->
    {#if sim.cenario === 'campo'}
      <rect x="14" y="26" width="176" height="222" rx="10" class="painel" />
      <text x="22" y="40" class="rot">Cartão de entrada do SDCD</text>
      <rect x="56" y="228" width="114" height="15" rx="4" class="visor" class:alarme={corrente < 3.8} />
      <text x="113" y="239" class="visor-t" text-anchor="middle">
        {corrente < 3.8 ? 'SDCD: falha (BAD)' : `SDCD: ${fmt(sdcdKpa)} kPa`}
      </text>
      {#if rangeDiferente && corrente >= 3.8}<text x="20" y="262" class="aviso">range do SDCD ≠ transmissor</text>{/if}
      <text x="276" y="52" class="rot">cabo de campo</text>
    {:else if sim.cenario === 'bancada'}
      <text x="22" y="40" class="rot">Fonte de bancada ligada direto</text>
    {:else}
      <text x="22" y="40" class="rot">Transmissor solto na bancada</text>
    {/if}

    <!-- fonte -->
    {#if energizada}
      <line x1="34" y1="112" x2="66" y2="112" class="pilha" />
      <line x1="42" y1="120" x2="58" y2="120" class="pilha fina" />
      <line x1="34" y1="128" x2="66" y2="128" class="pilha" />
      <line x1="42" y1="136" x2="58" y2="136" class="pilha fina" />
      <line x1="50" y1="92" x2="50" y2="112" class="fio" />
      <line x1="50" y1="136" x2="50" y2="170" class="fio" />
      <text x="70" y="128" class="rot-f">24 V</text>
      <text x="40" y="104" class="sinal">+</text>
      <text x="40" y="160" class="sinal">−</text>
    {/if}

    <!-- fios da malha -->
    {#if energizada}
      <path d="M50 92 V60 H120" class="fio" />
      {#if temResistor}
        <path d="M120 60 l4 -7 l6 14 l6 -14 l6 14 l6 -14 l6 14 l6 -14 l4 7" class="resistor" />
        <text x="145" y="48" class="rot-f" text-anchor="middle">250 Ω</text>
      {:else}
        <path d="M120 60 H170" class="fio" />
      {/if}
      <path d="M170 60 H212" class="fio" />
      {#if sim.ponto === 'serie'}
        <text x="206" y="50" class="rot" text-anchor="end" class:aviso={r.malhaAberta}>{r.malhaAberta ? 'aberta' : 'em série'}</text>
      {:else}
        <path d="M212 60 H232" class="fio" />
      {/if}
      <path d="M232 60 H270 V110 H300" class="fio" />
      <path d="M300 150 H270 V214 H152" class="fio" />
      <path d="M96 214 H50 V170" class="fio" />
      <!-- multímetro de referência em série -->
      <rect x="96" y="203" width="56" height="22" rx="4" class="medidor" />
      <text x="124" y="217.5" class="visor-t" text-anchor="middle">{fmt(corrente, 3)} mA</text>
      <text x="124" y="198" class="rot" text-anchor="middle">multímetro</text>
      <!-- corrente circulando -->
      {#if malhaViva}
        <path d={caminhoMalha} class="corrente" stroke-dashoffset={deslocCorrente} />
      {/if}
    {:else if trexAlimentando}
      <path d="M284 110 H300 M284 150 H300" class="fio" />
    {/if}

    <!-- transmissor -->
    <g class="tx" class:apagado={!malhaViva}>
      <rect x="300" y="92" width="72" height="80" rx="14" class="caixa-tx" />
      <circle cx="336" cy="124" r="23" class="lcd-tx" />
      <text x="336" y="123" class="lcd-v" text-anchor="middle">{lcdTx[0]}</text>
      <text x="336" y="136" class="lcd-u" text-anchor="middle">{lcdTx[1]}</text>
      <text x="336" y="86" class="rot-f" text-anchor="middle">PT-101 · HART</text>
      <circle cx="300" cy="110" r="3.5" class="borne-tx" />
      <circle cx="300" cy="150" r="3.5" class="borne-tx" />
      <text x="306" y="113" class="mini">+</text>
      <text x="306" y="153" class="mini">−</text>
    </g>
    <!-- tomada de processo -->
    <line x1="336" y1="172" x2="336" y2="236" class="impulso" />
    <path d="M326 194 l20 12 v-12 l-20 12 Z" class="valv" class:fechada={sim.pressaoModo !== 'processo'} />
    {#if sim.pressaoModo === 'ventilado'}
      <path d="M336 214 H356" class="impulso" />
      <text x="360" y="217" class="rot">vent aberto</text>
    {:else if sim.pressaoModo === 'bomba'}
      <path d="M336 184 H376" class="impulso" />
      <circle cx="388" cy="184" r="12" class="medidor" />
      <text x="388" y="187" class="mini-f" text-anchor="middle">{fmt(sim.pressaoBomba, 0)}</text>
      <text x="388" y="168" class="rot" text-anchor="middle">bomba</text>
    {/if}
    <rect x="290" y="236" width="128" height="14" class="tubo" />
    <path d="M290 243 H418" class="fluxo" stroke-dashoffset={fluxoProcesso} />
    <text x="414" y="262" class="rot" text-anchor="end">
      {sim.pressaoModo === 'processo' ? 'processo' : sim.pressaoModo === 'ventilado' ? 'tomada isolada' : 'processo isolado'}
    </text>
  {:else}
    <!-- ===== Segmento FF ===== -->
    {#if sim.cenario === 'ff'}
      <rect x="100" y="16" width="80" height="30" rx="5" class="caixa-host" />
      <text x="140" y="35" class="rot-f" text-anchor="middle">SDCD (LAS)</text>
      <line x1="140" y1="46" x2="140" y2="70" class="fio" />
      <rect x="14" y="88" width="78" height="40" rx="5" class="caixa-host" />
      <text x="53" y="104" class="rot-f" text-anchor="middle">fonte +</text>
      <text x="53" y="117" class="rot-f" text-anchor="middle">condicionador</text>
      <line x1="53" y1="70" x2="53" y2="88" class="fio" />
      <line x1="36" y1="70" x2="280" y2="70" class="tronco" class:morto={!segmentoVivo} />
      <rect x="26" y="62" width="12" height="16" rx="2" class="term" />
      <text x="32" y="58" class="mini-f" text-anchor="middle">T</text>
      <text x="200" y="64" class="rot" text-anchor="middle">tronco H1</text>
      <rect x="280" y="54" width="110" height="46" rx="6" class="caixa-jb" />
      <text x="335" y="48" class="rot" text-anchor="middle">caixa de junção</text>
      <rect x="374" y="62" width="10" height="14" rx="2" class="term" />
      <text x="379" y="90" class="mini-f" text-anchor="middle">T</text>
      <line x1="300" y1="100" x2="300" y2="150" class="fio" />
      <line x1="370" y1="100" x2="370" y2="140" class="fio" />
      {#if tokenPonto}<circle cx={tokenPonto[0]} cy={tokenPonto[1]} r="4" class="token" />{/if}
      {#if pubPonto}<circle cx={pubPonto[0]} cy={pubPonto[1]} r="4.5" class="publica" />{/if}
      {#if segmentoVivo}<text x="335" y="128" class="rot" text-anchor="middle">AI.OUT → PID.IN</text>{/if}
      <!-- FV-201 -->
      <g>
        <rect x="350" y="140" width="40" height="26" rx="4" class="caixa-tx" />
        <text x="370" y="157" class="mini-f" text-anchor="middle">{fmt(posicao, 0)}%</text>
        <line x1="370" y1="166" x2="370" y2={196 - posicao * 0.12} class="haste" />
        <path d="M352 196 l36 16 v-16 l-36 16 Z" class="valv" />
        <text x="370" y="232" class="rot-f" text-anchor="middle">FV-201</text>
      </g>
    {:else}
      <text x="22" y="40" class="rot">Equipamento FF solto na bancada</text>
    {/if}
    <!-- PT-201 -->
    <g class:apagado={!(segmentoVivo || ffSoltoVivo)}>
      <rect x="270" y="150" width="60" height="50" rx="10" class="caixa-tx" />
      <rect x="277" y="157" width="46" height="36" rx="5" class="lcd-tx" />
      <text x="300" y="172" class="lcd-v" text-anchor="middle">{segmentoVivo || ffSoltoVivo ? fmt(aiOut) : ''}</text>
      <text x="300" y="186" class="lcd-u" text-anchor="middle">{segmentoVivo || ffSoltoVivo ? `${bloco(pt, 'ai').p.OUT_UNIT} ${statusAi.qualidade}` : ''}</text>
      <text x="300" y="214" class="rot-f" text-anchor="middle">PT-201 · FF</text>
      <circle cx="270" cy="168" r="3" class="borne-tx" />
      <circle cx="270" cy="184" r="3" class="borne-tx" />
    </g>
    <line x1="300" y1="200" x2="300" y2="236" class="impulso" />
    <path d="M290 216 l20 10 v-10 l-20 10 Z" class="valv" class:fechada={sim.pressaoModo !== 'processo'} />
    <rect x="240" y="236" width="178" height="14" class="tubo" />
    <path d="M240 243 H418" class="fluxo" stroke-dashoffset={fluxoProcesso} />
  {/if}

  <!-- ===== Comunicador e garras ===== -->
  <path d={curva(saidaV, clipes[0])} class="garra v" />
  <path d={curva(saidaP, clipes[1])} class="garra p" />
  <circle cx={clipes[0][0]} cy={clipes[0][1]} r="4.5" class="clipe v" class:perigo={r.perigo} />
  <circle cx={clipes[1][0]} cy={clipes[1][1]} r="4.5" class="clipe p" class:perigo={r.perigo} />
  {#each pacotes as pk, i (i)}
    <circle cx={pk[0]} cy={pk[1]} r="4" class="pacote" />
  {/each}
  {#if engolido}
    {@const u = (relogio.s * 0.9) % 1}
    {@const pk = naCurva(saidaV, clipes[0], u)}
    <circle cx={pk[0]} cy={pk[1]} r="4" class="pacote morre" style:opacity={1 - u} />
    <text x={clipes[0][0] + 8} y={clipes[0][1] - 8} class="aviso">{fmt(r.sinalMv ?? 0, 0)} mV</text>
  {/if}
  {#if r.perigo}
    <text x={(clipes[0][0] + clipes[1][0]) / 2 + 10} y={(clipes[0][1] + clipes[1][1]) / 2} class="raio">⚡</text>
  {/if}
  <rect x={COM[0] - 22} y={COM[1] - 12} width="44" height="22" rx="5" class="com" class:on={sim.ligado} />
  <rect x={COM[0] - 15} y={COM[1] - 8} width="30" height="11" rx="2" class="com-tela" class:on={sim.ligado} />
  <text x={COM[0]} y={COM[1] + 20} class="rot" text-anchor="middle">{sim.aparelho === '475' ? 'comunicador 475' : 'comunicador Trex'}</text>

  {#if curto}
    <text x="150" y="150" class="aviso grande">CURTO</text>
  {/if}

  <!-- pontos clicáveis -->
  {#if interativo && rotulos}
    {#each hotspots as h (h.p)}
      <g
        class="ponto"
        class:atual={sim.ponto === h.p}
        role="button"
        tabindex="0"
        aria-label="Prender as garras em: {h.p}"
        aria-pressed={sim.ponto === h.p}
        onclick={() => escolherPonto(h.p)}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), escolherPonto(h.p))}
      >
        <circle cx={h.x} cy={h.y} r="10" />
        <text x={h.x} y={h.y + 4} text-anchor="middle">{h.letra}</text>
      </g>
    {/each}
  {/if}

  <!-- resultado -->
  <g class="selo" class:ok={r.ok && (sim.conexao !== null || !sim.ligado)} class:ruim={!r.ok} class:perigo={r.perigo}>
    <rect x="234" y="4" width="182" height="20" rx="10" />
    <text x="325" y="18" text-anchor="middle">
      {r.ok ? (sim.conexao ? 'Comunicando' : 'Ligação certa') : r.perigo ? `Perigo: ${r.titulo}` : r.titulo}
    </text>
  </g>
</svg>

<style>
  .bancada {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 12px;
    background: var(--fundo);
    touch-action: manipulation;
  }
  .rot {
    fill: var(--texto-2);
    font: 9.5px var(--fonte);
  }
  .rot-f {
    fill: var(--texto);
    font: 700 9.5px var(--fonte-mono);
  }
  .mini {
    fill: var(--texto-2);
    font: 700 9px var(--fonte);
  }
  .mini-f {
    fill: var(--texto);
    font: 700 9px var(--fonte-mono);
  }
  .sinal {
    fill: var(--texto);
    font: 700 11px var(--fonte);
  }
  .aviso {
    fill: var(--perigo);
    font: 700 9.5px var(--fonte);
  }
  .aviso.grande {
    font-size: 20px;
  }
  .painel {
    fill: color-mix(in srgb, var(--superficie) 70%, transparent);
    stroke: var(--borda);
    stroke-dasharray: 5 4;
  }
  .visor,
  .medidor {
    fill: #0b1418;
    stroke: var(--texto-2);
  }
  .visor.alarme {
    stroke: var(--perigo);
  }
  .visor-t {
    fill: #7ee0a7;
    font: 700 9.5px var(--fonte-mono);
  }
  .fio {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 2.2;
  }
  .pilha {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .pilha.fina {
    stroke-width: 6;
    stroke: var(--texto-2);
  }
  .resistor {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2.4;
    stroke-linejoin: round;
  }
  .corrente {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 3;
    stroke-dasharray: 3 17;
    stroke-linecap: round;
  }
  .caixa-tx {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
    stroke-width: 1.8;
  }
  .lcd-tx {
    fill: #0b1418;
    stroke: var(--borda);
  }
  .lcd-v {
    fill: #7ee0a7;
    font: 700 11px var(--fonte-mono);
  }
  .lcd-u {
    fill: #7ee0a7;
    font: 8.5px var(--fonte-mono);
  }
  .apagado .lcd-tx {
    fill: #11161b;
  }
  .borne-tx {
    fill: var(--destaque);
  }
  .impulso {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 3;
    opacity: 0.7;
  }
  .valv {
    fill: var(--ok);
    stroke: var(--fundo);
  }
  .valv.fechada {
    fill: var(--perigo);
  }
  .tubo {
    fill: color-mix(in srgb, var(--fluido) 25%, transparent);
    stroke: var(--tubo);
  }
  .fluxo {
    stroke: var(--fluido);
    stroke-width: 2;
    stroke-dasharray: 6 18;
  }
  .caixa-host,
  .caixa-jb {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.5;
  }
  .tronco {
    stroke: var(--fluido);
    stroke-width: 3;
  }
  .tronco.morto {
    stroke: var(--perigo);
    stroke-dasharray: 6 4;
  }
  .term {
    fill: var(--superficie-2);
    stroke: var(--destaque);
  }
  .haste {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .token {
    fill: var(--texto-2);
  }
  .publica {
    fill: #a78bfa;
  }
  .garra {
    fill: none;
    stroke-width: 2.6;
    stroke-linecap: round;
  }
  .garra.v {
    stroke: #e04a4a;
  }
  .garra.p {
    stroke: #9aa4b1;
  }
  .clipe.v {
    fill: #e04a4a;
  }
  .clipe.p {
    fill: #4b5563;
    stroke: #9aa4b1;
  }
  .clipe.perigo {
    stroke: var(--perigo);
    stroke-width: 3;
  }
  .pacote {
    fill: #7ee0a7;
    stroke: #0b1418;
  }
  .pacote.morre {
    fill: var(--perigo);
  }
  .raio {
    fill: var(--perigo);
    font-size: 16px;
  }
  .com {
    fill: #3a4049;
    stroke: var(--texto-2);
  }
  .com-tela {
    fill: #11161b;
  }
  .com-tela.on {
    fill: #6aa8e8;
  }
  .ponto {
    cursor: pointer;
    outline: none;
  }
  .ponto circle {
    fill: var(--superficie);
    stroke: var(--destaque);
    stroke-width: 1.6;
    stroke-dasharray: 3 2;
  }
  .ponto text {
    fill: var(--destaque);
    font: 700 10px var(--fonte);
    pointer-events: none;
  }
  .ponto.atual circle {
    fill: var(--destaque);
    stroke-dasharray: none;
  }
  .ponto.atual text {
    fill: var(--sobre-destaque);
  }
  .ponto:focus-visible circle {
    stroke-width: 3;
  }
  .selo rect {
    fill: var(--superficie-2);
    stroke: var(--borda);
  }
  .selo text {
    fill: var(--texto);
    font: 700 9.5px var(--fonte);
  }
  .selo.ok rect {
    fill: color-mix(in srgb, var(--ok) 22%, var(--superficie));
    stroke: var(--ok);
  }
  .selo.ruim rect {
    fill: color-mix(in srgb, var(--destaque) 18%, var(--superficie));
    stroke: var(--destaque);
  }
  .selo.perigo rect {
    fill: color-mix(in srgb, var(--perigo) 25%, var(--superficie));
    stroke: var(--perigo);
  }
</style>
