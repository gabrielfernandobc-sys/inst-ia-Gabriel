<script lang="ts">
  // Exercício: ligue os blocos da malha FIC-103 tocando numa saída e depois numa entrada.
  // Ligações certas: AI.OUT → PID.IN, PID.OUT → AO.CAS_IN e AO.BKCAL_OUT → PID.BKCAL_IN.
  import { fmt } from '../../lib/fieldbus/anim'
  import { caminhoLigacao, geometria } from '../../lib/fieldbus/desenho'
  import { usarTempo } from '../../lib/tempo.svelte'
  import BlocoFF from './BlocoFF.svelte'

  type Bloco = 'ai' | 'pid' | 'ao'
  const G = {
    ai: geometria('ai', 14, 60, 96),
    pid: geometria('pid', 170, 40, 92, ['IN', 'CAS_IN', 'BKCAL_IN'], ['OUT', 'BKCAL_OUT']),
    ao: geometria('ao', 290, 118, 92, ['CAS_IN'], ['OUT', 'BKCAL_OUT']),
  }
  const DISPOSITIVO: Record<Bloco, string> = { ai: 'FT-103', pid: 'FV-104', ao: 'FV-104' }
  const TAG: Record<Bloco, string> = { ai: 'FT-103', pid: 'FIC-103', ao: 'FV-103' }

  interface Porta {
    bloco: Bloco
    nome: string
  }
  const chave = (p: Porta) => `${p.bloco}.${p.nome}`
  const CERTAS = ['ai.OUT>pid.IN', 'pid.OUT>ao.CAS_IN', 'ao.BKCAL_OUT>pid.BKCAL_IN']

  let ligacoes = $state<string[]>([])
  let origem = $state<Porta | null>(null)
  let msg = $state('Toque numa saída (lado direito de um bloco) e depois numa entrada (lado esquerdo).')
  let erro = $state(false)
  const completo = $derived(CERTAS.every((c) => ligacoes.includes(c)))

  function avisar(t: string, ruim = false) {
    msg = t
    erro = ruim
  }

  function motivoErro(de: string, para: string): string {
    if (de.split('.')[0] === para.split('.')[0]) return 'Um bloco não alimenta a própria entrada.'
    if (de === 'ai.OUT' && para === 'ao.CAS_IN') return 'Assim a válvula seguiria a medição direto, sem controlador. A medição vai para o PID.'
    if (de === 'ai.OUT' && para === 'pid.CAS_IN') return 'CAS_IN é setpoint vindo de outro controlador (cascata). A medição entra no IN.'
    if (de === 'ai.OUT' && para === 'pid.BKCAL_IN') return 'BKCAL_IN é o retorno do bloco de saída, não a medição.'
    if (de === 'ao.OUT') return 'AO.OUT vai para o transdutor do posicionador pelo CHANNEL, não por ligação de bloco.'
    if (de === 'pid.BKCAL_OUT') return 'O BKCAL_OUT do PID volta para quem manda setpoint a ele (um PID mestre). Aqui não há mestre.'
    if (de === 'ao.BKCAL_OUT') return 'O BKCAL_OUT da AO volta para o BKCAL_IN de quem manda o sinal para ela.'
    if (de === 'pid.OUT' && para !== 'ao.CAS_IN') return 'A saída do PID é o setpoint da válvula: vai para o CAS_IN da AO.'
    return 'Essa ligação não faz parte desta malha.'
  }

  function tocar(p: Porta, saida: boolean) {
    if (saida) {
      origem = origem && chave(origem) === chave(p) ? null : p
      if (origem) avisar(`Saída ${chave(p).toUpperCase()} escolhida. Agora toque numa entrada.`)
      else avisar('Seleção desfeita.')
      return
    }
    if (!origem) return avisar('Comece por uma saída (lado direito do bloco). O sinal sai de uma saída e chega numa entrada.', true)
    const k = `${chave(origem)}>${chave(p)}`
    const de = chave(origem)
    origem = null
    if (ligacoes.includes(k)) return avisar('Essa ligação já está feita.')
    if (!CERTAS.includes(k)) return avisar(motivoErro(de, chave(p)), true)
    ligacoes = [...ligacoes, k]
    if (CERTAS.every((c) => ligacoes.includes(c))) avisar('Malha ligada! Veja os valores andando e quantas ligações usam o barramento.')
    else if (k === 'ai.OUT>pid.IN') avisar('Certo: a medição chega no PID. Essa ligação cruza equipamentos, então vira uma publicação no barramento.')
    else if (k === 'pid.OUT>ao.CAS_IN') avisar('Certo: o PID manda o sinal para a AO. Os dois estão no posicionador, então a ligação é interna.')
    else avisar('Certo: o retorno da cascata. Sem ele o PID não sabe quando a AO saiu de Cas.')
  }

  function recomecar() {
    ligacoes = []
    origem = null
    avisar('Toque numa saída (lado direito de um bloco) e depois numa entrada (lado esquerdo).')
  }

  const cruza = (k: string) => {
    const [a, b] = k.split('>').map((x) => x.split('.')[0] as Bloco)
    return DISPOSITIVO[a] !== DISPOSITIVO[b]
  }
  const pontosDe = (k: string): [[number, number], [number, number]] => {
    const [a, b] = k.split('>')
    const [ba, pa] = a.split('.')
    const [bb, pb] = b.split('.')
    return [G[ba as Bloco].saida(pa), G[bb as Bloco].entrada(pb)]
  }
  const publicacoes = $derived(ligacoes.filter(cruza).length)

  // simulação simples quando a malha está completa
  const relogio = usarTempo(0)
  const pv = $derived(completo ? 50 + 6 * Math.exp(-((relogio.t % 12) / 3)) * Math.cos(relogio.t % 12) : 0)
  const saidaPid = $derived(completo ? 42 - (pv - 50) * 1.5 : 0)
