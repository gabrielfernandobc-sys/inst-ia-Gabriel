<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPurga from '../figuras/FiguraPurga.svelte'
</script>

<p>
  Três RPs tratam de "sistemas" que o técnico mantém todos os dias: o controle (RP 554), os analisadores (RP 555) e
  a proteção de fornos (RP 556).
</p>

<h3>API RP 554: sistemas de controle de processo</h3>
<p>
  Organiza o ciclo de um SDCD: definir a filosofia de controle e os requisitos, especificar e selecionar o sistema,
  implantar (configuração, testes, TAF/TAC) e manter ao longo da vida. Pontos que a prática reforça:
</p>
<ul>
  <li><strong>Segregação</strong> entre controle e segurança: o SDCD não deve fazer o papel do SIS.</li>
  <li><strong>Redundância</strong> de controladores, fontes e redes para malhas críticas.</li>
  <li><strong>Gerenciamento de alarmes</strong>: cada alarme precisa de uma ação do operador; alarme que ninguém atende atrapalha.</li>
  <li><strong>Segurança cibernética</strong> e controle de acesso às configurações.</li>
  <li><strong>Documentação viva</strong>: configuração, diagramas lógicos e backups atualizados.</li>
</ul>

<h3>API RP 555: analisadores de processo</h3>
<ul>
  <li>Comece pelo <strong>propósito</strong>: controle, segurança, qualidade de produto ou meio ambiente. O propósito define exatidão e disponibilidade necessárias.</li>
  <li>O <strong>sistema de amostragem</strong> é responsável pela maior parte das falhas: tomada, transporte, condicionamento e retorno da amostra.</li>
  <li><strong>Tempo de atraso</strong> (da tomada ao resultado) precisa ser compatível com o uso. Por isso existem o <em>fast loop</em> e a localização do abrigo perto da tomada.</li>
  <li><strong>Abrigos de analisadores</strong> com ventilação, detecção de gás e classificação de área adequadas.</li>
  <li>Validação com <strong>padrões de calibração</strong> e registro do desempenho.</li>
</ul>

<h3>API RP 556: fornos e aquecedores a gás</h3>
<p>
  Fornos estão entre os equipamentos mais perigosos da refinaria. A RP 556 trata do controle de combustão e dos
  intertravamentos do <strong>sistema de gerenciamento de queimadores (BMS)</strong>. Exemplos de proteções que levam
  ao corte de combustível:
</p>
<ul>
  <li>Pressão de gás combustível muito baixa (chama instável) ou muito alta (descolamento da chama).</li>
  <li>Perda de chama detectada (<Tag>BSL</Tag>, detector de chama).</li>
  <li>Vazão muito baixa de carga nos tubos (risco de queimar os tubos), como o <Tag>FSLL</Tag> visto no P&amp;ID da destilação.</li>
  <li>Perda de tiragem ou pressão alta na câmara de combustão.</li>
</ul>
<p>
  Também trata da <strong>purga</strong> antes do acendimento: ventilar a câmara para retirar gás acumulado antes de
  acender o piloto.
</p>

<Figura legenda="A partida segura segue uma ordem: purga completa, piloto, confirmação de chama e só depois o queimador principal.">
  <div class="fig-anim"><FiguraPurga /></div>
</Figura>

<Destaque tipo="atencao" titulo="Partida de forno">
  <p>
    Grande parte dos acidentes em fornos acontece na partida, com gás acumulado na câmara. Purga completa,
    teste de estanqueidade das válvulas de bloqueio e acendimento do piloto antes do queimador principal não são
    opcionais.
  </p>
</Destaque>
