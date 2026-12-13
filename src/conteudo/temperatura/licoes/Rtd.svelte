<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPt100 from '../figuras/FiguraPt100.svelte'
</script>

<p>
  A <strong>termorresistência (RTD)</strong> usa a variação da resistência elétrica de um metal com a temperatura. A
  mais usada é a <strong>Pt100</strong>: platina com 100 Ω a 0 °C, que sobe cerca de 0,385 Ω por °C (≈ 138,5 Ω a
  100 °C).
</p>

<Figura legenda="A platina aumenta de resistência de forma previsível com a temperatura: cerca de 0,385 Ω por °C na Pt100.">
  <div class="fig-anim"><FiguraPt100 /></div>
</Figura>

<h3>Por que escolher uma Pt100</h3>
<ul>
  <li>Mais <strong>exata e estável</strong> que o termopar na faixa de processo (até algumas centenas de graus).</li>
  <li>Curva padronizada (IEC 60751), com classes de tolerância: a classe A é mais apertada que a classe B.</li>
  <li>Ideal para tanques, trocadores, medição de produto, compensação de vazão e medição fiscal.</li>
  <li>Limitações: faixa de temperatura menor, sensor mais frágil a vibração e resposta mais lenta que termopar de ponta exposta.</li>
</ul>

<h3>O problema dos fios</h3>
<p>
  O transmissor mede resistência. Os fios entre o sensor e o transmissor também têm resistência, que se soma à do
  sensor e vira erro de temperatura: cada 0,385 Ω a mais lido equivale a cerca de 1 °C.
</p>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Ligação</th><th>O que acontece</th><th>Uso</th></tr></thead>
    <tbody>
      <tr><td><strong>2 fios</strong></td><td>A resistência dos dois fios soma integralmente ao sensor.</td><td>Só com transmissor no cabeçote ou cabos muito curtos.</td></tr>
      <tr><td><strong>3 fios</strong></td><td>O terceiro fio permite ao transmissor medir e descontar a resistência do cabo, supondo fios iguais.</td><td>Padrão industrial.</td></tr>
      <tr><td><strong>4 fios</strong></td><td>Dois fios levam corrente e dois medem a tensão direto no sensor: o cabo não influi.</td><td>Laboratório, medição fiscal, alta exatidão.</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="dica" titulo="Teste rápido de campo">
  <p>
    Desligue o sensor do transmissor e meça a resistência entre os fios. A cerca de 25 °C, uma Pt100 boa mostra uns
    110 Ω entre o fio "sozinho" e cada um dos dois fios do mesmo lado, e quase 0 Ω entre esses dois. Infinito indica
    sensor aberto.
  </p>
</Destaque>
