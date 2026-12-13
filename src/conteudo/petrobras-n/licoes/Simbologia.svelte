<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraRevisoes from '../figuras/FiguraRevisoes.svelte'
</script>

<p>
  Quem já leu P&amp;IDs da Petrobras percebe que eles seguem a ISA 5.1 na identificação de instrumentos, mas têm
  símbolos e convenções próprias para equipamentos, linhas e documentos. Isso vem de algumas normas de base.
</p>

<h3>N-58: símbolos gráficos para fluxogramas</h3>
<p>
  Padroniza os símbolos usados nos fluxogramas de processo e de engenharia (P&amp;ID): equipamentos, válvulas,
  acessórios de tubulação e instrumentos. Para instrumentação, segue a lógica da ISA 5.1 (balões, letras, linhas de
  sinal) e acrescenta convenções da empresa. Ao ler um P&amp;ID, procure a <strong>folha de legenda</strong> do
  projeto: ela diz qual revisão de simbologia foi usada.
</p>

<h3>N-1521 e N-1522: identificação de equipamentos e tubulações</h3>
<p>
  Definem como formar o código de equipamentos (bombas, vasos, torres, trocadores) e de linhas, normalmente com
  letras do tipo de equipamento, a área ou unidade e um número sequencial. Isso é o que permite achar o mesmo
  equipamento no P&amp;ID, no campo e no sistema de manutenção.
</p>

<h3>N-1710 e N-381: documentos</h3>
<ul>
  <li><strong>N-1710</strong> padroniza a <strong>codificação de documentos técnicos</strong>: o número de um documento diz o tipo (desenho, folha de dados, lista), a disciplina e a instalação.</li>
  <li><strong>N-381</strong> trata da execução de desenhos e outros documentos: formatos, carimbo, escalas, revisões.</li>
  <li><strong>N-75</strong> reúne as abreviaturas aceitas em projetos.</li>
</ul>

<Figura legenda="Cada emissão do documento recebe uma revisão e um status no carimbo. Confira antes de montar ou testar.">
  <div class="fig-anim"><FiguraRevisoes /></div>
</Figura>

<Destaque tipo="dica" titulo="Lendo um documento novo">
  <p>
    Comece pelo carimbo: código do documento, revisão, data e status (para comentários, aprovado, conforme
    construído). Trabalhar com revisão antiga de P&amp;ID ou de diagrama de malha é uma das causas mais comuns de
    erro em montagem e manutenção.
  </p>
</Destaque>
