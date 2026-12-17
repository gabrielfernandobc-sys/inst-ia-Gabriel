<script lang="ts">
  // Comunicador "tipo Trex" em desenho genérico: corpo robusto com protetores, cinco bornes no topo
  // (mA, HART + pwr, HART, FF pwr, FF), botão liga na lateral, tela de toque e teclado de setas com ✓ e ✗.
  import { inicioTrex } from '../../lib/comunicadores/aparelhos'
  import { NOME_BORNE, type Borne } from '../../lib/comunicadores/ligacao'
  import type { Navegador } from '../../lib/comunicadores/navegador.svelte'
  import type { Simulacao } from '../../lib/comunicadores/simulacao.svelte'
  import TelaTrex from './TelaTrex.svelte'

  let { sim, nav }: { sim: Simulacao; nav: Navegador } = $props()

  let iniciando = $state(false)
  let tela = $state<ReturnType<typeof TelaTrex>>()

  function ligar() {
    if (sim.ligado) {
      sim.ligado = false
      sim.conexao = null
      nav.descartarPendentes()
      nav.reiniciar()
      return
    }
    sim.ligado = true
    iniciando = true
    setTimeout(() => {
      iniciando = false
      if (sim.ligado) nav.reiniciar(inicioTrex)
    }, 1300)
  }

  function trocarBorne(b: Borne) {
    sim.borne = b
    sim.verificarConexao()
  }

  function tecla(acao: () => void) {
    if (!sim.ligado || iniciando) return
    acao()
  }
  const voltar = () => tela?.voltar()

  function teclado(e: KeyboardEvent) {
    if (!sim.ligado) return
    const mapa: Record<string, () => void> = {
      ArrowUp: () => nav.mover(-1),
      ArrowDown: () => nav.mover(1),
      ArrowLeft: () => nav.mover(-1),
      ArrowRight: () => nav.mover(1),
      Enter: () => nav.selecionar(),
      Escape: voltar,
      Backspace: () => nav.apagar(),
    }
    if (mapa[e.key]) {
      e.preventDefault()
      tecla(mapa[e.key])
    } else if (/^[0-9.,-]$/.test(e.key) || (/^[a-zA-Z ]$/.test(e.key) && nav.topo?.tipo === 'edicao')) {
      e.preventDefault()
      tecla(() => nav.digitar(e.key.toUpperCase()))
    }
  }

  const BORNES: Borne[] = ['ma', 'hart-pwr', 'hart', 'ff-pwr', 'ff']
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (o aparelho recebe as setas do teclado do computador) -->
<div class="aparelho" role="application" aria-label="Comunicador tipo Trex simulado" tabindex="-1" onkeydown={teclado}>
  <div class="bornes" role="group" aria-label="Bornes do comunicador">
    {#each BORNES as b (b)}
      <button class="borne" class:ativo={sim.borne === b} aria-pressed={sim.borne === b} onclick={() => trocarBorne(b)} title="Ligar as garras nos bornes {NOME_BORNE[b]}">
        <span class="par"><span class="jack v"></span><span class="jack p"></span></span>
        <span class="cabos"><span class="c v"></span><span class="c p"></span></span>
        <small>{NOME_BORNE[b]}</small>
      </button>
    {/each}
  </div>

  <div class="corpo">
    <button class="liga" class:on={sim.ligado} onclick={ligar} aria-label={sim.ligado ? 'Desligar' : 'Ligar'} title="Liga/desliga (lateral)"></button>
    <div class="moldura">
      <div class="lcd" class:apagado={!sim.ligado}>
        {#if !sim.ligado}
          <span class="sr-only">Desligado</span>
          <span class="dica-liga">{sim.idioma === 'en' ? 'Press the power button on the side' : 'Aperte o botão liga na lateral'}</span>
        {:else if iniciando}
          <div class="splash">
            <svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true"><rect x="6" y="4" width="28" height="32" rx="5" fill="none" stroke="#7fb3e6" stroke-width="2.5" /><path d="M12 14h16M12 20h10M12 26h13" stroke="#7fb3e6" stroke-width="2.5" stroke-linecap="round" /></svg>
            <strong>Device Communicator</strong>
            <span>{sim.idioma === 'en' ? 'Educational simulation' : 'Simulação educativa'}</span>
          </div>
        {:else}
          <TelaTrex bind:this={tela} {sim} {nav} />
        {/if}
      </div>
    </div>

    <div class="teclado" role="group" aria-label="Teclado">
      <button class="tecla x" onclick={() => tecla(voltar)} aria-label="Cancelar / voltar (X)">✕</button>
      <div class="cruz">
        <button class="tecla kc" onclick={() => tecla(() => nav.mover(-1))} aria-label="Para cima">▲</button>
        <button class="tecla ke" onclick={() => tecla(() => nav.mover(-1))} aria-label="Para a esquerda">◀</button>
        <button class="tecla ok" onclick={() => tecla(() => nav.selecionar())} aria-label="Selecionar (✓)">✓</button>
        <button class="tecla kd" onclick={() => tecla(() => nav.mover(1))} aria-label="Para a direita">▶</button>
        <button class="tecla kb" onclick={() => tecla(() => nav.mover(1))} aria-label="Para baixo">▼</button>
      </div>
      <span class="espaco"></span>
    </div>
    <p class="marca">DEVICE COMMUNICATOR · SIMULAÇÃO</p>
  </div>
</div>

<style>
  .aparelho {
    width: 100%;
    max-width: 340px;
    margin: 0 auto;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
  }
  .bornes {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 2px;
    height: 56px;
    padding: 0 18px;
  }
  .borne {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: end;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .borne small {
    position: absolute;
    top: 0;
    font: 700 9px var(--fonte);
    color: var(--texto-2);
    white-space: nowrap;
  }
  .borne.ativo small {
    color: var(--destaque);
  }
  .par {
    display: flex;
    gap: 4px;
  }
  .jack {
    width: 12px;
    height: 10px;
    border-radius: 3px 3px 0 0;
    box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.35);
  }
  .jack.v {
    background: #c62828;
  }
  .jack.p {
    background: #222;
  }
  .cabos {
    position: absolute;
    bottom: 10px;
    display: flex;
    gap: 10px;
  }
  .c {
    width: 5px;
    height: 0;
    border-radius: 3px;
    transition: height 0.25s;
  }
  .c.v {
    background: #c22;
  }
  .c.p {
    background: #111;
  }
  .borne.ativo .c {
    height: 26px;
  }
  .corpo {
    position: relative;
    padding: 16px 18px 12px;
    border-radius: 26px;
    background: linear-gradient(170deg, #5d6670, #3a4149 50%, #2b3037);
    box-shadow:
      inset 0 0 0 6px #1f2428,
      inset 0 2px 0 8px rgb(255 255 255 / 0.06),
      0 12px 26px rgb(0 0 0 / 0.35);
  }
  .liga {
    position: absolute;
    left: -7px;
    top: 70px;
    width: 9px;
    height: 46px;
    padding: 0;
    border: 0;
    border-radius: 4px 0 0 4px;
    background: linear-gradient(90deg, #8a939d, #4b525a);
    cursor: pointer;
  }
  .liga.on {
    background: linear-gradient(90deg, #4ade80, #1f7a45);
  }
  .moldura {
    padding: 7px;
    border-radius: 12px;
    background: #0f1215;
  }
  .lcd {
    position: relative;
    height: 400px;
    border-radius: 6px;
    overflow: hidden;
    background: #0b0e12;
  }
  .dica-liga {
    position: absolute;
    inset: auto 0 45% 0;
    text-align: center;
    color: #8a96a3;
    font-size: 12px;
  }
  .splash {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.4rem;
    height: 100%;
    background: radial-gradient(circle at 50% 40%, #26364a, #141c26);
    color: #e6edf5;
    font-size: 12px;
  }
  .splash strong {
    font-size: 16px;
  }
  .teclado {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    margin: 12px 8px 4px;
  }
  .tecla {
    border: 0;
    color: #e6e9ee;
    background: linear-gradient(#5f6872, #3b424a);
    box-shadow:
      0 2px 0 #15171a,
      inset 0 1px 0 rgb(255 255 255 / 0.18);
    font: 700 13px var(--fonte);
    cursor: pointer;
  }
  .tecla:active {
    transform: translateY(1px);
  }
  .x {
    justify-self: start;
    width: 46px;
    height: 40px;
    border-radius: 12px;
    background: linear-gradient(#b4483f, #7f2a23);
    font-size: 16px;
  }
  .cruz {
    display: grid;
    grid-template-columns: repeat(3, 40px);
    grid-template-rows: repeat(3, 30px);
    gap: 3px;
  }
  .kc {
    grid-area: 1 / 2;
  }
  .ke {
    grid-area: 2 / 1;
  }
  .ok {
    grid-area: 2 / 2;
    border-radius: 50%;
    background: linear-gradient(#3e9a5c, #23683a);
    font-size: 16px;
  }
  .kd {
    grid-area: 2 / 3;
  }
  .kb {
    grid-area: 3 / 2;
  }
  .cruz .tecla:not(.ok) {
    border-radius: 7px;
  }
  .marca {
    margin: 8px 0 0;
    text-align: center;
    font: 700 9px var(--fonte);
    letter-spacing: 0.14em;
    color: #8b95a3;
  }
</style>
