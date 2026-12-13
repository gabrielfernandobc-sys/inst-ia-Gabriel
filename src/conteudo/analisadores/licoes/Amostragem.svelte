<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraAmostragem from '../pratica/FiguraAmostragem.svelte'
</script>

<p>
  Analisadores em linha medem composição ou propriedades do produto: teor de enxofre, oxigênio nos gases de
  combustão, composição de gás combustível, ponto de fulgor, pH de águas. Diferente de um transmissor de pressão,
  eles quase nunca tocam o processo diretamente: dependem de um <strong>sistema de amostragem</strong>.
</p>

<Figura legenda="Caminho da amostra: tomada, fast loop, condicionamento, analisador e retorno.">
  <div class="fig"><FiguraAmostragem /></div>
</Figura>

<h3>As partes do sistema</h3>
<ol>
  <li><strong>Tomada (sonda):</strong> retira uma amostra representativa, longe de pontos mortos, normalmente com sonda que entra até o centro do tubo.</li>
  <li><strong>Transporte e fast loop:</strong> uma linha de alta vazão leva a amostra rapidamente até perto do analisador e volta ao processo (ou a um ponto de menor pressão). Só uma pequena derivação segue para análise.</li>
  <li><strong>Condicionamento:</strong> filtra, ajusta pressão, temperatura e vazão, retira água ou partículas, sem mudar a composição que se quer medir.</li>
  <li><strong>Analisador:</strong> dentro de um abrigo com ventilação e detecção de gás, como recomenda a API RP 555.</li>
  <li><strong>Retorno ou descarte:</strong> a amostra volta ao processo, ao sistema de tocha ou de recuperação, nunca simplesmente para a atmosfera.</li>
</ol>

<h3>Tempo de atraso</h3>
<p>
  O resultado chega atrasado: transporte (volume da linha ÷ vazão) + condicionamento + ciclo de análise. Para
  controle, atrasos grandes tornam a malha lenta e instável. Por isso: abrigo perto da tomada, tubos de pequeno
  diâmetro e fast loop. Na prática desta trilha você calcula esse atraso.
</p>

<Destaque tipo="campo">
  <p>
    Analisador "com problema" muitas vezes é amostragem com problema: filtro entupido, regulador congelado, linha sem
    aquecimento condensando a amostra, rotâmetro sem vazão. Comece a inspeção pelo caminho da amostra e pela
    validação com o gás padrão.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 560px; }
</style>
