<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraCamadasNormas from '../figuras/FiguraCamadasNormas.svelte'
</script>

<p>
  A Petrobras mantém um conjunto próprio de normas técnicas, identificadas pela letra <strong>N</strong> seguida de um
  número (N-58, N-1882, N-2595…). Elas são elaboradas pela <strong>CONTEC</strong> (Comissão de Normalização Técnica
  da empresa) e passam por revisões identificadas por letra (rev. A, B, C…).
</p>

<h3>Como elas se encaixam com as outras normas</h3>
<ul>
  <li>As N- <strong>não substituem</strong> leis e NRs: estas são obrigatórias para todos.</li>
  <li>Elas costumam <strong>adotar e complementar</strong> normas internacionais (ISA, IEC, API) e ABNT, definindo escolhas que a norma geral deixa em aberto: tipos preferenciais de instrumentos, formatos de documento, materiais.</li>
  <li>Em projetos e contratos para a Petrobras, as N- citadas na especificação passam a ser <strong>requisito contratual</strong>.</li>
</ul>

<Figura legenda="Os requisitos descem em camadas: o que é lei vale para todos; as N- completam as normas gerais; o projeto cita as N- e o campo executa.">
  <div class="fig-anim"><FiguraCamadasNormas /></div>
</Figura>

<h3>Mapa das N- que mais aparecem para instrumentação</h3>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Grupo</th><th>Normas</th></tr></thead>
    <tbody>
      <tr><td>Projeto de instrumentação</td><td>N-1882 (critérios de projeto), N-1883 (apresentação do projeto), N-2833 (formulários e listas), N-2802 (folhas de dados), N-2791 (detalhes de instalação), N-1931 (material de tubulação de instrumentos)</td></tr>
      <tr><td>Montagem</td><td>N-858 (construção, montagem e condicionamento de instrumentação)</td></tr>
      <tr><td>Simbologia e identificação</td><td>N-58 (símbolos de fluxogramas), N-1521 (identificação de equipamentos), N-1522 (identificação de tubulações), N-75 (abreviaturas)</td></tr>
      <tr><td>Documentação</td><td>N-381 (execução de desenhos), N-1710 (codificação de documentos), N-2064 (emissão e revisão de documentos)</td></tr>
      <tr><td>Segurança</td><td>N-2595 (sistemas instrumentados de segurança), N-2900 (gerenciamento de alarmes), N-2914 (detecção e alarme de fogo e gás em instalações terrestres)</td></tr>
    </tbody>
  </table>
</div>

<Destaque tipo="norma" titulo="Sobre o acesso ao texto">
  <p>
    O texto das N- pertence à Petrobras e é disponibilizado a empregados, fornecedores e contratadas. Aqui você
    encontra só o papel de cada norma, explicado com palavras próprias. Números e revisões mudam: confirme sempre a
    revisão vigente pelo canal oficial antes de usar em um projeto.
  </p>
</Destaque>
