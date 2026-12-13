<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraOrificio from '../figuras/FiguraOrificio.svelte'
</script>

<p>
  Os medidores <strong>deprimogênios</strong> criam uma restrição na linha e medem a queda de pressão que ela provoca.
  A <strong>placa de orifício</strong> é o mais comum em refinarias: barata, sem partes móveis, padronizada
  (ISO 5167, AGA 3) e fácil de trocar.
</p>

<h3>Como funciona</h3>
<p>
  Ao passar pelo furo, o fluido acelera e a pressão cai (Bernoulli). Logo depois do furo há o ponto de maior
  velocidade e menor pressão, a <em>vena contracta</em>. Mais adiante a pressão se recupera em parte; o que não
  volta é a <strong>perda de carga permanente</strong>, que custa energia de bombeamento.
</p>
<p class="formula">Q = k · √ΔP &nbsp;&nbsp;⇔&nbsp;&nbsp; ΔP ∝ Q²</p>
<p>Consequências práticas dessa relação quadrática:</p>
<ul>
  <li>Com 50% da vazão máxima, o ΔP é só 25% da faixa; com 10%, apenas 1%.</li>
  <li>É preciso <strong>extrair a raiz quadrada</strong> (no transmissor ou no SDCD) para ter um sinal linear de vazão.</li>
  <li>A <strong>rangeabilidade</strong> fica em torno de 3:1 a 4:1. Abaixo de ~25–30% da vazão máxima, a exatidão piora muito.</li>
</ul>

<Figura legenda="O jato se estreita depois da placa (vena contracta). A diferença de pressão entre as tomadas H e L dá a vazão.">
  <div class="fig-anim"><FiguraOrificio /></div>
</Figura>

<h3>A malha típica</h3>
<p>
  <Tag>FE</Tag> (a placa, entre flanges de orifício com tomadas), <Tag>FT</Tag> (transmissor de pressão diferencial
  com manifold), e a indicação ou controle <Tag>FI</Tag>/<Tag>FIC</Tag> no SDCD.
</p>

<h3>Outros deprimogênios</h3>
<ul>
  <li><strong>Venturi</strong>: entrada e saída cônicas; baixa perda de carga, caro e longo.</li>
  <li><strong>Bocal</strong>: aguenta altas velocidades, comum em vapor.</li>
  <li><strong>Cone (V-cone)</strong>: precisa de menos trecho reto.</li>
  <li><strong>Annubar / Pitot de média</strong>: sonda inserida, boa para diâmetros grandes com baixa perda de carga.</li>
</ul>

<Destaque tipo="atencao" titulo="Placa invertida">
  <p>
    A placa tem lado certo: o canto vivo voltado para o fluxo (montante). Instalada ao contrário, mede errado sem dar
    nenhum sinal de defeito. A aba (alça) da placa costuma trazer gravados diâmetro, material e o lado de montante.
  </p>
</Destaque>

<style>
  .formula { font: 700 1.1rem var(--fonte-mono); text-align: center; padding: 0.6rem; border-radius: 10px; background: var(--superficie-2); }
</style>
