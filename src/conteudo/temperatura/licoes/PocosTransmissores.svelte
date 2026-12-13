<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraPoco from '../figuras/FiguraPoco.svelte'
  import MonteMalha from '../../../components/aula/MonteMalha.svelte'
  import { malhaTemperatura } from '../../exercicios/malhas'
</script>

<p>
  Na refinaria, o sensor de temperatura quase nunca fica em contato direto com o processo. Ele é inserido num
  <strong>poço termométrico</strong> e ligado a um <strong>transmissor</strong>.
</p>

<h3>Poços termométricos</h3>
<ul>
  <li>Protegem o sensor da pressão, da corrosão e da erosão, e permitem trocar o sensor <strong>sem abrir o processo</strong>.</li>
  <li>Normalmente usinados de barra maciça, com conexão flangeada ou rosqueada, e material compatível com a tubulação.</li>
  <li><strong>Vibração induzida pelo escoamento:</strong> o fluxo solta vórtices atrás do poço. Se a frequência deles chegar perto da frequência natural do poço, ele entra em ressonância e pode quebrar por fadiga, liberando produto. O cálculo de verificação mais usado é o da ASME PTC 19.3 TW.</li>
  <li>Poço longo demais em linha de alta velocidade é o caso clássico de falha. Soluções: poço mais curto ou cônico, maior diâmetro, ou colares/dispositivos que reduzam os vórtices.</li>
  <li>O poço atrasa a resposta: bom contato entre sensor e fundo do poço (comprimento certo, mola) ajuda.</li>
</ul>

<Figura legenda="O poço protege o sensor, mas acrescenta atraso: a leitura chega depois da mudança real do processo.">
  <div class="fig-anim"><FiguraPoco /></div>
</Figura>

<h3>Transmissores de temperatura</h3>
<ul>
  <li>Convertem o sinal do sensor em 4–20 mA (com HART) ou digital, fazendo linearização e compensação de junta fria.</li>
  <li>Montados no <strong>cabeçote</strong> do sensor (sinal forte desde a origem) ou em trilho no painel.</li>
  <li>Muitos aceitam dois sensores, com detecção de deriva e troca automática em caso de falha.</li>
  <li>Configuração importante: tipo de sensor, faixa, número de fios, unidade e <strong>ação em falha</strong> do sensor.</li>
</ul>

<h3>Monte você mesmo</h3>
<MonteMalha exercicio={malhaTemperatura} />

<h3>Pirômetros (sem contato)</h3>
<p>
  Medem a radiação infravermelha emitida pela superfície. Úteis para tubos de forno vistos pela janela de
  inspeção e superfícies móveis. A leitura depende da <strong>emissividade</strong>, que precisa ser ajustada para o
  material e o estado da superfície.
</p>

<Destaque tipo="atencao" titulo="Retirar sensor do poço">
  <p>
    O sensor pode ser trocado com o processo em operação justamente porque o poço continua vedando. Se houver
    suspeita de poço furado (produto no cabeçote), não abra: trate como vazamento de processo.
  </p>
</Destaque>
