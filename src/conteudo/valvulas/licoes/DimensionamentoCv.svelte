<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCavitacao from '../figuras/FiguraCavitacao.svelte'
</script>

<p>
  Dimensionar uma válvula é escolher o tamanho e o interno que deixam passar a vazão necessária com a perda de pressão
  disponível, controlando bem em toda a faixa de operação.
</p>

<h3>Coeficiente de vazão</h3>
<ul>
  <li><strong>Cv:</strong> vazão de água, em galões americanos por minuto, com 1 psi de queda na válvula.</li>
  <li><strong>Kv:</strong> o mesmo em m³/h com 1 bar de queda. <strong>Kv ≈ 0,865 × Cv</strong>.</li>
  <li>Para líquidos: <strong>Q = Kv × √(ΔP / G)</strong>, com Q em m³/h, ΔP em bar e G a densidade relativa.</li>
</ul>
<p>As equações completas, com fatores para gás, viscosidade e geometria da tubulação, estão na IEC 60534-2-1 (ISA-75.01.01).</p>

<h3>Característica de vazão</h3>
<ul>
  <li><strong>Linear:</strong> a capacidade cresce em proporção à abertura.</li>
  <li><strong>Igual porcentagem:</strong> cada incremento de abertura aumenta a capacidade na mesma porcentagem. É a mais usada em processo.</li>
  <li><strong>Abertura rápida:</strong> quase toda a capacidade no início do curso. Mais para liga-desliga.</li>
</ul>
<p>
  Essas são as características <em>inerentes</em>, com ΔP constante. Instalada na linha, a queda na válvula cai quando
  a vazão sobe, e a característica <em>instalada</em> fica diferente. Uma igual porcentagem com pouca queda de pressão na
  válvula acaba se comportando quase como linear. A prática deste módulo mostra isso.
</p>

<h3>Cavitação e flashing</h3>
<p>
  Na vena contracta, a pressão do líquido cai. Se cair abaixo da pressão de vapor e depois se recuperar, as bolhas
  colapsam: é a <strong>cavitação</strong>, com ruído de "cascalho" e erosão. Se a pressão de saída ficar abaixo da de
  vapor, o líquido vaporiza e não volta: é o <strong>flashing</strong>, que erode por velocidade. Internos especiais,
  materiais duros e mudança do ponto de queda de pressão ajudam.
</p>

<Figura legenda="Se a pressão na vena contracta cai abaixo da pressão de vapor e depois se recupera, as bolhas implodem junto às paredes.">
  <div class="fig-anim"><FiguraCavitacao /></div>
</Figura>

<Destaque tipo="dica" titulo="Regra prática">
  <p>
    Uma válvula bem dimensionada trabalha entre cerca de 20% e 80% de abertura nas vazões normais. Válvula superdimensionada
    controla tudo nos primeiros 10% do curso, onde a precisão é ruim e a sede sofre erosão.
  </p>
</Destaque>
