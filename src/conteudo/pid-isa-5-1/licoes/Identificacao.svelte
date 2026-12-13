<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import ExplicadorTag from '../../../components/isa/ExplicadorTag.svelte'
  import FiguraTagAnimada from '../figuras/FiguraTagAnimada.svelte'
</script>

<p>
  Num P&amp;ID (diagrama de tubulação e instrumentação), cada instrumento recebe um <strong>tag</strong>: um código
  curto que diz <em>o que</em> ele mede, <em>o que</em> ele faz com essa medição e <em>a qual malha</em> pertence. A
  ISA 5.1 é a norma que organiza esse código, e a maioria das refinarias brasileiras segue a mesma lógica, com
  ajustes definidos na folha de simbologia de cada projeto.
</p>

<h3>As três partes de um tag</h3>
<p>Pegue o tag <Tag>FIC-101</Tag> como exemplo:</p>
<ol>
  <li><strong>Primeira letra: a variável.</strong> <Tag>F</Tag> é vazão. É sempre a grandeza que está sendo medida ou que dispara a ação, e não o que o instrumento manipula.</li>
  <li><strong>Letras seguintes: as funções.</strong> <Tag>I</Tag> indica e <Tag>C</Tag> controla. A ordem habitual é: indicação/registro primeiro, depois controle, transmissão, chave, alarme.</li>
  <li><strong>Número: a malha.</strong> <Tag>101</Tag> agrupa tudo o que trabalha junto. O transmissor <Tag>FT-101</Tag>, o controlador <Tag>FIC-101</Tag> e a válvula <Tag>FV-101</Tag> formam a mesma malha.</li>
</ol>

<Destaque tipo="atencao" titulo="Erro comum">
  <p>
    A válvula que controla a temperatura de um forno manipulando gás combustível é uma <Tag>TV</Tag>, não uma
    <Tag>FV</Tag>. A primeira letra segue a variável da <strong>malha</strong> (temperatura), mesmo que a válvula
    mexa numa vazão. Se essa válvula recebesse o sinal de um controlador de vazão, aí sim ela seria <Tag>FV</Tag>.
  </p>
</Destaque>

<Figura legenda="Cada letra tem uma posição e um significado: primeiro a variável medida, depois as funções, por fim o número da malha.">
  <div class="fig-anim"><FiguraTagAnimada /></div>
</Figura>

<h3>Modificadores</h3>
<p>
  Algumas letras, logo depois da primeira, mudam o sentido da variável. As mais vistas em refinaria são o
  <Tag>D</Tag> de diferencial (<Tag>PDT</Tag> mede a diferença de pressão entre dois pontos, como numa torre ou num
  filtro), o <Tag>Q</Tag> de totalização (<Tag>FQI</Tag> soma a vazão ao longo do tempo, típico de medição para
  transferência de produto) e o <Tag>S</Tag> de segurança (<Tag>PSV</Tag>, a válvula de segurança e alívio).
</p>
<p>
  Nas funções de alarme e chave, as letras <Tag>H</Tag> e <Tag>L</Tag> indicam o limite: <Tag>LAH</Tag> é alarme de
  nível alto, <Tag>LALL</Tag> é alarme de nível muito baixo, <Tag>TSHH</Tag> é chave de temperatura muito alta.
</p>

<Figura legenda="Experimente: cada cor é um papel diferente dentro do tag.">
  <ExplicadorTag />
</Figura>

<h3>Letras mais usadas numa unidade de refino</h3>
<table>
  <thead>
    <tr><th>Primeira letra</th><th>Variável</th><th>Exemplos no campo</th></tr>
  </thead>
  <tbody>
    <tr><td><Tag>F</Tag></td><td>Vazão</td><td>Carga do forno, retiradas laterais, refluxo</td></tr>
    <tr><td><Tag>L</Tag></td><td>Nível</td><td>Fundo de torre, vaso de topo, tambor de gás combustível</td></tr>
    <tr><td><Tag>P</Tag></td><td>Pressão</td><td>Topo da torre, descarga de bombas, header de vapor</td></tr>
    <tr><td><Tag>T</Tag></td><td>Temperatura</td><td>Saída do forno, topo da torre, pratos de retirada</td></tr>
    <tr><td><Tag>A</Tag></td><td>Análise</td><td>O₂ nos gases do forno, H₂S, ponto de fulgor, cromatógrafos</td></tr>
  </tbody>
</table>

<table>
  <thead>
    <tr><th>Função</th><th>Significado</th><th>Exemplo</th></tr>
  </thead>
  <tbody>
    <tr><td><Tag>E</Tag></td><td>Elemento primário (o sensor)</td><td><Tag>FE</Tag> placa de orifício, <Tag>TE</Tag> termopar</td></tr>
    <tr><td><Tag>T</Tag></td><td>Transmissor</td><td><Tag>LT</Tag> transmissor de nível</td></tr>
    <tr><td><Tag>I</Tag></td><td>Indicação</td><td><Tag>PI</Tag> manômetro</td></tr>
    <tr><td><Tag>C</Tag></td><td>Controle</td><td><Tag>TIC</Tag> controlador de temperatura</td></tr>
    <tr><td><Tag>V</Tag></td><td>Válvula / elemento final</td><td><Tag>LV</Tag> válvula de nível</td></tr>
    <tr><td><Tag>S</Tag></td><td>Chave</td><td><Tag>LSHH</Tag> chave de nível muito alto</td></tr>
    <tr><td><Tag>A</Tag></td><td>Alarme</td><td><Tag>PAL</Tag> alarme de pressão baixa</td></tr>
    <tr><td><Tag>Y</Tag></td><td>Relé, conversor, cálculo</td><td><Tag>FY</Tag> conversor I/P da válvula</td></tr>
  </tbody>
</table>

<Destaque tipo="campo">
  <p>
    Nem sempre o tag no campo é idêntico ao do P&amp;ID: muitas refinarias acrescentam um prefixo de área ou unidade,
    como <Tag>U-21-FIC-101</Tag>. As letras e o número continuam valendo do mesmo jeito. Na dúvida, a folha de
    legenda (simbologia) do projeto é a referência.
  </p>
</Destaque>

<Destaque tipo="norma">
  <p>
    A ISA 5.1 define o significado das letras e deixa algumas como "livre escolha do usuário" (por exemplo C, D, G, M,
    N e O na primeira posição). Quando o projeto usa uma delas, o significado precisa estar declarado na legenda.
    Este app resume a lógica da norma com palavras próprias; para projeto e auditoria, consulte a edição vigente da
    norma e o padrão da sua empresa.
  </p>
</Destaque>
