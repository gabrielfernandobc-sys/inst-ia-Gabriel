<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraRespostasPid from '../figuras/FiguraRespostasPid.svelte'
</script>

<p>
  O algoritmo <strong>PID</strong> combina três ações, cada uma olhando o erro de um jeito diferente. Quase todas as
  malhas de refinaria usam PI; o D aparece em temperatura e em poucos casos especiais.
</p>

<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Ação</th><th>Olha para</th><th>Efeito</th><th>Exagero causa</th></tr></thead>
    <tbody>
      <tr><td><strong>P</strong> (proporcional), ganho Kc ou banda proporcional</td><td>O erro agora</td><td>Reage na hora, proporcional ao tamanho do erro.</td><td>Oscilação. Sozinha deixa um erro residual (offset).</td></tr>
      <tr><td><strong>I</strong> (integral), tempo integral Ti</td><td>O erro acumulado no passado</td><td>Continua mexendo enquanto houver erro: elimina o offset.</td><td>Oscilação lenta e sobressinal; "windup" quando a válvula satura.</td></tr>
      <tr><td><strong>D</strong> (derivativa), tempo derivativo Td</td><td>A tendência (velocidade do erro)</td><td>Antecipa: freia quando a PV está chegando.</td><td>Amplifica ruído; válvula "nervosa".</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="O mesmo degrau de SP com três controladores: só P para antes do SP (offset), PI chega lá com sobressinal, PID responde mais rápido.">
  <div class="fig-anim"><FiguraRespostasPid /></div>
</Figura>

<h3>Ganho ou banda proporcional?</h3>
<p>
  Alguns sistemas usam <strong>ganho</strong> (Kc) e outros <strong>banda proporcional</strong> (BP = 100 / Kc, em %).
  Aumentar o ganho é o mesmo que diminuir a banda. Antes de mexer, confira qual o seu SDCD usa.
</p>

<h3>Tempo integral ou repetições por minuto?</h3>
<p>
  O mesmo acontece com a integral: <strong>Ti</strong> em minutos (ou segundos) por repetição, ou o inverso, em
  repetições por minuto. Ti <em>menor</em> = integral mais forte.
</p>

<Destaque tipo="campo" titulo="Windup">
  <p>
    Se a válvula está 100% aberta e mesmo assim a PV não chega ao SP, a integral continua acumulando. Quando o
    processo finalmente responde, a saída demora a sair da saturação e a PV passa do ponto. Os controladores
    industriais têm proteção anti-windup, mas é bom reconhecer o sintoma.
  </p>
</Destaque>

<p>Na prática deste módulo você liga e desliga cada ação e vê o efeito na hora.</p>
