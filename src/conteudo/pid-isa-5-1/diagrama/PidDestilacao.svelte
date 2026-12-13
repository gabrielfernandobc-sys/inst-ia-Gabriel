<script lang="ts">
  // P&ID animado (SVG) de uma unidade de destilação atmosférica simplificada.
  // Desenha equipamentos e linhas a partir de dados.ts; os instrumentos são clicáveis.
  import Balao from '../../../components/isa/Balao.svelte'
  import LinhaSinal from '../../../components/isa/LinhaSinal.svelte'
  import Psv from '../../../components/isa/Psv.svelte'
  import Valvula from '../../../components/isa/Valvula.svelte'
  import { INSTRUMENTOS, LINHAS, ROTULOS_CORRENTE, SINAIS, type InstrumentoPid, type Ponto } from './dados'

  let {
    selecionado = null,
    malhaAtiva = null,
    dica = false,
    onselecionar,
  }: {
    selecionado?: string | null
    malhaAtiva?: string | null
    /** Pulsa os instrumentos para convidar o toque. */
    dica?: boolean
    onselecionar: (tag: string) => void
  } = $props()

  const d = (pts: Ponto[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')

  const pratos = Array.from({ length: 19 }, (_, i) => 118 + i * 28).filter((y) => y < 630)
  const bolhas = Array.from({ length: 14 }, (_, i) => ({
    x: 612 + ((i * 37) % 76),
    atraso: (i * 0.53) % 4,
    dur: 3.4 + ((i * 7) % 5) * 0.35,
  }))

  function apagado(malha: string) {
    return malhaAtiva !== null && malha !== malhaAtiva
  }

  function tecla(e: KeyboardEvent, i: InstrumentoPid) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onselecionar(i.tag)
    }
  }
</script>

