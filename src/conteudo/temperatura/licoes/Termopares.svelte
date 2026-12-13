<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraTermopar from '../pratica/FiguraTermopar.svelte'
</script>

<p>
  Um <strong>termopar</strong> são dois fios de metais diferentes unidos numa ponta. Quando essa ponta (junta quente)
  está numa temperatura diferente da outra extremidade (junta de referência), aparece uma pequena tensão: é o
  <strong>efeito Seebeck</strong>. A tensão depende da <em>diferença</em> entre as duas temperaturas.
</p>

<Figura legenda="A tensão cresce com a diferença entre a junta quente e a junta de referência. O transmissor mede a temperatura da referência e compensa.">
  <div class="fig"><FiguraTermopar /></div>
</Figura>

<h3>Tipos mais usados em refinaria</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Tipo</th><th>Metais</th><th>Faixa típica de uso</th><th>Onde aparece</th></tr></thead>
    <tbody>
      <tr><td><strong>K</strong></td><td>Níquel-cromo / níquel-alumínio</td><td>até ~1.200 °C</td><td>O mais comum: fornos, tubos de forno (skin), chaminés, reatores.</td></tr>
      <tr><td><strong>J</strong></td><td>Ferro / cobre-níquel</td><td>até ~750 °C</td><td>Instalações antigas; o ferro oxida.</td></tr>
      <tr><td><strong>N</strong></td><td>Níquel-cromo-silício / níquel-silício</td><td>até ~1.250 °C</td><td>Alternativa ao K com melhor estabilidade em alta temperatura.</td></tr>
      <tr><td><strong>T</strong></td><td>Cobre / cobre-níquel</td><td>baixas temperaturas</td><td>Criogenia e medições abaixo de zero.</td></tr>
      <tr><td><strong>R, S, B</strong></td><td>Platina e platina-ródio</td><td>até ~1.600 °C ou mais</td><td>Temperaturas muito altas; caros.</td></tr>
    </tbody>
  </table>
</div>
<p>O termopar tipo K gera cerca de 41 µV por °C: sinais muito pequenos, sensíveis a ruído e a junções indevidas.</p>

<h3>Junta de referência e cabo de compensação</h3>
<ul>
  <li>O transmissor mede a temperatura nos seus bornes (junta de referência) e soma a tensão correspondente: é a <strong>compensação da junta fria</strong>.</li>
  <li>Entre o termopar e o transmissor, use <strong>cabo de extensão ou compensação do mesmo tipo</strong>. Cobre comum cria novas junções e erro.</li>
  <li>Respeite a <strong>polaridade</strong>: fios invertidos fazem a leitura andar ao contrário quando a temperatura dos bornes muda.</li>
  <li>Termopares envelhecem em alta temperatura e "derivam". Em fornos, a troca periódica ou a verificação contra padrão é rotina.</li>
</ul>

<Destaque tipo="campo">
  <p>
    Termopar aberto (fio rompido) é detectado pelo transmissor, que leva a saída para o valor de falha configurado
    (por exemplo, acima de 20 mA). Saiba qual é a configuração da sua planta: em intertravamentos de temperatura
    alta, a falha para cima provoca trip.
  </p>
</Destaque>

<style>
  .fig { width: 100%; max-width: 480px; }
</style>
