<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraZirconia from '../figuras/FiguraZirconia.svelte'
</script>

<p>Além dos cromatógrafos, alguns analisadores aparecem em praticamente todas as refinarias.</p>

<h3>Oxigênio nos gases de combustão</h3>
<ul>
  <li><strong>Para quê:</strong> controlar o excesso de ar de fornos e caldeiras. Pouco O₂ significa combustão incompleta (CO, fuligem, risco de explosão na câmara); muito O₂ desperdiça combustível.</li>
  <li><strong>Zircônia:</strong> uma célula de óxido de zircônio aquecida gera tensão conforme a diferença de oxigênio entre o gás e o ar de referência. Instalada direto na chaminé ou na zona de convecção (in situ), com resposta rápida.</li>
  <li><strong>Paramagnético:</strong> usa a atração do oxigênio por campos magnéticos; comum em sistemas extrativos e de laboratório.</li>
  <li>Muitas vezes acompanhado de analisador de <strong>CO</strong> (infravermelho ou laser), que é mais sensível à combustão incompleta.</li>
</ul>

<Figura legenda="Quanto menos O₂ no gás de combustão, maior a diferença para o ar de referência e maior a tensão gerada pela célula.">
  <div class="fig-anim"><FiguraZirconia /></div>
</Figura>

<h3>H₂S e enxofre</h3>
<ul>
  <li>Medido em gás combustível, gás ácido e unidades de recuperação de enxofre, por exemplo com fita de acetato de chumbo (escurece com H₂S) ou absorção no ultravioleta.</li>
  <li>Em unidades de enxofre, a razão H₂S/SO₂ no gás de cauda é usada para ajustar o ar da reação.</li>
  <li>Não confundir com os <strong>detectores de H₂S</strong> de segurança (sistema de fogo e gás), que protegem pessoas no ambiente.</li>
</ul>

<h3>pH e condutividade</h3>
<ul>
  <li><strong>pH:</strong> eletrodo de vidro com referência; usado em água ácida, injeção de produtos químicos no topo de torres (controle de corrosão) e efluentes. Exige limpeza e calibração frequentes com soluções tampão.</li>
  <li><strong>Condutividade:</strong> indica a quantidade de íons. Usada em água de alimentação de caldeira, condensado e detecção de vazamento em trocadores.</li>
</ul>

<Destaque tipo="atencao" titulo="Gases de calibração">
  <p>
    Cilindros de gás padrão podem conter H₂S, CO e outros tóxicos. Trate o abrigo de analisadores como área com
    risco: verifique o detector de gás antes de entrar e siga a permissão de trabalho.
  </p>
</Destaque>
