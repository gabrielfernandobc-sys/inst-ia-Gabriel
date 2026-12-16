<script lang="ts">
  // Aba Comunicadores: como ligar o comunicador HART/FF, quando usar o resistor de 250 Ω, erros comuns
  // e os simuladores dos comunicadores tipo 475 e tipo Trex, com menus que se percorrem nos botões do aparelho.
  import type { Component } from 'svelte'
  import ChecagemRapida from '../components/modulo/ChecagemRapida.svelte'
  import SimuladorComunicador from '../components/comunicadores/SimuladorComunicador.svelte'
  import Erros from '../components/comunicadores/licoes/Erros.svelte'
  import LigarFF from '../components/comunicadores/licoes/LigarFF.svelte'
  import OndeLigar from '../components/comunicadores/licoes/OndeLigar.svelte'
  import Resistor from '../components/comunicadores/licoes/Resistor.svelte'
  import SinalHart from '../components/comunicadores/licoes/SinalHart.svelte'
  import { GERADORES } from '../lib/comunicadores/geradores'
  import { VERIFICACAO } from '../lib/comunicadores/verificacao'
  import { link } from '../lib/rota.svelte'

  let { secao }: { secao?: string } = $props()

  interface Licao {
    id: string
    titulo: string
    resumo: string
    componente: Component
  }
  const LICOES: Licao[] = [
    { id: 'sinal', titulo: 'Como o HART conversa no 4–20 mA', resumo: 'FSK de 1200/2200 Hz por cima da corrente, sem mudar a leitura.', componente: SinalHart },
    { id: 'ligacao', titulo: 'Onde ligar o comunicador', resumo: 'Nos bornes do transmissor ou sobre o resistor. Toque nos pontos e veja o resultado.', componente: OndeLigar },
    { id: 'resistor', titulo: 'Quando o resistor de 250 Ω é necessário', resumo: 'Mínimo de 230 Ω para o HART e máximo pela tensão da fonte.', componente: Resistor },
    { id: 'erros', titulo: 'Erros comuns', resumo: 'Fonte, série, bornes de mA, malha em automático, zero com pressão, bloco em OOS…', componente: Erros },
    { id: 'fieldbus', titulo: 'Comunicador no Fieldbus e os blocos', resumo: 'Ligação no segmento H1 e a função de RB, TB, AI, PID e AO.', componente: LigarFF },
  ]
  const APARELHOS = [
    {
      id: '475' as const,
      titulo: 'Comunicador tipo 475',
      resumo: 'Menu clássico numerado (Online › Device setup…), teclas rápidas, valores pendentes e SEND. HART e FF.',
    },
    {
      id: 'trex' as const,
      titulo: 'Comunicador tipo Trex',
      resumo: 'Tela de toque com Overview, Configure e Service Tools, assistente de ligação, resistor interno e alimentação da malha. HART e FF.',
    },
  ]

  const licao = $derived(LICOES.find((l) => l.id === secao))
  const aparelho = $derived(APARELHOS.find((a) => a.id === secao))
  const indice = $derived(licao ? LICOES.indexOf(licao) : -1)
</script>

