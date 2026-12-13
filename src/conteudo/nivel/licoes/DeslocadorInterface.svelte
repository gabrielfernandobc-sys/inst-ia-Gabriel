<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraDeslocador from '../figuras/FiguraDeslocador.svelte'
</script>

<p>
  Além de DP e radar, refinarias usam medidores mecânicos e magnéticos, principalmente em vasos separadores e em
  medições de <strong>interface</strong>.
</p>

<h3>Deslocador (displacer)</h3>
<p>
  Um corpo cilíndrico mais pesado que o líquido fica pendurado numa mola ou tubo de torque. Quanto mais submerso,
  maior o <strong>empuxo</strong> (Arquimedes) e menor o peso aparente. O transmissor converte essa força em nível.
  Como o empuxo depende da densidade, o deslocador também é sensível a mudanças de produto.
</p>

<Figura legenda="A água é mais densa que o óleo: quanto mais alta a interface, maior o empuxo sobre o deslocador.">
  <div class="fig-anim"><FiguraDeslocador /></div>
</Figura>

<h3>Boia e indicadores magnéticos</h3>
<ul>
  <li><strong>Boia com ímã</strong> numa câmara lateral, movendo palhetas coloridas: indicação local robusta, sem vidro.</li>
  <li><strong>Visor de vidro</strong>: simples, mas frágil e com risco de vazamento; exige válvulas de bloqueio e excesso de fluxo.</li>
  <li><strong>Chaves de nível</strong> (boia, vibratória, capacitiva): alarmes e intertravamentos de nível alto ou baixo.</li>
</ul>

<h3>Interface</h3>
<p>
  Em separadores de água e óleo, dessalgadoras e vasos de topo, interessa a altura da fronteira entre os dois
  líquidos. Técnicas usadas:
</p>
<ul>
  <li><strong>DP com as duas tomadas dentro da fase líquida</strong>: o ΔP muda conforme a proporção de água (mais densa) e hidrocarboneto.</li>
  <li><strong>Deslocador totalmente submerso</strong>: o empuxo varia entre a densidade do óleo e a da água.</li>
  <li><strong>Radar de onda guiada</strong>: parte do pulso reflete na superfície e parte na interface.</li>
  <li><strong>Sondas capacitivas</strong> e de radiofrequência, especialmente com emulsões.</li>
</ul>

<Destaque tipo="atencao" titulo="Emulsão">
  <p>
    Entre a água e o óleo muitas vezes existe uma camada de emulsão sem fronteira nítida. Cada tecnologia "vê" essa
    camada de um jeito, e é comum dois medidores de interface no mesmo vaso discordarem. Entenda o princípio antes
    de concluir que um deles está com defeito.
  </p>
</Destaque>
