<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import CenaAterramento from '../CenaAterramento.svelte'

  const TERRAS = [
    {
      nome: 'Terra de proteção e equipotencialização',
      texto: 'Carcaças, caixas, barreiras e bandejas ligadas à malha de terra. É segurança de pessoas e, na área classificada, evita faísca por diferença de potencial. Sempre feito, por cabo próprio, independente do fieldbus.',
      cor: 'ok',
    },
    {
      nome: 'Blindagem do cabo',
      texto: 'Protege o par contra interferência e drena o ruído para a terra. Contínua do painel até cada instrumento e aterrada em um ponto (ou direto num ponto e por capacitor nos outros, se o projeto pedir).',
      cor: 'destaque',
    },
    {
      nome: 'Condutores (+) e (−)',
      texto: 'Nunca aterrados. O FF é um par balanceado e flutuante: o receptor lê só a diferença entre os fios, e o ruído que chega igual nos dois se cancela. Um fio encostado na terra acaba com esse cancelamento.',
      cor: 'perigo',
    },
  ]

  const MONTAGEM = [
    'Em cada caixa de junção, ligue as malhas de entrada e de saída num borne de blindagem: a continuidade não pode quebrar.',
    'No instrumento, corte a malha rente, isole com termocontrátil e não a ligue ao parafuso de terra da carcaça, a não ser que o conceito do projeto mande.',
    'Cuidado com prensa-cabos metálicos que prendem a malha no corpo (tipo EMC): eles viram um segundo ponto de terra sem ninguém perceber.',
    'Não deixe malha exposta nos bornes: com vibração ela encosta na carcaça.',
    'Carcaças sempre aterradas e equipotencializadas, por cabo próprio, independente da blindagem.',
    'Nunca aterre o (+) ou o (−). Osciloscópio com ponta aterrada faz exatamente isso: use entrada diferencial ou isolada.',
    'Na área classificada, aterrar a blindagem em mais de um ponto só com equipotencialização garantida (IEC 60079-14). Sem isso, um ponto só ou capacitivo no campo.',
    'Separe o cabo FF dos cabos de força (bandeja própria ou distância) e cruze a 90°.',
    'Protetores de surto, se houver, precisam de terra local curto e de baixa impedância.',
  ]

  const TESTE = [
    'Segmento desligado, instrumentos desconectados e o ponto de aterramento da blindagem no painel solto.',
    'Blindagem–terra: mais de 20 MΩ. Se der baixo, existe outro ponto de terra no campo: vá abrindo caixas até achar.',
    '(+) e (−) para blindagem e para terra: mais de 20 MΩ. Baixo = fuga (água, isolação danificada).',
    'Continuidade da blindagem de ponta a ponta (com um jumper provisório no campo): poucos ohms.',
    'Religue o ponto do painel, energize e confira no diagnóstico: desbalanço baixo e ruído igual ao da linha de base.',
  ]
</script>

<div class="prosa">
  <p>
    Boa parte dos problemas intermitentes de fieldbus, como ruído, retransmissões e equipamentos que somem quando um
    motor parte, nasce no <strong>aterramento e na blindagem</strong>. E é o tipo de defeito que não aparece no teste
    de bancada: só no campo, com as cargas da planta ligadas.
  </p>
  <h2>Três coisas diferentes que chamamos de “terra”</h2>
</div>
<div class="terras">
  {#each TERRAS as t (t.nome)}
    <div class="cartao terra {t.cor}">
      <strong>{t.nome}</strong>
      <span>{t.texto}</span>
    </div>
  {/each}
</div>

<div class="prosa">
  <h2>Por que aterrar a blindagem num ponto só</h2>
  <p>
    O terra do painel e o terra do campo nunca estão exatamente no mesmo potencial. Quando um motor grande parte,
    acontece uma falta à terra ou cai um raio, a diferença entre eles sobe para alguns volts. Se a blindagem está
    ligada nas duas pontas, ela fecha um <strong>laço</strong> com a malha de terra e essa diferença faz circular
    corrente <strong>pela blindagem</strong>, que induz ruído justamente no par que ela deveria proteger.
  </p>
</div>

<Figura legenda="Escolha como a blindagem está ligada e parta o motor. Com dois pontos, a corrente circula pelo laço e o ruído aparece no osciloscópio.">
  <CenaAterramento />
</Figura>

<div class="prosa">
  <h2>Aterramento capacitivo</h2>
  <p>
    É o meio-termo: direto num ponto e por um <strong>capacitor de poucos nF</strong> nos outros. O capacitor deixa a
    interferência de alta frequência ir para a terra local, mas em 60 Hz a reatância dele é enorme (5,7 nF dá cerca de
    465 kΩ), então quase não circula corrente e não há laço. É o padrão de fábrica das barreiras e couplers
    Pepperl+Fuchs no campo; um jumper troca para aterramento direto quando o conceito da planta pede
    (<a href={link('fieldbus/barreiras')}>veja as barreiras Ex</a>).
  </p>

  <h2>Regras práticas na montagem</h2>
</div>
<ul class="lista-regras">
  {#each MONTAGEM as m (m)}<li>{m}</li>{/each}
</ul>

<div class="prosa"><h2>Como testar o aterramento</h2></div>
<ol class="lista-regras">
  {#each TESTE as t (t)}<li>{t}</li>{/each}
</ol>

<Destaque tipo="atencao" titulo="Teste de isolação">
  <p>
    Desconecte os instrumentos, o condicionador e a barreira antes de usar o megômetro: a tensão de teste danifica a
    eletrônica. Em área classificada, o teste de isolação exige liberação de gás e equipamento adequado.
  </p>
</Destaque>

<Destaque tipo="norma" titulo="O que pedem as normas e guias">
  <p>
    A IEC 61158-2 e os guias de engenharia da Fieldbus Foundation pedem blindagem contínua aterrada em um ponto,
    admitindo o aterramento capacitivo. A IEC 60079-14 trata da equipotencialização na área classificada e da
    blindagem dos circuitos Ex i. A NR-10 cobre o aterramento de proteção. O que vale na sua planta é o
    <strong>conceito de aterramento do projeto</strong>: siga-o em todas as caixas.
  </p>
</Destaque>

<Destaque tipo="dica" titulo="Veja o defeito na bancada">
  <p>
    Na <a href={link('fieldbus/diagnostico/blindagem-dois-pontos')}>bancada de diagnóstico</a>, compare o caso da
    blindagem em dois pontos com o da água na caixa: os dois têm ruído alto, mas só a fuga para a terra aparece como
    desbalanço.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.aterramento} geradores={GERADORES.aterramento} grupo="fieldbus" id="aterramento" />

<style>
  .terras {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
  .terra {
    display: grid;
    gap: 0.3rem;
    align-content: start;
    border-top: 4px solid var(--c);
  }
  .terra.ok {
    --c: var(--ok);
  }
  .terra.destaque {
    --c: var(--destaque);
  }
  .terra.perigo {
    --c: var(--perigo);
  }
  .terra span {
    color: var(--texto-2);
    font-size: 0.9rem;
    line-height: 1.45;
  }
  .lista-regras {
    max-width: 72ch;
    display: grid;
    gap: 0.4rem;
    padding-left: 1.4rem;
  }
</style>
