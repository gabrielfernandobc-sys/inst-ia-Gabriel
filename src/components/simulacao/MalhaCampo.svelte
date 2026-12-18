<script module lang="ts">
  export interface DadosMalha {
    tag: string
    ff: boolean
    /** Display do transmissor */
    lcd: { valor: string; unidade: string; estado: 'ok' | 'loop' | 'alarme' | 'apagado' }
    /** Corrente real da malha (mA) */
    ma: number
    /** Tela do SDCD */
    sdcd: { tag: string; texto: string; ruim: boolean }
    /** Defeitos já encontrados aparecem no desenho */
    jumperVisivel: boolean
    emendaVisivel: boolean
    /** Resistência do cartão (Ω) */
    rCartao: number
  }
</script>

<script lang="ts">
  // Desenho ao vivo da malha do transmissor escolhido na planta: cartão do SDCD (24 V e 250 Ω), cabo,
  // multímetro em série e transmissor com o display, ou o segmento FF com a caixa de junção.
  // O comunicador fica preso pelas garras; as letras são os pontos onde dá para prendê-las.
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'
  import { pontosDoCenario, type Ponto } from '../../lib/comunicadores/ligacao'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'

  let { sim, dados }: { sim: Simulacao; dados: DadosMalha } = $props()

  const relogio = usarRelogio()
  const r = $derived(sim.resultado)
  const pontos = $derived(pontosDoCenario(sim.cenario, sim.resistorKit))
  const fmt = (v: number, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })

  type P = [number, number]
  const CLIPES: Record<Ponto, [P, P]> = {
    tx: [
      [312, 104],
      [312, 146],
    ],
    resistor: [
      [90, 60],
      [140, 60],
    ],
    fonte: [
      [36, 92],
      [36, 172],
    ],
    serie: [
      [196, 60],
      [214, 60],
    ],
    caixa: [
      [286, 82],
      [286, 94],
    ],
  }
  const CLIPES_FF: Partial<Record<Ponto, [P, P]>> = {
    tx: [
      [312, 168],
      [312, 188],
    ],
    caixa: CLIPES.caixa,
  }
  const LETRAS: Record<Ponto, { x: number; y: number; letra: string }> = {
    tx: { x: 298, y: 125, letra: 'A' },
    resistor: { x: 115, y: 82, letra: 'B' },
    fonte: { x: 17, y: 131, letra: 'C' },
    serie: { x: 205, y: 40, letra: 'D' },
    caixa: { x: 262, y: 116, letra: 'B' },
  }
  const clipes = $derived(dados.ff ? (CLIPES_FF[sim.ponto] ?? CLIPES_FF.tx!) : CLIPES[sim.ponto])
  const letras = $derived(pontos.map((p) => (dados.ff && p === 'tx' ? { p, x: 298, y: 178, letra: 'A' } : { p, ...LETRAS[p] })))

  // Comunicador (desenho pequeno) e os cabos das garras
  const COM: P = [230, 250]
  const subir = $derived(!dados.ff && (sim.ponto === 'fonte' || sim.ponto === 'resistor'))
  function controle(a: P, b: P): P {
    if (!subir) return [b[0], a[1] - 10]
    return [a[0], sim.ponto === 'resistor' ? b[1] + 24 : b[1]]
  }
  const curva = (a: P, b: P) => {
    const c = controle(a, b)
    return `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`
  }
  function naCurva(a: P, b: P, u: number): P {
    const c = controle(a, b)
    return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]
  }
  const saidaV: P = [COM[0] - 8, COM[1] - 12]
  const saidaP: P = [COM[0] + 8, COM[1] - 12]

  const conversando = $derived(sim.conexao !== null && r.ok)
  const pacotes = $derived.by(() => {
    if (!conversando) return []
    const t = relogio.s * 0.9
    return [naCurva(saidaV, clipes[0], t % 1), naCurva(saidaP, clipes[1], 1 - ((t + 0.5) % 1))]
  })
  const engolido = $derived(sim.ligado && !r.ok && !r.perigo && sim.borne !== 'ma' && (r.sinalMv ?? 300) < 200)

  // Corrente andando na malha 4–20 mA (aberta em série com os bornes HART, ou com o cabo interrompido)
  const malhaAberta = $derived(!!r.malhaAberta && sim.ponto === 'serie')
  const corrente = $derived(malhaAberta ? 0 : dados.ma)
  const deslocCorrente = $derived(-(relogio.s * (8 + corrente * 3)) % 20)
  const caminho = 'M36 92 V60 H300 V104 H320 M320 146 H300 V214 H150 M94 214 H36 V172'

  // Barramento FF: o transmissor publica o AI.OUT para o SDCD a cada macrociclo
  const fase = $derived((relogio.s % 1.6) / 1.6)
  const publicando = $derived(dados.ff && !dados.sdcd.ruim)
  const pub = $derived.by((): P | null => {
    if (!publicando) return null
    const f = fase
    if (f < 0.3) return [301, 168 - (f / 0.3) * 70]
    if (f < 0.9) return [301 - ((f - 0.3) / 0.6) * 221, 70]
    return null
  })

  const fluxo = $derived(-(relogio.s * 30) % 24)

  function escolher(p: Ponto) {
    sim.ponto = p
    sim.verificarConexao()
  }
