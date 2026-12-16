<script lang="ts">
  // Comunicador de campo "tipo 475" em desenho genérico: bornes no topo (HART, comum, FF), tela de toque
  // e teclado físico. Todas as teclas funcionam com toque, mouse ou teclado do computador.
  import { principal475 } from '../../lib/comunicadores/aparelhos'
  import type { Borne } from '../../lib/comunicadores/ligacao'
  import type { Navegador } from '../../lib/comunicadores/navegador.svelte'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'
  import Tela475 from './Tela475.svelte'

  let { sim, nav }: { sim: Simulacao; nav: Navegador } = $props()

  let iniciando = $state(false)
  let luz = $state(true)
  let ajudaAberta = $state(false)

  function ligar() {
    if (sim.ligado) {
      sim.ligado = false
      sim.conexao = null
      nav.reiniciar()
      nav.descartarPendentes()
      return
    }
    sim.ligado = true
    iniciando = true
    setTimeout(() => {
      iniciando = false
      if (sim.ligado) nav.reiniciar(principal475)
    }, 1300)
  }

  function trocarBorne(b: Borne) {
    sim.borne = b
    sim.verificarConexao()
  }

  function tecla(acao: () => void) {
    if (!sim.ligado || iniciando) return
    ajudaAberta = false
    acao()
  }

  function teclado(e: KeyboardEvent) {
    if (!sim.ligado) return
    const k = e.key
    const mapa: Record<string, () => void> = {
      ArrowUp: () => nav.mover(-1),
      ArrowDown: () => nav.mover(1),
      ArrowRight: () => nav.selecionar(),
      Enter: () => nav.selecionar(),
      ArrowLeft: () => nav.voltar(),
      Escape: () => nav.voltar(),
      Backspace: () => nav.apagar(),
    }
    if (mapa[k]) {
      e.preventDefault()
      tecla(mapa[k])
    } else if (/^[0-9.,-]$/.test(k) || (/^[a-zA-Z ]$/.test(k) && nav.topo?.tipo === 'edicao')) {
      e.preventDefault()
      tecla(() => nav.digitar(k.toUpperCase()))
    }
  }

  const NUMEROS = [
    ['1', ''],
    ['2', 'ABC'],
    ['3', 'DEF'],
    ['4', 'GHI'],
    ['5', 'JKL'],
    ['6', 'MNO'],
    ['7', 'PQRS'],
    ['8', 'TUV'],
    ['9', 'WXYZ'],
    ['.', ''],
    ['0', ''],
    ['-', ''],
  ]
  const BORNES: { b: Borne | 'com'; rot: string; cor: string }[] = [
    { b: 'hart', rot: 'HART', cor: '#d33' },
    { b: 'com', rot: 'COM', cor: '#222' },
    { b: 'ff', rot: 'FF', cor: '#d33' },
  ]
  const ativo = (b: Borne | 'com') => b === 'com' || sim.borne === b
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (o aparelho recebe as setas do teclado do computador) -->
<div class="aparelho" role="application" aria-label="Comunicador de campo tipo 475 simulado" tabindex="-1" onkeydown={teclado}>
  <div class="bornes" role="group" aria-label="Bornes do comunicador">
    {#each BORNES as x (x.b)}
      <button
        class="borne"
        class:ativo={ativo(x.b)}
        disabled={x.b === 'com'}
        aria-pressed={x.b === 'com' ? undefined : sim.borne === x.b}
        onclick={() => x.b !== 'com' && trocarBorne(x.b)}
        title={x.b === 'com' ? 'Comum (garra preta)' : `Ligar a garra vermelha no borne ${x.rot}`}
      >
        <span class="jack" style:--cor={x.cor}></span>
        <span class="cabo" style:--cor={x.b === 'com' ? '#111' : '#c22'}></span>
        <small>{x.rot}</small>
      </button>
    {/each}
  </div>

  <div class="corpo">
    <div class="moldura">
      <div class="lcd" class:apagado={!sim.ligado} class:escuro={!luz}>
        {#if !sim.ligado}
          <span class="sr-only">Desligado</span>
        {:else if iniciando}
          <div class="splash">
            <strong>Field Communicator</strong>
            <span>{sim.idioma === 'en' ? 'Educational simulation' : 'Simulação educativa'}</span>
            <span class="barra"><span></span></span>
          </div>
        {:else}
          <Tela475 {sim} {nav} bind:ajudaAberta />
        {/if}
      </div>
    </div>

    <div class="teclas-topo">
      <button class="tecla redonda liga" class:on={sim.ligado} onclick={ligar} aria-label={sim.ligado ? 'Desligar' : 'Ligar'} title="Liga/desliga">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
      </button>
      <button class="tecla redonda" onclick={() => (luz = !luz)} aria-label="Luz da tela" title="Luz da tela">☀</button>
      <button class="tecla redonda fn" aria-label="Função" title="Tecla de função (sem uso nesta simulação)">Fn</button>
      <button class="tecla redonda" onclick={() => tecla(() => nav.mover(1))} aria-label="Tab" title="Tab: próximo item">⇥</button>
    </div>

    <div class="setas" role="group" aria-label="Setas e Enter">
      <button class="tecla seta cima" onclick={() => tecla(() => nav.mover(-1))} aria-label="Para cima">▲</button>
      <button class="tecla seta esq" onclick={() => tecla(() => nav.voltar())} aria-label="Voltar (seta esquerda)">◀</button>
      <button class="tecla enter" onclick={() => tecla(() => nav.selecionar())} aria-label="Enter">↵</button>
      <button class="tecla seta dir" onclick={() => tecla(() => nav.selecionar())} aria-label="Selecionar (seta direita)">▶</button>
      <button class="tecla seta baixo" onclick={() => tecla(() => nav.mover(1))} aria-label="Para baixo">▼</button>
    </div>

    <div class="numeros" role="group" aria-label="Teclado numérico">
      {#each NUMEROS as [c, letras] (c)}
        <button class="tecla num" onclick={() => tecla(() => nav.digitar(c))} aria-label="Tecla {c}">
          <span>{c}</span>{#if letras}<small>{letras}</small>{/if}
        </button>
      {/each}
    </div>
    <p class="marca">FIELD COMMUNICATOR · SIMULAÇÃO</p>
  </div>
</div>

<style>
  .aparelho {
    width: 100%;
    max-width: 330px;
    margin: 0 auto;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
  }
  .bornes {
    display: flex;
    justify-content: center;
    gap: 1.4rem;
    height: 46px;
  }
  .borne {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: end;
    width: 46px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--texto-2);
    cursor: pointer;
  }
  .borne:disabled {
    cursor: default;
  }
  .borne small {
    position: absolute;
    top: 0;
    font: 700 10px var(--fonte);
    color: var(--texto-2);
  }
  .borne[aria-pressed='true'] small {
    color: var(--destaque);
  }
  .jack {
    width: 18px;
    height: 12px;
    border-radius: 4px 4px 0 0;
    background: var(--cor);
    box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.35);
  }
  .cabo {
    position: absolute;
    bottom: 12px;
    width: 6px;
    height: 0;
    border-radius: 3px;
    background: var(--cor);
    transition: height 0.25s;
  }
  .borne.ativo .cabo {
    height: 22px;
  }
  .corpo {
    padding: 14px 16px 12px;
    border-radius: 22px 22px 34px 34px;
    background: linear-gradient(160deg, #4a5058, #2a2e33 55%, #1f2226);
    box-shadow:
      inset 0 2px 0 rgb(255 255 255 / 0.12),
      0 10px 24px rgb(0 0 0 / 0.35);
  }
  .moldura {
    padding: 8px;
    border-radius: 10px;
    background: #121417;
    box-shadow: inset 0 0 0 2px #000;
  }
  .lcd {
    height: 330px;
    border-radius: 3px;
    overflow: hidden;
    background: #0d1014;
    transition: filter 0.3s;
  }
  .lcd.escuro {
    filter: brightness(0.62);
  }
  .splash {
    display: grid;
    place-content: center;
    gap: 0.5rem;
    height: 100%;
    background: linear-gradient(#e8edf2, #c8d4e2);
    color: #10202f;
    text-align: center;
    font-size: 13px;
  }
  .splash strong {
    font-size: 17px;
  }
  .barra {
    width: 140px;
    height: 6px;
    margin: 0.3rem auto 0;
    border-radius: 3px;
    background: #9fb0c3;
    overflow: hidden;
  }
  .barra span {
    display: block;
    height: 100%;
    width: 40%;
    background: #1d4f8f;
    animation: carrega 1.2s ease-in-out infinite;
  }
  @keyframes carrega {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(260%);
    }
  }
  .tecla {
    border: 0;
    color: #e6e9ee;
    background: linear-gradient(#5a616b, #3a3f46);
    box-shadow:
      0 2px 0 #15171a,
      inset 0 1px 0 rgb(255 255 255 / 0.18);
    font: 700 14px var(--fonte);
    cursor: pointer;
  }
  .tecla:active {
    transform: translateY(1px);
    box-shadow: 0 1px 0 #15171a;
  }
  .teclas-topo {
    display: flex;
    justify-content: space-between;
    margin: 12px 6px 6px;
  }
  .redonda {
    display: grid;
    place-items: center;
    width: 40px;
    height: 30px;
    border-radius: 15px;
    font-size: 13px;
  }
  .liga {
    color: #9ca3af;
  }
  .liga.on {
    color: #4ade80;
  }
  .fn {
    color: #93c5fd;
  }
  .setas {
    display: grid;
    grid-template-columns: repeat(3, 44px);
    grid-template-rows: repeat(3, 34px);
    justify-content: center;
    gap: 3px;
    margin: 4px 0 8px;
  }
  .seta {
    border-radius: 8px;
    font-size: 13px;
  }
  .cima {
    grid-area: 1 / 2;
  }
  .esq {
    grid-area: 2 / 1;
  }
  .enter {
    grid-area: 2 / 2;
    border-radius: 50%;
    background: linear-gradient(#f5b74a, #d48b10);
    color: #2a1a00;
    font-size: 17px;
  }
  .dir {
    grid-area: 2 / 3;
  }
  .baixo {
    grid-area: 3 / 2;
  }
  .numeros {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    margin: 0 10px;
  }
  .num {
    display: grid;
    place-items: center;
    height: 36px;
    border-radius: 8px;
    line-height: 1;
  }
  .num small {
    font: 600 8px var(--fonte);
    color: #b7c0cc;
  }
  .marca {
    margin: 10px 0 0;
    text-align: center;
    font: 700 9px var(--fonte);
    letter-spacing: 0.14em;
    color: #8b95a3;
  }
</style>