{#snippet aviso()}
  <p class="aviso-sim">
    <strong>Simulação educativa.</strong> Os aparelhos são desenhos genéricos inspirados no 475 Field Communicator e no AMS Trex, com menus
    simplificados de um transmissor genérico; não reproduzem o software do fabricante. Siga o manual do equipamento, a permissão de
    trabalho e a classificação da área. Marcas citadas pertencem aos respectivos donos.
  </p>
{/snippet}

{#if aparelho}
  <nav class="trilha-nav"><a href={link('comunicadores')}>Comunicadores</a> › {aparelho.titulo}</nav>
  <header class="cabecalho">
    <p class="sobretitulo">Simulador</p>
    <h1>{aparelho.titulo}</h1>
    <p>{aparelho.resumo} Ligue o aparelho, escolha onde prender as garras e percorra os menus pelos botões.</p>
  </header>
  {@render aviso()}
  {#key aparelho.id}
    <SimuladorComunicador aparelho={aparelho.id} />
  {/key}
  <nav class="vizinhos">
    {#each APARELHOS.filter((a) => a.id !== aparelho.id) as a (a.id)}
      <a class="botao botao-secundario" href={link(`comunicadores/${a.id}`)}>Abrir o {a.titulo.replace('Comunicador ', '')}</a>
    {/each}
    <a class="botao botao-secundario" href={link('comunicadores/erros')}>Erros comuns</a>
  </nav>
{:else if licao}
  <nav class="trilha-nav"><a href={link('comunicadores')}>Comunicadores</a> › Lição {indice + 1} de {LICOES.length}</nav>
  <header class="cabecalho">
    <p class="sobretitulo">Comunicadores</p>
    <h1>{licao.titulo}</h1>
  </header>
  <article class="licao">
    <licao.componente />
    {#if VERIFICACAO[licao.id] || GERADORES[licao.id]}
      {#key licao.id}
        <ChecagemRapida perguntas={VERIFICACAO[licao.id] ?? []} geradores={GERADORES[licao.id]} grupo="comunicadores" id={licao.id} />
      {/key}
    {/if}
  </article>
  <nav class="vizinhos">
    {#if indice > 0}<a class="botao botao-secundario" href={link(`comunicadores/${LICOES[indice - 1].id}`)}>← {LICOES[indice - 1].titulo}</a>{/if}
    {#if indice < LICOES.length - 1}
      <a class="botao" href={link(`comunicadores/${LICOES[indice + 1].id}`)}>{LICOES[indice + 1].titulo} →</a>
    {:else}
      <a class="botao" href={link('comunicadores/475')}>Praticar no simulador →</a>
    {/if}
  </nav>
{:else}
  <header class="cabecalho">
    <p class="sobretitulo">Comunicadores</p>
    <h1>Comunicador de campo: ligar, configurar e não errar</h1>
    <p>
      Onde prender as garras, quando o resistor de 250 Ω é necessário, os erros que derrubam uma malha e os menus dos comunicadores
      HART e Foundation Fieldbus, tudo animado. Nos simuladores, os botões do próprio aparelho percorrem os menus.
    </p>
  </header>
  {@render aviso()}

  <section class="grupo">
    <h2>Simuladores</h2>
    <div class="aparelhos">
      {#each APARELHOS as a (a.id)}
        <a class="cartao aparelho" href={link(`comunicadores/${a.id}`)}>
          <svg viewBox="0 0 64 96" width="52" height="78" aria-hidden="true">
            {#if a.id === '475'}
              <rect x="10" y="6" width="44" height="86" rx="9" fill="#3a3f46" />
              <rect x="15" y="12" width="34" height="34" rx="2" fill="#e8edf2" />
              <rect x="15" y="12" width="34" height="6" fill="#1d4f8f" />
              <rect x="18" y="22" width="28" height="4" fill="#2f6db5" />
              {#each [0, 1, 2] as i (i)}{#each [0, 1, 2] as j (j)}<rect x={18 + j * 10} y={60 + i * 9} width="8" height="6" rx="1.5" fill="#5a616b" />{/each}{/each}
              <circle cx="32" cy="52" r="3.5" fill="#f5b74a" />
            {:else}
              <rect x="6" y="6" width="52" height="86" rx="12" fill="#2b3037" stroke="#5d6670" stroke-width="4" />
              <rect x="13" y="13" width="38" height="52" rx="3" fill="#f4f6f9" />
              <rect x="13" y="13" width="38" height="8" fill="#26364a" />
              <rect x="16" y="25" width="32" height="7" rx="2" fill="#fff" stroke="#dfe5ed" />
              <rect x="16" y="35" width="32" height="7" rx="2" fill="#fff" stroke="#dfe5ed" />
              <rect x="13" y="57" width="38" height="8" fill="#1b2430" />
              <circle cx="32" cy="78" r="4" fill="#3e9a5c" />
              <rect x="13" y="74" width="8" height="8" rx="2" fill="#b4483f" />
            {/if}
          </svg>
          <div>
            <strong>{a.titulo}</strong>
            <span>{a.resumo}</span>
          </div>
        </a>
      {/each}
    </div>
  </section>

  <section class="grupo">
    <h2>Aprenda antes de ligar</h2>
    <ol class="lista">
      {#each LICOES as l, i (l.id)}
        <li>
          <a class="cartao item" href={link(`comunicadores/${l.id}`)}>
            <span class="n">{i + 1}</span>
            <span><strong>{l.titulo}</strong><small>{l.resumo}</small></span>
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  .trilha-nav {
    margin-bottom: 0.75rem;
    font-size: 0.9rem;
    color: var(--texto-2);
  }
  .trilha-nav a {
    text-decoration: none;
  }
  .cabecalho {
    margin-bottom: 1rem;
  }
  .cabecalho h1 {
    font-size: clamp(1.4rem, 4vw, 1.9rem);
  }
  .cabecalho p {
    margin: 0.5rem 0 0;
    color: var(--texto-2);
    max-width: 72ch;
  }
  .sobretitulo {
    margin: 0 0 0.35rem !important;
    color: var(--destaque) !important;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .aviso-sim {
    margin: 0 0 1.25rem;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--borda);
    border-left: 4px solid var(--fluido);
    border-radius: 8px;
    background: var(--superficie);
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .aviso-sim strong {
    color: var(--texto);
  }
  .grupo {
    margin-bottom: 1.75rem;
  }
  .grupo h2 {
    margin-bottom: 0.6rem;
    font-size: 1.25rem;
  }
  .aparelhos {
    display: grid;
    gap: 0.75rem;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  }
  .aparelho {
    display: flex;
    gap: 1rem;
    align-items: center;
    color: var(--texto);
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .aparelho:hover,
  .item:hover {
    border-color: var(--destaque);
  }
  .aparelho div {
    display: grid;
    gap: 0.25rem;
  }
  .aparelho span {
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .lista {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .item {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    padding: 0.8rem 1rem;
    color: var(--texto);
    text-decoration: none;
  }
  .item span:last-child {
    display: grid;
    gap: 0.15rem;
  }
  .item small {
    color: var(--texto-2);
    font-size: 0.86rem;
  }
  .n {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--destaque-fundo);
    color: var(--destaque);
    font-weight: 700;
  }
  .licao {
    max-width: 860px;
  }
  .licao :global(p) {
    line-height: 1.6;
  }
  .vizinhos {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: space-between;
    margin-top: 1.5rem;
  }
</style>
