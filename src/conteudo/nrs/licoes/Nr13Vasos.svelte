<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraVasoPsv from '../figuras/FiguraVasoPsv.svelte'
</script>

<p>
  A <strong>NR-13</strong> trata de caldeiras, vasos de pressão, tubulações e tanques metálicos de armazenamento.
  Numa refinaria quase todo equipamento estático (torres, vasos, trocadores, esferas) é vaso de pressão, e a
  instrumentação participa diretamente: válvulas de segurança e indicadores de pressão são itens obrigatórios.
</p>

<h3>Quando um vaso entra na NR-13</h3>
<ul>
  <li>Quando o produto <strong>P × V é maior que 8</strong>, com P em kPa (pressão máxima de operação) e V em m³ (volume interno).</li>
  <li>Ou, independentemente do tamanho, quando contém <strong>fluido classe A</strong>.</li>
</ul>

<h3>Classificação: classe do fluido × grupo de risco = categoria</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Classe</th><th>Fluidos</th></tr></thead>
    <tbody>
      <tr><td><strong>A</strong></td><td>Inflamáveis; combustíveis a 200 °C ou mais; tóxicos com limite de tolerância até 20 ppm; hidrogênio; acetileno</td></tr>
      <tr><td><strong>B</strong></td><td>Combustíveis abaixo de 200 °C; tóxicos com limite de tolerância acima de 20 ppm</td></tr>
      <tr><td><strong>C</strong></td><td>Vapor de água, gases asfixiantes simples, ar comprimido</td></tr>
      <tr><td><strong>D</strong></td><td>Outros fluidos</td></tr>
    </tbody>
  </table>
</div>
<p>
  O <strong>grupo de potencial de risco</strong> usa P × V com P em <strong>MPa</strong> e V em m³: grupo 1 (P·V ≥ 100),
  2 (30 a 100), 3 (2,5 a 30), 4 (1 a 2,5) e 5 (abaixo de 1). Cruzando classe e grupo chega-se à
  <strong>categoria</strong>, de I (maior risco) a V. A categoria define, por exemplo, os prazos de inspeção. Na
  prática desta trilha você classifica vasos de uma refinaria.
</p>

<h3>O que todo vaso precisa ter</h3>
<ul>
  <li><strong>Válvula de segurança</strong> (ou outro dispositivo) com pressão de abertura igual ou inferior à <strong>PMTA</strong>.</li>
  <li><strong>Instrumento que indique a pressão de operação</strong>, no vaso ou no sistema que o contém.</li>
  <li>Meios contra o <strong>bloqueio inadvertido</strong> do dispositivo de segurança (DCBI), ou ao menos dispositivo físico com sinalização.</li>
  <li><strong>Placa de identificação</strong> com fabricante, ano, PMTA, pressão de teste hidrostático e código de projeto, além da categoria visível.</li>
</ul>

<Figura legenda="A PSV abre numa pressão igual ou inferior à PMTA e protege o vaso; o manômetro mostra a pressão de operação.">
  <div class="fig-anim"><FiguraVasoPsv /></div>
</Figura>

<h3>Documentação</h3>
<p>
  Prontuário do fabricante, registro de segurança, projetos de alteração e reparo, relatórios de inspeção e, quando
  aplicável, <strong>certificados de calibração dos dispositivos de segurança</strong>. As inspeções são inicial,
  periódica e extraordinária, com prazos definidos pela categoria e pelo tipo de estabelecimento.
</p>

<Destaque tipo="campo">
  <p>
    A calibração e a manutenção de PSVs geram documentos que fazem parte do prontuário do vaso. Um teste de bancada
    sem registro, para a NR-13, não aconteceu.
  </p>
</Destaque>

<Destaque tipo="norma">
  <p>
    Os valores desta lição seguem a redação vigente da NR-13. Confira sempre o texto oficial no portal do Ministério
    do Trabalho e Emprego antes de usar em laudos ou projetos.
  </p>
</Destaque>
