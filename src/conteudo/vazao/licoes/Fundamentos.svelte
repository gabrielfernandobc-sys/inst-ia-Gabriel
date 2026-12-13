<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPerfil from '../pratica/FiguraPerfil.svelte'
</script>

<p>
  Vazão é a quantidade de fluido que passa por uma seção da tubulação por unidade de tempo. Numa refinaria ela está
  em todo lugar: carga das unidades, refluxo das torres, gás combustível, vapor, produtos para tancagem.
</p>

<h3>Volumétrica ou mássica?</h3>
<ul>
  <li><strong>Vazão volumétrica</strong> (m³/h): volume por tempo. Muda com temperatura e pressão, principalmente em gases.</li>
  <li><strong>Vazão mássica</strong> (kg/h, t/d): massa por tempo. É o que importa para balanço de massa e reação. Mássica = volumétrica × densidade.</li>
  <li>Em gases se usa muito a vazão nas <strong>condições de referência</strong> (Nm³/h ou m³/h a 20 °C e 1 atm), que é na prática uma medida de massa.</li>
</ul>

<h3>Perfil de velocidade e número de Reynolds</h3>
<p>
  O fluido não anda com a mesma velocidade em toda a seção: é mais rápido no centro e quase parado junto à parede.
  O formato desse perfil depende do <strong>número de Reynolds</strong> (Re = ρ·v·D/μ):
</p>
<Figura legenda="Perfil laminar (parabólico) e turbulento (achatado). A maioria dos medidores é calibrada para o turbulento.">
  <div class="fig"><FiguraPerfil /></div>
</Figura>
<ul>
  <li><strong>Laminar</strong> (Re abaixo de ~2.000): camadas deslizam umas sobre as outras; comum em óleos muito viscosos.</li>
  <li><strong>Turbulento</strong> (Re acima de ~4.000): mistura intensa, perfil mais achatado. É o caso da maioria das linhas de processo.</li>
</ul>

<Destaque tipo="campo">
  <p>
    Curvas, válvulas e reduções deformam o perfil e criam redemoinhos. Por isso os medidores pedem
    <strong>trechos retos</strong> antes e depois. Medidor instalado logo após duas curvas em planos diferentes é
    receita de erro.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 520px; }
</style>
