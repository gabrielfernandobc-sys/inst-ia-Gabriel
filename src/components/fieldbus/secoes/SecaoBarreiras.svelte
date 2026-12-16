<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import CenaBarreira from '../CenaBarreira.svelte'

  const CONCEITOS = [
    {
      nome: 'FISCO ou Entity no segmento todo',
      texto: 'Fonte ou barreira intrinsecamente segura na sala de controle e o segmento inteiro em Ex ia. Simples de manter, mas a corrente disponível é baixa: cabem poucos instrumentos por segmento e o tronco é curto.',
    },
    {
      nome: 'High Power Trunk com barreira de campo',
      texto: 'Tronco com energia normal (protegido por Ex e na área) até uma barreira na Zona 1, perto dos instrumentos. Cada saída da barreira é um circuito Ex ia isolado, com um instrumento. Permite segmentos cheios e troncos longos. É o caso das FieldBarrier Pepperl+Fuchs.',
    },
    {
      nome: 'High Power Trunk com segment protector',
      texto: 'Mesma ideia, mas os spurs saem com proteção para Zona 2 (Ex ic / Ex nA) em vez de Ex ia. Mais corrente por spur, mas não serve para Zona 0 ou 1.',
    },
  ]

  const REGRAS = [
    { titulo: 'Um instrumento por saída', texto: 'A saída garante cerca de 43 mA. Some o consumo do instrumento pela folha de dados, incluindo a corrente de partida. Dois instrumentos numa saída passam do limite com facilidade.' },
    { titulo: 'Spur', texto: 'Até 120 m pela folha de dados; projeto FISCO limita o spur a 60 m. O instrumento não leva terminador: siga o manual da barreira.' },
    { titulo: 'Isolação', texto: 'Cada saída é isolada do tronco. Uma fuga à terra num spur não passa para o tronco, e o testador ligado no tronco não mede a tensão do spur: meça nos bornes da saída.' },
    { titulo: 'Terminador do tronco', texto: 'A barreira tem terminador interno com chave. Ligue só se ela for o último equipamento do tronco.' },
    { titulo: 'Tensão no tronco', texto: 'A entrada precisa de 16 a 32 V com tudo em carga. A barreira é um conversor: puxa potência, não corrente. Quanto menor a tensão, maior a corrente (com tronco alto ela pode até puxar menos mA do que entrega nas saídas; com tronco baixo, bem mais). Calcule o tronco com a corrente de entrada da folha de dados na tensão mínima (fonte de 28 a 30 V é o usual).' },
    { titulo: 'Blindagem', texto: 'De fábrica, a blindagem é ligada à terra do campo por capacitor (poucos nF); um jumper muda para aterramento direto. Siga o conceito de aterramento do projeto.' },
    { titulo: 'LEDs', texto: 'PWR verde: entrada com tensão suficiente. Vermelho piscando numa saída: curto ou sobrecarga naquele spur. Alguns modelos têm LED de diagnóstico da camada física.' },
    { titulo: 'Trabalho energizado', texto: 'O spur Ex ia pode ser desconectado energizado, com a permissão de trabalho: é a vantagem da segurança intrínseca. O tronco não é intrinsecamente seguro: não abra os bornes do tronco energizado sem liberação de gás.' },
  ]
</script>

<div class="prosa">
  <p>
    Em refinaria boa parte dos instrumentos fica em <strong>área classificada</strong> (Zona 1, às vezes Zona 0). Lá o
    FF costuma usar <strong>segurança intrínseca (Ex ia)</strong>: o circuito tem tão pouca energia que nem faísca nem
    aquecimento conseguem causar ignição, mesmo com hidrogênio (grupo IIC). O preço é pouca tensão e pouca corrente
    para os instrumentos.
  </p>

  <h2>Três jeitos de levar o FF para a área classificada</h2>