</script>

<svg viewBox="0 0 440 272" class="malha" role="img" aria-label="Malha do {dados.tag}: {r.titulo}">
  {#if !dados.ff}
    <!-- ===== Cartão do SDCD ===== -->
    <rect x="8" y="22" width="160" height="208" rx="10" class="painel" />
    <text x="16" y="36" class="rot">SDCD · cartão de entrada</text>
    <line x1="22" y1="112" x2="50" y2="112" class="pilha" />
    <line x1="29" y1="120" x2="43" y2="120" class="pilha fina" />
    <line x1="22" y1="128" x2="50" y2="128" class="pilha" />
    <line x1="29" y1="136" x2="43" y2="136" class="pilha fina" />
    <line x1="36" y1="92" x2="36" y2="112" class="fio" />
    <line x1="36" y1="136" x2="36" y2="172" class="fio" />
    <text x="54" y="127" class="rot-f">24 V</text>
    <path d="M36 92 V60 H90" class="fio" />
    <path d="M90 60 l4 -7 l6 14 l6 -14 l6 14 l6 -14 l6 14 l6 -14 l4 7" class="resistor" />
    <text x="115" y="48" class="rot-f" text-anchor="middle">250 Ω</text>
    {#if dados.jumperVisivel}
      <path d="M90 60 Q115 30 140 60" class="jumper" />
      <text x="115" y="28" class="aviso" text-anchor="middle">jumper: sobra {dados.rCartao} Ω</text>
    {/if}
    <rect x="58" y="146" width="102" height="40" rx="5" class="visor" class:alarme={dados.sdcd.ruim} />
    <text x="109" y="161" class="visor-t" text-anchor="middle">{dados.sdcd.tag}</text>
    <text x="109" y="177" class="visor-t grande" class:ruim={dados.sdcd.ruim} text-anchor="middle">{dados.sdcd.texto}</text>

    <!-- ===== Cabo de campo ===== -->
    <path d="M140 60 H196" class="fio" />
    {#if sim.ponto === 'serie'}
      <text x="190" y="52" class="rot" text-anchor="end" class:aviso={malhaAberta}>{malhaAberta ? 'aberta' : 'em série'}</text>
    {:else}
      <path d="M196 60 H214" class="fio" />
    {/if}
    <path d={dados.emendaVisivel ? 'M214 60 H246' : 'M214 60 H264'} class="fio" />
    {#if dados.emendaVisivel}
      <path d="M258 60 H264" class="fio" />
      <text x="252" y="64" class="aviso" text-anchor="middle">✕</text>
      <text x="252" y="80" class="aviso" text-anchor="middle">emenda aberta</text>
    {/if}
    {#if sim.resistorKit}
      <path d="M264 60 l3 -6 l5 12 l5 -12 l5 12 l5 -12 l3 6" class="resistor" />
      <text x="279" y="80" class="rot-f" text-anchor="middle">kit 250 Ω</text>
      <path d="M290 60 H300 V104 H320" class="fio" />
    {:else}
      <path d="M264 60 H300 V104 H320" class="fio" />
    {/if}
    <text x="256" y="52" class="rot" text-anchor="middle">cabo de campo</text>
    <path d="M320 146 H300 V214 H150" class="fio" />
    <path d="M94 214 H36 V172" class="fio" />
    <rect x="94" y="203" width="56" height="22" rx="4" class="medidor" />
    <text x="122" y="217.5" class="visor-t" text-anchor="middle">{fmt(corrente, 2)} mA</text>
    <text x="122" y="198" class="rot" text-anchor="middle">multímetro</text>
    {#if corrente > 0.5}
      <path d={caminho} class="corrente" stroke-dashoffset={deslocCorrente} />
    {/if}

    <!-- ===== Transmissor ===== -->
    <g class:apagado={dados.lcd.estado === 'apagado'}>
      <rect x="320" y="86" width="74" height="80" rx="14" class="caixa-tx" />
      <circle cx="357" cy="122" r="25" class="lcd-tx" />
      <text x="357" y="121" class="lcd-v" class:alarme={dados.lcd.estado === 'alarme'} text-anchor="middle">{dados.lcd.valor}</text>
      <text x="357" y="134" class="lcd-u" text-anchor="middle">{dados.lcd.estado === 'loop' ? 'LOOP TEST' : dados.lcd.unidade}</text>
      <circle cx="320" cy="104" r="3.5" class="borne-tx" />
      <circle cx="320" cy="146" r="3.5" class="borne-tx" />
      <text x="326" y="107" class="mini">+</text>
      <text x="326" y="149" class="mini">−</text>
    </g>
    <text x="357" y="80" class="rot-f" text-anchor="middle">{dados.tag} · HART</text>
    <line x1="357" y1="166" x2="357" y2="232" class="impulso" />
  {:else}
    <!-- ===== Segmento FF ===== -->
    <rect x="20" y="18" width="120" height="32" rx="5" class="caixa-host" />
    <text x="80" y="31" class="rot-f" text-anchor="middle">SDCD · cartão H1</text>
    <text x="80" y="44" class="visor-t" class:ruim={dados.sdcd.ruim} text-anchor="middle">{dados.sdcd.tag} {dados.sdcd.texto}</text>
    <line x1="80" y1="50" x2="80" y2="70" class="fio" />
    <rect x="16" y="96" width="92" height="40" rx="5" class="caixa-host" />
    <text x="62" y="112" class="rot-f" text-anchor="middle">fonte +</text>
    <text x="62" y="125" class="rot-f" text-anchor="middle">condicionador</text>
    <line x1="62" y1="70" x2="62" y2="96" class="fio" />
    <line x1="34" y1="70" x2="286" y2="70" class="tronco" />
    <rect x="24" y="62" width="12" height="16" rx="2" class="term" />
    <text x="30" y="58" class="mini-f" text-anchor="middle">T</text>
    <text x="190" y="62" class="rot" text-anchor="middle">tronco H1</text>
    <rect x="280" y="54" width="112" height="48" rx="6" class="caixa-jb" />
    <text x="336" y="48" class="rot" text-anchor="middle">caixa de junção</text>
    <rect x="376" y="62" width="10" height="14" rx="2" class="term" />
    <text x="381" y="90" class="mini-f" text-anchor="middle">T</text>
    <path d="M296 102 V168 H318 M306 102 V188 H318" class="fio" />
    {#if pub}<circle cx={pub[0]} cy={pub[1]} r="4.5" class="publica" />{/if}
    {#if publicando}<text x="190" y="88" class="rot" text-anchor="middle">AI.OUT → SDCD</text>{/if}
    <g>
      <rect x="318" y="150" width="70" height="56" rx="10" class="caixa-tx" />
      <rect x="325" y="157" width="56" height="36" rx="5" class="lcd-tx" />
      <text x="353" y="173" class="lcd-v" text-anchor="middle">{dados.lcd.valor}</text>
      <text x="353" y="187" class="lcd-u" text-anchor="middle">{dados.lcd.unidade}</text>
      <circle cx="318" cy="168" r="3" class="borne-tx" />
      <circle cx="318" cy="188" r="3" class="borne-tx" />
    </g>
    <text x="353" y="220" class="rot-f" text-anchor="middle">{dados.tag} · FF</text>
    <line x1="353" y1="206" x2="353" y2="232" class="impulso" />
  {/if}
  <rect x="290" y="232" width="146" height="14" class="tubo" />
  <path d="M290 239 H436" class="fluxo" stroke-dashoffset={fluxo} />
  <text x="432" y="262" class="rot" text-anchor="end">processo</text>

  <!-- ===== Comunicador e garras ===== -->
  <path d={curva(saidaV, clipes[0])} class="garra v" />
  <path d={curva(saidaP, clipes[1])} class="garra p" />
  <circle cx={clipes[0][0]} cy={clipes[0][1]} r="4.5" class="clipe v" class:perigo={r.perigo} />
  <circle cx={clipes[1][0]} cy={clipes[1][1]} r="4.5" class="clipe p" class:perigo={r.perigo} />
  {#each pacotes as pk, i (i)}<circle cx={pk[0]} cy={pk[1]} r="4" class="pacote" />{/each}
  {#if engolido}
    {@const u = (relogio.s * 0.9) % 1}
    {@const pk = naCurva(saidaV, clipes[0], u)}
    <circle cx={pk[0]} cy={pk[1]} r="4" class="pacote morre" style:opacity={1 - u} />
    <text x={clipes[0][0] + 8} y={clipes[0][1] - 8} class="aviso">{fmt(r.sinalMv ?? 0, 0)} mV</text>
  {/if}
  {#if r.perigo}<text x={(clipes[0][0] + clipes[1][0]) / 2 + 10} y={(clipes[0][1] + clipes[1][1]) / 2} class="raio">⚡</text>{/if}
  <rect x={COM[0] - 22} y={COM[1] - 12} width="44" height="22" rx="5" class="com" />
  <rect x={COM[0] - 15} y={COM[1] - 8} width="30" height="11" rx="2" class="com-tela" class:on={sim.ligado} />
  <text x={COM[0]} y={COM[1] + 20} class="rot" text-anchor="middle">comunicador {sim.aparelho === '475' ? '475' : 'Trex'}</text>

  {#each letras as h (h.p)}
    <g
      class="ponto"
      class:atual={sim.ponto === h.p}
      role="button"
      tabindex="0"
      aria-label="Prender as garras no ponto {h.letra}"
      aria-pressed={sim.ponto === h.p}
      onclick={() => escolher(h.p)}
      onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), escolher(h.p))}
    >
      <circle cx={h.x} cy={h.y} r="10" />
      <text x={h.x} y={h.y + 4} text-anchor="middle">{h.letra}</text>
    </g>
  {/each}

  <g class="selo" class:ok={r.ok && (sim.conexao !== null || !sim.ligado)} class:ruim={!r.ok} class:perigo={r.perigo}>
    <rect x="232" y="4" width="204" height="20" rx="10" />
    <text x="334" y="18" text-anchor="middle">{r.ok ? (sim.conexao ? 'Comunicando' : 'Ligação certa') : r.perigo ? `Perigo: ${r.titulo}` : r.titulo}</text>
  </g>
</svg>

<style>
  .malha {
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
  .aviso {
    fill: var(--perigo);
    font: 700 9.5px var(--fonte);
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
    stroke-width: 2;
  }
  .visor-t {
    fill: #7ee0a7;
    font: 700 9.5px var(--fonte-mono);
  }
  .visor-t.grande {
    font-size: 11.5px;
  }
  .visor-t.ruim {
    fill: #ff6b6b;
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
  .jumper {
    fill: none;
    stroke: var(--perigo);
    stroke-width: 2.6;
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
  .lcd-v.alarme {
    fill: #ff6b6b;
  }
  .lcd-u {
    fill: #7ee0a7;
    font: 8px var(--fonte-mono);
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
  .term {
    fill: var(--superficie-2);
    stroke: var(--destaque);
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
