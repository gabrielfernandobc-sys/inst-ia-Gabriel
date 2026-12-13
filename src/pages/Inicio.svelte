<script lang="ts">
  import AnimacaoMalha from '../components/AnimacaoMalha.svelte'
  import CardModulo from '../components/CardModulo.svelte'
  import { MODULOS, TRILHAS, buscarModulo, modulosDaTrilha, type TrilhaId } from '../lib/modulos'
  import { progresso, sequenciaAtual } from '../lib/progresso.svelte'
  import { link } from '../lib/rota.svelte'

  const ultimo = $derived(progresso.ultimoModulo ? buscarModulo(progresso.ultimoModulo) : undefined)
  const visitados = $derived(MODULOS.filter((m) => progresso.modulos[m.id]?.visitadoEm).length)
  const sequencia = $derived(sequenciaAtual(progresso.diasEstudados))
  const trilhas = Object.keys(TRILHAS) as TrilhaId[]
</script>

<section class="hero cartao">
  <div class="hero-texto">
    <p class="sobretitulo">Instrumentação industrial e analítica</p>
    <h1>Aprenda como no campo, teste o que sabe e tire dúvidas.</h1>
    <p class="descricao">
      Simbologia ISA, P&amp;ID, malhas de controle e as normas usadas em refinaria, explicadas com animações e
      exercícios.
    </p>
    <div class="acoes">
      <a class="botao" href={link('modulo/pid-isa-5-1')}>Começar pelo P&amp;ID</a>
      <a class="botao botao-secundario" href={link('modulos')}>Ver todos os módulos</a>
      <a class="botao botao-secundario" href={link('calculos')}>Calcular range de campo</a>
    </div>
  </div>
  <div class="hero-animacao">
    <AnimacaoMalha />
    <p class="legenda">Malha de vazão: FT-101 mede, FIC-101 controla e FV-101 atua.</p>
  </div>
</section>

<section class="resumo">
  {#if ultimo}
    <a class="cartao continuar" href={link(ultimo.rota ?? `modulo/${ultimo.id}`)}>
      <span class="rotulo">Continuar de onde parou</span>
      <strong>{ultimo.titulo}</strong>
    </a>
  {/if}
  <div class="cartao numero">
    <span class="valor">{visitados}<small>/{MODULOS.length}</small></span>
    <span class="rotulo">módulos explorados</span>
  </div>
  <div class="cartao numero">
    <span class="valor">{sequencia}</span>
    <span class="rotulo">{sequencia === 1 ? 'dia seguido' : 'dias seguidos'} de estudo</span>
  </div>
</section>

{#each trilhas as trilha (trilha)}
  <section class="trilha">
    <header>
      <h2>{TRILHAS[trilha].titulo}</h2>
      <p>{TRILHAS[trilha].descricao}</p>
    </header>
    <div class="grade">
      {#each modulosDaTrilha(trilha) as modulo (modulo.id)}
        <CardModulo {modulo} />
      {/each}
    </div>
  </section>
{/each}

<style>
  .hero {
    display: grid;
    gap: 1.5rem;
    align-items: center;
    padding: 1.5rem;
    background:
      radial-gradient(120% 120% at 100% 0%, var(--destaque-fundo), transparent 60%),
      var(--superficie);
  }
  .sobretitulo {
    margin: 0 0 0.5rem;
    color: var(--destaque);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  h1 {
    font-size: clamp(1.5rem, 4.5vw, 2.2rem);
    letter-spacing: -0.01em;
  }
  .descricao {
    color: var(--texto-2);
    margin: 0.75rem 0 1.25rem;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .hero-animacao {
    padding: 0.75rem;
    border-radius: 12px;
    background: var(--fundo);
    border: 1px solid var(--borda);
  }
  .legenda {
    margin: 0.4rem 0 0;
    color: var(--texto-2);
    font-size: 0.8rem;
    text-align: center;
  }
  .resumo {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 0.75rem;
    margin: 1rem 0 0.5rem;
  }
  .continuar {
    display: grid;
    gap: 0.2rem;
    color: var(--texto);
    text-decoration: none;
    border-color: var(--destaque);
  }
  .numero {
    display: grid;
  }
  .valor {
    font-size: 1.8rem;
    font-weight: 700;
    line-height: 1.1;
  }
  .valor small {
    font-size: 1rem;
    color: var(--texto-2);
    font-weight: 500;
  }
  .rotulo {
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .trilha {
    margin-top: 2rem;
  }
  .trilha header {
    margin-bottom: 0.75rem;
  }
  .trilha h2 {
    font-size: 1.2rem;
  }
  .trilha p {
    margin: 0.25rem 0 0;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  @media (min-width: 860px) {
    .hero {
      grid-template-columns: 1.1fr 1fr;
      padding: 2rem;
    }
  }
</style>