</div>
<div class="conceitos">
  {#each CONCEITOS as c, i (c.nome)}
    <div class="cartao conceito" class:principal={i === 1}>
      <strong>{c.nome}</strong>
      <span>{c.texto}</span>
    </div>
  {/each}
</div>

<div class="prosa">
  <h2>Por que a saída tem só uns 13 V</h2>
  <p>
    Para ficar dentro dos limites de segurança intrínseca, cada saída da barreira entrega cerca de
    <strong>13 V em vazio</strong> e no máximo <strong>43 mA</strong>. Com o consumo do instrumento a tensão
    <strong>cai</strong>: a folha de dados da Pepperl+Fuchs dá <strong>10 a 13 V</strong> conforme a carga (alguns
    modelos chegam a 14 V). Um transmissor que puxa 16 mA fica perto de 12 V; um posicionador com 26 mA, perto de 11 V.
  </p>
  <p>
    O instrumento FF precisa de <strong>9 V</strong> nos bornes. Num segmento comum a folga é de 10 V ou mais; atrás da
    barreira é de 1 a 4 V. Por isso medir <strong>11 a 12 V num instrumento ligado à barreira é normal</strong>: não
    compare com os 24 a 30 V do tronco.
  </p>
</div>

<Figura legenda="Toque numa saída e mude o consumo e o spur. Ligue um segundo instrumento, provoque um curto ou enfraqueça o tronco e veja os LEDs, a tensão e a curva da saída.">
  <CenaBarreira />
</Figura>

<div class="prosa"><h2>Regras de ouro da barreira de campo</h2></div>
<ol class="regras">
  {#each REGRAS as r (r.titulo)}
    <li><strong>{r.titulo}.</strong> {r.texto}</li>
  {/each}
</ol>

<div class="prosa"><h3>Valores de referência (folhas de dados Pepperl+Fuchs FieldBarrier)</h3></div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Item</th><th>RD0 / F2D0-FB-Ex4 (4 saídas)</th><th>R4D0-FB-IA (8, 10 ou 12 saídas)</th></tr></thead>
    <tbody>
      <tr><td><strong>Entrada (tronco)</strong></td><td>16 a 32 V</td><td>16 a 32 V (mín. 15 V em brown-out)</td></tr>
      <tr><td><strong>Tensão na saída</strong></td><td>10 a 13 V, conforme a carga</td><td>10 a 14 V, conforme a carga</td></tr>
      <tr><td><strong>Corrente por saída</strong></td><td>máx. 43 mA</td><td>máx. 43 mA (320 mA no total)</td></tr>
      <tr><td><strong>Curto na saída</strong></td><td>limitado em 50 mA</td><td>limitado em 53 mA</td></tr>
      <tr><td><strong>Instrumentos por saída</strong></td><td>1</td><td>1</td></tr>
      <tr><td><strong>Spur</strong></td><td>até 120 m</td><td>até 120 m</td></tr>
      <tr><td><strong>Saídas</strong></td><td>Ex ia IIC, FISCO e Entity</td><td>Ex ia IIC, FISCO e Entity</td></tr>
      <tr><td><strong>Isolação tronco–saídas</strong></td><td>375 V pico</td><td>375 V pico</td></tr>
      <tr><td><strong>Blindagem</strong></td><td>tronco capacitiva (≤ 5,7 nF) ou direta por jumper; spurs capacitiva</td><td>tronco capacitiva (5,7 nF) ou direta; spurs capacitiva (4,4 nF)</td></tr>
      <tr><td><strong>Consumo no tronco</strong></td><td colspan="2">~28 mA sem carga; ~115 mA a 16 V com 4 × 20 mA nas saídas (RD0-FB-Ex4)</td></tr>
    </tbody>
  </table>
</div>
<div class="prosa">
  <p class="obs">Os valores mudam entre modelos e versões: confira sempre a etiqueta e a folha de dados da barreira instalada.</p>
</div>

<Destaque tipo="campo" titulo="Medindo atrás da barreira">
  <p>
    Use multímetro certificado para a área e permissão de trabalho. Meça com o instrumento <strong>ligado</strong>
    (em vazio a saída mostra 13 V e engana). Compare cada saída com a linha de base do comissionamento. Se todas as
    saídas de uma barreira caem juntas, meça a <strong>entrada</strong> da barreira antes de culpar os spurs.
  </p>
</Destaque>

<Destaque tipo="dica" titulo="Defeitos de barreira na bancada">
  <p>
    A <a href={link('fieldbus/diagnostico/b-normal')}>bancada de diagnóstico</a> tem uma rede com barreira Ex: curto
    numa saída, dois instrumentos na mesma saída, tronco em brown-out, jumper de blindagem e terminador desligado.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.barreiras} geradores={GERADORES.barreiras} grupo="fieldbus" id="barreiras" />

<style>
  .conceitos {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
  .conceito {
    display: grid;
    gap: 0.3rem;
    align-content: start;
  }
  .conceito span {
    color: var(--texto-2);
    font-size: 0.9rem;
    line-height: 1.45;
  }
  .conceito.principal {
    border-color: #4fc3f7;
    box-shadow: inset 0 3px 0 #4fc3f7;
  }
  .regras {
    max-width: 72ch;
    display: grid;
    gap: 0.45rem;
    padding-left: 1.4rem;
  }
  .obs {
    font-size: 0.88rem;
    color: var(--texto-2);
  }
</style>