<svg class="pid" class:foco={malhaAtiva !== null} viewBox="0 0 1200 760" role="group" aria-label="P&ID da unidade de destilação atmosférica">
  <!-- ===== Linhas de processo ===== -->
  <g class="processo">
    {#each LINHAS as l, i (i)}
      <path d={d(l.pontos)} class="tubo" />
      <path d={d(l.pontos)} class="fluxo p-{l.produto}" />
    {/each}
    {#each ROTULOS_CORRENTE as r (r.texto)}
      <text x={r.x} y={r.y} class="corrente" text-anchor={r.fim ? 'end' : 'start'}>{r.texto}</text>
    {/each}
  </g>

  <!-- ===== Equipamentos ===== -->
  <!-- H-101 Forno -->
  <g class="equip">
    <rect x="300" y="480" width="120" height="185" class="casco" />
    <path d="M310 480 L340 450 H380 L410 480" class="casco" />
    <rect x="350" y="425" width="20" height="25" class="casco" />
    <path d="M300 500 H318 V640 H334 V492 H350 V640 H366 V492 H382 V640 H398 V520 H420" class="serpentina" />
    {#each [330, 360, 390] as fx (fx)}
      <path d="M{fx - 7} 664 Q{fx - 8} 650 {fx} 638 Q{fx + 8} 650 {fx + 7} 664 Z" class="chama" style:transform-origin="{fx}px 664px" />
    {/each}
    <text x="360" y="474" class="equip-tag" text-anchor="middle">H-101</text>
    <text x="428" y="600" class="equip-nome">Forno</text>
  </g>

  <!-- T-101 Torre -->
  <g class="equip">
    <rect x="600" y="80" width="100" height="620" rx="38" class="casco" />
    <rect x="602" y="650" width="96" height="46" rx="4" class="liquido-fundo" />
    {#each pratos as y, i (y)}
      <line x1={i % 2 ? 620 : 600} x2={i % 2 ? 700 : 680} y1={y} y2={y} class="prato" />
    {/each}
    <g class="bolhas">
      {#each bolhas as b, i (i)}
        <circle cx={b.x} cy="600" r="2.6" style:animation-delay="{b.atraso}s" style:animation-duration="{b.dur}s" />
      {/each}
    </g>
    <rect x="626" y="96" width="48" height="16" rx="3" class="fundo-tag" />
    <text x="650" y="108" class="equip-tag" text-anchor="middle">T-101</text>
  </g>

  <!-- E-101 Condensador -->
  <g class="equip">
    <circle cx="770" cy="50" r="18" class="casco" />
    <path d="M752 50 l6 -9 6 18 6 -18 6 18 6 -18 6 9" class="serpentina fina" />
    <text x="770" y="22" class="equip-tag" text-anchor="middle">E-101</text>
  </g>

  <!-- V-101 Vaso de topo -->
  <g class="equip">
    <rect x="860" y="160" width="180" height="60" rx="30" class="casco" />
    <path d="M866 198 Q900 193 950 198 T1034 198 V206 Q1034 214 1020 216 H880 Q866 214 866 206 Z" class="liquido-vaso" />
    <text x="950" y="185" class="equip-tag" text-anchor="middle">V-101</text>
  </g>

  <!-- Bombas -->
  {#each [{ x: 930, y: 260, tag: 'P-102' }, { x: 790, y: 725, tag: 'P-103' }] as b (b.tag)}
    <g class="equip">
      <circle cx={b.x} cy={b.y} r="13" class="casco" />
      <path d="M{b.x - 6} {b.y - 6} L{b.x + 7} {b.y} L{b.x - 6} {b.y + 6}" class="rotor" />
      <text x={b.x} y={b.y + 27} class="equip-nome" text-anchor="middle">{b.tag}</text>
    </g>
  {/each}

  <!-- ===== Tomadas de impulso e elementos primários ===== -->
  {#each INSTRUMENTOS as i (i.tag)}
    <g class="tomada" class:apagado={apagado(i.malha)}>
      {#each i.tomada ?? [] as t, k (k)}
        <path d={d(t)} />
      {/each}
      {#if i.orificio}
        {@const [ox, oy] = i.orificio}
        <line x1={ox - 3} x2={ox - 3} y1={oy - 9} y2={oy + 9} class="orificio" />
        <line x1={ox + 3} x2={ox + 3} y1={oy - 9} y2={oy + 9} class="orificio" />
      {/if}
    </g>
  {/each}

  <!-- ===== Sinais ===== -->
  {#each SINAIS as s, k (k)}
    <g class="sinal" class:ativo={malhaAtiva === s.malha} class:apagado={apagado(s.malha)}>
      <LinhaSinal pontos={s.pontos} tipo={s.tipo} pulso={malhaAtiva === s.malha} duracao={1.6} />
    </g>
  {/each}

  <!-- ===== Instrumentos (clicáveis) ===== -->
  {#each INSTRUMENTOS as i (i.tag)}
    {@const ativo = selecionado === i.tag}
    {@const naMalha = malhaAtiva === i.malha}
    <g
      class="instrumento"
      class:ativo
      class:na-malha={naMalha}
      class:apagado={apagado(i.malha)}
      class:dica
      role="button"
      tabindex="0"
      aria-label="{i.tag}: {i.nome}"
      aria-pressed={ativo}
      onclick={() => onselecionar(i.tag)}
      onkeydown={(e) => tecla(e, i)}
    >
      {#if i.simbolo === 'balao'}
        <circle cx={i.x} cy={i.y} r="26" class="alvo" />
        <Balao x={i.x} y={i.y} r={18} letras={i.letras} numero={i.numero} local={i.local} funcao={i.funcao} />
      {:else if i.simbolo === 'psv'}
        <rect x={i.x - 22} y={i.y - 34} width="80" height="48" class="alvo" />
        <Psv x={i.x} y={i.y} />
        <text x={i.x + 8} y={i.y - 24} class="rotulo-valvula">{i.tag}</text>
      {:else}
        {@const direita = i.rotulo === 'direita'}
        <rect x={i.x - 22} y={i.y - 34} width={direita ? 92 : 44} height={direita ? 46 : 70} class="alvo" />
        <Valvula x={i.x} y={i.y} tipo={i.simbolo === 'valvula-onoff' ? 'onoff' : 'controle'} animada={naMalha} />
        <text
          x={direita ? i.x + 14 : i.x}
          y={direita ? i.y - 22 : i.y + 22}
          class="rotulo-valvula"
          text-anchor={direita ? 'start' : 'middle'}>{i.tag}{#if i.falha}<tspan class="falha" dx="4">{i.falha}</tspan>{/if}</text
        >
      {/if}
    </g>
  {/each}
</svg>

<style>
  .pid {
    display: block;
    width: 100%;
    height: auto;
    min-width: 880px;
    color: var(--texto);
    user-select: none;
  }

  /* Processo */
  .tubo {
    fill: none;
    stroke: var(--tubo);
    stroke-width: 6;
    stroke-linejoin: round;
  }
  .fluxo {
    fill: none;
    stroke-width: 2.4;
    stroke-dasharray: 9 9;
    stroke-linejoin: round;
    animation: fluir 1.1s linear infinite;
  }
  .p-cru { stroke: var(--p-cru); }
  .p-quente { stroke: var(--p-quente); }
  .p-combustivel { stroke: var(--p-combustivel); }
  .p-vapor { stroke: var(--p-vapor); }
  .p-topo { stroke: var(--p-topo); }
  .p-gas { stroke: var(--p-gas); }
  .p-nafta { stroke: var(--p-nafta); }
  .p-querosene { stroke: var(--p-querosene); }
  .p-diesel { stroke: var(--p-diesel); }
  .p-residuo { stroke: var(--p-residuo); animation-duration: 2.2s; }
  .p-alivio { stroke: var(--p-alivio); animation: none; stroke-dasharray: 3 5; }
  .corrente {
    font-size: 11px;
    fill: var(--texto-2);
  }

  /* Equipamentos */
  .casco {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 2;
  }
  .serpentina {
    fill: none;
    stroke: var(--p-cru);
    stroke-width: 2.2;
    stroke-linejoin: round;
  }
  .serpentina.fina {
    stroke: var(--p-topo);
    stroke-width: 1.6;
  }
  .chama {
    fill: #fb923c;
    opacity: 0.9;
    animation: chama 0.9s ease-in-out infinite alternate;
  }
  .chama:nth-of-type(2n) {
    animation-delay: 0.3s;
  }
  .prato {
    stroke: var(--borda);
    stroke-width: 1.6;
  }
  .liquido-fundo {
    fill: var(--p-residuo);
    opacity: 0.55;
  }
  .liquido-vaso {
    fill: var(--p-nafta);
    opacity: 0.4;
  }
  .bolhas circle {
    fill: var(--p-topo);
    opacity: 0;
    animation: subir 4s linear infinite;
  }
  .rotor {
    fill: none;
    stroke: var(--texto-2);
    stroke-width: 1.6;
  }
  .equip-tag {
    font-family: var(--fonte-mono);
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
  }
  .equip-nome {
    font-size: 10.5px;
    fill: var(--texto-2);
  }
  .fundo-tag {
    fill: var(--superficie);
  }

  /* Instrumentação */
  .tomada path,
  .orificio {
    fill: none;
    stroke: var(--texto);
    stroke-width: 1.3;
  }
  .orificio {
    stroke-width: 2;
  }
  .sinal {
    color: var(--texto-2);
    transition: opacity 0.25s;
  }
  .sinal.ativo {
    color: var(--destaque);
  }
  .instrumento {
    cursor: pointer;
    color: var(--texto);
    outline: none;
    transition: opacity 0.25s;
  }
  .alvo {
    fill: transparent;
    stroke: none;
  }
  .instrumento:hover,
  .instrumento.na-malha {
    color: var(--destaque);
  }
  .instrumento.ativo :global(.forma),
  .instrumento.ativo :global(.corpo),
  .instrumento.ativo :global(.atuador) {
    fill: color-mix(in srgb, var(--destaque) 22%, var(--superficie));
  }
  .instrumento:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
    stroke-dasharray: 4 3;
  }
  .instrumento.dica:not(.ativo) :global(.forma) {
    animation: convite 2.4s ease-in-out infinite;
  }
  .rotulo-valvula {
    font-family: var(--fonte-mono);
    font-size: 10.5px;
    font-weight: 700;
    fill: currentColor;
  }
  .falha {
    font-weight: 500;
    fill: var(--texto-2);
  }
  .apagado {
    opacity: 0.18;
  }
  .foco .processo {
    opacity: 0.6;
  }

  @keyframes fluir {
    to {
      stroke-dashoffset: -18;
    }
  }
  @keyframes chama {
    from {
      transform: scale(0.85, 0.8);
    }
    to {
      transform: scale(1.05, 1.15);
    }
  }
  @keyframes subir {
    0% {
      transform: translateY(0);
      opacity: 0;
    }
    10% {
      opacity: 0.8;
    }
    90% {
      opacity: 0.5;
    }
    100% {
      transform: translateY(-480px);
      opacity: 0;
    }
  }
  @keyframes convite {
    50% {
      stroke: var(--destaque);
      stroke-width: 2.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .fluxo,
    .chama,
    .bolhas circle,
    .instrumento.dica :global(.forma) {
      animation: none;
    }
  }
</style>
