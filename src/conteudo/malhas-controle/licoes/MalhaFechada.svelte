<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import FiguraMalha from '../pratica/FiguraMalha.svelte'
  import MonteMalha from '../../../components/aula/MonteMalha.svelte'
  import { malhaNivel } from '../../exercicios/malhas'
</script>

<p>
  Controlar é comparar o que se quer com o que se tem e agir para diminuir a diferença. Numa refinaria isso
  acontece milhares de vezes por segundo, em centenas de malhas, quase sempre sem ninguém ver.
</p>

<h3>As quatro palavras do controle</h3>
<ul>
  <li><strong>PV</strong> (variável de processo): o que está sendo medido, por exemplo a temperatura de saída do forno.</li>
  <li><strong>SP</strong> (setpoint): o valor desejado.</li>
  <li><strong>Erro</strong>: a diferença entre SP e PV.</li>
  <li><strong>MV</strong> (variável manipulada, ou saída do controlador): o que o controlador mexe, normalmente a abertura de uma válvula.</li>
</ul>

<Figura legenda="Malha fechada: a medição volta ao controlador, que corrige a válvula até a PV chegar ao SP.">
  <div class="fig"><FiguraMalha /></div>
</Figura>

<h3>Malha aberta e malha fechada</h3>
<ul>
  <li><strong>Malha aberta (manual):</strong> o operador fixa a abertura da válvula. Se algo muda no processo, ninguém corrige automaticamente.</li>
  <li><strong>Malha fechada (automático):</strong> o controlador lê a PV e ajusta a MV continuamente. É o "realimentado" ou <em>feedback</em>.</li>
</ul>

<h3>Monte você mesmo</h3>
<MonteMalha exercicio={malhaNivel} />

<h3>Ação direta ou reversa</h3>
<p>O controlador precisa saber para que lado mexer:</p>
<ul>
  <li><strong>Ação reversa:</strong> PV sobe → saída desce. Ex.: <Tag>TIC</Tag> do forno com válvula de gás que abre com sinal: temperatura alta, fecha o gás.</li>
  <li><strong>Ação direta:</strong> PV sobe → saída sobe. Ex.: <Tag>LIC</Tag> de vaso que controla a válvula de <em>saída</em>: nível alto, abre a saída.</li>
</ul>
<p>A escolha depende também da posição de falha da válvula (FC ou FO), que inverte o sentido do sinal.</p>

<Destaque tipo="atencao" titulo="Ação errada = malha disparada">
  <p>
    Com a ação invertida, o controlador empurra a PV para longe do SP até a válvula bater no limite. Depois de trocar
    válvula, posicionador ou a posição de falha, confira a ação antes de passar a malha para automático.
  </p>
</Destaque>

<h3>Modos de operação</h3>
<ul>
  <li><strong>Manual:</strong> o operador define a saída.</li>
  <li><strong>Automático:</strong> o controlador calcula a saída a partir do SP local.</li>
  <li><strong>Cascata (remoto):</strong> o SP vem de outro controlador.</li>
</ul>
<p>A passagem de manual para automático deve ser <strong>sem solavanco</strong> (bumpless): a saída começa de onde estava.</p>

<style>
  .fig { width: 100%; max-width: 520px; }
</style>
