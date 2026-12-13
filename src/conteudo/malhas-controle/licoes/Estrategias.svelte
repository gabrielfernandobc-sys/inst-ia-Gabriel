<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCascata from '../figuras/FiguraCascata.svelte'
</script>

<p>Uma malha simples resolve a maioria dos casos. Para os outros, existem estratégias que combinam controladores.</p>

<h3>Cascata</h3>
<p>
  Um controlador <strong>mestre</strong> (lento, variável principal) define o SP de um <strong>escravo</strong> (rápido,
  variável secundária). Exemplo clássico: temperatura de saída do forno (<Tag>TIC</Tag> mestre) definindo a vazão de
  gás combustível (<Tag>FIC</Tag> escravo). Uma variação na pressão do gás é corrigida pelo FIC antes de afetar a
  temperatura.
</p>
<p>Regra: o escravo precisa ser bem mais rápido que o mestre, e é sintonizado primeiro.</p>

<Figura legenda="Cascata no forno: o escravo (FIC) corrige a queda de pressão do gás antes que a temperatura sinta.">
  <div class="fig-anim"><FiguraCascata /></div>
</Figura>

<h3>Razão</h3>
<p>
  Mantém uma vazão proporcional a outra: ar/combustível no forno, vapor de retificação proporcional à carga, injeção
  de produto químico proporcional à vazão. O SP do controlador da vazão "seguidora" é a vazão "livre" × razão.
</p>

<h3>Feedforward (antecipatório)</h3>
<p>
  Mede a perturbação e corrige <em>antes</em> que ela chegue à PV. Exemplo: aumentar o gás do forno assim que a vazão
  de carga aumenta, sem esperar a temperatura cair. Costuma ser somado a um controle feedback, que corrige o que
  sobra.
</p>

<h3>Split range</h3>
<p>
  Uma saída comanda duas válvulas em faixas diferentes. Ex.: pressão de um vaso com <Tag>PV-A</Tag> admitindo gás de
  0 a 50% e <Tag>PV-B</Tag> aliviando para a tocha de 50 a 100%.
</p>

<h3>Seletores (override)</h3>
<p>
  Dois controladores disputam a mesma válvula e um seletor de menor ou maior valor escolhe quem manda. Ex.: vazão de
  carga controlada normalmente pela vazão, mas limitada pela pressão de descarga da bomba.
</p>

<Destaque tipo="dica" titulo="No P&ID">
  <p>
    Procure blocos de função perto dos balões: "&lt;" e "&gt;" são seletores, "×" e "÷" indicam razão, "Σ" soma
    (feedforward). Eles aparecem ao lado das malhas no P&amp;ID e nos diagramas lógicos.
  </p>
</Destaque>
