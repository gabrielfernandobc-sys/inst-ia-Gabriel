<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCamadas from '../pratica/FiguraCamadas.svelte'
</script>

<p>
  Nem toda SIF precisa ser igualmente confiável. Quanto maior o risco que ela precisa reduzir, mais exigente ela
  deve ser. Essa exigência é medida pelo <strong>SIL</strong> (Safety Integrity Level, nível de integridade de
  segurança), de 1 a 4.
</p>

<h3>PFD e fator de redução de risco</h3>
<p>
  Uma SIF que atua sob demanda (só quando o desvio acontece) é avaliada pela <strong>PFDavg</strong>: a
  probabilidade média de ela <em>falhar</em> justamente quando for chamada. O inverso da PFDavg é o
  <strong>RRF</strong>, fator de redução de risco: quantas vezes a SIF diminui a frequência do acidente.
</p>

<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>SIL</th><th>PFDavg (modo de baixa demanda)</th><th>RRF</th><th>Na refinaria</th></tr></thead>
    <tbody>
      <tr><td><strong>SIL 1</strong></td><td>de 0,01 a 0,1</td><td>10 a 100</td><td>Comum. Muitas vezes um sensor, lógica e uma válvula resolvem.</td></tr>
      <tr><td><strong>SIL 2</strong></td><td>de 0,001 a 0,01</td><td>100 a 1.000</td><td>Comum em fornos, compressores, vasos com inflamáveis. Exige redundância ou testes frequentes.</td></tr>
      <tr><td><strong>SIL 3</strong></td><td>de 0,0001 a 0,001</td><td>1.000 a 10.000</td><td>Raro e caro. Sinal de que vale rever o processo ou somar outras camadas.</td></tr>
      <tr><td><strong>SIL 4</strong></td><td>de 0,00001 a 0,0001</td><td>10.000 a 100.000</td><td>Praticamente não se usa na indústria de processo.</td></tr>
    </tbody>
  </table>
</div>

<h3>Como se chega ao SIL: as camadas de proteção</h3>
<p>
  O SIS não está sozinho. Entre o processo e o acidente existem várias <strong>camadas de proteção</strong>, e cada
  uma reduz a chance de o evento chegar até o fim. A técnica <strong>LOPA</strong> (análise de camadas de proteção)
  faz essa conta:
</p>

<Figura legenda="As camadas de proteção, de dentro para fora. O SIS é uma delas, não a única.">
  <div class="fig"><FiguraCamadas /></div>
</Figura>

<ol>
  <li>Parte-se de um <strong>evento iniciador</strong> e sua frequência (ex.: falha da malha de controle de pressão, 0,1 vez por ano).</li>
  <li>Multiplica-se pela PFD de cada camada <strong>independente</strong> que já existe (alarme com resposta do operador, PSV, dique…).</li>
  <li>Compara-se o resultado com a <strong>frequência tolerável</strong> definida pela empresa para aquela consequência.</li>
  <li>O que faltar para chegar no tolerável é o RRF que a SIF precisa ter, e daí sai o SIL.</li>
</ol>

<Destaque tipo="dica" titulo="Exemplo de conta">
  <p>
    Iniciador: 0,1/ano. Alarme + operador: PFD 0,1. PSV: PFD 0,01. Sem SIF, sobra 0,1 × 0,1 × 0,01 = 0,0001/ano.
    Se o tolerável é 0,00001/ano, falta reduzir 10 vezes: uma SIF <strong>SIL 1</strong> resolve. Na prática a
    seguir você mesmo faz essa conta.
  </p>
</Destaque>

<Destaque tipo="atencao" titulo="Camada só conta se for independente">
  <p>
    Um alarme que vem do mesmo transmissor que falhou não é camada de proteção. Nem a PSV, se ela estiver bloqueada.
    Cada camada creditada precisa ser específica, independente, confiável e auditável.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 420px; }
</style>
