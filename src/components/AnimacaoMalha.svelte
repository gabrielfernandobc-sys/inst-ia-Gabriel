<script lang="ts">
  // Malha de controle de vazão simplificada (FT → FIC → FV), em SVG animado.
  // Serve de vitrine na tela inicial e de base para as animações dos módulos.
</script>

<svg class="malha" viewBox="0 0 360 170" role="img" aria-labelledby="malha-titulo malha-desc">
  <title id="malha-titulo">Malha de controle de vazão</title>
  <desc id="malha-desc">
    O transmissor de vazão FT-101 mede o fluxo na tubulação e envia o sinal ao controlador FIC-101 no
    sistema de controle, que ajusta a válvula FV-101.
  </desc>

  <!-- Tubulação com fluxo -->
  <line x1="8" y1="130" x2="352" y2="130" class="tubo" />
  <line x1="8" y1="130" x2="352" y2="130" class="fluxo" />
  <path d="m340 124 10 6-10 6" class="seta" />

  <!-- Placa de orifício (elemento primário) -->
  <line x1="78" y1="118" x2="78" y2="142" class="elemento" />
  <line x1="84" y1="118" x2="84" y2="142" class="elemento" />

  <!-- FT-101: instrumento de campo (balão sem linha) -->
  <line x1="81" y1="118" x2="81" y2="96" class="processo" />
  <circle cx="81" cy="76" r="20" class="balao" />
  <text x="81" y="73" class="letras">FT</text>
  <text x="81" y="87" class="numero">101</text>

  <!-- Sinal elétrico FT → FIC -->
  <path d="M101 76 H160" class="sinal" />
  <circle r="3.5" class="pulso">
    <animateMotion dur="2.4s" repeatCount="indefinite" path="M101 76 H160" />
  </circle>

  <!-- FIC-101: função no sistema de controle (quadrado com círculo) -->
  <rect x="160" y="54" width="44" height="44" class="painel" />
  <circle cx="182" cy="76" r="20" class="balao" />
  <line x1="162" y1="76" x2="202" y2="76" class="divisa" />
  <text x="182" y="72" class="letras">FIC</text>
  <text x="182" y="90" class="numero">101</text>

  <!-- Sinal FIC → FV -->
  <path d="M204 76 H270 V96" class="sinal" />
  <circle r="3.5" class="pulso" opacity="0">
    <set attributeName="opacity" to="1" begin="1.2s" />
    <animateMotion dur="2.4s" begin="1.2s" repeatCount="indefinite" path="M204 76 H270 V96" />
  </circle>

  <!-- FV-101: válvula de controle com atuador -->
  <path d="M256 110 a14 12 0 0 1 28 0 Z" class="atuador" />
  <line x1="270" y1="110" x2="270" y2="130" class="haste" />
  <g class="obturador">
    <path d="M252 120 v20 l18 -10 Z" class="valvula" />
    <path d="M288 120 v20 l-18 -10 Z" class="valvula" />
  </g>
  <text x="300" y="104" class="tag">FV-101</text>
</svg>

<style>
  .malha {
    width: 100%;
    height: auto;
    display: block;
  }
  .tubo {
    stroke: var(--tubo);
    stroke-width: 10;
    stroke-linecap: round;
  }
  .fluxo {
    stroke: var(--fluido);
    stroke-width: 3;
    stroke-dasharray: 10 14;
    animation: fluir 1.2s linear infinite;
  }
  .seta {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .elemento {
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .processo,
  .haste {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .balao {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .painel {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
  }
  .divisa {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .letras,
  .numero,
  .tag {
    font-family: var(--fonte-mono);
    fill: var(--texto);
    text-anchor: middle;
  }
  .letras {
    font-size: 12px;
    font-weight: 700;
  }
  .numero {
    font-size: 10px;
  }
  .tag {
    font-size: 11px;
    text-anchor: start;
    fill: var(--texto-2);
  }
  .sinal {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1.75;
    stroke-dasharray: 6 4;
  }
  .pulso {
    fill: var(--destaque);
  }
  .atuador {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .valvula {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .obturador {
    transform-origin: 270px 130px;
    animation: modular 4.8s ease-in-out infinite;
  }
  @keyframes fluir {
    to {
      stroke-dashoffset: -24;
    }
  }
  @keyframes modular {
    0%,
    100% {
      transform: scaleY(1);
    }
    50% {
      transform: scaleY(0.82);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .fluxo,
    .obturador {
      animation: none;
    }
    .pulso {
      display: none;
    }
  }
</style>
