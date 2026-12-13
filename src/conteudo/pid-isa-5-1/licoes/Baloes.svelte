<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import FiguraSimbolo from '../../../components/isa/FiguraSimbolo.svelte'
  import FiguraOndeFica from '../figuras/FiguraOndeFica.svelte'
</script>

<p>
  O tag diz <em>o que</em> o instrumento é. O desenho em volta dele, o <strong>balão</strong>, diz <em>onde</em> ele fica
  e <em>que tipo de equipamento</em> executa a função. Com prática, você bate o olho no P&amp;ID e já sabe se aquele
  instrumento está no campo, numa tela do SDCD ou dentro da lógica de segurança.
</p>

<h3>A linha no meio do balão: localização</h3>
<Figura legenda="O mesmo tag em cinco localizações diferentes.">
  <FiguraSimbolo letras="PI" numero="201" local="campo" legenda="Campo: sem linha" />
  <FiguraSimbolo letras="PI" numero="201" local="central" legenda="Sala de controle, acessível" />
  <FiguraSimbolo letras="PI" numero="201" local="central-oculto" legenda="Sala de controle, sem acesso do operador" />
  <FiguraSimbolo letras="PI" numero="201" local="local" legenda="Painel local, acessível" />
  <FiguraSimbolo letras="PI" numero="201" local="local-oculto" legenda="Painel local, sem acesso" />
</Figura>
<ul>
  <li><strong>Sem linha:</strong> o instrumento está montado no campo, junto ao processo. É o caso dos transmissores, manômetros e termômetros locais.</li>
  <li><strong>Uma linha cheia:</strong> está na sala de controle central e o operador tem acesso (vê na tela ou no painel frontal).</li>
  <li><strong>Duas linhas cheias:</strong> está num painel local ou auxiliar, perto do equipamento (por exemplo, o painel de um compressor).</li>
  <li><strong>Linha tracejada:</strong> fica "atrás do painel", sem acesso normal do operador, como um cartão dentro do armário ou uma função interna.</li>
</ul>

<Figura legenda="O transmissor fica no campo (sem linha). O sinal chega ao SDCD e ao SIS, na sala de controle (linha cheia).">
  <div class="fig-anim"><FiguraOndeFica /></div>
</Figura>

<h3>A forma do balão: tipo de equipamento</h3>
<Figura legenda="Quatro formas, quatro tipos de equipamento.">
  <FiguraSimbolo letras="TI" numero="301" local="central" funcao="discreto" legenda="Círculo: instrumento dedicado" />
  <FiguraSimbolo letras="TIC" numero="301" local="central" funcao="compartilhado" legenda="Círculo no quadrado: SDCD" />
  <FiguraSimbolo letras="FY" numero="302" local="central" funcao="computador" legenda="Hexágono: função de computador" />
  <FiguraSimbolo letras="UZ" numero="303" local="central" funcao="logico" legenda="Losango no quadrado: lógica / CLP" />
</Figura>
<ul>
  <li><strong>Círculo:</strong> um instrumento físico dedicado àquela função, como um indicador de painel ou um controlador single-loop.</li>
  <li><strong>Círculo dentro de um quadrado:</strong> a função roda num sistema compartilhado, o SDCD. É o símbolo mais comum em refinaria moderna: quase todo controlador aparece assim.</li>
  <li><strong>Hexágono:</strong> função de computador, como um cálculo de vazão compensada ou um controle avançado (otimizador).</li>
  <li><strong>Losango dentro de um quadrado:</strong> lógica programável, como um CLP. Muitas empresas usam esse símbolo para as funções do sistema instrumentado de segurança (SIS), que precisa ser separado do SDCD.</li>
</ul>

<Destaque tipo="dica" titulo="Lendo de uma vez">
  <p>
    <Tag>TIC-301</Tag> num círculo dentro de quadrado com uma linha cheia significa: controlador de temperatura,
    configurado no SDCD, que o operador vê e opera pela tela da sala de controle.
  </p>
</Destaque>

<Destaque tipo="campo">
  <p>
    No SDCD, o controlador "existe" só como bloco de software. Quando um P&amp;ID mostra <Tag>LIC-107</Tag> no quadrado,
    não procure uma caixa no campo: no campo você vai achar o <Tag>LT-107</Tag> (transmissor) e a <Tag>LV-107</Tag>
    (válvula). O controle está na tela.
  </p>
</Destaque>
