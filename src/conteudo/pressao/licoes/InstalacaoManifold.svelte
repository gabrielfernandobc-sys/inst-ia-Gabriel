<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraTomadaFluidos from '../figuras/FiguraTomadaFluidos.svelte'
</script>

<p>
  Boa parte dos problemas de medição de pressão nasce na instalação: posição da tomada, linha de impulso e manifold.
  A regra geral é simples: <strong>a linha de impulso deve conter só a fase que se quer medir</strong>.
</p>

<h3>Onde colocar a tomada e o transmissor</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Fluido</th><th>Tomada</th><th>Transmissor</th><th>Por quê</th></tr></thead>
    <tbody>
      <tr><td>Gás</td><td>Na parte de cima da tubulação</td><td>Acima da tomada</td><td>Líquido condensado escorre de volta para o processo.</td></tr>
      <tr><td>Líquido</td><td>Na lateral (evitar o fundo, onde há sujeira, e o topo, onde há gás)</td><td>Abaixo da tomada</td><td>Bolhas de gás sobem de volta para o processo.</td></tr>
      <tr><td>Vapor</td><td>Na lateral</td><td>Abaixo, com sifão ou pote de condensado</td><td>A coluna de condensado protege o sensor da temperatura.</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="A linha de impulso deve ter só a fase medida: o condensado e as bolhas voltam sozinhos para o processo.">
  <div class="fig-anim"><FiguraTomadaFluidos /></div>
</Figura>

<h3>Manifolds</h3>
<ul>
  <li><strong>2 vias:</strong> bloqueio e dreno/teste, para transmissores de pressão manométrica.</li>
  <li><strong>3 vias:</strong> bloqueio de alta, bloqueio de baixa e equalização, para pressão diferencial.</li>
  <li><strong>5 vias:</strong> o de 3 vias mais duas válvulas de teste/dreno, uma em cada lado.</li>
</ul>

<h3>Sequência no manifold de 3 vias</h3>
<p><strong>Colocar em operação</strong> (partindo de tudo fechado):</p>
<ol>
  <li>Abrir a equalizadora.</li>
  <li>Abrir o bloqueio de alta: os dois lados do sensor recebem a mesma pressão.</li>
  <li>Fechar a equalizadora.</li>
  <li>Abrir o bloqueio de baixa.</li>
</ol>
<p><strong>Conferir o zero</strong> com o processo em operação: fechar o bloqueio de baixa, abrir a equalizadora, ler o zero; depois fechar a equalizadora e reabrir a baixa.</p>

<Destaque tipo="atencao" titulo="Nunca com tudo aberto">
  <p>
    Equalizadora aberta com os dois bloqueios abertos cria um atalho entre alta e baixa. Em medição de vazão, o fluido
    passa pelo manifold, a leitura cai para zero e, em perna molhada ou com condensado, as linhas podem se esvaziar.
    A prática "Manifold de 3 vias" deixa você testar cada sequência.
  </p>
</Destaque>

<h3>Pulsação e vibração</h3>
<p>
  Na descarga de bombas e compressores alternativos, use amortecedores de pulsação (snubbers) ou o amortecimento
  (damping) do transmissor, e suporte o instrumento fora da tubulação que vibra.
</p>
