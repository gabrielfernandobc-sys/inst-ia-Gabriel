<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraDensidadeSelante from '../figuras/FiguraDensidadeSelante.svelte'
  import FiguraSelagemPotes from '../figuras/FiguraSelagemPotes.svelte'
  import { erroPerdaSelante, GLICERINA_AGUA } from '../selagem'

  const f = (x: number, casas = 1) =>
    x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−')
  const exemploErro = erroPerdaSelante(1.26, 0.76, 300, 'alta')
  const exemploPct = (exemploErro / 2500) * 100
</script>

<p>
  O transmissor de ΔP compara duas pressões que chegam por linhas de impulso. O que fica dentro dessas linhas soma uma
  coluna a cada lado do sensor. Se as duas colunas forem iguais e conhecidas, elas se anulam (vazão) ou entram no
  cálculo do zero (nível). <strong>Selar</strong> é encher as linhas com um líquido escolhido, separado do processo
  num <strong>pote</strong> ou <strong>tê de selagem</strong> junto à tomada, quando o próprio processo não pode ficar
  ali.
</p>

<Destaque tipo="norma" titulo="A regra está na N-1882 rev. F">
  <p>
    A revisão F da N-1882 (nov/2023) trouxe o <strong>Anexo E</strong>: uma tabela com o fluido de selagem para cada
    fluido de processo e cada tipo de medição (pressão, vazão e ΔP, nível). O corpo da norma completa a tabela:
  </p>
  <ul>
    <li><strong>14.6.7:</strong> em vazão de líquido viscoso, com ponto de fluidez acima do ambiente, de vapor d’água e nos serviços do Anexo E, as linhas são seladas com fluido compatível.</li>
    <li><strong>14.6.6 e nota 1 do Anexo E:</strong> em gás e vapor, o transmissor acima das tomadas é a montagem preferencial e dispensa a selagem.</li>
    <li><strong>14.7.8:</strong> em nível por ΔP, a posição do transmissor e o fluido de selagem vão para a documentação, para o ajuste de supressão e elevação do zero.</li>
  </ul>
  <p>Os resumos desta lição são nossos. Na hora de especificar, consulte o Anexo E da revisão que o projeto aplica.</p>
</Destaque>

<h3>Quando o processo não pode ficar na linha</h3>
<ul>
  <li><strong>Endurece ou fica viscoso</strong> parado no tubo fino e frio: pesados, produtos com parafina.</li>
  <li><strong>Instável:</strong> tem leves dissolvidos que vaporizam na linha, e as colunas deixam de ser iguais.</li>
  <li><strong>Gás com condensado</strong> e o transmissor abaixo das tomadas: o líquido formaria colunas diferentes.</li>
  <li><strong>Vapor d’água:</strong> o condensado protege o sensor da temperatura.</li>
  <li><strong>Frio abaixo de 0 °C:</strong> água e glicerina não servem.</li>
</ul>