</script>

<div class="ligue">
  <svg viewBox="0 0 400 240" role="group" aria-label="Exercício de ligação de blocos FF">
    <rect class="equip" x="4" y="18" width="122" height="186" rx="8" />
    <text class="titulo" x="12" y="34">FT-103</text>
    <rect class="equip" x="150" y="18" width="246" height="186" rx="8" />
    <text class="titulo" x="158" y="34">FV-104 (posicionador)</text>
    <line class="bus" x1="6" y1="224" x2="396" y2="224" />
    <text class="sub" x="10" y="219">barramento H1</text>

    {#each ligacoes as k (k)}
      {@const [a, b] = pontosDe(k)}
      <path class="lig" class:pub={cruza(k)} class:volta={k.startsWith('ao.BKCAL')} d={caminhoLigacao(a, b)} />
    {/each}

    {#each ['ai', 'pid', 'ao'] as const as b (b)}
      {@const g = G[b]}
      <BlocoFF id={b} x={g.x} y={g.y} largura={g.largura} entradas={g.entradas} saidas={g.saidas} tag={TAG[b]} modo={completo ? (b === 'ao' ? 'Cas' : 'Auto') : undefined} />
      {#each g.saidas as nome (nome)}
        {@const [px, py] = g.saida(nome)}
        {@const sel = origem && origem.bloco === b && origem.nome === nome}
        <g
          class="porta saida"
          class:sel
          role="button"
          tabindex="0"
          aria-label="Saída {nome} do {b.toUpperCase()}"
          onclick={() => tocar({ bloco: b, nome }, true)}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocar({ bloco: b, nome }, true))}
        >
          <circle class="alvo" cx={px + 4} cy={py} r="11" />
          <circle class="ponto" cx={px + 4} cy={py} r="4.5" />
        </g>
      {/each}
      {#each g.entradas as nome (nome)}
        {@const [px, py] = g.entrada(nome)}
        <g
          class="porta entrada"
          class:aguardando={!!origem}
          role="button"
          tabindex="0"
          aria-label="Entrada {nome} do {b.toUpperCase()}"
          onclick={() => tocar({ bloco: b, nome }, false)}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocar({ bloco: b, nome }, false))}
        >
          <circle class="alvo" cx={px - 4} cy={py} r="11" />
          <circle class="ponto" cx={px - 4} cy={py} r="4.5" />
        </g>
      {/each}
    {/each}
  </svg>

  <p class="msg" class:erro aria-live="polite">{msg}</p>
  <div class="rodape">
    <span>Ligações certas: <strong>{CERTAS.filter((c) => ligacoes.includes(c)).length} de 3</strong></span>
    <span>Publicações no barramento: <strong>{publicacoes}</strong></span>
    <button class="botao botao-secundario" onclick={recomecar}>Recomeçar</button>
  </div>
  {#if completo}
    <p class="leituras" aria-live="off">
      <span>PV (AI.OUT) <strong>{fmt(pv, 1)} m³/h</strong></span>
      <span>SP <strong>50,0 m³/h</strong></span>
      <span>PID.OUT <strong>{fmt(saidaPid, 0)} %</strong></span>
      <span>Válvula <strong>{fmt(saidaPid, 0)} %</strong></span>
    </p>
    <p class="final">
      Pronto. Só <strong>AI.OUT → PID.IN</strong> passa pelo cabo (uma publicação por macrociclo). As outras duas ficam
      dentro do posicionador. É por isso que se prefere rodar PID e AO no mesmo equipamento.
    </p>
  {/if}
</div>

<style>
  .ligue {
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    display: grid;
    gap: 0.5rem;
  }
  svg {
    width: 100%;
    height: auto;
    touch-action: manipulation;
  }
  .equip {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1.4;
    stroke-dasharray: 6 4;
  }
  .titulo {
    font: 700 10.5px var(--fonte);
    fill: var(--texto);
  }
  .sub {
    font: 9px var(--fonte);
    fill: var(--texto-2);
  }
  .bus {
    stroke: var(--fluido);
    stroke-width: 5;
    stroke-linecap: round;
    opacity: 0.6;
  }
  .lig {
    fill: none;
    stroke: var(--ok);
    stroke-width: 2.2;
  }
  .lig.pub {
    stroke: var(--fluido);
    stroke-dasharray: 6 3;
  }
  .lig.volta {
    stroke-dasharray: 2 3;
  }
  .leituras {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem 1rem;
    font-size: 0.86rem;
    color: var(--texto-2);
  }
  .leituras strong {
    color: var(--texto);
    font-family: var(--fonte-mono);
  }
  .porta {
    cursor: pointer;
    outline: none;
  }
  .alvo {
    fill: transparent;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.6;
    transition:
      fill 0.15s,
      stroke 0.15s;
  }
  .porta:hover .ponto,
  .porta:focus-visible .ponto {
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
  .saida.sel .ponto {
    fill: var(--destaque);
    stroke: var(--destaque);
  }
  .entrada.aguardando .ponto {
    stroke: var(--destaque);
    animation: pisca 1s infinite;
  }
  @keyframes pisca {
    50% {
      fill: var(--destaque-fundo);
    }
  }
  .msg {
    margin: 0;
    min-height: 2.8em;
    font-size: 0.92rem;
    text-align: center;
  }
  .msg.erro {
    color: var(--perigo);
  }
  .rodape {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.4rem 1rem;
    font-size: 0.88rem;
  }
  .rodape .botao {
    padding: 0.4rem 0.8rem;
    font-size: 0.86rem;
  }
  .final {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border-left: 4px solid var(--ok);
    border-radius: 8px;
    background: var(--superficie-2);
    font-size: 0.9rem;
  }
</style>
