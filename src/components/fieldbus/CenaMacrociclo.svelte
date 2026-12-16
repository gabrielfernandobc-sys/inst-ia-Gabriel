<script lang="ts">
  // Macrociclo: agenda de execução dos blocos e das publicações (CD) no barramento.
  // Escolha onde roda o PID e o tamanho do macrociclo; o cursor percorre a agenda.
  import { fmt } from '../../lib/fieldbus/anim'
  import { usarTempo } from '../../lib/tempo.svelte'

  type Onde = 'valvula' | 'transmissor' | 'host'
  const ONDES: { id: Onde; nome: string }[] = [
    { id: 'valvula', nome: 'PID no posicionador' },
    { id: 'transmissor', nome: 'PID no transmissor' },
    { id: 'host', nome: 'PID no host' },
  ]
  let onde = $state<Onde>('valvula')
  let macro = $state(1000)
  let malhas = $state(1)
  let zoom = $state(true)

  interface Barra {
    linha: number
    ini: number
    dur: number
    rotulo: string
    tipo: 'ai' | 'pid' | 'ao' | 'cd'
    texto: string
  }
  const LINHAS = $derived(['FT-103', 'Barramento', onde === 'host' ? 'Host' : '', 'FV-104'].filter(Boolean))
  const L = $derived((n: string) => LINHAS.indexOf(n))

  const agenda = $derived.by((): Barra[] => {
    const b: Barra[] = []
    const AI = 30
    const PID = 45
    const AO = 35
    const CD = 15
    b.push({ linha: L('FT-103'), ini: 0, dur: AI, rotulo: 'AI', tipo: 'ai', texto: 'A AI do FT-103 executa: lê o transdutor e calcula OUT.' })
    if (onde === 'valvula') {
      b.push({ linha: L('Barramento'), ini: AI, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: o FT-103 publica AI.OUT; o posicionador recebe no PID.IN.' })
      b.push({ linha: L('FV-104'), ini: AI + CD, dur: PID, rotulo: 'PID', tipo: 'pid', texto: 'O PID roda no posicionador.' })
      b.push({ linha: L('FV-104'), ini: AI + CD + PID, dur: AO, rotulo: 'AO', tipo: 'ao', texto: 'A AO roda logo em seguida, no mesmo equipamento: PID.OUT → AO.CAS_IN sem passar pelo cabo.' })
    } else if (onde === 'transmissor') {
      b.push({ linha: L('FT-103'), ini: AI, dur: PID, rotulo: 'PID', tipo: 'pid', texto: 'O PID roda no transmissor, logo depois da AI.' })
      b.push({ linha: L('Barramento'), ini: AI + PID, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: o FT-103 publica PID.OUT para a AO.CAS_IN.' })
      b.push({ linha: L('FV-104'), ini: AI + PID + CD, dur: AO, rotulo: 'AO', tipo: 'ao', texto: 'A AO executa no posicionador.' })
      b.push({ linha: L('Barramento'), ini: AI + PID + CD + AO, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: o posicionador publica AO.BKCAL_OUT de volta ao PID.' })
    } else {
      b.push({ linha: L('Barramento'), ini: AI, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: o FT-103 publica AI.OUT para o host.' })
      b.push({ linha: L('Host'), ini: AI + CD, dur: 80, rotulo: 'PID', tipo: 'pid', texto: 'O PID roda no controlador do host (inclui o atraso de varredura do controlador).' })
      b.push({ linha: L('Barramento'), ini: AI + CD + 80, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: o cartão H1 publica PID.OUT para a AO.CAS_IN.' })
      b.push({ linha: L('FV-104'), ini: AI + CD + 80 + CD, dur: AO, rotulo: 'AO', tipo: 'ao', texto: 'A AO executa no posicionador.' })
      b.push({ linha: L('Barramento'), ini: AI + CD + 80 + CD + AO, dur: CD, rotulo: 'CD', tipo: 'cd', texto: 'CD: AO.BKCAL_OUT volta para o host.' })
    }
    // outras malhas do mesmo segmento: só as publicações no barramento (em sequência)
    const publicacoes = b.filter((x) => x.tipo === 'cd').length
    let t = b.reduce((m, x) => Math.max(m, x.ini + x.dur), 0) + 10
    for (let m = 2; m <= malhas; m++)
      for (let k = 0; k < publicacoes; k++) {
        b.push({ linha: L('Barramento'), ini: t, dur: CD, rotulo: `M${m}`, tipo: 'cd', texto: `Publicação da malha ${m}.` })
        t += CD + 5
      }
    return b
  })

  const escalonado = $derived(agenda.filter((x) => x.tipo === 'cd').reduce((s, x) => s + x.dur, 0))
  const fimMalha1 = $derived(Math.max(...agenda.filter((x) => !x.rotulo.startsWith('M')).map((x) => x.ini + x.dur)))
  const livre = $derived(Math.max(0, 1 - escalonado / macro))
  const publicacoesMalha = $derived(agenda.filter((x) => x.tipo === 'cd' && !x.rotulo.startsWith('M')).length)

  const relogio = usarTempo(0.4)
  const cursor = $derived(((relogio.t * 1000) / 4) % macro) // 4x mais lento que o real
  const ativa = $derived(agenda.find((x) => cursor >= x.ini && cursor < x.ini + x.dur && !x.rotulo.startsWith('M')))

  const X0 = 74
  const LARG = 310
  const ALT = 26
  /** Janela mostrada: o macrociclo inteiro ou um zoom no começo, onde ficam os blocos. */
  const fimAgenda = $derived(Math.max(...agenda.map((x) => x.ini + x.dur)))
  const janela = $derived(zoom ? Math.min(macro, Math.max(200, Math.ceil((fimAgenda + 30) / 50) * 50)) : macro)
  const xT = (ms: number) => X0 + (Math.min(ms, janela) / janela) * LARG
</script>

<div class="macro">
  <div class="controles">
    <div class="opcoes" role="group" aria-label="Onde roda o PID">
      {#each ONDES as o (o.id)}
        <button aria-pressed={onde === o.id} onclick={() => (onde = o.id)}>{o.nome}</button>
      {/each}
    </div>
    <div class="linha-ctl">
      <div class="opcoes" role="group" aria-label="Macrociclo">
        {#each [250, 500, 1000] as m (m)}
          <button aria-pressed={macro === m} onclick={() => (macro = m)}>{m} ms</button>
        {/each}
      </div>
      <div class="opcoes" role="group" aria-label="Escala">
        <button aria-pressed={zoom} onclick={() => (zoom = true)}>Zoom</button>
        <button aria-pressed={!zoom} onclick={() => (zoom = false)}>Macrociclo inteiro</button>
      </div>
      <label class="controle-faixa malhas">
        <span>Malhas no segmento: <strong>{malhas}</strong></span>
        <input type="range" min="1" max="6" bind:value={malhas} />
      </label>
    </div>
  </div>

  <svg viewBox="0 0 392 {30 + LINHAS.length * (ALT + 8) + 26}" role="img" aria-label="Agenda do macrociclo de {macro} milissegundos">
    {#each LINHAS as nome, i (nome)}
      <text class="rot esq" x="4" y={30 + i * (ALT + 8) + ALT / 2 + 4}>{nome}</text>
      <rect class="faixa" x={X0} y={30 + i * (ALT + 8)} width={LARG} height={ALT} rx="4" />
      {#if nome === 'Barramento'}
        <rect class="livre" x={xT(fimMalha1 + 10)} y={30 + i * (ALT + 8) + 3} width={Math.max(0, X0 + LARG - xT(fimMalha1 + 10))} height={ALT - 6} rx="3" />
        <text class="rot livre-txt" x={X0 + LARG - 6} y={30 + i * (ALT + 8) + ALT / 2 + 4}>acíclico (PT)</text>
      {/if}
    {/each}
    {#each agenda as b, i (i)}
      {#if b.ini < janela}
        <g class="barra {b.tipo}" class:ativa={ativa === b}>
          <rect x={xT(b.ini)} y={30 + b.linha * (ALT + 8) + 3} width={Math.max(2, xT(b.ini + b.dur) - xT(b.ini))} height={ALT - 6} rx="3" />
          {#if xT(b.ini + b.dur) - xT(b.ini) > 16}
            <text x={(xT(b.ini) + xT(b.ini + b.dur)) / 2} y={30 + b.linha * (ALT + 8) + ALT / 2 + 3.5}>{b.rotulo}</text>
          {/if}
        </g>
      {/if}
    {/each}
    <line class="cursor" class:fora={cursor > janela} x1={xT(cursor)} x2={xT(cursor)} y1="22" y2={30 + LINHAS.length * (ALT + 8)} />
    <text class="rot" x={X0} y="16">0</text>
    <text class="rot fim" x={X0 + LARG} y="16">{janela} ms{janela < macro ? ` (de ${macro})` : ''}</text>
    <text class="rot" x={X0} y={30 + LINHAS.length * (ALT + 8) + 16}>Malha 1: do início da AI ao fim da AO = {fimMalha1} ms</text>
  </svg>

  <p class="passo" aria-live="polite">{ativa ? ativa.texto : 'Tempo livre: o LAS passa o token (PT) para alarmes, configuração e diagnóstico.'}</p>

  <div class="numeros">
    <div class:ruim={livre < 0.7}>
      <span>Publicações por malha</span>
      <strong>{publicacoesMalha}</strong>
    </div>
    <div class:ruim={livre < 0.7}>
      <span>Barramento escalonado</span>
      <strong>{fmt((1 - livre) * 100, 0)} %</strong>
    </div>
    <div class:ruim={livre < 0.7}>
      <span>Livre para acíclico</span>
      <strong>{fmt(livre * 100, 0)} %</strong>
    </div>
  </div>
  {#if livre < 0.7}
    <p class="alerta">Pouco tempo livre: alarmes, telas de configuração e diagnóstico ficam lentos. Aumente o macrociclo, reduza malhas no segmento ou rode o PID no posicionador.</p>
  {/if}
</div>

<style>
  .macro {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    display: grid;
    gap: 0.6rem;
  }
  .controles {
    display: grid;
    gap: 0.5rem;
  }
  .linha-ctl {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.2rem;
    align-items: end;
  }
  .malhas {
    flex: 1;
    min-width: 180px;
    font-size: 0.88rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .faixa {
    fill: var(--superficie-2);
    stroke: var(--borda);
  }
  .livre {
    fill: var(--ok);
    opacity: 0.12;
  }
  .livre-txt {
    text-anchor: end;
    fill: var(--ok);
  }
  .barra rect {
    stroke: #0f1720;
    stroke-width: 0.6;
    transition: filter 0.2s;
  }
  .barra text {
    font: 700 8.5px var(--fonte);
    fill: #0f1720;
    text-anchor: middle;
  }
  .barra.ai rect {
    fill: #38bdf8;
  }
  .barra.pid rect {
    fill: #f5a524;
  }
  .barra.ao rect {
    fill: #f97316;
  }
  .barra.cd rect {
    fill: #a78bfa;
  }
  .barra.ativa rect {
    filter: drop-shadow(0 0 4px currentColor) brightness(1.25);
  }
  .cursor {
    stroke: var(--texto);
    stroke-width: 1.4;
  }
  .cursor.fora {
    stroke-dasharray: 3 3;
    opacity: 0.5;
  }
  .rot {
    font: 9.5px var(--fonte);
    fill: var(--texto-2);
  }
  .rot.fim {
    text-anchor: end;
  }
  .esq {
    font-weight: 600;
    fill: var(--texto);
  }
  .passo {
    margin: 0;
    min-height: 2.8em;
    font-size: 0.92rem;
    text-align: center;
  }
  .numeros {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
  }
  .numeros div {
    display: grid;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--superficie-2);
  }
  .numeros div.ruim {
    border-color: var(--destaque);
  }
  .numeros span {
    font-size: 0.74rem;
    color: var(--texto-2);
    line-height: 1.3;
  }
  .numeros strong {
    font: 700 1.05rem var(--fonte-mono);
  }
  .alerta {
    margin: 0;
    padding: 0.5rem 0.7rem;
    border-left: 4px solid var(--destaque);
    background: var(--superficie-2);
    border-radius: 8px;
    font-size: 0.88rem;
  }
</style>
