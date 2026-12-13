<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraRadar from '../pratica/FiguraRadar.svelte'
</script>

<p>
  Medidores por <strong>tempo de trânsito</strong> enviam um pulso para a superfície do líquido e medem quanto ele
  demora para voltar. A distância é metade do caminho percorrido; o nível é a altura de referência menos essa
  distância. Não dependem da densidade do produto.
</p>

<Figura legenda="O pulso vai até a superfície e volta. Quanto maior o tempo, mais baixo está o nível.">
  <div class="fig"><FiguraRadar /></div>
</Figura>

<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Tecnologia</th><th>Como funciona</th><th>Pontos fortes</th><th>Limitações</th></tr></thead>
    <tbody>
      <tr><td><strong>Radar livre</strong></td><td>Micro-ondas pela antena, sem contato com o produto.</td><td>Tanques grandes, produtos sujos ou agressivos, medição de tancagem (há versões para custódia).</td><td>Espuma, internos do vaso e bocais estreitos geram ecos falsos.</td></tr>
      <tr><td><strong>Radar de onda guiada</strong></td><td>O pulso viaja por uma haste ou cabo até o produto.</td><td>Vasos pequenos, espuma, vapor, baixa constante dielétrica; mede interface.</td><td>Contato com o produto; incrustação na haste.</td></tr>
      <tr><td><strong>Ultrassom</strong></td><td>Pulso sonoro sem contato.</td><td>Barato; água, efluentes, canais abertos.</td><td>Velocidade do som muda com gás e temperatura; vapor e espuma atrapalham. Pouco usado em vasos de processo.</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="dica" titulo="Constante dielétrica">
  <p>
    O radar "enxerga" a superfície porque o líquido reflete a micro-onda. Água reflete muito (constante dielétrica
    alta); hidrocarbonetos leves e GLP refletem pouco. Para produtos de baixa constante dielétrica, prefira radar
    guiado ou antenas maiores e confira a especificação do fabricante.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 360px; }
</style>
