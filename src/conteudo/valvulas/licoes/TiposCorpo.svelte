<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCorpos from '../figuras/FiguraCorpos.svelte'
</script>

<p>
  A válvula de controle é o elemento final da maioria das malhas: é ela que transforma o sinal do controlador em
  mudança de vazão. Uma malha bem sintonizada com uma válvula ruim continua sendo uma malha ruim.
</p>

<h3>Partes principais</h3>
<ul>
  <li><strong>Corpo:</strong> a parte que contém a pressão e se liga à tubulação (flanges, classe de pressão, material).</li>
  <li><strong>Interno (trim):</strong> obturador, sede e gaiola. Define a característica de vazão e a capacidade (Cv).</li>
  <li><strong>Castelo e gaxeta:</strong> vedam a haste. Gaxeta apertada demais aumenta o atrito; frouxa demais vaza para a atmosfera.</li>
  <li><strong>Atuador e acessórios:</strong> movem a haste (próxima lição).</li>
</ul>

<h3>Tipos de corpo</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Tipo</th><th>Movimento</th><th>Pontos fortes</th><th>Cuidados</th></tr></thead>
    <tbody>
      <tr><td>Globo (sede simples, gaiola)</td><td>Linear</td><td>Controle preciso, grande variedade de internos, internos anticavitação e de baixo ruído.</td><td>Mais cara e pesada em diâmetros grandes; maior perda de carga.</td></tr>
      <tr><td>Borboleta (inclusive alta performance, excêntrica)</td><td>Rotativo, 1/4 de volta</td><td>Leve e barata em diâmetros grandes; muita capacidade.</td><td>Controle ruim perto do fechamento; torque alto com ΔP alto.</td></tr>
      <tr><td>Esfera e segmento esférico (V-ball)</td><td>Rotativo</td><td>Alta capacidade, boa para fluidos com sólidos e fibras.</td><td>Esfera plena serve mais para bloqueio; para controle, use segmento em V.</td></tr>
      <tr><td>Rotativa de obturador excêntrico</td><td>Rotativo</td><td>Boa faixa de controle, robusta para fluidos sujos.</td><td>Escolha de material conforme erosão.</td></tr>
    </tbody>
  </table>
</div>
<p>Válvulas gaveta e macho são de bloqueio (abre ou fecha), não de controle.</p>

<Figura legenda="Na globo, o obturador sobe e desce; na borboleta, o disco gira até 90°. Repare como a borboleta já deixa passar muito no começo do curso.">
  <div class="fig-anim"><FiguraCorpos /></div>
</Figura>

<h3>Classes de vazamento na sede</h3>
<p>
  A norma ANSI/FCI 70-2 (equivalente à IEC 60534-4) define quanto a válvula pode deixar passar quando fechada. As mais
  vistas: <strong>Classe IV</strong> (vedação metal-metal, comum em controle), <strong>Classe V</strong> (vedação mais
  apertada) e <strong>Classe VI</strong> (vedação macia, praticamente estanque, medida em bolhas por minuto).
</p>

<Destaque tipo="atencao" titulo="Válvula de controle não é bloqueio">
  <p>
    Mesmo fechada, uma válvula de controle Classe IV deixa passar um pouco. Para liberar equipamento para manutenção,
    use os bloqueios previstos (e raquetes, conforme o procedimento), nunca só a válvula de controle.
  </p>
</Destaque>
