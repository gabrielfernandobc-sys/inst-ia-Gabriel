<script lang="ts">
  import AnimacaoMalha from '../../../components/AnimacaoMalha.svelte'
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import MonteMalha from '../../../components/aula/MonteMalha.svelte'
  import { malhaVazao } from '../../exercicios/malhas'
</script>

<p>
  Com tag, balão e linha, já dá para ler uma <strong>malha de controle</strong> inteira. A receita é sempre seguir o
  sinal: de onde a medição sai, onde a decisão é tomada e onde a ação acontece.
</p>

<Figura legenda="Malha de vazão: o pulso laranja é o sinal elétrico andando pela malha.">
  <div class="anim"><AnimacaoMalha /></div>
</Figura>

<h3>Os quatro elementos de uma malha</h3>
<ol>
  <li><strong>Elemento primário</strong> (<Tag>FE-101</Tag>): o sensor em contato com o processo. Aqui, uma placa de orifício que cria uma diferença de pressão proporcional à vazão.</li>
  <li><strong>Transmissor</strong> (<Tag>FT-101</Tag>): converte a medição num sinal padrão (4–20 mA) e envia para a sala de controle.</li>
  <li><strong>Controlador</strong> (<Tag>FIC-101</Tag>): compara a medição com o valor desejado (setpoint) e calcula quanto a válvula deve abrir.</li>
  <li><strong>Elemento final</strong> (<Tag>FV-101</Tag>): a válvula de controle, que muda a vazão e fecha o ciclo.</li>
</ol>

<h3>Malhas que você vai ver na destilação</h3>
<ul>
  <li><strong>Simples (feedback):</strong> uma medição, um controlador, uma válvula. Exemplo: o nível do vaso de topo controlado pela saída de nafta (<Tag>LIC</Tag> → <Tag>LV</Tag>).</li>
  <li><strong>Cascata:</strong> um controlador "mestre" ajusta o setpoint de outro, o "escravo". Na saída do forno, o <Tag>TIC</Tag> (mestre) diz quanto gás combustível quer, e o <Tag>FIC</Tag> do gás (escravo) garante essa vazão, corrigindo variações de pressão do header antes que afetem a temperatura.</li>
  <li><strong>Só indicação e alarme:</strong> nem toda malha controla. Um <Tag>PDT</Tag> → <Tag>PDI</Tag> na torre só mostra e alarma a perda de carga, um sinal de inundação dos pratos.</li>
  <li><strong>Intertravamento de segurança:</strong> uma chave ou lógica que leva o processo a um estado seguro. No forno, vazão muito baixa de carga (<Tag>FSLL</Tag>) fecha a válvula de bloqueio do gás combustível (<Tag>XV</Tag>) para não queimar os tubos.</li>
</ul>

<Destaque tipo="atencao" titulo="Controle não é proteção">
  <p>
    A malha de controle mantém o processo no ponto de operação. A função de segurança age quando o controle falhou.
    Por isso, instrumentos do SIS costumam ter tag e transmissor próprios (como o <Tag>FT-114</Tag>, separado do
    <Tag>FT-101</Tag>), e a lógica fica num sistema independente. Esse assunto é aprofundado no módulo de
    segurança funcional (IEC 61511).
  </p>
</Destaque>

<h3>Monte você mesmo</h3>
<MonteMalha exercicio={malhaVazao} />

<h3>Posição de falha da válvula</h3>
<p>
  Ao lado de muitas válvulas você verá <Tag>FC</Tag> (falha fecha) ou <Tag>FO</Tag> (falha abre). É a posição que a
  válvula assume se faltar sinal ou ar. A escolha vem da análise de risco: a válvula de gás combustível de um forno
  é <Tag>FC</Tag> (sem sinal, apaga o forno), enquanto a de carga costuma ser <Tag>FO</Tag> (mantém fluxo nos tubos
  e evita superaquecimento).
</p>

<Destaque tipo="dica" titulo="Próximo passo">
  <p>
    Na prática a seguir, você vai encontrar todas essas malhas numa unidade de destilação atmosférica. Toque em
    cada instrumento e siga o sinal.
  </p>
</Destaque>

<style>
  .anim {
    width: 100%;
    max-width: 460px;
  }
</style>
