<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCurvaCalibracao from '../figuras/FiguraCurvaCalibracao.svelte'
</script>

<p>
  Calibrar é comparar o instrumento com um padrão mais exato e registrar o erro. Ajustar é mexer no instrumento para
  reduzir esse erro. São etapas diferentes: um certificado de calibração pode mostrar que nada precisou ser ajustado.
</p>

<h3>Faixa, span e saída</h3>
<ul>
  <li><strong>LRV</strong> (valor inferior) corresponde a 4 mA; <strong>URV</strong> (valor superior) a 20 mA.</li>
  <li><strong>Span</strong> = URV − LRV. O erro costuma ser expresso em % do span.</li>
  <li>Corrente esperada: <strong>I = 4 + 16 × (P − LRV) / span</strong>. Ex.: 0–10 bar, 2,5 bar → 8 mA.</li>
</ul>

<Figura legenda="Erro constante em todos os pontos é zero; erro que cresce com a pressão é span.">
  <div class="fig-anim"><FiguraCurvaCalibracao /></div>
</Figura>

<h3>Roteiro de calibração</h3>
<ol>
  <li>Liberar com a operação, isolar pelo manifold e despressurizar com segurança.</li>
  <li>Ligar o calibrador (bomba ou gerador de pressão + padrão) e o multímetro ou comunicador.</li>
  <li>Aplicar pelo menos 5 pontos subindo (0, 25, 50, 75 e 100%) e os mesmos descendo.</li>
  <li>Registrar o <strong>como encontrado</strong> (as found). A diferença entre subida e descida é a histerese.</li>
  <li>Se o erro passar da tolerância, ajustar: <strong>primeiro o zero, depois o span</strong>, e conferir de novo o zero.</li>
  <li>Registrar o <strong>como deixado</strong> (as left) e devolver à operação.</li>
</ol>

<Destaque tipo="dica" titulo="Trim do sensor x mudar a faixa">
  <p>
    Em transmissores digitais, "re-range" muda só os valores de LRV e URV na configuração. O "trim" do sensor corrige
    a leitura digital comparando com um padrão. Mudar a faixa sem aplicar pressão não corrige um sensor com erro.
  </p>
</Destaque>

<h3>Padrões e rastreabilidade</h3>
<p>
  O padrão deve ser mais exato que o instrumento (uma relação de 4 para 1 é a referência usual) e ter certificado
  rastreável à Rede Brasileira de Calibração (RBC) do Inmetro. Manômetros de vasos sob a NR-13 também precisam estar
  calibrados, com registro.
</p>

<Destaque tipo="campo" titulo="Na prática">
  <p>
    Use a prática "Calibração de transmissor" para fazer um as found, ajustar zero e span e emitir um as left aprovado.
  </p>
</Destaque>
