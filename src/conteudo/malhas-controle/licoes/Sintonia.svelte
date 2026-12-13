<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraDegrau from '../figuras/FiguraDegrau.svelte'
</script>

<p>
  Sintonizar é escolher Kc, Ti e Td para a malha responder rápido sem oscilar. Antes de mexer em qualquer número,
  verifique o básico: muitas "malhas mal sintonizadas" são, na verdade, problemas de campo.
</p>

<h3>Antes de sintonizar</h3>
<ul>
  <li>A <strong>válvula</strong> responde? Agarramento (stiction) e folga fazem a malha oscilar com qualquer sintonia.</li>
  <li>A <strong>medição</strong> é boa? Ruído, linha de impulso com problema ou filtro excessivo atrapalham.</li>
  <li>A válvula está <strong>bem dimensionada</strong>? Trabalhando quase fechada ou quase toda aberta, o ganho muda muito.</li>
  <li>A <strong>ação</strong> do controlador está correta?</li>
</ul>

<h3>Um roteiro prático para PI</h3>
<ol>
  <li>Comece com integral fraca (Ti grande) e ganho baixo.</li>
  <li>Faça pequenos degraus de SP em automático e observe.</li>
  <li>Aumente o ganho até a resposta ficar rápida com um leve sobressinal.</li>
  <li>Diminua Ti até o erro sumir num tempo razoável, sem oscilação persistente.</li>
  <li>Teste também uma perturbação (mudança de carga), não só o SP.</li>
</ol>

<h3>Métodos clássicos</h3>
<ul>
  <li><strong>Teste em malha aberta (degrau):</strong> em manual, mexa a saída e meça ganho do processo, tempo morto e constante de tempo. Daí saem os parâmetros por tabelas (por exemplo, métodos de Ziegler-Nichols, Cohen-Coon, lambda).</li>
  <li><strong>Lambda:</strong> muito usado na indústria de processo; você escolhe quão rápido quer a malha e calcula Ti igual à constante de tempo do processo.</li>
  <li><strong>Ferramentas de autotune</strong> dos SDCDs fazem o teste e sugerem valores, que ainda precisam de bom senso.</li>
</ul>

<Figura legenda="Teste em degrau: o tempo morto, a constante de tempo (63% da resposta) e o ganho saem da curva.">
  <div class="fig-anim"><FiguraDegrau /></div>
</Figura>

<h3>Regras de bolso por tipo de malha</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Malha</th><th>Comportamento típico</th><th>Sintonia típica</th></tr></thead>
    <tbody>
      <tr><td>Vazão</td><td>Rápida, ruidosa</td><td>Ganho baixo, integral forte, sem D</td></tr>
      <tr><td>Pressão de líquido</td><td>Rápida</td><td>Parecida com vazão</td></tr>
      <tr><td>Pressão de gás</td><td>Moderada</td><td>Ganho mais alto, integral moderada</td></tr>
      <tr><td>Nível</td><td>Integradora (acumula)</td><td>Muitas vezes só P ou PI fraco, para absorver variações (nível de pulmão)</td></tr>
      <tr><td>Temperatura</td><td>Lenta, com tempo morto</td><td>PI ou PID, integral lenta</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="atencao" titulo="Mexa com autorização">
  <p>
    Mudança de sintonia altera o comportamento da unidade. Combine com a operação, registre os valores antigos e
    novos, e faça em condições estáveis.
  </p>
</Destaque>