<h3>O Anexo E em resumo, por família de fluido</h3>
<div class="tabela-rolagem">
  <table class="tabela familias">
    <thead><tr><th>Fluido de processo</th><th>Pressão e vazão</th><th>Nível</th><th>Cuidados (notas)</th></tr></thead>
    <tbody>
      <tr class="grupo"><td colspan="4">Gás e vapor</td></tr>
      <tr><td>Ar, nitrogênio, hidrogênio, gás combustível, gás ácido, gás para tocha, vapores de hidrocarboneto</td><td>Transmissor acima, sem selagem. Se tiver de ir abaixo: <strong>glicerina</strong></td><td>Não se aplica</td><td>Gás ácido e de tocha: aquecer as tomadas se puder formar sólidos</td></tr>
      <tr><td>Gás natural</td><td>Acima, sem selagem. Abaixo: <strong>glicerina ou óleo para temperatura negativa</strong></td><td>Não se aplica</td><td></td></tr>
      <tr><td>Vapores de hidrocarboneto com água</td><td>Acima, sem selagem. Abaixo: <strong>água</strong></td><td>Não se aplica</td><td></td></tr>
      <tr><td>Vapor d’água</td><td><strong>Água</strong></td><td>Não se aplica</td><td>Sifão ou serpentina em pressão (9.3.3.2)</td></tr>
      <tr class="grupo"><td colspan="4">Água e soluções</td></tr>
      <tr><td>Água, salmoura</td><td><strong>Próprio fluido</strong></td><td><strong>Próprio fluido</strong></td><td>Água com sólidos: purga. Salmoura que forma sólidos: aquecer</td></tr>
      <tr><td>Água ácida, condensado ácido</td><td><strong>Água</strong></td><td><strong>Água</strong></td><td></td></tr>
      <tr><td>Soda</td><td>Pressão: <strong>sem selagem</strong>. Vazão: <strong>água</strong></td><td><strong>Água</strong></td><td></td></tr>
      <tr><td>Aminas (DEA, MEA)</td><td><strong>Próprio fluido</strong></td><td><strong>Glicerina</strong>, mas o diafragma remoto é preferível</td><td></td></tr>
      <tr class="grupo"><td colspan="4">Hidrocarbonetos e óleos</td></tr>
      <tr><td>GLP, propano, butano (sem água)</td><td><strong>Próprio fluido</strong></td><td><strong>Água</strong></td><td></td></tr>
      <tr><td>Nafta estável, condensado de hidrocarboneto, querosene, diesel estável</td><td><strong>Próprio fluido</strong></td><td><strong>Glicerina</strong></td><td></td></tr>
      <tr><td>Nafta leve instável</td><td><strong>Água</strong></td><td><strong>Água</strong></td><td></td></tr>
      <tr><td>Nafta média e pesada instável, diesel instável</td><td><strong>Glicerina</strong></td><td><strong>Glicerina</strong></td><td></td></tr>
      <tr><td>Gasóleo, óleo combustível, de lavagem, decantado, de reciclo, pesados sem água</td><td><strong>Glicerina</strong></td><td><strong>Glicerina</strong></td><td rowspan="2">Sólidos: purga. Parafina ou ponto de fluidez acima do ambiente: aquecer. Fundo de torre muito quente: sem diafragma remoto</td></tr>
      <tr><td>Hidrocarboneto com água, petróleo</td><td><strong>Água</strong></td><td><strong>Água</strong></td></tr>
      <tr><td>Hidrocarboneto abaixo de 0 °C</td><td><strong>Óleo para temperatura negativa</strong></td><td><strong>Óleo para temperatura negativa</strong></td><td></td></tr>
      <tr><td>Óleos de comando, lubrificação e selagem</td><td><strong>Próprio fluido</strong></td><td><strong>Próprio fluido</strong></td><td></td></tr>
      <tr><td>Enxofre líquido</td><td>Pressão: <strong>sem selagem</strong>. Vazão: não prevista</td><td><strong>Sem selagem</strong></td><td>Abaixo da superfície: purga com N₂. Acima: aquecer</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="dica" titulo="Padrões para guardar">
  <ul>
    <li><strong>Gás:</strong> transmissor acima é a regra. Selante só quando não houver como.</li>
    <li><strong>Tem água</strong> (no líquido ou no vapor)? O selante é água.</li>
    <li><strong>Estável e sem água:</strong> em pressão e vazão vai o próprio fluido; em nível, a perna molhada recebe água (GLP) ou glicerina (nafta estável, querosene, diesel).</li>
    <li><strong>Instável ou pesado:</strong> glicerina. A exceção é a nafta leve instável, que vai com água.</li>
    <li><strong>Frio:</strong> óleo para temperatura negativa.</li>
  </ul>
</Destaque>

<h3>A densidade decide de que lado fica o transmissor</h3>
<p>
  O selante tem que ficar preso entre a interface e o transmissor. Mais <strong>pesado</strong> que o processo, o
  transmissor vai <strong>abaixo</strong> do tê: é o caso da glicerina (1,26) e da água sob hidrocarbonetos. Se um
  selante fosse mais leve que o processo, o transmissor iria acima, senão o selante escaparia para o processo.
</p>

<Figura legenda="Selante mais pesado que o processo: transmissor abaixo. Mais leve: transmissor acima. As gotas de processo voltam sozinhas para a linha.">
  <div class="fig-anim"><FiguraDensidadeSelante /></div>
</Figura>

<h3>Como usar o Anexo E, passo a passo</h3>
<ol class="passos">
  <li><strong>Ache a linha do fluido</strong> de processo. Se ele não estiver lá (cloro, oxigênio, um ácido), use os critérios gerais do fim desta lição.</li>
  <li><strong>Escolha a coluna</strong> do tipo de medição: pressão, vazão e ΔP, ou nível.</li>
  <li><strong>Leia as notas</strong> da célula: aquecimento das tomadas, purga, diafragma remoto, montagem acima.</li>
  <li><strong>Defina o arranjo:</strong> posição do transmissor pela densidade, pote ou tê de selagem, sifão no vapor.</li>
  <li><strong>Documente</strong> a posição e o selante (14.7.8) e identifique o selante no campo.</li>
</ol>
<p class="chamada">
  <a class="botao" href="#/modulo/pressao/pratica/assistente-selagem">Testar no assistente de selagem →</a>
</p>

