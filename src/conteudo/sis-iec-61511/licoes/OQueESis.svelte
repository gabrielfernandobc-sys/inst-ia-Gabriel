<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import FiguraSif from '../pratica/FiguraSif.svelte'
  import MonteMalha from '../../../components/aula/MonteMalha.svelte'
  import { malhaSis } from '../../exercicios/malhas'
</script>

<p>
  Numa refinaria, o sistema de controle (SDCD, ou <strong>BPCS</strong>) mantém o processo no ponto de operação.
  Mas controle falha: um transmissor trava, uma válvula agarra, o operador se distrai. Quando isso acontece e o
  processo caminha para uma condição perigosa, quem age é o <strong>Sistema Instrumentado de Segurança (SIS)</strong>.
</p>

<h3>SIS, SIF e estado seguro</h3>
<ul>
  <li><strong>SIS</strong> é o conjunto de sensores, lógica e elementos finais dedicado à segurança, separado do controle.</li>
  <li><strong>SIF</strong> (função instrumentada de segurança) é <em>uma</em> proteção específica dentro do SIS, por exemplo: "pressão muito alta no vaso V-101 fecha a entrada de carga". Um SIS costuma ter dezenas de SIFs.</li>
  <li><strong>Estado seguro</strong> é a condição para onde a SIF leva o processo: válvula fechada, forno apagado, bomba parada, despressurização aberta.</li>
</ul>

<Figura legenda="Uma SIF tem sempre três partes: sensor, lógica e elemento final. O pulso mostra o caminho do trip.">
  <div class="fig"><FiguraSif /></div>
</Figura>

<p>
  No P&amp;ID, os instrumentos de SIS aparecem com tags próprios (por exemplo <Tag>PT-201B</Tag> separado do
  <Tag>PT-201A</Tag> do controle), a lógica costuma vir num losango dentro de um quadrado e as válvulas de bloqueio
  como <Tag>XV</Tag> ou <Tag>SDV</Tag>.
</p>

<h3>Monte você mesmo</h3>
<MonteMalha exercicio={malhaSis} />

<h3>As normas por trás</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Norma</th><th>Para quem</th><th>O que cobre, em resumo</th></tr></thead>
    <tbody>
      <tr><td><strong>IEC 61508</strong></td><td>Fabricantes de equipamentos</td><td>Norma "mãe" de segurança funcional, para qualquer setor. É por ela que um transmissor ou CLP recebe certificação SIL.</td></tr>
      <tr><td><strong>IEC 61511</strong></td><td>Usuário final e projetistas na indústria de processo</td><td>Aplica a 61508 ao mundo de refinarias e petroquímicas: como especificar, projetar, operar, testar e modificar um SIS.</td></tr>
      <tr><td><strong>ISA-84 (ANSI/ISA-61511)</strong></td><td>Mesmo público, nos EUA</td><td>Adoção americana da IEC 61511, com poucas diferenças. Na prática, "ISA-84" e "61511" são falados como sinônimos.</td></tr>
      <tr><td><strong>Petrobras N-2595</strong></td><td>Projetos e unidades da Petrobras</td><td>Critérios de projeto, operação e manutenção de SIS nas unidades industriais, alinhados à IEC 61511.</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="norma">
  <p>
    A ideia central da IEC 61511 é que segurança não se compra num equipamento: ela é <strong>gerenciada ao longo de
    toda a vida</strong> da função, da análise de risco até o descomissionamento, com pessoas competentes e registros.
  </p>
</Destaque>

<h3>Por que separar controle de segurança?</h3>
<p>
  Se a mesma falha (um transmissor travado, por exemplo) puder ao mesmo tempo causar o desvio e impedir a proteção,
  a proteção não vale nada. Por isso a norma pede <strong>independência</strong>: sensores, lógica e válvulas da SIF
  não devem depender do controle. Exceções existem, mas precisam ser justificadas e entram no cálculo.
</p>

<Destaque tipo="campo">
  <p>
    Bypass de SIF é a situação mais perigosa do dia a dia. Toda inibição deve ter autorização, registro, prazo e
    medida compensatória (como vigilância do operador). Bypass esquecido já causou acidentes graves no mundo todo.
  </p>
</Destaque>

<style>
  .fig {
    width: 100%;
    max-width: 520px;
  }
</style>
