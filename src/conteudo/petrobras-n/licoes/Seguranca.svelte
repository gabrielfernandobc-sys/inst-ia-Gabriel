<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraFogoGas from '../figuras/FiguraFogoGas.svelte'
</script>

<p>
  Três normas Petrobras tratam diretamente de segurança na instrumentação e conversam com as normas internacionais
  que você viu nos outros módulos desta trilha.
</p>

<h3>N-2595: sistemas instrumentados de segurança</h3>
<p>
  Estabelece critérios de projeto, operação e manutenção de SIS nas unidades industriais. Foi criada no fim dos anos
  1990 para a área de refino e revisada para ficar alinhada à IEC 61511 / ISA-84. Cobre o ciclo de vida, a
  definição de SIL (por gráfico de risco ou LOPA), documentos de engenharia, cálculos de confiabilidade, testes de
  aceitação, comissionamento e testes periódicos.
</p>

<h3>N-2900: gerenciamento de alarmes</h3>
<p>
  Trata da filosofia e do ciclo de vida dos alarmes do sistema de controle, na mesma linha das referências
  internacionais (ISA-18.2 / IEC 62682 e EEMUA 191). As ideias principais:
</p>
<ul>
  <li>Todo alarme precisa ter <strong>causa definida, consequência e ação esperada</strong> do operador.</li>
  <li><strong>Racionalização</strong>: revisar alarme a alarme, eliminar duplicados e ajustar prioridades.</li>
  <li>Medir o desempenho: taxa de alarmes por operador, inundações de alarmes, alarmes "crônicos" e suprimidos.</li>
</ul>

<h3>N-2914: detecção e alarme de fogo e gás</h3>
<p>
  Define critérios de segurança para o projeto de sistemas de detecção de fogo e gás (F&amp;G) em instalações
  terrestres: tipos de detectores (gás inflamável, tóxico como H₂S, chama, fumaça, calor), cobertura, alarmes e ações
  automáticas.
</p>

<Figura legenda="Detecção de gás: a concentração cresce, o detector alarma e, num limite maior, o sistema age sozinho. Os limites reais vêm do projeto.">
  <div class="fig-anim"><FiguraFogoGas /></div>
</Figura>

<Destaque tipo="campo">
  <p>
    Detector de gás com sensor vencido ou sem teste de resposta (bump test) não protege. Na refinaria, os detectores
    de H₂S e de gás inflamável estão entre os instrumentos com rotina de teste mais frequente.
  </p>
</Destaque>
