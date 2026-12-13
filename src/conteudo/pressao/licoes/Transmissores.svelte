<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraBourdon from '../figuras/FiguraBourdon.svelte'
</script>

<p>
  No campo convivem dois tipos de instrumento: o <strong>manômetro</strong>, indicação local sem energia, e o
  <strong>transmissor</strong>, que converte a pressão em sinal (4–20 mA, HART, fieldbus) para o SDCD ou para o SIS.
</p>

<h3>Manômetros</h3>
<ul>
  <li><strong>Tubo de Bourdon:</strong> um tubo curvo e achatado tende a se endireitar com a pressão e move o ponteiro. É o mais comum.</li>
  <li><strong>Diafragma e fole:</strong> para pressões baixas ou fluidos que exigem isolamento.</li>
  <li><strong>Com glicerina:</strong> amortece vibração e pulsação (descarga de bombas e compressores alternativos).</li>
  <li>Escolha a faixa para operar perto do meio da escala; trabalhar sempre no fim da escala cansa o Bourdon.</li>
</ul>

<Figura legenda="No Bourdon, a pressão tende a endireitar o tubo curvo; a ponta puxa o mecanismo e move o ponteiro.">
  <div class="fig-anim"><FiguraBourdon /></div>
</Figura>

<h3>Sensores dos transmissores</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Sensor</th><th>Como funciona</th><th>Onde aparece</th></tr></thead>
    <tbody>
      <tr><td>Capacitivo</td><td>A pressão desloca um diafragma entre duas placas e muda a capacitância.</td><td>Muito comum em transmissores de pressão diferencial.</td></tr>
      <tr><td>Piezorresistivo (strain gauge de silício)</td><td>A deformação do silício muda a resistência elétrica.</td><td>Transmissores de pressão manométrica e absoluta.</td></tr>
      <tr><td>Silício ressonante</td><td>A pressão muda a frequência de vibração de um elemento.</td><td>Transmissores de alta exatidão.</td></tr>
    </tbody>
  </table>
</div>
<p>
  Um mesmo modelo de transmissor existe em versões de pressão manométrica (<Tag>PT</Tag>), absoluta e diferencial
  (<Tag>PDT</Tag>, também usado como <Tag>LT</Tag> e <Tag>FT</Tag>). O código de faixa define o limite do sensor; a faixa
  calibrada (LRV a URV) fica dentro dele.
</p>

<h3>Selos diafragma e capilares</h3>
<p>
  Quando o fluido é corrosivo, viscoso, sujo, muito quente ou pode solidificar, um <strong>selo diafragma</strong>
  isola o transmissor. Um óleo de enchimento transmite a pressão por um capilar até o sensor.
</p>
<ul>
  <li>O óleo dilata com a temperatura: capilares longos expostos ao sol mudam a leitura ao longo do dia.</li>
  <li>A coluna de óleo no capilar soma uma pressão fixa que precisa entrar na calibração.</li>
  <li>Selos deixam a resposta mais lenta, principalmente com capilar longo e temperatura baixa.</li>
</ul>

<Destaque tipo="campo" titulo="No campo">
  <p>
    Capilar dobrado ou amassado vaza o óleo de enchimento e o transmissor "trava". Proteja o capilar na montagem
    e nunca use o capilar como alça para levantar o instrumento.
  </p>
</Destaque>

<h3>Comunicação HART</h3>
<p>
  Sobre o 4–20 mA, o HART sobrepõe um sinal digital que permite ler a PV, ver diagnósticos e ajustar a faixa com um
  comunicador ou pelo sistema de gestão de ativos, sem interromper a malha.
</p>
