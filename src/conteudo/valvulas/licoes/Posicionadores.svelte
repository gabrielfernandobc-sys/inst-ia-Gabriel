<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraStiction from '../figuras/FiguraStiction.svelte'
</script>

<p>
  O posicionador recebe o sinal do controlador (4–20 mA, HART ou fieldbus), mede a posição real da haste e ajusta o
  ar no atuador até a posição bater com o pedido. Ele fecha uma pequena malha de posição dentro da malha de processo.
</p>

<h3>Por que usar posicionador</h3>
<ul>
  <li>Vence atrito da gaxeta e forças do processo, que fariam a válvula parar fora da posição pedida.</li>
  <li>Dá velocidade a atuadores grandes (com boosters de volume, quando preciso).</li>
  <li>Permite split range e inversão de ação na própria configuração.</li>
  <li>Posicionadores digitais fazem diagnóstico: assinatura da válvula, atrito, desvio de posição e contagem de cursos.</li>
</ul>

<h3>Agarramento (stiction)</h3>
<p>
  Quando o atrito estático é alto, a haste não se mexe com pequenas variações de sinal; o sinal acumula até a haste
  "pular". A PV oscila em forma de serra e o controlador nunca acerta. É uma das causas mais comuns de malha oscilando,
  e não se corrige com sintonia: o remédio é manutenção (gaxeta, guia, haste) ou troca de internos.
</p>

<Figura legenda="Com agarramento, o sinal muda mas a haste fica parada até a força vencer o atrito; aí ela pula de uma vez.">
  <div class="fig-anim"><FiguraStiction /></div>
</Figura>

<h3>Acessórios comuns</h3>
<ul>
  <li><strong>Válvula solenoide:</strong> corta o ar do atuador por comando do SIS e leva a válvula para a posição segura.</li>
  <li><strong>Chaves de fim de curso:</strong> confirmam aberto ou fechado para o sistema.</li>
  <li><strong>Filtro regulador:</strong> ar limpo, seco e na pressão certa.</li>
  <li><strong>Booster de volume e válvula de engate rápido:</strong> aumentam a velocidade de curso.</li>
</ul>

<Destaque tipo="norma" titulo="Válvulas em funções de segurança">
  <p>
    Válvulas que fazem parte de uma função instrumentada de segurança (SDV, válvulas de corte) seguem a IEC 61511.
    O teste de curso parcial (partial stroke), feito pelo posicionador digital, ajuda a encontrar falhas perigosas sem
    parar a unidade, mas não substitui o teste completo previsto.
  </p>
</Destaque>
