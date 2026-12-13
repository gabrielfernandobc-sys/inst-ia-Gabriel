<script lang="ts">
  // Exercício "Monte a malha": 1) pegue a peça no almoxarifado e coloque no lugar certo da planta;
  // 2) ligue os sinais tocando na origem e depois no destino. Com tudo certo, a malha "liga".
  import Balao from '../isa/Balao.svelte'
  import LinhaSinal from '../isa/LinhaSinal.svelte'
  import Valvula from '../isa/Valvula.svelte'
  import type { ExercicioMalha, PecaMalha, PosicaoMalha } from './monte-malha'

  let { exercicio }: { exercicio: ExercicioMalha } = $props()

  const pecaPorId = (id: string) => exercicio.pecas.find((p) => p.id === id)!
  const inicial = () => Object.fromEntries(exercicio.posicoes.filter((p) => p.fixa).map((p) => [p.id, p.pede]))

  let modo = $state<'montar' | 'ligar'>('montar')
  let colocadas = $state<Record<string, string>>(inicial())
  let selecionada = $state<string | null>(null)
  let origem = $state<string | null>(null)
  let feitas = $state<string[]>([])
  let msg = $state('Escolha uma peça no almoxarifado e toque no lugar dela na planta (os círculos com "?").')
  let erro = $state(false)
  let tentativasErradas = $state(0)

  const chave = (de: string, para: string) => `${de}>${para}`
  // quantas vezes a peça ainda precisa ser colocada (distratores dão -1: nunca se esgotam)
  const restantes = (id: string) => {
    const precisa = exercicio.posicoes.filter((x) => x.pede === id).length
    return precisa ? precisa - Object.values(colocadas).filter((v) => v === id).length : -1
  }
  const montado = $derived(exercicio.posicoes.every((p) => colocadas[p.id] === p.pede))
  const ligado = $derived(exercicio.ligacoes.every((l) => feitas.includes(chave(l.de, l.para))))
  const pronto = $derived(montado && ligado)
  const nPos = $derived(exercicio.posicoes.filter((p) => colocadas[p.id] === p.pede).length)

  function avisar(texto: string, ruim = false) {
    msg = texto
    erro = ruim
    if (ruim) tentativasErradas++
  }

  function tocarPosicao(pos: PosicaoMalha) {
    if (modo === 'ligar') return tocarParaLigar(pos)
    if (colocadas[pos.id]) return avisar(`Aqui já está o ${pecaPorId(colocadas[pos.id]).nome}.`)
    if (!selecionada) return avisar(`Dica: ${pos.dica}`)
    if (selecionada !== pos.pede) return avisar(`O ${pecaPorId(selecionada).nome} não vai aqui. ${pos.dica}`, true)
    colocadas[pos.id] = selecionada
    selecionada = null
    if (exercicio.posicoes.every((p) => colocadas[p.id] === p.pede)) {
      modo = 'ligar'
      avisar('Montagem certa! Agora ligue os sinais: toque no instrumento de origem e depois no de destino.')
    } else avisar('Certo! Escolha a próxima peça.')
  }

  function tocarParaLigar(pos: PosicaoMalha) {
    if (!colocadas[pos.id]) return avisar('Primeiro monte a peça nesse lugar.', true)
    if (pecaPorId(colocadas[pos.id]).tipo === 'placa') return avisar('O elemento primário não recebe sinal: ele é ligado ao transmissor pelas tomadas de impulso.', true)
    if (!origem) { origem = pos.id; return avisar(`Origem: ${pecaPorId(colocadas[pos.id]).nome}. Agora toque no destino do sinal.`) }
    if (origem === pos.id) { origem = null; return avisar('Seleção desfeita.') }
    const de = origem
    origem = null
    const certa = exercicio.ligacoes.find((l) => l.de === de && l.para === pos.id)
    const invertida = exercicio.ligacoes.find((l) => l.de === pos.id && l.para === de)
    if (certa) {
      if (!feitas.includes(chave(de, pos.id))) feitas = [...feitas, chave(de, pos.id)]
      return avisar(ligado ? '' : 'Ligação certa!')
    }
    if (invertida) return avisar('Essas duas peças se ligam, mas o sinal anda no outro sentido. Quem manda a informação para quem?', true)
    avisar(`${pecaPorId(colocadas[de]).nome} → ${pecaPorId(colocadas[pos.id]).nome} não faz parte desta malha. Pense no caminho: medir, decidir, agir.`, true)
  }

  function recomecar() {
    colocadas = inicial(); selecionada = null; origem = null; feitas = []; modo = 'montar'; tentativasErradas = 0
    avisar('Escolha uma peça no almoxarifado e toque no lugar dela na planta (os círculos com "?").')
  }

  function ponto(posId: string): [number, number] {
    const p = exercicio.posicoes.find((x) => x.id === posId)!
    return pecaPorId(p.pede).tipo === 'valvula' ? [p.x, p.y - 28] : [p.x, p.y]
  }
  const pontosLigacao = (l: { de: string; para: string; via?: [number, number][] }) => [ponto(l.de), ...(l.via ?? []), ponto(l.para)]
