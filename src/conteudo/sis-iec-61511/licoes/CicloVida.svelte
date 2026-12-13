<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'

  const fases = [
    { nome: 'Análise de perigos e riscos', det: 'HAZOP ou similar identifica os cenários perigosos e suas consequências.' },
    { nome: 'Alocação das funções', det: 'LOPA ou gráfico de risco decide quais cenários precisam de SIF e com qual SIL.' },
    { nome: 'Especificação (SRS)', det: 'A SRS descreve cada SIF: o que mede, limite de trip, estado seguro, tempo de resposta, SIL, testes.' },
    { nome: 'Projeto e engenharia', det: 'Escolha de arquitetura e equipamentos, cálculo de PFD, programação da lógica.' },
    { nome: 'Instalação, comissionamento e validação', det: 'TAF na fábrica, montagem, TAC/validação em campo provando que a SIF faz o que a SRS pede.' },
    { nome: 'Operação e manutenção', det: 'Testes de prova periódicos, gestão de bypass, registro de demandas e falhas.' },
    { nome: 'Modificação', det: 'Toda mudança passa por gestão de mudança (MOC) e volta à fase adequada do ciclo.' },
    { nome: 'Descomissionamento', det: 'Retirar uma SIF também é uma mudança com análise de impacto.' },
  ]
  let ativa = $state(0)
</script>

<p>
  A IEC 61511 organiza tudo num <strong>ciclo de vida de segurança</strong>. Cada fase gera documentos que alimentam a
  próxima, e por cima de todas correm a gestão da segurança funcional, a verificação e as <strong>avaliações de
  segurança funcional (FSA)</strong>.
</p>

<Figura legenda="Toque numa fase para ver o que acontece nela.">
  <div class="ciclo">
    <svg viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="110" class="trilho" />
      <circle cx="150" cy="150" r="110" class="progresso" style:stroke-dasharray="{((ativa + 1) / fases.length) * 691} 691" />
      {#each fases as _, i (i)}
        {@const a = (i / fases.length) * Math.PI * 2 - Math.PI / 2}
        <circle cx={150 + 110 * Math.cos(a)} cy={150 + 110 * Math.sin(a)} r={i === ativa ? 15 : 11} class="no" class:atual={i === ativa} />
        <text x={150 + 110 * Math.cos(a)} y={150 + 110 * Math.sin(a) + 4} class="num">{i + 1}</text>
      {/each}
      <text x="150" y="146" class="meio">Ciclo de vida</text>
      <text x="150" y="162" class="meio2">IEC 61511</text>
    </svg>
    <div class="lista">
      {#each fases as f, i (f.nome)}
        <button class:atual={i === ativa} onclick={() => (ativa = i)}><span class="tag-mono">{i + 1}</span> {f.nome}</button>
      {/each}
      <p class="det" aria-live="polite">{fases[ativa].det}</p>
    </div>
  </div>
</Figura>

<h3>Os documentos que o técnico mais encontra</h3>
<ul>
  <li><strong>SRS</strong> (especificação de requisitos de segurança): a "carteira de identidade" de cada SIF. Antes de mexer numa SIF, leia a SRS.</li>
  <li><strong>Matriz de causa e efeito</strong>: tabela que mostra qual causa (ex.: <code>PAHH-201</code>) dispara quais efeitos (fechar <code>SDV-201</code>, parar <code>P-201</code>).</li>
  <li><strong>Procedimento de teste de prova</strong>: o passo a passo para testar a SIF de ponta a ponta e registrar o resultado.</li>
</ul>

<Destaque tipo="norma">
  <p>
    A norma exige que as pessoas envolvidas em cada fase tenham <strong>competência</strong> comprovada e que as
    mudanças passem por análise de impacto. Trocar um transmissor por outro modelo, mudar um setpoint de trip ou o
    intervalo de teste são modificações.
  </p>
</Destaque>

<Destaque tipo="dica" titulo="Edição da norma">
  <p>
    A edição em uso é a 2ª (2016, com emenda de 2017) e já existe revisão em andamento. Confira sempre a edição
    adotada no seu projeto.
  </p>
</Destaque>

<style>
  .ciclo { display: grid; gap: 1rem; width: 100%; align-items: center; }
  @media (min-width: 640px) { .ciclo { grid-template-columns: 260px 1fr; } }
  svg { width: 100%; max-width: 260px; margin: 0 auto; display: block; }
  .trilho { fill: none; stroke: var(--borda); stroke-width: 6; }
  .progresso { fill: none; stroke: var(--destaque); stroke-width: 6; transform: rotate(-90deg); transform-origin: 150px 150px; transition: stroke-dasharray 0.4s; }
  .no { fill: var(--superficie-2); stroke: var(--borda); stroke-width: 2; transition: r 0.2s; }
  .no.atual { fill: var(--destaque); stroke: var(--destaque); }
  .num { fill: var(--texto); font: 700 11px var(--fonte-mono); text-anchor: middle; pointer-events: none; }
  .meio { fill: var(--texto); font: 700 15px var(--fonte); text-anchor: middle; }
  .meio2 { fill: var(--texto-2); font: 600 12px var(--fonte); text-anchor: middle; }
  .lista { display: grid; gap: 0.3rem; text-align: left; }
  .lista button { display: flex; gap: 0.5rem; padding: 0.4rem 0.6rem; border: 1px solid var(--borda); border-radius: 8px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.9rem; text-align: left; cursor: pointer; }
  .lista button.atual { border-color: var(--destaque); background: var(--destaque-fundo); }
  .det { margin: 0.4rem 0 0; padding: 0.6rem; border-radius: 8px; background: var(--superficie-2); }
</style>
