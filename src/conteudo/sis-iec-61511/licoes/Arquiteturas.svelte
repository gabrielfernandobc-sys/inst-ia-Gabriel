<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPfd from '../pratica/FiguraPfd.svelte'
  import FiguraVotacao from '../figuras/FiguraVotacao.svelte'
</script>

<p>
  Para atingir o SIL pedido, o projetista mexe em três alavancas: a <strong>arquitetura</strong> (quantos sensores e
  válvulas, e como eles votam), a <strong>qualidade dos equipamentos</strong> (taxa de falhas, diagnósticos) e o
  <strong>intervalo de teste de prova</strong>.
</p>

<h3>Votação: o que quer dizer 1oo2, 2oo3…</h3>
<p>Lê-se "M de N" (<em>M out of N</em>): dos N sensores, M precisam indicar perigo para a SIF atuar.</p>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Arquitetura</th><th>Como atua</th><th>Segurança</th><th>Disponibilidade (evita trip falso)</th></tr></thead>
    <tbody>
      <tr><td><strong>1oo1</strong></td><td>Um sensor; se ele indicar, atua.</td><td>Básica</td><td>Básica</td></tr>
      <tr><td><strong>1oo2</strong></td><td>Dois sensores; qualquer um atua.</td><td>Alta: um pode falhar perigosamente que o outro protege.</td><td>Baixa: qualquer falha espúria derruba a unidade.</td></tr>
      <tr><td><strong>2oo2</strong></td><td>Dois sensores; os dois precisam indicar.</td><td>Baixa</td><td>Alta</td></tr>
      <tr><td><strong>2oo3</strong></td><td>Três sensores; dois precisam indicar.</td><td>Alta</td><td>Alta. Por isso é a preferida em fornos e compressores.</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="Na 2oo3, um sensor sozinho não derruba a unidade, e a SIF ainda atua se um dos três estiver com falha oculta.">
  <div class="fig-anim"><FiguraVotacao /></div>
</Figura>

<h3>Falhas seguras e perigosas</h3>
<ul>
  <li><strong>Falha segura:</strong> leva ao trip sem necessidade (trip espúrio). Custa produção, mas não fere ninguém.</li>
  <li><strong>Falha perigosa detectada:</strong> o diagnóstico percebe (ex.: sinal fora de 4–20 mA) e o sistema alarma ou vai para o seguro.</li>
  <li><strong>Falha perigosa não detectada (λDU):</strong> a pior. O instrumento parece bom, mas não atuaria. Só um <strong>teste de prova</strong> descobre.</li>
</ul>

<h3>Por que o teste de prova importa tanto</h3>
<p>
  Logo depois de um teste bem feito, a chance de haver uma falha oculta é quase zero. Ela cresce com o tempo até o
  próximo teste. Para uma arquitetura 1oo1, a média dessa curva é aproximadamente:
</p>
<p class="formula">PFDavg ≈ λ<sub>DU</sub> × TI / 2</p>
<p>onde TI é o intervalo entre testes. Dobrar o intervalo dobra a PFDavg.</p>

<Figura legenda="PFD ao longo do tempo: sobe entre testes e volta a quase zero a cada teste de prova. Mude o intervalo.">
  <div class="fig"><FiguraPfd /></div>
</Figura>

<Destaque tipo="campo">
  <p>
    Teste de prova bom testa a SIF <strong>de ponta a ponta</strong>: aplica pressão real (ou simulada no sensor),
    verifica a lógica e confere se a válvula fecha totalmente no tempo especificado. Testar só o transmissor deixa a
    válvula, que costuma ser o elo mais fraco, sem cobertura.
  </p>
</Destaque>

<style>
  .formula { font: 700 1.1rem var(--fonte-mono); text-align: center; padding: 0.6rem; border-radius: 10px; background: var(--superficie-2); }
  .fig { width: 100%; max-width: 560px; }
</style>
