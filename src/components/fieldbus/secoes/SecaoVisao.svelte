<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import CenaVisaoGeral from '../CenaVisaoGeral.svelte'

  const CARTOES = [
    { id: 'fisica', titulo: 'Camada física', texto: 'Cabo, condicionador, terminadores, spurs, sinal Manchester e projeto do segmento.' },
    { id: 'barreiras', titulo: 'Barreiras Ex', texto: 'Área classificada com barreira de campo: saída Ex ia de ~13 V que cai com o consumo, 43 mA por saída.' },
    { id: 'aterramento', titulo: 'Aterramento', texto: 'Blindagem em um ponto, aterramento capacitivo, laço de terra e como testar.' },
    { id: 'las', titulo: 'Comunicação', texto: 'LAS, live list, endereços, token e o macrociclo com a agenda dos blocos.' },
    { id: 'blocos', titulo: 'Blocos', texto: 'Resource, Transducer, AI, AO, PID e outros; ligações, modos e status.' },
    { id: 'diagnostico', titulo: 'Diagnóstico', texto: 'Tensão, sinal, ruído, jitter e retransmissões numa bancada com defeitos, com couplers ou com barreira Ex.' },
    { id: 'problemas', titulo: 'Problemas típicos', texto: 'Assistente passo a passo: do sintoma à causa, com o que medir e como resolver.' },
  ]
</script>

<div class="prosa">
  <p>
    No 4–20 mA cada instrumento tem o seu par de fios e manda um número só. No <strong>Foundation Fieldbus H1</strong>
    vários instrumentos dividem o <strong>mesmo par</strong>, que leva a alimentação e a comunicação digital. Cada valor
    viaja com o seu <strong>status</strong>, o host enxerga o diagnóstico de cada equipamento e o controle pode rodar no
    próprio campo, dentro do posicionador da válvula.
  </p>
</div>

<Figura legenda="Um segmento H1: o host (com o LAS) agenda quem fala; o tronco leva energia e dados até a caixa de junção; cada spur desce até um equipamento.">
  <CenaVisaoGeral />
</Figura>

<div class="prosa">
  <h2>Em números</h2>
  <ul>
    <li><strong>31,25 kbit/s</strong>, codificação Manchester, norma IEC 61158-2 (a mesma camada física do Profibus PA).</li>
    <li><strong>9 a 32 V DC</strong> nos bornes do equipamento, vindos de um <strong>condicionador de energia</strong>.</li>
    <li>Até <strong>32 equipamentos</strong> por segmento; na prática de refinaria, de 8 a 12.</li>
    <li>Até <strong>1900 m</strong> de cabo tipo A somando tronco e spurs, com dois <strong>terminadores</strong> nas pontas do tronco.</li>
    <li>Acima do H1 fica o <strong>HSE</strong> (High Speed Ethernet), que liga os linking devices ao host.</li>
  </ul>

  <h2>4–20 mA, HART e FF lado a lado</h2>
</div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead>
      <tr><th></th><th>4–20 mA</th><th>HART</th><th>FF H1</th></tr>
    </thead>
    <tbody>
      <tr><th>Sinal</th><td>Analógico</td><td>Analógico + digital FSK (1200 bit/s)</td><td>Só digital, 31,25 kbit/s</td></tr>
      <tr><th>Instrumentos por par</th><td>1</td><td>1 (multidrop é raro)</td><td>Vários (até 32)</td></tr>
      <tr><th>Valores por instrumento</th><td>1</td><td>1 analógico + variáveis digitais</td><td>Vários, cada um com status</td></tr>
      <tr><th>Diagnóstico</th><td>Só saturação (NE 43)</td><td>Sob consulta (comunicador ou AMS)</td><td>Contínuo, no host (status, alertas NE 107)</td></tr>
      <tr><th>Onde roda o PID</th><td>No SDCD</td><td>No SDCD</td><td>No SDCD ou no campo</td></tr>
      <tr><th>Configuração</th><td>Range no transmissor</td><td>Comunicador HART / DD</td><td>Host ou comunicador FF / DD (blocos)</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="campo" titulo="O que muda na vida do técnico">
  <p>
    Em vez de medir corrente, você mede <strong>tensão, sinal e ruído</strong> no barramento e olha os
    <strong>modos e status dos blocos</strong>. O multímetro continua útil, mas o principal aliado é o diagnóstico do
    host e o testador de fieldbus (FBT, módulo de diagnóstico avançado). O comunicador de mão (475, Trex) entra como
    visitante no segmento; o uso dele em FF está na aba <a href={link('comunicadores')}>Comunicadores</a>.
  </p>
</Destaque>

<div class="prosa"><h2>O que tem em cada parte</h2></div>
<div class="cartoes">
  {#each CARTOES as c (c.id)}
    <a class="cartao item" href={link(`fieldbus/${c.id}`)}>
      <strong>{c.titulo}</strong>
      <span>{c.texto}</span>
    </a>
  {/each}
</div>

<ChecagemRapida perguntas={PERGUNTAS.visao} geradores={GERADORES.visao} grupo="fieldbus" id="visao" />

<style>
  .cartoes {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    margin-bottom: 1.5rem;
  }
  .item {
    display: grid;
    gap: 0.25rem;
    color: var(--texto);
    text-decoration: none;
  }
  .item:hover {
    border-color: var(--destaque);
  }
  .item span {
    color: var(--texto-2);
    font-size: 0.88rem;
    line-height: 1.4;
  }
</style>