</script>

{#snippet desenhoPeca(peca: PecaMalha, x: number, y: number)}
  {#if peca.tipo === 'balao'}
    <Balao {x} {y} letras={peca.letras ?? ''} numero={peca.numero ?? ''} local={peca.local ?? 'campo'} funcao={peca.funcao ?? 'discreto'} />
  {:else if peca.tipo === 'valvula'}
    <Valvula {x} {y} tipo={peca.onoff ? 'onoff' : 'controle'} animada={pronto && !peca.onoff} />
  {:else}
    <line x1={x - 3} y1={y - 14} x2={x - 3} y2={y + 14} class="placa" />
    <line x1={x + 3} y1={y - 14} x2={x + 3} y2={y + 14} class="placa" />
  {/if}
{/snippet}

<div class="monte">
  <div class="topo">
    <strong>{exercicio.titulo}</strong>
    <div class="opcoes" role="group" aria-label="Etapa">
      <button aria-pressed={modo === 'montar'} onclick={() => { modo = 'montar'; origem = null }}>1. Montar</button>
      <button aria-pressed={modo === 'ligar'} onclick={() => { modo = 'ligar'; selecionada = null }} disabled={!montado}>2. Ligar sinais</button>
    </div>
  </div>

  <div class="planta">
    <svg viewBox="0 0 {exercicio.largura} {exercicio.altura}" role="img" aria-label="Planta do exercício: {exercicio.titulo}">
      {#each exercicio.processo.equipamentos ?? [] as e, i (i)}
        <rect x={e.x} y={e.y} width={e.w} height={e.h} rx="10" class="equip" />
        {#if e.nivel}<rect x={e.x + 2} y={e.y + e.h * (1 - e.nivel)} width={e.w - 4} height={e.h * e.nivel - 2} class="liq" class:mexe={pronto} />{/if}
        {#if e.rotulo}<text x={e.x + e.w / 2} y={e.y + 16} class="rot">{e.rotulo}</text>{/if}
      {/each}
      {#each exercicio.processo.tubos as [x1, y1, x2, y2], i (i)}
        <line {x1} {y1} {x2} {y2} class="tubo" />
        {#if pronto}<line {x1} {y1} {x2} {y2} class="fluxo" />{/if}
      {/each}
      {#each exercicio.processo.tomadas ?? [] as [x1, y1, x2, y2], i (i)}
        <line {x1} {y1} {x2} {y2} class="tomada" />
      {/each}
      {#each exercicio.processo.rotulos ?? [] as r, i (i)}
        <text x={r.x} y={r.y} class="rot" style:text-anchor={r.ancora ?? 'middle'}>{r.txt}</text>
      {/each}

      {#each exercicio.ligacoes as l (chave(l.de, l.para))}
        {#if feitas.includes(chave(l.de, l.para))}
          <LinhaSinal pontos={pontosLigacao(l)} tipo={l.tipo ?? 'eletrico'} pulso={pronto} duracao={2} />
        {/if}
      {/each}

      {#each exercicio.posicoes as pos (pos.id)}
        <g class="pos" class:alvo={modo === 'montar' && !colocadas[pos.id]} class:origem={origem === pos.id} role="button" tabindex="0"
          aria-label={colocadas[pos.id] ? pecaPorId(colocadas[pos.id]).nome : 'Posição vazia'}
          onclick={() => tocarPosicao(pos)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && tocarPosicao(pos)}>
          {#if colocadas[pos.id]}
            {@render desenhoPeca(pecaPorId(colocadas[pos.id]), pos.x, pos.y)}
            <circle cx={pos.x} cy={pecaPorId(colocadas[pos.id]).tipo === 'valvula' ? pos.y - 10 : pos.y} r="24" class="toque" />
          {:else}
            <circle cx={pos.x} cy={pos.y} r="18" class="vazio" />
            <text x={pos.x} y={pos.y + 5} class="interroga">?</text>
          {/if}
        </g>
      {/each}
    </svg>
  </div>

  <p class="msg" class:erro class:ok={pronto} aria-live="polite">{pronto ? exercicio.final : msg}</p>

  {#if modo === 'montar'}
    <div class="almox">
      <span class="rotulo-almox">Almoxarifado</span>
      <div class="pecas">
        {#each exercicio.pecas as p (p.id)}
          {@const usada = restantes(p.id) === 0}
          <button class="peca" aria-pressed={selecionada === p.id} disabled={usada} onclick={() => { selecionada = selecionada === p.id ? null : p.id; if (selecionada) avisar(`${p.nome} selecionado. Toque no lugar dele na planta.`) }}>
            <svg viewBox="-28 -28 56 56" aria-hidden="true">{@render desenhoPeca(p, 0, p.tipo === 'valvula' ? 10 : 0)}</svg>
            <span>{p.nome}</span>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <div class="rodape">
    <small>Posições {nPos}/{exercicio.posicoes.length} · Ligações {feitas.length}/{exercicio.ligacoes.length}{tentativasErradas ? ` · ${tentativasErradas} tentativa(s) errada(s)` : ''}</small>
    <button class="botao botao-secundario" onclick={recomecar}>Recomeçar</button>
  </div>
</div>

<style>
  .monte { display: grid; gap: 0.6rem; margin: 1.25rem 0; padding: 1rem; border: 1px solid var(--borda); border-radius: var(--raio); background: var(--superficie); }
  .topo { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: space-between; align-items: center; }
  .planta { border-radius: 10px; background: var(--superficie-2); padding: 0.4rem; }
  .planta svg { width: 100%; height: auto; display: block; }
  .equip { fill: var(--superficie); stroke: var(--texto-2); stroke-width: 2; }
  .liq { fill: var(--fluido); opacity: 0.35; }
  .liq.mexe { animation: nivel 4s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom; }
  .tubo { stroke: var(--tubo); stroke-width: 8; }
  .fluxo { stroke: var(--fluido); stroke-width: 3; stroke-dasharray: 10 12; animation: correr 1s linear infinite; }
  .tomada { stroke: var(--texto-2); stroke-width: 2; }
  .rot { fill: var(--texto-2); font: 10px var(--fonte); }
  .placa { stroke: var(--texto); stroke-width: 3; }
  .pos { cursor: pointer; }
  .pos:focus { outline: none; }
  .pos:focus-visible .vazio, .pos:focus-visible .toque { stroke: var(--destaque); stroke-width: 3; }
  .vazio { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 3; }
  .pos.alvo .vazio { animation: pulsar 1.4s ease-in-out infinite; }
  .interroga { fill: var(--destaque); font: 700 14px var(--fonte); text-anchor: middle; pointer-events: none; }
  .toque { fill: transparent; stroke: transparent; }
  .pos.origem .toque { stroke: var(--destaque); stroke-width: 3; stroke-dasharray: 5 3; }
  .msg { margin: 0; padding: 0.55rem 0.75rem; border-left: 4px solid var(--destaque); background: var(--superficie-2); border-radius: 4px; font-size: 0.92rem; }
  .msg.erro { border-color: var(--perigo); }
  .msg.ok { border-color: var(--ok); font-weight: 600; }
  .almox { display: grid; gap: 0.4rem; }
  .rotulo-almox { font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--texto-2); }
  .pecas { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 0.5rem; }
  .peca { display: grid; justify-items: center; gap: 0.2rem; padding: 0.5rem 0.3rem; border: 1px solid var(--borda); border-radius: 10px; background: var(--superficie-2); color: var(--texto); font: inherit; font-size: 0.8rem; cursor: pointer; }
  .peca svg { width: 48px; height: 48px; }
  .peca[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-fundo); }
  .peca:disabled { opacity: 0.35; cursor: default; }
  .rodape { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .rodape small { color: var(--texto-2); }
  @keyframes pulsar { 50% { stroke-width: 4; } }
  @keyframes correr { to { stroke-dashoffset: -22; } }
  @keyframes nivel { 50% { transform: scaleY(0.85); } }
</style>
