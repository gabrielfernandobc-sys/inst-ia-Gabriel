<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraVortice from '../figuras/FiguraVortice.svelte'
</script>

<p>Além da placa de orifício, quatro tecnologias dominam as novas instalações de refinaria.</p>

<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Medidor</th><th>Princípio</th><th>Bom para</th><th>Cuidados</th></tr></thead>
    <tbody>
      <tr><td><strong>Coriolis</strong></td><td>Tubos vibram; a massa em movimento causa uma torção (defasagem) proporcional à vazão mássica.</td><td>Vazão mássica direta, densidade, alta exatidão, transferência de custódia de líquidos, aditivos.</td><td>Caro e pesado em diâmetros grandes; gás arrastado em líquido atrapalha; perda de carga.</td></tr>
      <tr><td><strong>Magnético</strong></td><td>Líquido condutor atravessando um campo magnético gera tensão proporcional à velocidade (lei de Faraday).</td><td>Água, efluentes, soda, ácidos, polpas. Sem obstrução e sem perda de carga.</td><td>Só líquidos condutivos: <strong>não mede hidrocarbonetos</strong>. Tubo deve estar cheio.</td></tr>
      <tr><td><strong>Vórtex</strong></td><td>Um corpo no escoamento solta vórtices alternados; a frequência é proporcional à velocidade.</td><td>Vapor, gases e líquidos limpos; sem partes móveis.</td><td>Não mede vazões muito baixas (Reynolds mínimo); sensível a vibração da linha.</td></tr>
      <tr><td><strong>Ultrassônico</strong></td><td>Diferença de tempo de trânsito de pulsos sonoros a favor e contra o fluxo.</td><td>Diâmetros grandes, gás natural, medição fiscal (multicanal), clamp-on para medições temporárias.</td><td>Precisa de perfil bem desenvolvido; sujeira e bolhas afetam o sinal.</td></tr>
      <tr><td><strong>Turbina</strong></td><td>Rotor gira com velocidade proporcional à vazão.</td><td>Líquidos limpos e leves, medição fiscal tradicional.</td><td>Partes móveis desgastam; sensível à viscosidade.</td></tr>
    </tbody>
  </table>
</div>

<Figura legenda="Vórtex: os redemoinhos se soltam alternadamente atrás do obstáculo. Mais velocidade, mais pulsos por segundo.">
  <div class="fig-anim"><FiguraVortice /></div>
</Figura>

<h3>Como escolher, em três perguntas</h3>
<ol>
  <li><strong>Qual o fluido?</strong> Hidrocarboneto descarta o magnético; vapor favorece vórtex ou deprimogênio; lama e polpas favorecem magnético.</li>
  <li><strong>Para que serve a medição?</strong> Controle tolera repetibilidade; balanço e fiscal pedem exatidão (Coriolis, ultrassônico, turbina).</li>
  <li><strong>Qual a faixa de vazão?</strong> Se varia muito, evite a placa (rangeabilidade baixa).</li>
</ol>

<Destaque tipo="campo">
  <p>
    Coriolis "pulando" em linha de líquido costuma indicar gás arrastado ou tubo parcialmente vazio. Antes de trocar
    o medidor, verifique a posição de instalação (em trecho vertical com fluxo subindo, ou no ponto baixo da linha).
  </p>
</Destaque>