<h3>Selo diafragma remoto: quando entra e quando sai</h3>
<ul>
  <li><strong>Entra</strong> (9.3.3.3 e 9.5.4.4) em produto corrosivo ao sensor, tóxico, viscoso, que solidifica, com sólidos ou incrustante, em temperatura muito alta ou criogênica, quando a selagem comum é difícil de manter e em nível de amina (nota 3 do Anexo E).</li>
  <li><strong>Sai</strong> (9.3.3.5 e 9.5.4.5) em vazão e em ΔP pequeno, tipicamente abaixo de 300 mmH₂O, e em fundo de torre muito quente (nota 5).</li>
  <li><strong>Vácuo</strong> (9.3.3.6): o selo remoto serve, com o transmissor abaixo da tomada.</li>
  <li><strong>Montagem</strong> (9.3.3.4 e 9.5.4.6): conjunto flangeado montado pelo fabricante, capilares curtos, iguais e protegidos, diafragma de 3" no mínimo, enchimento compatível com a temperatura.</li>
</ul>

<h3>Quando o selante se perde</h3>
<p>
  Um dreno passando, um vazamento no manifold ou uma purga mal feita trocam parte do selante pelo processo. A perna
  fica mais leve e o transmissor passa a ler errado, sem nenhum alarme.
</p>

<Figura legenda="Perna de alta perde glicerina pelo dreno: a coluna fica mais leve, o FT lê menos que o ΔP real até a reposição pelo tê.">
  <div class="fig-anim"><FiguraSelagemPotes /></div>
</Figura>

<p>
  <strong>Exemplo:</strong> FT de vazão de nafta pesada instável (0,76), selado com glicerina (1,26), faixa de 0 a
  2.500 mmH₂O. A perna de alta perde 300 mm de selante. Ela fica (1,26 − 0,76) × 300 =
  {f(Math.abs(exemploErro), 0)} mmH₂O mais leve: o ΔP lido cai {f(Math.abs(exemploPct))}% da faixa. Na baixa, o mesmo
  vazamento faria o ΔP subir. Em vazão o erro ainda passa pela raiz quadrada.
</p>

<Destaque tipo="atencao" titulo="Faixas pequenas sofrem mais">
  <p>
    Em nível com faixa abaixo de 300 mmH₂O, poucos centímetros de selante perdido viram um erro enorme. A N-1882
    (9.5.4.2) pede evitar o ΔP nesses casos e avaliar o erro por perda do selante.
  </p>
</Destaque>

<h3>Glicerina pura ou com água?</h3>
<p>
  O Anexo E diz só "glicerina". A glicerina pura (1,26) funde perto de 18 °C e tende a ficar super-resfriada, mas fica
  muito viscosa no frio. Misturada com água, ela congela mais baixo, até perto de 67%, e fica menos densa. A
  concentração vem da especificação do projeto; a densidade escolhida entra no cálculo do zero em nível.
</p>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Glicerina (% massa)</th><th>Congela perto de</th><th>Densidade a 15,6 °C</th></tr></thead>
    <tbody>
      {#each GLICERINA_AGUA as g (g.pct)}
        <tr>
          <td>{g.pct === 100 ? '100% (pura)' : `${f(g.pct, g.pct % 1 ? 1 : 0)}%`}</td>
          <td>{f(g.congela)} °C</td>
          <td>{f(g.densidade, 3)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="fonte">Valores aproximados de tabelas de propriedades da glicerina. Confira a ficha do fornecedor.</p>

<h3>Fora do Anexo E</h3>
<p>
  Para produtos que a tabela não lista, valem os critérios gerais: fluido corrosivo, viscoso, que solidifica ou com
  sólidos pede tê de selagem ou selo remoto (9.3.3.3), lembrando que o selo remoto deve ser evitado em vazão. Cloro e
  oxigênio reagem com glicerina e óleos: a prática é um fluido fluorado inerte, com limpeza para oxigênio. A
  instalação segue a N-2791, a API RP 551 e o fabricante, e em conflito vale a N-1882 (14.1).
</p>

<Destaque tipo="campo">
  <ul>
    <li>O selante deve estar na folha de dados e numa plaqueta junto ao transmissor. Nunca misture selantes diferentes.</li>
    <li>Reponha pelo tê de enchimento com o transmissor isolado no manifold e purgue o ar pelo vent. Depois de drenar para manutenção, complete as duas pernas.</li>
    <li>Em vazão, potes ou tês das duas pernas na mesma elevação: colunas iguais se anulam.</li>
    <li>Sinais de perda: zero que desliza devagar, diferença entre transmissores redundantes, mancha ou gotejamento no dreno.</li>
  </ul>
</Destaque>

<style>
  .passos li {
    margin: 0.35rem 0;
  }
  .chamada {
    margin: 1rem 0 1.5rem;
  }
  .familias td:first-child {
    min-width: 11rem;
  }
  .familias tr.grupo td {
    background: var(--superficie-2);
    color: var(--texto-2);
    font-weight: 650;
    font-size: 0.82rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .fonte {
    font-size: 0.85rem;
    color: var(--texto-2);
  }
</style>
