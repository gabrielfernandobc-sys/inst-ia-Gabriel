<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraColunaGc from '../figuras/FiguraColunaGc.svelte'
</script>

<p>
  O <strong>cromatógrafo a gás de processo</strong> é o analisador mais versátil de uma refinaria: mede a composição
  de gás combustível, GLP, gás de refinaria, correntes de hidrogênio, e alimenta o controle e o cálculo de poder
  calorífico.
</p>

<h3>Como funciona</h3>
<ol>
  <li><strong>Injeção:</strong> uma válvula de amostragem injeta um volume pequeno e exato da amostra.</li>
  <li><strong>Separação:</strong> um <strong>gás de arraste</strong> (hélio, hidrogênio ou nitrogênio) leva a amostra por uma ou mais <strong>colunas</strong>. Cada componente interage de um jeito com o recheio da coluna e anda numa velocidade diferente.</li>
  <li><strong>Detecção:</strong> na saída, um detector "vê" cada componente passando: <strong>TCD</strong> (condutividade térmica, universal) ou <strong>FID</strong> (ionização de chama, muito sensível a hidrocarbonetos).</li>
  <li><strong>Cromatograma:</strong> o sinal ao longo do tempo forma picos. O <strong>tempo de retenção</strong> identifica o componente; a <strong>área</strong> do pico dá a concentração, comparada com a calibração.</li>
</ol>
<p>Um ciclo completo leva de poucos minutos a mais de dez, conforme o número de componentes.</p>

<Figura legenda="Os componentes mais leves andam mais rápido na coluna e saem primeiro. Cada pico é um componente; a área dá a concentração.">
  <div class="fig-anim"><FiguraColunaGc /></div>
</Figura>

<h3>Rotina de manutenção</h3>
<ul>
  <li><strong>Calibração</strong> com gás padrão certificado, automática ou manual, com verificação de fatores de resposta.</li>
  <li>Acompanhar <strong>tempos de retenção</strong>: se andam, a coluna ou as vazões/temperaturas do forno mudaram.</li>
  <li>Garantir o suprimento de gás de arraste e de gases de calibração, e o funcionamento das válvulas de injeção.</li>
</ul>

<Destaque tipo="dica" titulo="Integração dos picos">
  <p>
    Picos que se sobrepõem ou com linha de base torta dão concentrações erradas. Ao validar um cromatógrafo, olhe o
    cromatograma, não só os números finais na tela do SDCD.
  </p>
</Destaque>
