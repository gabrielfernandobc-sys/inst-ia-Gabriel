<script lang="ts">
  // Desenho de uma peça do editor (coordenadas relativas ao centro da peça).
  import Balao from '../isa/Balao.svelte'
  import Valvula from '../isa/Valvula.svelte'
  import type { Peca } from '../../lib/simulacao/tipos'
  import type { Leitura } from './leitura'

  let {
    peca,
    tag,
    leitura,
    miniatura = false,
  }: {
    peca: Peca
    tag?: { letras: string; numero: string }
    leitura?: Leitura | null
    miniatura?: boolean
  } = $props()

  const textoTag = $derived(tag ? (tag.numero ? `${tag.letras}-${tag.numero}` : tag.letras) : '')
  const nivel = $derived(leitura?.nivel ?? (peca.tipo === 'tanque' ? (peca.nivelInicial ?? 30) : 0))
  const fmt = (n: number) => Math.round(n).toString()
</script>

{#if peca.tipo === 'entrada' || peca.tipo === 'saida'}
  <polygon points="-32,-15 18,-15 32,0 18,15 -32,15" class="equip" class:vapor={peca.vapor} />
  <text x="-6" y="4" class="interno">{peca.tipo === 'entrada' ? (peca.vapor ? 'VAPOR' : 'ENTRA') : 'SAI'}</text>
  {#if !miniatura && peca.nome}<text y="29" class="nome">{peca.nome}</text>{/if}
  {#if leitura?.valor}<text y="-21" class="valor">{leitura.valor}</text>{/if}
{:else if peca.tipo === 'bomba'}
  <path d="M0 -18 H20 V-6" class="bocal" />
  <path d="M-12 13 L-16 22 H16 L12 13" class="equip" />
  <circle r="18" class="equip" />
  <g class="rotor" class:girando={leitura?.girando}>
    <path d="M-8 -9 L10 0 L-8 9 Z" class="rotor-forma" />
  </g>
  {#if !miniatura && peca.nome}<text y="34" class="nome">{peca.nome}</text>{/if}
  {#if leitura?.valor}<text y="-25" class="valor">{leitura.valor}</text>{/if}
{:else if peca.tipo === 'tanque'}
  <line x1="-14" y1="-40" x2="-14" y2="-44" class="bocal" />
  <rect x="-32" y="-40" width="64" height="80" rx="10" class="equip" />
  <clipPath id="clip-{peca.id}"><rect x="-32" y="-40" width="64" height="80" rx="10" /></clipPath>
  <rect
    x="-32"
    y={40 - (80 * nivel) / 100}
    width="64"
    height={(80 * nivel) / 100}
    class="liquido"
    class:alerta={leitura?.alerta}
    clip-path="url(#clip-{peca.id})"
  />
  {#if !miniatura}
    <text y="-26" class="nome">{peca.nome ?? ''}</text>
    {#if leitura}<text y="4" class="valor forte">{fmt(nivel)}%</text>{/if}
  {/if}
{:else if peca.tipo === 'trocador'}
  <circle r="22" class="equip" />
  <path d="M-22 0 H-13 L-8 -9 L-2 9 L4 -9 L10 9 L13 0 H22" class="serpentina" style:--calor={leitura?.calor ?? 0} />
  {#if !miniatura && peca.nome}<text x="-8" y="36" class="nome fim">{peca.nome}</text>{/if}
  {#if leitura?.valor}<text x="30" y="-26" class="valor esq">{leitura.valor}</text>{/if}
{:else if peca.tipo === 'valvula-controle'}
  <line x1="-14" y1="0" x2="-10" y2="0" class="bocal" />
  <line x1="10" y1="0" x2="14" y2="0" class="bocal" />
  <g class="valvula" class:fechada={leitura && (leitura.abertura ?? 0) < 2}>
    <Valvula x={0} y={0} />
  </g>
  {#if !miniatura && textoTag}<text y="22" class="tag">{textoTag}</text>{/if}
  {#if leitura?.valor}<text x="14" y="-20" class="valor esq">{leitura.valor}</text>{/if}
{:else if peca.tipo === 'valvula-manual'}
  <line x1="-14" y1="0" x2="-10" y2="0" class="bocal" />
  <line x1="10" y1="0" x2="14" y2="0" class="bocal" />
  <line x1="0" y1="0" x2="0" y2="-16" class="haste" />
  <line x1="-8" y1="-16" x2="8" y2="-16" class="haste grossa" />
  <path d="M-10 -8 v16 l20 -16 v16 Z" class="equip fina" class:fechada={(peca.abertura ?? 100) < 2} />
  {#if !miniatura}<text y="22" class="tag">{textoTag}</text>{/if}
  {#if leitura?.valor}<text x="12" y="-20" class="valor esq">{leitura.valor}</text>{/if}
{:else if peca.tipo === 'placa'}
  <line x1="-10" y1="0" x2="10" y2="0" class="bocal" />
  <line x1="-3" y1="-13" x2="-3" y2="13" class="haste grossa" />
  <line x1="3" y1="-13" x2="3" y2="13" class="haste grossa" />
  {#if !miniatura && textoTag}<text y="26" class="tag">{textoTag}</text>{/if}
{:else if peca.tipo === 'transmissor' || peca.tipo === 'controlador' || peca.tipo === 'indicador'}
  <g class="instrumento" class:manual={leitura?.manual}>
    <Balao
      r={18}
      letras={tag?.letras ?? '?'}
      numero={miniatura ? '' : (tag?.numero ?? '')}
      local={peca.tipo === 'transmissor' ? 'campo' : peca.local === 'campo' ? 'local' : 'central'}
      funcao={peca.tipo !== 'transmissor' && peca.local !== 'campo' ? 'compartilhado' : 'discreto'}
    />
  </g>
  {#if leitura?.valor && peca.tipo !== 'controlador'}
    <g class="visor" class:ruim={leitura.ruim}>
      <rect x="-30" y={peca.tipo === 'transmissor' ? -40 : 22} width="60" height="15" rx="3" />
      <text y={peca.tipo === 'transmissor' ? -29 : 33}>{leitura.valor}</text>
    </g>
  {/if}
  {#if leitura?.comunicador}
    <!-- Comunicador de campo preso no transmissor: duas garras e o aparelho ao lado -->
    <g class="com-preso" aria-hidden="true">
      <path class="cabo-com" d="M 13 10 C 22 22, 30 22, 34 18 M 16 6 C 26 14, 32 12, 36 12" />
      <rect class="corpo-com" x="32" y="2" width="16" height="26" rx="3" />
      <rect class="tela-com" x="35" y="5" width="10" height="8" rx="1" />
      <circle class="tecla-com" cx="37.5" cy="18" r="1.3" />
      <circle class="tecla-com" cx="42.5" cy="18" r="1.3" />
      <circle class="tecla-com" cx="37.5" cy="23" r="1.3" />
      <circle class="tecla-com" cx="42.5" cy="23" r="1.3" />
    </g>
  {/if}
  {#if leitura?.linhas}
    <g class="visor">
      <rect x="-34" y="24" width="68" height={leitura.linhas.length * 11 + 5} rx="3" />
      {#each leitura.linhas as l, i (i)}<text y={34 + i * 11}>{l}</text>{/each}
    </g>
  {/if}
{/if}

<style>
  text {
    font-family: var(--fonte);
    fill: var(--texto);
    text-anchor: middle;
    pointer-events: none;
    user-select: none;
  }
  .equip {
    fill: var(--superficie);
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .equip.fina {
    stroke-width: 1.6;
  }
  .equip.vapor {
    stroke-dasharray: 4 2;
  }
  .fechada,
  .fechada :global(.corpo) {
    fill: color-mix(in srgb, var(--perigo) 35%, var(--superficie));
  }
  .bocal,
  .haste {
    stroke: currentColor;
    stroke-width: 2.6;
    fill: none;
  }
  .haste {
    stroke-width: 1.6;
  }
  .haste.grossa {
    stroke-width: 2.4;
  }
  .nome {
    font-size: 11px;
    fill: var(--texto-2);
    font-weight: 600;
  }
  .nome.fim {
    text-anchor: end;
  }
  .interno {
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.06em;
    fill: var(--texto-2);
  }
  .tag {
    font-family: var(--fonte-mono);
    font-size: 10.5px;
    font-weight: 700;
    fill: var(--texto-2);
  }
  .valor {
    font-family: var(--fonte-mono);
    font-size: 11px;
    font-weight: 700;
    fill: var(--fluido);
  }
  .valor.esq {
    text-anchor: start;
  }
  .valor.forte {
    font-size: 13px;
    fill: var(--texto);
  }
  .liquido {
    fill: color-mix(in srgb, var(--fluido) 45%, transparent);
    transition: y 0.2s linear, height 0.2s linear;
  }
  .liquido.alerta {
    fill: color-mix(in srgb, var(--perigo) 55%, transparent);
  }
  .rotor-forma {
    fill: currentColor;
    opacity: 0.85;
  }
  .rotor.girando {
    animation: girar 0.8s linear infinite;
  }
  @keyframes girar {
    to {
      transform: rotate(360deg);
    }
  }
  .serpentina {
    fill: none;
    stroke: color-mix(in srgb, var(--p-quente) calc(var(--calor) * 100%), currentColor);
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .instrumento.manual {
    color: var(--destaque);
  }
  .visor rect {
    fill: #0b1118;
    stroke: var(--borda);
  }
  .visor text {
    font-family: var(--fonte-mono);
    font-size: 9.5px;
    font-weight: 700;
    fill: #7dd3fc;
  }
  .visor.ruim rect {
    stroke: var(--perigo);
  }
  .visor.ruim text {
    fill: #fca5a5;
  }
  .cabo-com {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1.4;
  }
  .corpo-com {
    fill: var(--superficie-2);
    stroke: var(--destaque);
    stroke-width: 1.4;
  }
  .tela-com {
    fill: #7dd3fc;
    opacity: 0.85;
  }
  .tecla-com {
    fill: var(--texto-2);
  }
  @media (prefers-reduced-motion: reduce) {
    .rotor.girando {
      animation: none;
    }
  }
</style>
