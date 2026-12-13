<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import ConversorPressao from '../pratica/ConversorPressao.svelte'
</script>

<p>
  Pressão é força por área. Em refinaria ela aparece em quase tudo: vasos, colunas, bombas, compressores, fornos e
  também como forma indireta de medir nível e vazão. Antes de ler um número, pergunte sempre: <strong>em que unidade</strong>
  e <strong>em relação a quê</strong>?
</p>

<h3>As três referências</h3>
<ul>
  <li><strong>Manométrica (g, de <em>gauge</em>):</strong> medida em relação à atmosfera. É a que o manômetro de campo mostra. Ex.: 10 barg.</li>
  <li><strong>Absoluta (a):</strong> medida em relação ao vácuo perfeito. Usada em colunas a vácuo, compressores e cálculos de gás. Ex.: 11 bara.</li>
  <li><strong>Diferencial:</strong> diferença entre dois pontos. É a base de nível por DP, vazão por placa e perda de carga em filtros.</li>
</ul>
<p>A ligação entre elas: <strong>absoluta = manométrica + atmosférica</strong> (cerca de 1,013 bar ao nível do mar).</p>

<Figura legenda="Mesma pressão, referências diferentes. Abaixo da atmosfera, a manométrica fica negativa: é o vácuo.">
  <svg viewBox="0 0 420 170" class="refs" role="img" aria-label="Escala comparando pressão absoluta, manométrica e vácuo">
    <line x1="10" y1="150" x2="410" y2="150" class="vacuo" /><text x="410" y="164" class="t fim">vácuo perfeito (0 absoluto)</text>
    <line x1="10" y1="100" x2="410" y2="100" class="atm" /><text x="410" y="94" class="t fim">atmosfera (≈ 1,013 bar abs)</text>
    <line x1="120" y1="150" x2="120" y2="30" class="seta a" /><text x="126" y="60" class="t a">absoluta</text>
    <line x1="220" y1="100" x2="220" y2="30" class="seta g" /><text x="226" y="60" class="t g">manométrica</text>
    <circle cx="170" cy="30" r="5" class="ponto" /><text x="150" y="20" class="t">ponto A</text>
    <line x1="300" y1="100" x2="300" y2="130" class="seta v" /><text x="306" y="122" class="t v">vácuo</text>
    <circle cx="300" cy="130" r="5" class="ponto" /><text x="245" y="134" class="t">ponto B</text>
  </svg>
</Figura>

<h3>Unidades que você vai encontrar</h3>
<p>
  O SI usa o pascal (Pa), mas no campo convivem bar, kgf/cm² (comum em placas antigas e em documentos Petrobras),
  psi (equipamentos de origem americana), mmH₂O ou mmca (pressões baixas, tiragem de forno) e mmHg (vácuo).
  1 kgf/cm² ≈ 0,98 bar: parecido, mas não igual. Use o conversor abaixo para comparar.
</p>

<ConversorPressao />

<Destaque tipo="atencao" titulo="Confusão clássica">
  <p>
    Um transmissor configurado em bara montado onde a folha de dados pedia barg mostra cerca de 1 bar a mais.
    Em uma coluna a vácuo, essa diferença é enorme. Confira a referência na folha de dados e na configuração do transmissor.
  </p>
</Destaque>

<style>
  .refs { width: 100%; max-width: 520px; display: block; margin: 0 auto; }
  .vacuo, .atm { stroke: var(--texto-2); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .atm { stroke: var(--fluido); }
  .seta { stroke-width: 4; }
  .a { stroke: var(--destaque); fill: var(--destaque); }
  .g { stroke: var(--ok); fill: var(--ok); }
  .v { stroke: var(--perigo); fill: var(--perigo); }
  .t { fill: var(--texto-2); font: 11px var(--fonte); }
  .t.a, .t.g, .t.v { stroke: none; font-weight: 700; }
  .ponto { fill: var(--texto); }
  .fim { text-anchor: end; }
</style>
