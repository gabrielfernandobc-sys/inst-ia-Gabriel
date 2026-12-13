<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraTagDocumentos from '../figuras/FiguraTagDocumentos.svelte'
</script>

<p>
  Um projeto de instrumentação é, antes de tudo, um conjunto de <strong>documentos</strong> que precisam conversar
  entre si. As normas Petrobras dizem que critérios seguir (N-1882), quais documentos entregar e com que conteúdo
  (N-1883) e em que formulários (N-2833, N-2802).
</p>

<h3>N-1882: critérios de projeto</h3>
<p>
  Reúne as decisões técnicas de base: sinais padronizados, tipos preferenciais de medidores para cada aplicação,
  requisitos de instalação, alimentação, áreas classificadas, painéis e interligação com o sistema de controle. É a
  norma que responde "como a Petrobras quer que este instrumento seja especificado e instalado".
</p>

<h3>N-1883: apresentação do projeto</h3>
<p>Define o que cada documento deve conter e como ser apresentado. Os mais comuns:</p>
<ul>
  <li><strong>Lista de instrumentos</strong>: todos os tags com serviço, faixa, tipo, documentos de referência.</li>
  <li><strong>Folhas de dados</strong>: a especificação de compra de cada instrumento (N-2802 reúne os modelos).</li>
  <li><strong>Diagramas de malha</strong> e de interligação: do instrumento ao cartão do SDCD, borne a borne.</li>
  <li><strong>Detalhes típicos de instalação</strong> (N-2791): como montar cada tipo de instrumento, com lista de materiais.</li>
  <li><strong>Planta de instrumentação</strong>, lista de cabos, arranjo de painéis, diagramas lógicos e matriz de causa e efeito.</li>
</ul>

<h3>N-1931 e N-858: material e montagem</h3>
<p>
  A N-1931 trata dos materiais das linhas de instrumentos (tubos, conexões, válvulas de bloqueio de instrumentos)
  conforme o fluido e a classe de pressão. A N-858 cobre a construção, montagem e o <strong>condicionamento</strong>
  (testes e verificações antes da partida): teste de malha, calibração, verificação de tags e sinais.
</p>

<Figura legenda="No comissionamento, o mesmo tag é conferido em todos os documentos: faixa, unidade e ação precisam ser iguais.">
  <div class="fig-anim"><FiguraTagDocumentos /></div>
</Figura>

<Destaque tipo="campo">
  <p>
    Um tag como <Tag>FT-12101</Tag> aparece no P&amp;ID, na lista de instrumentos, na folha de dados, no diagrama de
    malha, no típico de instalação e na configuração do SDCD. Em comissionamento, conferir que todos esses documentos
    dizem a mesma coisa (faixa, unidade, ação) evita a maioria das surpresas na partida.
  </p>
</Destaque>
