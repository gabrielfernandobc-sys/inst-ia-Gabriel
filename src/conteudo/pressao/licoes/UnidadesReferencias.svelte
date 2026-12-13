<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import ConversorPressao from '../pratica/ConversorPressao.svelte'
  import FiguraReferencias from '../figuras/FiguraReferencias.svelte'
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

<Figura legenda="A pressão do vaso sobe e desce. A absoluta parte do vácuo; a manométrica parte da atmosfera e fica negativa no vácuo.">
  <div class="fig-anim"><FiguraReferencias /></div>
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
