<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPerdaAr from '../figuras/FiguraPerdaAr.svelte'
</script>

<p>
  O atuador converte energia (ar comprimido, óleo ou eletricidade) em movimento da haste. Na refinaria predomina o
  pneumático, porque é simples, robusto e tem um comportamento previsível quando falta energia.
</p>

<h3>Tipos de atuador</h3>
<ul>
  <li><strong>Diafragma e mola:</strong> o ar empurra o diafragma contra a mola. Sem ar, a mola leva a válvula à posição de falha. É o mais comum.</li>
  <li><strong>Pistão:</strong> mais força e curso; pode ter mola ou ser de dupla ação (ar dos dois lados).</li>
  <li><strong>Elétrico:</strong> usado onde não há ar; a posição de falha exige bateria ou mola.</li>
  <li><strong>Eletro-hidráulico:</strong> grandes forças e resposta rápida, como em turbinas.</li>
</ul>

<h3>Ar para abrir, ar para fechar</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Montagem</th><th>Sem ar (falha)</th><th>Sigla</th></tr></thead>
    <tbody>
      <tr><td>Ar para abrir (a mola fecha)</td><td>Fecha</td><td><Tag>FC</Tag> falha fechada</td></tr>
      <tr><td>Ar para fechar (a mola abre)</td><td>Abre</td><td><Tag>FO</Tag> falha aberta</td></tr>
      <tr><td>Dupla ação sem mola</td><td>Fica onde está</td><td><Tag>FL</Tag> falha na última posição</td></tr>
      <tr><td>Sem garantia</td><td>Indeterminada</td><td><Tag>FI</Tag> falha indeterminada</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="Enquanto há ar, as duas modulam. Quando o ar falta, a mola leva a FC a fechar e a FO a abrir.">
  <div class="fig-anim"><FiguraPerdaAr /></div>
</Figura>

<h3>Como escolher a posição de falha</h3>
<p>Pergunte: <strong>se faltar ar ou sinal, qual posição leva a unidade para a condição mais segura?</strong></p>
<ul>
  <li>Gás combustível do forno: <strong>FC</strong>. Sem controle, cortar o combustível evita superaquecimento.</li>
  <li>Água de resfriamento do condensador: <strong>FO</strong>. Perder o resfriamento faz a pressão da coluna subir.</li>
  <li>Carga do forno (passes): normalmente <strong>FO</strong>, para não deixar tubos sem fluxo e com chama.</li>
  <li>Vapor para refervedor: normalmente <strong>FC</strong>, para não superaquecer o fundo da coluna.</li>
</ul>
<p>No P&amp;ID, a posição de falha aparece ao lado da válvula (FC, FO, FL) ou como uma seta no símbolo do atuador.</p>

<Destaque tipo="campo" titulo="Ação do controlador depende disso">
  <p>
    Trocar uma válvula FC por FO inverte o sentido do sinal: mais sinal passa a fechar. A ação do controlador
    (direta ou reversa) ou a configuração do posicionador precisa acompanhar a troca.
  </p>
</Destaque>
