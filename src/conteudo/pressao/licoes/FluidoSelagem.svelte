<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraDensidadeSelante from '../figuras/FiguraDensidadeSelante.svelte'
  import FiguraSelagemPotes from '../figuras/FiguraSelagemPotes.svelte'
  import { erroPerdaSelante, GLICERINA_AGUA, GLICERINA_PURA_FUSAO, NORMA } from '../selagem'

  const f = (x: number, casas = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−')
  const exemploErro = erroPerdaSelante(1.16, 0.7, 300, 'alta')
  const exemploPct = (exemploErro / 2500) * 100
  const itensNorma = [NORMA.b10314, NORMA.d9354, NORMA.d9356, NORMA.d9542, NORMA.b10610, NORMA.b1055, NORMA.d9544, NORMA.d131]
</script>

<p>
  O transmissor de ΔP compara duas pressões que chegam por linhas de impulso. O que fica dentro dessas linhas soma uma
  coluna a cada lado do sensor. Se as duas colunas forem iguais e conhecidas, elas se anulam (vazão) ou entram no
  cálculo do zero (nível). <strong>Selar</strong> é encher as linhas com um líquido escolhido, separado do processo por
  uma interface num <strong>pote</strong> ou <strong>tê de selagem</strong> junto à tomada, quando o próprio processo
  não pode ficar ali.
</p>

<h3>Quando o processo não pode ficar na linha</h3>
<ul>
  <li><strong>Congela ou endurece</strong> na temperatura ambiente, parado no tubo fino.</li>
  <li><strong>Corrosivo ou tóxico:</strong> atacaria o transmissor ou ficaria parado onde alguém abre um dreno.</li>
  <li><strong>Viscoso ou que solidifica:</strong> entope a linha e a leitura congela.</li>
  <li><strong>Muda de fase perto do instrumento:</strong> GLP, propano ou água quente vaporizam na linha e as colunas deixam de ser iguais.</li>
  <li><strong>Gás úmido</strong> sem espaço para o transmissor acima das tomadas: o condensado formaria colunas diferentes.</li>
  <li><strong>Vapor:</strong> aqui a selagem é o próprio condensado, que protege o sensor da temperatura.</li>
</ul>

<h3>As cinco saídas</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Selagem</th><th>Quando usar</th><th>Cuidados</th></tr></thead>
    <tbody>
      <tr>
        <td><strong>O próprio fluido</strong> (perna molhada)</td>
        <td>Líquido limpo, estável, que não ataca o instrumento, não congela e não vaporiza: diesel, querosene, água de resfriamento.</td>
        <td>Transmissor abaixo das tomadas e vent nos pontos altos para tirar o gás na partida.</td>
      </tr>
      <tr>
        <td><strong>Água</strong> (condensado)</td>
        <td>Vapor e água quente que pode vaporizar na linha.</td>
        <td>Congela a 0 °C: aquecer linhas e potes onde houver risco. Em vazão de vapor, potes de condensado, não tês.</td>
      </tr>
      <tr>
        <td><strong>Glicerina com água</strong> (50 a 60%)</td>
        <td>Hidrocarboneto leve que vaporiza (GLP, propano, butano), que congela, ou gás úmido de hidrocarboneto.</td>
        <td>Mais pesada que o processo: transmissor abaixo do tê. Dissolve-se em água, álcoois, glicóis e aminas.</td>
      </tr>
      <tr>
        <td><strong>Fluido específico</strong> (fluorado, silicone ou outro do projeto)</td>
        <td>Quando a glicerina reagiria ou se dissolveria: fluorado com cloro e oxigênio, silicone ou fluorado em soluções aquosas.</td>
        <td>Confirmar a compatibilidade química. A densidade em relação ao processo decide se o transmissor fica acima ou abaixo.</td>
      </tr>
      <tr>
        <td><strong>Selo diafragma</strong> (enchimento de fábrica)</td>
        <td>Viscoso, corrosivo ou tóxico em nível e pressão. Em vácuo, só em nível, quando a selagem comum não se mantém.</td>
        <td>Evitar em vazão e, fora desse caso de nível, em vácuo. Capilares iguais e protegidos do sol, enchimento para a menor pressão e a maior temperatura.</td>
      </tr>
    </tbody>
  </table>
</div>

<Destaque tipo="dica" titulo="E o glicol?">
  <p>
    Algumas plantas usam monoetilenoglicol com água no lugar da glicerina. A lógica é a mesma: mais pesado que o
    hidrocarboneto, não se mistura com ele e não congela, mas também se dissolve em água. Vale o selante que o projeto
    especificou.
  </p>
</Destaque>

<h3>A densidade decide de que lado fica o transmissor</h3>
<p>
  O selante tem que ficar preso entre a interface e o transmissor. Se ele é <strong>mais pesado</strong> que o processo,
  o transmissor vai <strong>abaixo</strong> do tê: o selante desce e se acomoda. Se é <strong>mais leve</strong>, o
  transmissor vai <strong>acima</strong>, senão o selante sobe e escapa para o processo.
</p>

<Figura legenda="Glicerina (1,13 a 1,16) sob hidrocarboneto (0,5 a 0,8): transmissor abaixo. Silicone (0,96) sobre solução ácida (1,3 a 1,8): transmissor acima.">
  <div class="fig-anim"><FiguraDensidadeSelante /></div>
</Figura>

<h3>Como decidir, passo a passo</h3>
<ol class="passos">
  <li><strong>É vapor?</strong> Selagem com condensado: potes de condensado na mesma elevação em vazão, sifão em pressão.</li>
  <li><strong>É gás?</strong> Gás seco não precisa de selagem: transmissor acima. Gás úmido também vai acima; se não houver como, tê de selagem com selante.</li>
  <li><strong>Viscoso ou solidifica?</strong> Selo diafragma em nível e pressão. Em vazão, reavalie o medidor (ultrassônico, Coriolis) ou use tê de selagem com aquecimento até o limite da selagem.</li>
  <li><strong>Oxidante forte</strong> (cloro, oxigênio)? Fluido fluorado, nunca glicerina, óleo ou silicone.</li>
  <li><strong>Corrosivo ou tóxico?</strong> Selo diafragma em nível e pressão. Em vazão, tê de selagem com selante compatível.</li>
  <li><strong>Congela, vaporiza na linha ou opera em vácuo?</strong> Hidrocarboneto: glicerina com água. Água quente: água fria. Outra solução aquosa: silicone, fluorado ou selo diafragma.</li>
  <li><strong>Nada disso?</strong> O próprio fluido. Selante a mais só traz risco de contaminação e de perda.</li>
</ol>
<p class="chamada">
  <a class="botao" href="#/modulo/pressao/pratica/assistente-selagem">Testar no assistente de selagem →</a>
</p>

<h3>Quando o selante se perde</h3>
<p>
  Um dreno passando, um vazamento no manifold ou uma purga mal feita trocam parte do selante pelo processo. A perna
  fica mais leve e o transmissor passa a ler errado, sem nenhum alarme.
</p>

<Figura legenda="Perna de alta perde glicerina pelo dreno: a coluna fica mais leve, o FT lê menos que o ΔP real até a reposição pelo tê.">
  <div class="fig-anim"><FiguraSelagemPotes /></div>
</Figura>

<p>
  <strong>Exemplo:</strong> FT de vazão de nafta (0,70), selado com glicerina 60% (1,16), faixa de 0 a 2.500 mmH₂O. A
  perna de alta perde 300 mm de selante. Ela fica (1,16 − 0,70) × 300 = {f(Math.abs(exemploErro), 0)} mmH₂O mais leve:
  o ΔP lido cai {f(Math.abs(exemploPct))}% da faixa. Na baixa, o mesmo vazamento faria o ΔP subir. Em vazão o erro ainda
  passa pela raiz quadrada.
</p>

<Destaque tipo="atencao" titulo="Faixas pequenas sofrem mais">
  <p>
    Em nível por ΔP com faixa pequena, poucos centímetros de selante perdido viram um erro enorme. Por isso a N-1882
    pede avaliar esse erro nas faixas abaixo de 300 mmH₂O, e o selo remoto também deve ser evitado nelas.
  </p>
</Destaque>

<h3>Quanta glicerina?</h3>
<p>
  O ponto de congelamento da mistura cai até perto de 67% de glicerina e depois volta a subir. Glicerina pura
  solidifica perto de {f(GLICERINA_PURA_FUSAO, 0)} °C: nunca use pura. Escolha a concentração com folga sobre a menor
  temperatura do local e anote a densidade, que entra no cálculo do zero em nível.
</p>
<div class="tabela-rolagem">
  <table class="tabela glicerina">
    <thead><tr><th>Glicerina (% massa)</th><th>Congela perto de</th><th>Densidade a 15,6 °C</th></tr></thead>
    <tbody>
      {#each GLICERINA_AGUA as g (g.pct)}
        <tr class:rec={g.pct === 50 || g.pct === 60}>
          <td>{f(g.pct, g.pct % 1 ? 1 : 0)}%{g.pct === 50 || g.pct === 60 ? ' (usual)' : ''}</td>
          <td>{f(g.congela)} °C</td>
          <td>{f(g.densidade, 3)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="fonte">Valores aproximados de tabelas de propriedades da glicerina. Confira a ficha do fornecedor.</p>

<Destaque tipo="norma" titulo="O que a Petrobras pede (N-1882)">
  <p>
    A N-1882 (Critérios para Elaboração de Projetos de Instrumentação) diz <strong>quando</strong> selar e
    <strong>como</strong> instalar. Ela não traz uma tabela de "glicerina, água, próprio fluido ou específico": o fluido
    sai dos critérios desta lição, e a instalação segue a API RP 551, como a própria norma manda. Resumo com nossas
    palavras:
  </p>
  <ul class="norma">
    {#each itensNorma as item (item)}<li>{item}</li>{/each}
  </ul>
  <p>
    A N-858 (montagem) põe os fluidos de selagem entre os produtos que passam por avaliação de SMS antes do uso.
    Conferimos a N-1882 nas revisões D (2011) e B (1999): confira a revisão citada no seu projeto.
  </p>
</Destaque>

<Destaque tipo="campo">
  <ul>
    <li>O selante deve estar na folha de dados e numa plaqueta junto ao transmissor. Nunca misture selantes diferentes.</li>
    <li>Reponha pelo tê de enchimento com o transmissor isolado no manifold e purgue o ar pelo vent. Depois de drenar para manutenção, complete as duas pernas.</li>
    <li>Sinais de perda: zero que desliza devagar, diferença entre transmissores redundantes, mancha ou gotejamento no dreno.</li>
    <li>Traço de vapor só até o limite da selagem: calor demais vaporiza o processo na linha e degrada o selante.</li>
  </ul>
</Destaque>

<style>
  .passos li {
    margin: 0.35rem 0;
  }
  .chamada {
    margin: 1rem 0 1.5rem;
  }
  .glicerina tr.rec td {
    background: color-mix(in srgb, #a78bfa 14%, transparent);
    font-weight: 600;
  }
  .fonte {
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  .norma li {
    margin: 0.3rem 0;
    font-size: 0.92rem;
  }
</style>
