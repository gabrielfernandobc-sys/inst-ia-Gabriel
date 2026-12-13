<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraTrechoReto from '../figuras/FiguraTrechoReto.svelte'
</script>

<p>O melhor medidor do mundo mede mal se for mal instalado. Alguns cuidados valem para quase todas as tecnologias.</p>

<h3>Instalação</h3>
<ul>
  <li><strong>Trechos retos</strong> a montante e a jusante, conforme o fabricante e a norma (para placas, a ISO 5167 tabela os comprimentos em função dos acidentes e da razão de diâmetros β). Retificadores de fluxo reduzem o trecho necessário.</li>
  <li><strong>Tubo sempre cheio</strong> para medidores de líquido: evite pontos altos; prefira trechos verticais com fluxo subindo.</li>
  <li><strong>Válvula de controle a jusante</strong> do medidor, para não criar turbulência e flashing antes dele.</li>
  <li><strong>Linhas de impulso</strong> de deprimogênios seguindo as regras da API RP 551 (uma só fase, inclinação, manifold).</li>
  <li><strong>Compensação</strong> de pressão e temperatura para gases e vapor, quando se mede volumétrico e se quer massa.</li>
</ul>

<Figura legenda="Curvas e válvulas deformam o perfil e criam redemoinho. O condicionador e o trecho reto entregam ao medidor um perfil desenvolvido.">
  <div class="fig-anim"><FiguraTrechoReto /></div>
</Figura>

<h3>Medição fiscal e transferência de custódia</h3>
<p>
  Quando a vazão define pagamento (royalties, tributos, compra e venda), a medição é <strong>fiscal</strong> ou de
  <strong>transferência de custódia</strong>. No Brasil, a ANP e o Inmetro estabelecem regras conjuntas para
  medição de petróleo e gás natural: tecnologias aceitas, incertezas máximas, calibração e verificação periódicas,
  registros e auditoria.
</p>
<ul>
  <li>Sistemas fiscais costumam ter <strong>computador de vazão</strong>, medidores redundantes ou verificação por provador.</li>
  <li>Calibrações rastreáveis e lacres fazem parte do sistema: intervenção sem registro invalida a medição.</li>
</ul>

<Destaque tipo="norma">
  <p>
    A regulamentação de medição fiscal é revisada periodicamente. Para trabalhar com esses sistemas, consulte o
    regulamento técnico vigente da ANP/Inmetro e os procedimentos da instalação.
  </p>
</Destaque>
