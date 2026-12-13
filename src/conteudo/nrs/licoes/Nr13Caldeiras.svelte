<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCaldeira from '../pratica/FiguraCaldeira.svelte'
</script>

<p>
  Refinarias têm caldeiras para gerar vapor e, muitas vezes, caldeiras de recuperação de calor. Para elas a NR-13
  pede instrumentação mínima que protege contra os dois grandes perigos: <strong>sobrepressão</strong> e
  <strong>superaquecimento por falta de água</strong>.
</p>

<h3>Categorias de caldeira</h3>
<ul>
  <li><strong>Categoria A</strong>: pressão de operação de 1.960 kPa (cerca de 20 kgf/cm²) ou mais, com volume acima de 100 litros.</li>
  <li><strong>Categoria B</strong>: pressão acima de 60 kPa e abaixo de 1.960 kPa, volume acima de 100 litros e P (kPa) × V (m³) maior que 6.</li>
</ul>

<h3>Instrumentação obrigatória</h3>
<Figura legenda="Se o nível de água cai, o intertravamento corta o combustível antes que os tubos fiquem secos.">
  <div class="fig"><FiguraCaldeira /></div>
</Figura>
<ul>
  <li>Válvula de segurança com abertura igual ou inferior à PMTA.</li>
  <li>Instrumento que indique a pressão do vapor acumulado.</li>
  <li><strong>Controle automático de nível de água</strong> com <strong>intertravamento</strong> que evite superaquecimento por alimentação deficiente.</li>
  <li>Em alguns tipos (combustível sólido não atomizado, queima em suspensão), injetor ou sistema independente de alimentação de água; em caldeiras de recuperação de álcalis, drenagem rápida.</li>
</ul>

<Destaque tipo="atencao" titulo="Teste dos dispositivos">
  <p>
    Intertravamento de nível baixo que nunca foi testado é uma aposta. Testes periódicos dos controles e
    dispositivos de segurança, com registro, são parte da rotina exigida e devem ser feitos com procedimento.
  </p>
</Destaque>

<h3>Tubulações e tanques</h3>
<p>
  Desde 2014 a NR-13 cobre também <strong>tubulações</strong> interligadas a caldeiras e vasos e, mais recentemente,
  <strong>tanques metálicos de armazenamento</strong>, com exigências de inspeção e documentação. O operador de
  caldeira e de unidades de processo precisa de treinamento específico de segurança previsto na norma.
</p>

<style>
  .fig { width: 100%; max-width: 440px; }
</style>
