<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPsv from '../pratica/FiguraPsv.svelte'
</script>

<p>
  A válvula de segurança (PSV) é a última barreira mecânica contra a sobrepressão. A API trata do assunto em dois
  documentos principais: a <strong>Std 520</strong> (dimensionar e instalar o dispositivo) e a
  <strong>Std 521</strong> (analisar os cenários e projetar o sistema de alívio até a tocha).
</p>

<Figura legenda="Pressão subindo no vaso: a PSV abre na pressão de ajuste, alivia para a tocha e fecha com um diferencial (blowdown).">
  <div class="fig"><FiguraPsv /></div>
</Figura>

<h3>Vocabulário de PSV</h3>
<ul>
  <li><strong>PMTA / MAWP</strong>: a maior pressão admissível no topo do vaso. É a referência de tudo.</li>
  <li><strong>Pressão de ajuste (set)</strong>: onde a PSV começa a abrir. Para uma única PSV, no máximo igual à PMTA.</li>
  <li><strong>Sobrepressão e acumulação</strong>: quanto a pressão pode passar do ajuste/PMTA durante o alívio (limites definidos pelo código de projeto, maiores no cenário de fogo).</li>
  <li><strong>Blowdown</strong>: diferença entre a pressão de abertura e a de fechamento.</li>
  <li><strong>Contrapressão</strong>: pressão na descarga. PSVs balanceadas (com fole) e pilotadas lidam melhor com ela.</li>
</ul>

<h3>Cenários de alívio (Std 521)</h3>
<p>
  Para cada equipamento se estudam as causas de sobrepressão: saída bloqueada, fogo externo, falha de utilidade
  (energia, água de resfriamento), falha de válvula de controle, reação descontrolada, ruptura de tubo de trocador.
  A PSV é dimensionada para o pior cenário aplicável, e o coletor e a tocha para os cenários simultâneos.
</p>

<Destaque tipo="campo">
  <p>
    Válvulas de bloqueio antes e depois da PSV devem ficar travadas abertas (com cadeado ou lacre) e controladas.
    PSV bloqueada é igual a não ter PSV. A NR-13 também cobra esse controle.
  </p>
</Destaque>

<h3>Tanques: API 2350</h3>
<p>
  Para tanques de armazenamento, o risco é o transbordamento. A API 2350 organiza os níveis de referência do tanque
  (nível crítico, alarme de nível alto-alto, nível máximo de trabalho) e pede sistemas de prevenção, que podem ser
  manuais (alarme e resposta do operador) ou automáticos (fechamento da válvula de entrada).
</p>

<style>
  .fig { width: 100%; max-width: 520px; }
</style>
