<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import CenaLas from '../CenaLas.svelte'
  import CenaMacrociclo from '../CenaMacrociclo.svelte'
</script>

<div class="prosa">
  <p>
    Num par de fios compartilhado só um pode falar de cada vez. No H1 quem organiza a conversa é o
    <strong>LAS</strong> (Link Active Scheduler, o “agendador”). Só existe um LAS ativo por segmento, normalmente no
    cartão H1 do host. Ninguém transmite sem ser chamado por ele.
  </p>

  <h2>As mensagens do LAS</h2>
</div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Sigla</th><th>Nome</th><th>Para que serve</th></tr></thead>
    <tbody>
      <tr><td><strong>CD</strong></td><td>Compel Data</td><td>Manda um equipamento publicar um dado na hora marcada (tráfego escalonado, cíclico).</td></tr>
      <tr><td><strong>PT</strong></td><td>Pass Token</td><td>Dá a vez a um equipamento para mensagens não escalonadas: alarmes, tendências, configuração, diagnóstico.</td></tr>
      <tr><td><strong>PN</strong></td><td>Probe Node</td><td>Pergunta em endereços livres se há equipamento novo. Quem responde entra na live list.</td></tr>
      <tr><td><strong>TD</strong></td><td>Time Distribution</td><td>Distribui a hora do link para todos executarem os blocos no instante certo.</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="O LAS em câmera lenta. Conecte um transmissor novo ou o comunicador, desligue o TT-102 ou derrube o host e acompanhe a live list.">
  <CenaLas />
</Figura>

<div class="prosa">
  <h2>Endereços e live list</h2>
  <p>
    Cada equipamento tem um endereço de 1 byte no segmento. A <strong>live list</strong> é a lista de quem está
    respondendo; o LAS a mantém com o PN (entrada) e com o token (quem não devolve o token algumas vezes seguidas sai).
  </p>
</div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Faixa</th><th>Uso</th></tr></thead>
    <tbody>
      <tr><td><code>0x00–0x0F</code> (0–15)</td><td>Reservado</td></tr>
      <tr><td><code>0x10–0xF7</code> (16–247)</td><td>Equipamentos permanentes (o host costuma ficar no começo da faixa)</td></tr>
      <tr><td><code>0xF8–0xFB</code> (248–251)</td><td>Equipamento novo ou descomissionado, ainda sem endereço definitivo</td></tr>
      <tr><td><code>0xFC–0xFF</code> (252–255)</td><td>Visitantes temporários, como o comunicador de mão</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="campo" titulo="Equipamento novo no segmento">
  <p>
    O transmissor sai da fábrica num endereço padrão (0xF8 a 0xFB). O host o enxerga na live list, você atribui o
    <strong>tag físico (PD tag)</strong> e o endereço definitivo e então faz o download da configuração e da agenda.
    Dois equipamentos novos ao mesmo tempo no mesmo endereço padrão brigam: ligue um de cada vez.
  </p>
</Destaque>

<div class="prosa">
  <h2>Link Master: o reserva do LAS</h2>
  <p>
    Equipamentos com a função <strong>Link Master</strong> (LM), como muitos posicionadores, guardam uma cópia da
    agenda. Se o LAS principal some, um LM percebe o silêncio e assume. Com o PID rodando no campo, a malha continua
    controlando mesmo sem o host. Configure pelo menos um LM de reserva em segmentos com controle no campo.
  </p>

  <h2>Escalonado e não escalonado</h2>
  <ul>
    <li><strong>Publisher/subscriber</strong> (escalonado, via CD): uma publicação, vários assinantes. Leva os valores das ligações entre blocos.</li>
    <li><strong>Client/server</strong> (via PT): pergunta e resposta, com confirmação. Leva escrita de setpoint, sintonia e configuração.</li>
    <li><strong>Report distribution</strong> (via PT): alarmes e eventos enviados ao host.</li>
  </ul>

  <h2>Macrociclo</h2>
  <p>
    O <strong>macrociclo</strong> é o período da agenda que se repete: em cada volta os blocos executam e os dados são
    publicados na mesma ordem. Valores comuns são 250 ms, 500 ms e 1 s. O resto do tempo fica para o tráfego não
    escalonado, e é bom deixar a maior parte livre (cerca de 70 %) para alarmes e configuração não ficarem lentos.
  </p>
</div>

<Figura legenda="A agenda de uma malha de vazão. Mude onde o PID roda e veja quantas publicações cada opção gasta.">
  <CenaMacrociclo />
</Figura>

<Destaque tipo="dica" titulo="Onde rodar o PID">
  <p>
    Com AI no transmissor e PID + AO no posicionador, a malha gasta <strong>uma</strong> publicação por macrociclo e
    continua controlando se o host cair. É a escolha mais comum. PID no host facilita a operação (tudo no
    controlador), mas gasta mais tempo de barramento e depende do host e do cartão H1.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.las} geradores={GERADORES.las} grupo="fieldbus" id="las" />
