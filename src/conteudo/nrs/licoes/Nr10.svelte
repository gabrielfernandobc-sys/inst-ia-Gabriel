<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraBloqueio from '../figuras/FiguraBloqueio.svelte'
</script>

<p>
  A <strong>NR-10</strong> é a norma regulamentadora do Ministério do Trabalho sobre segurança em instalações e
  serviços em eletricidade. O instrumentista trabalha com eletricidade o tempo todo: painéis de 127/220 V,
  alimentação 24 Vcc de malhas, CCMs de válvulas motorizadas. Por isso a NR-10 é obrigatória na formação.
</p>

<Destaque tipo="atencao" titulo="Nova NR-10 publicada em 2026">
  <p>
    A Portaria MTE nº 737, de 29/05/2026, aprovou uma <strong>nova redação da NR-10</strong>, que entra em vigor em
    <strong>junho de 2027</strong>. Até lá vale a redação atual. Esta lição mostra as duas, e você deve conferir no
    texto oficial o que se aplica à sua data e atividade.
  </p>
</Destaque>

<h3>Faixas de tensão (redação atual)</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Faixa</th><th>Corrente alternada</th><th>Corrente contínua</th><th>Exemplo na instrumentação</th></tr></thead>
    <tbody>
      <tr><td>Extra-baixa tensão</td><td>até 50 V</td><td>até 120 V</td><td>Malha 4–20 mA alimentada em 24 Vcc</td></tr>
      <tr><td>Baixa tensão</td><td>acima de 50 até 1.000 V</td><td>acima de 120 até 1.500 V</td><td>Alimentação de painéis, analisadores, aquecimento elétrico</td></tr>
      <tr><td>Alta tensão</td><td>acima de 1.000 V</td><td>acima de 1.500 V</td><td>Subestações e motores de grande porte</td></tr>
    </tbody>
  </table>
</div>
<p>A nova redação cria uma faixa de <strong>média tensão</strong>, mudando o enquadramento de algumas atividades.</p>

<h3>Desenergização: a sequência que salva vidas</h3>
<p>Na redação atual, uma instalação só é considerada desenergizada depois desta sequência:</p>
<ol>
  <li>Seccionamento (abrir o circuito).</li>
  <li>Impedimento de reenergização (bloqueio com cadeado e etiqueta).</li>
  <li>Constatação da ausência de tensão (com detector adequado e testado).</li>
  <li>Instalação de aterramento temporário com equipotencialização dos condutores.</li>
  <li>Proteção dos elementos energizados que existam na zona controlada.</li>
  <li>Instalação da sinalização de impedimento de reenergização.</li>
</ol>
<Figura legenda="Só depois de todos os passos a instalação é considerada desenergizada.">
  <div class="fig-anim"><FiguraBloqueio /></div>
</Figura>

<p>Na prática desta trilha você monta essa sequência na ordem certa.</p>

<h3>Treinamentos</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th></th><th>Redação atual</th><th>Nova redação (a partir de jun/2027)</th></tr></thead>
    <tbody>
      <tr><td>Básico</td><td>40 h</td><td>40 h</td></tr>
      <tr><td>Complementar SEP</td><td>40 h, para quem trabalha no sistema elétrico de potência</td><td>40 h</td></tr>
      <tr><td>Novos complementares</td><td>não há</td><td>Média e alta tensão no sistema de consumo (16 h) e <strong>área classificada (16 h)</strong></td></tr>
      <tr><td>Reciclagem / periódico</td><td>Bienal, e também em troca de função, retorno de afastamento e mudança de métodos</td><td>Periódico a cada 2 anos, mínimo 16 h; eventual após afastamento superior a 90 dias, mudanças relevantes ou acidente grave</td></tr>
    </tbody>
  </table>
</div>

<h3>Outras mudanças da nova redação</h3>
<ul>
  <li>Risco elétrico (incluindo <strong>arco elétrico</strong>) integrado ao PGR, com hierarquia de controles.</li>
  <li><strong>Permissão de Trabalho</strong> obrigatória para atividades elétricas não rotineiras.</li>
  <li>Prontuário das instalações elétricas definido pelo tipo de instalação, não só pela potência.</li>
  <li>Ensaios periódicos de luvas, mangas e outros isolantes, inclusive em baixa tensão.</li>
</ul>

<h3>Áreas classificadas</h3>
<p>
  Boa parte de uma refinaria é <strong>área classificada</strong>: pode haver atmosfera explosiva. Ali, os
  equipamentos elétricos precisam ser certificados para o tipo de proteção (à prova de explosão "Ex d", segurança
  intrínseca "Ex i", segurança aumentada "Ex e"…), e abrir um invólucro energizado pode ser proibido. A nova NR-10
  cria um treinamento complementar específico para quem trabalha nessas áreas.
</p>

<Destaque tipo="campo">
  <p>
    "É só 24 V" não é desculpa: o painel onde está a fonte de 24 V costuma ter 220 V na entrada, e em área
    classificada até uma faísca de baixa energia pode ser fonte de ignição. Siga a permissão de trabalho e o
    procedimento.
  </p>
</Destaque>
