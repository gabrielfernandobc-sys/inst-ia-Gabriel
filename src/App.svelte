<script lang="ts">
  import BotaoInstalar from './components/BotaoInstalar.svelte'
  import { link, rota } from './lib/rota.svelte'
  import Inicio from './pages/Inicio.svelte'
  import Modulo from './pages/Modulo.svelte'
  import Modulos from './pages/Modulos.svelte'
  import Progresso from './pages/Progresso.svelte'
  import Sobre from './pages/Sobre.svelte'
  import Glossario from './pages/Glossario.svelte'
  import Duvidas from './pages/Duvidas.svelte'
  import Simulacoes from './pages/Simulacoes.svelte'
  import Calculos from './pages/Calculos.svelte'
  import Fieldbus from './pages/Fieldbus.svelte'
  import Comunicadores from './pages/Comunicadores.svelte'

  type Aba = { nome: string; rotulo: string; curto?: string; caminho: string; d: string }
  const abas: Aba[] = [
    { nome: 'inicio', rotulo: 'Início', caminho: '', d: 'M4 13 16 4l12 9v14a1 1 0 0 1-1 1h-7v-8h-8v8H5a1 1 0 0 1-1-1Z' },
    { nome: 'modulos', rotulo: 'Módulos', caminho: 'modulos', d: 'M4 4h10v10H4Zm14 0h10v10H18ZM4 18h10v10H4Zm14 0h10v10H18Z' },
    { nome: 'simulacoes', rotulo: 'Simulações', caminho: 'simulacoes', d: 'M3 5h9v7H3Zm17 15h9v7h-9ZM12 8.5h4.5v15H20' },
    { nome: 'calculos', rotulo: 'Cálculos', caminho: 'calculos', d: 'M8 3h16a1 1 0 0 1 1 1v24a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 4h10v5H11Zm0 10h2m3 0h0.5m3.5 0h1M11 22h2m3 0h0.5m3.5 0h1' },
    { nome: 'fieldbus', rotulo: 'Fieldbus', caminho: 'fieldbus', d: 'M2 8h28M7.5 8v10m8.5-10v10m8.5-10v10M5 18h5v6H5Zm8.5 0h5v6h-5Zm8.5 0h5v6h-5Z' },
    { nome: 'comunicadores', rotulo: 'Comunicadores', curto: 'Comunic.', caminho: 'comunicadores', d: 'M10 4h12a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm1.5 3.5h9v8h-9ZM13 20h.5m2.5 0h.5m2.5 0h.5M13 24h.5m2.5 0h.5m2.5 0h.5M12 4V1.5m8 2.5V1.5' },
    { nome: 'duvidas', rotulo: 'Buscar no app', caminho: 'duvidas', d: 'M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm7.2-2.8L28 28' },
    { nome: 'progresso', rotulo: 'Progresso', caminho: 'progresso', d: 'M4 28V18m8 10V10m8 18v-14m8 14V4' },
    { nome: 'sobre', rotulo: 'Sobre', caminho: 'sobre', d: 'M16 29a13 13 0 1 0 0-26 13 13 0 0 0 0 26Zm0-15v8m0-12.5v.5' },
  ]
  // Busca (tira-dúvidas), Progresso e Sobre viram ícones no canto do topo; as outras abas vão para o menu do topo
  // (desktop) e para a barra de baixo (celular), que se ajusta ao número de abas.
  const NO_CANTO = ['duvidas', 'progresso', 'sobre']
  const abasPrincipais = abas.filter((a) => !NO_CANTO.includes(a.nome))
  const abasCanto = abas.filter((a) => NO_CANTO.includes(a.nome))

  const abaAtiva = $derived(
    rota.atual.nome === 'modulo' || rota.atual.nome === 'glossario' ? 'modulos' : rota.atual.nome,
  )
</script>

