<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import { CABOS, TABELA_SPUR, type TipoCabo } from '../../../lib/fieldbus/segmento'
  import CenaManchester from '../CenaManchester.svelte'
  import CenaSegmento from '../CenaSegmento.svelte'
  import CenaTerminadores from '../CenaTerminadores.svelte'
  import CenaTopologias from '../CenaTopologias.svelte'

  const cabos = Object.entries(CABOS) as [TipoCabo, (typeof CABOS)[TipoCabo]][]
  let faixaAnterior = 0
  const spurs = TABELA_SPUR.map((l) => {
    const de = faixaAnterior + 1
    faixaAnterior = l.ate
    return { faixa: de === l.ate ? `${de}` : `${de} a ${l.ate}`, maxM: l.maxM }
  })
</script>

<div class="prosa">
  <p>
    A camada física do H1 é definida pela <strong>IEC 61158-2</strong>. O mesmo par trançado leva a alimentação DC e o
    sinal digital. Entender como esses dois convivem explica quase todos os defeitos de campo.
  </p>

  <h2>Como o equipamento “fala”</h2>
  <p>
    O equipamento consome uma corrente constante (10 a 30 mA) para se alimentar. Para transmitir, ele
    <strong>varia essa corrente</strong> em torno do valor de repouso. A variação passa pelos dois terminadores de 100 Ω
    (50 Ω em paralelo) e vira uma tensão de <strong>0,75 a 1 V pico a pico</strong> na saída do transmissor, que chega
    aos outros equipamentos já atenuada pelo cabo. O receptor ainda entende a partir de <strong>150 mV</strong>.
  </p>
  <p>
    Os bits usam a codificação <strong>Manchester</strong>: a informação está na transição no meio de cada bit. Assim o
    sinal tem média zero (não mexe na alimentação DC) e o receptor recupera o relógio do próprio sinal.
  </p>
</div>

<Figura legenda="Codificação Manchester: bit 1 sobe no meio, bit 0 desce. Toque nos bits.">
  <CenaManchester />
</Figura>

<div class="prosa">
  <h2>Condicionador de energia e terminadores</h2>
  <p>
    Uma fonte comum mantém a tensão fixa a qualquer custo: para o sinal ela é um curto. Por isso o segmento é
    alimentado por um <strong>condicionador de energia</strong> (power conditioner), que entrega a tensão DC mas tem
    impedância alta na frequência do sinal. Fontes redundantes ficam antes do condicionador.
  </p>
  <p>
    O <strong>terminador</strong> é um resistor de 100 Ω em série com um capacitor de 1 µF. O capacitor bloqueia o DC
    (o terminador não consome corrente de alimentação) e o resistor casa a impedância do cabo, evitando reflexões. São
    <strong>exatamente dois por segmento</strong>, um em cada ponta do tronco. Muitos condicionadores e couplers têm o
    terminador embutido, com chave ou jumper: é aí que nascem os erros de “terminador a mais” ou “a menos”.
  </p>
</div>

<Figura legenda="Mude o número de terminadores e o tipo de alimentação e veja o sinal no osciloscópio.">
  <CenaTerminadores />
</Figura>

<div class="prosa">
  <h2>Topologia: tronco, spurs e couplers</h2>
  <p>
    O <strong>tronco</strong> (trunk) é o cabo principal, entre o condicionador e a última caixa. Os
    <strong>spurs</strong> são as derivações até cada equipamento. Em refinaria o usual é tronco até uma caixa de
    campo com <strong>device couplers</strong> (os “bricks”), que têm <strong>proteção de curto por spur</strong>: um
    spur em curto é desligado sozinho e o resto do segmento continua vivo.
  </p>
</div>

<Figura legenda="As topologias mais comuns. Toque para comparar.">
  <CenaTopologias />
</Figura>

<div class="prosa">
  <h2>Projeto do segmento: tensão, comprimento e spur</h2>
  <p>
    A corrente de todos os equipamentos passa pelo tronco. A queda de tensão no cabo (ida e volta) é o que mais limita
    o segmento: o último equipamento precisa de pelo menos <strong>9 V</strong> nos bornes. Faça a conta antes de
    acrescentar um equipamento novo.
  </p>
</div>

<Figura legenda="Projete o segmento: o quadradinho de cada equipamento muda de cor conforme a tensão que sobra.">
  <CenaSegmento />
</Figura>

<div class="prosa"><h3>Cabos</h3></div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Tipo</th><th>Construção</th><th>Resistência</th><th>Comprimento máx.</th></tr></thead>
    <tbody>
      {#each cabos as [id, c] (id)}
        <tr><td><strong>{c.nome}</strong></td><td>{c.descricao}</td><td>{c.ohmKm} Ω/km por condutor</td><td>{c.maxM} m</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="prosa"><h3>Spur máximo (um equipamento por spur)</h3></div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Equipamentos no segmento</th><th>Spur máximo</th></tr></thead>
    <tbody>
      {#each spurs as s (s.faixa)}
        <tr><td>{s.faixa}</td><td>{s.maxM} m</td></tr>
      {/each}
    </tbody>
  </table>
</div>
<div class="prosa">
  <p class="obs">Cada equipamento a mais no mesmo spur tira 30 m do limite. O comprimento total (tronco + todos os spurs) entra no limite do cabo.</p>
</div>

<Destaque tipo="norma" titulo="Blindagem e aterramento">
  <p>
    A blindagem precisa ser <strong>contínua</strong> do condicionador até cada equipamento e
    <strong>aterrada em um só ponto</strong>, normalmente no painel. No campo, isole a malha nas caixas de junção e
    nos prensa-cabos. Blindagem aterrada em dois pontos é uma das causas mais comuns de ruído. Detalhes, animação do
    laço de terra e como testar: <a href={link('fieldbus/aterramento')}>Aterramento</a>.
  </p>
</Destaque>

<Destaque tipo="campo" titulo="Área classificada">
  <p>
    Em zona com atmosfera explosiva o segmento segue um conceito de segurança: <strong>FISCO</strong> (segurança
    intrínseca com limites simples), <strong>Entity</strong> ou o <strong>High Power Trunk</strong> com barreiras de
    campo (tronco com energia normal e spurs intrinsecamente seguros). A segurança intrínseca reduz a corrente
    disponível e, com ela, o número de equipamentos por segmento. Com barreira de campo, cada instrumento recebe uns
    13 V que caem com o consumo: veja <a href={link('fieldbus/barreiras')}>Barreiras Ex</a>.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.fisica} geradores={GERADORES.fisica} grupo="fieldbus" id="fisica" />

<style>
  .obs {
    font-size: 0.9rem;
    color: var(--texto-2);
  }
</style>
