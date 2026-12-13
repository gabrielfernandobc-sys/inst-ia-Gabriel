<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraMapaApi from '../figuras/FiguraMapaApi.svelte'
</script>

<p>
  O <strong>API</strong> (American Petroleum Institute) publica os documentos técnicos mais usados na indústria do
  petróleo. Para instrumentação de refinaria, a série <strong>RP 55x</strong> é o ponto de partida: ela reúne a
  experiência das refinarias sobre como medir, transmitir, controlar e analisar.
</p>

<h3>Norma (Std), prática recomendada (RP) e o "should"</h3>
<ul>
  <li><strong>API Std</strong> (Standard): requisitos, normalmente com "shall" (deve).</li>
  <li><strong>API RP</strong> (Recommended Practice): boas práticas, com muito "should" (convém). Uma RP vira obrigatória quando o contrato, a especificação da empresa ou um regulamento a cita.</li>
</ul>

<h3>As publicações que o instrumentista precisa conhecer</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Publicação</th><th>Assunto</th><th>Em uma frase</th></tr></thead>
    <tbody>
      <tr><td><strong>API RP 551</strong></td><td>Medição de processo</td><td>Instalação de medidores de vazão, nível, pressão e temperatura: tomadas, linhas de impulso, poços, selos.</td></tr>
      <tr><td><strong>API RP 552</strong></td><td>Sistemas de transmissão</td><td>Sinais analógicos e digitais, cabos, aterramento e blindagem entre campo e sala.</td></tr>
      <tr><td><strong>API RP 553</strong></td><td>Válvulas de refinaria</td><td>Válvulas de controle e de bloqueio de segurança com seus acessórios (posicionador, solenoide, chaves).</td></tr>
      <tr><td><strong>API RP 554</strong></td><td>Sistemas de controle de processo</td><td>Do levantamento de requisitos à implantação e manutenção de SDCD e sistemas associados (em três partes).</td></tr>
      <tr><td><strong>API RP 555</strong></td><td>Analisadores de processo</td><td>Escolha, sistemas de amostragem, abrigos e manutenção de analisadores em linha.</td></tr>
      <tr><td><strong>API RP 556</strong></td><td>Fornos a gás</td><td>Instrumentação, controle e intertravamentos de proteção de fornos e aquecedores.</td></tr>
      <tr><td><strong>API Std 520 / 521</strong></td><td>Alívio de pressão</td><td>Dimensionamento e instalação de válvulas de alívio (520) e projeto dos sistemas de alívio e despressurização, incluindo tocha (521).</td></tr>
      <tr><td><strong>API Std 526 / 527</strong></td><td>Válvulas de alívio</td><td>Dimensões padronizadas de PSVs flangeadas (526) e teste de estanqueidade da sede (527).</td></tr>
      <tr><td><strong>API Std 2350</strong></td><td>Tanques</td><td>Prevenção de transbordamento em tanques de armazenamento: níveis de alarme e sistemas automáticos.</td></tr>
      <tr><td><strong>API Std 670</strong></td><td>Máquinas</td><td>Sistemas de proteção de máquinas: vibração, deslocamento axial, temperatura de mancal.</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="Cada parte da instrumentação de uma unidade tem uma prática recomendada da API que trata dela.">
  <div class="fig-anim"><FiguraMapaApi /></div>
</Figura>

<Destaque tipo="norma">
  <p>
    As publicações da API são revisadas de tempos em tempos e os números das edições mudam. Este módulo explica as
    ideias principais com palavras próprias; para projeto e auditoria, consulte sempre a edição vigente citada no
    seu contrato.
  </p>
</Destaque>

<Destaque tipo="campo">
  <p>
    No Brasil, as normas Petrobras (N-) e as especificações de projeto costumam citar as RPs da API como referência.
    Por isso vale saber o que cada uma cobre, mesmo sem decorar o conteúdo.
  </p>
</Destaque>
