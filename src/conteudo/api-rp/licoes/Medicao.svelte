<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraTomadas from '../pratica/FiguraTomadas.svelte'
</script>

<p>
  Grande parte dos problemas de medição não está no transmissor, e sim na <strong>instalação</strong>. A API RP 551
  reúne o que a experiência ensinou sobre como ligar o instrumento ao processo.
</p>

<h3>A regra de ouro das linhas de impulso</h3>
<p>
  A linha de impulso deve conter <strong>uma só fase</strong>: só líquido ou só gás. Bolha de gás presa numa linha
  de líquido, ou condensado acumulado numa linha de gás, cria uma coluna que soma ou subtrai pressão e a medição
  fica errada sem ninguém perceber.
</p>

<Figura legenda="Posição típica do transmissor em relação à tubulação para cada fluido.">
  <div class="fig"><FiguraTomadas /></div>
</Figura>

<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Fluido</th><th>Tomada na tubulação</th><th>Transmissor</th><th>Por quê</th></tr></thead>
    <tbody>
      <tr><td><strong>Líquido</strong></td><td>Na lateral (evita o fundo, onde há sujeira, e o topo, onde há gás)</td><td>Abaixo da tomada</td><td>Gás sobe e volta para o processo; a linha fica cheia de líquido.</td></tr>
      <tr><td><strong>Gás</strong></td><td>No topo ou na metade superior</td><td>Acima da tomada</td><td>Condensado escorre de volta para a tubulação.</td></tr>
      <tr><td><strong>Vapor d'água</strong></td><td>Na lateral, com potes de condensado no mesmo nível</td><td>Abaixo, com as pernas cheias de água</td><td>A água protege o transmissor da temperatura e as colunas ficam iguais.</td></tr>
    </tbody>
  </table>
</div>

<h3>Outros pontos que a prática recomenda</h3>
<ul>
  <li><strong>Inclinação contínua</strong> das linhas de impulso, sem "barrigas" onde bolhas ou líquido possam parar.</li>
  <li><strong>Manifold</strong> de 3 ou 5 vias para isolar, equalizar e drenar o transmissor de pressão diferencial.</li>
  <li><strong>Selos diafragma</strong> com capilar para fluidos viscosos, corrosivos, que solidificam ou muito quentes.</li>
  <li><strong>Aquecimento (traço de vapor ou elétrico)</strong> em linhas com produtos que congelam ou parafinam.</li>
  <li><strong>Poços termométricos</strong> dimensionados para a vibração causada pelo escoamento (frequência de desprendimento de vórtices).</li>
  <li><strong>Trechos retos</strong> antes e depois de medidores de vazão, conforme o tipo de medidor e os acidentes da linha.</li>
</ul>

<Destaque tipo="campo" titulo="Na prática de campo">
  <p>
    Medição de vazão de gás "pulando" e com desvio para cima? Desconfie de condensado na perna de alta. Antes de
    recalibrar o transmissor, drene as linhas de impulso pelo manifold e veja se a leitura volta.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 560px; }
</style>