<header class="topo">
  <div class="topo-conteudo">
    <a class="marca" href={link('')}>
      <img src="{import.meta.env.BASE_URL}favicon.svg" alt="" width="32" height="32" />
      <span>Instrumentação <strong>Industrial</strong></span>
    </a>
    <nav class="nav-desktop" aria-label="Principal">
      {#each abasPrincipais as aba (aba.nome)}
        <a href={link(aba.caminho)} aria-current={abaAtiva === aba.nome ? 'page' : undefined}>{aba.rotulo}</a>
      {/each}
    </nav>
    <div class="icones-canto">
      {#each abasCanto as aba (aba.nome)}
        <a class="icone-canto" title={aba.rotulo} href={link(aba.caminho)} aria-label={aba.rotulo} aria-current={abaAtiva === aba.nome ? 'page' : undefined}>
          <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
            <path d={aba.d} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
      {/each}
    </div>
    <BotaoInstalar />
  </div>
</header>

<main class="conteudo">
  {#if rota.atual.nome === 'inicio'}
    <Inicio />
  {:else if rota.atual.nome === 'modulos'}
    <Modulos />
  {:else if rota.atual.nome === 'modulo'}
    {#key rota.atual.id}
      <Modulo id={rota.atual.id} secao={rota.atual.secao} item={rota.atual.item} />
    {/key}
  {:else if rota.atual.nome === 'progresso'}
    <Progresso />
  {:else if rota.atual.nome === 'sobre'}
    <Sobre />
  {:else if rota.atual.nome === 'glossario'}
    <Glossario termo={rota.atual.termo} />
  {:else if rota.atual.nome === 'duvidas'}
    <Duvidas pergunta={rota.atual.pergunta} />
  {:else if rota.atual.nome === 'calculos'}
    <Calculos item={rota.atual.item} />
  {:else if rota.atual.nome === 'fieldbus'}
    <Fieldbus secao={rota.atual.secao} item={rota.atual.item} />
  {:else if rota.atual.nome === 'comunicadores'}
    {#key rota.atual.secao}
      <Comunicadores secao={rota.atual.secao} />
    {/key}
  {:else if rota.atual.nome === 'simulacoes'}
    {#key `${rota.atual.tela}-${rota.atual.id}`}
      <Simulacoes tela={rota.atual.tela} id={rota.atual.id} />
    {/key}
  {/if}
</main>

<nav class="abas" aria-label="Principal" style:grid-template-columns="repeat({abasPrincipais.length}, 1fr)">
  {#each abasPrincipais as aba (aba.nome)}
    <a href={link(aba.caminho)} aria-current={abaAtiva === aba.nome ? 'page' : undefined}>
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d={aba.d} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>{aba.curto ?? aba.rotulo}</span>
    </a>
  {/each}
</nav>

<style>
  .topo {
    position: sticky;
    top: 0;
    z-index: 10;
    padding-top: env(safe-area-inset-top);
    background: color-mix(in srgb, var(--fundo) 88%, transparent);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--borda);
  }
  .topo-conteudo {
    display: flex;
    align-items: center;
    gap: 1rem;
    max-width: var(--largura);
    margin: 0 auto;
    padding: 0.7rem 1rem;
  }
  .marca {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-right: auto;
    color: var(--texto);
    text-decoration: none;
    font-size: 1.02rem;
  }
  .marca strong {
    color: var(--destaque);
  }
  .nav-desktop {
    display: none;
    gap: 0.25rem;
  }
  .icones-canto {
    display: flex;
    gap: 0.15rem;
  }
  .icone-canto {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    color: var(--texto-2);
  }
  .icone-canto:hover {
    color: var(--texto);
  }
  .icone-canto[aria-current='page'] {
    color: var(--destaque);
  }
  .nav-desktop a {
    padding: 0.4rem 0.7rem;
    border-radius: 8px;
    color: var(--texto-2);
    text-decoration: none;
    font-weight: 550;
  }
  .nav-desktop a:hover {
    color: var(--texto);
  }
  .nav-desktop a[aria-current='page'] {
    color: var(--texto);
    background: var(--superficie-2);
  }
  .conteudo {
    max-width: var(--largura);
    margin: 0 auto;
    padding: 1.25rem 1rem calc(var(--altura-abas) + 2rem + env(safe-area-inset-bottom));
  }
  .abas {
    position: fixed;
    inset: auto 0 0 0;
    z-index: 10;
    display: grid;
    height: calc(var(--altura-abas) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--superficie);
    border-top: 1px solid var(--borda);
  }
  .abas a {
    display: grid;
    place-items: center;
    align-content: center;
    gap: 0.15rem;
    min-width: 0;
    color: var(--texto-2);
    text-decoration: none;
    font-size: min(0.72rem, 2.85vw);
    letter-spacing: -0.01em;
    font-weight: 600;
    white-space: nowrap;
  }
  .abas a[aria-current='page'] {
    color: var(--destaque);
  }
  @media (min-width: 760px) and (max-width: 1059px) {
    /* Entre tablet e desktop largo, o menu ocupa o lugar do nome do app (fica só o logo). */
    .marca span {
      display: none;
    }
    .nav-desktop a {
      padding: 0.4rem 0.5rem;
      font-size: 0.94rem;
    }
  }
  @media (min-width: 760px) {
    .nav-desktop {
      display: flex;
    }
    .abas {
      display: none;
    }
    .conteudo {
      padding-bottom: 3rem;
    }
  }
</style>
