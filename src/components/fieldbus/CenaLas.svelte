<script lang="ts">
  // LAS em ação: TD, CD e publicação, token (PT) para cada equipamento da live list e Probe Node (PN).
  // Botões ligam equipamento novo, comunicador visitante, desligam um transmissor ou derrubam o host.
  import { untrack } from 'svelte'
  import { pontoNaPoligonal, type Ponto } from '../../lib/fieldbus/anim'
  import { usarTempo } from '../../lib/tempo.svelte'

  interface No {
    addr: number
    tag: string
    x: number
    lm?: boolean
    ligado: boolean
    naLista: boolean
    conectado: boolean
    falhas: number
    tipo: 'host' | 'inst' | 'valv' | 'novo' | 'visit'
  }
  type Tipo = 'TD' | 'CD' | 'PUB' | 'PT' | 'RT' | 'PN' | 'PR' | 'SEM' | 'LM'
  interface Ev {
    tipo: Tipo
    de: number
    para: number | 'todos'
    texto: string
  }

  const hex = (a: number) => '0x' + a.toString(16).toUpperCase().padStart(2, '0')
  let nos = $state<No[]>([
    { addr: 0x10, tag: 'Host', x: 40, lm: true, ligado: true, naLista: true, conectado: true, falhas: 0, tipo: 'host' },
    { addr: 0x14, tag: 'PT-101', x: 93, ligado: true, naLista: true, conectado: true, falhas: 0, tipo: 'inst' },
    { addr: 0x15, tag: 'TT-102', x: 146, ligado: true, naLista: true, conectado: true, falhas: 0, tipo: 'inst' },
    { addr: 0x16, tag: 'FT-103', x: 199, ligado: true, naLista: true, conectado: true, falhas: 0, tipo: 'inst' },
    { addr: 0x17, tag: 'FV-104', x: 252, lm: true, ligado: true, naLista: true, conectado: true, falhas: 0, tipo: 'valv' },
    { addr: 0xf8, tag: 'TT-105 (novo)', x: 305, ligado: true, naLista: false, conectado: false, falhas: 0, tipo: 'novo' },
    { addr: 0xfc, tag: 'Comunicador', x: 358, ligado: true, naLista: false, conectado: false, falhas: 0, tipo: 'visit' },
  ])
  const no = (a: number) => nos.find((n) => n.addr === a)!
  let las = $state(0x10)
  const PN_ALVOS = [0x18, 0xf8, 0xfc, 0x19, 0xf9, 0xfd]
  let pnIndice = 0

  let fila = $state<Ev[]>([])
  let pos = $state(0)
  let registro = $state<string[]>([])

  function gerarCiclo(): Ev[] {
    const evs: Ev[] = []
    const atual = no(las)
    if (!atual.ligado) {
      const lm = nos.find((n) => n.lm && n.ligado && n.addr !== las)
      if (lm) {
        evs.push({ tipo: 'LM', de: lm.addr, para: 'todos', texto: `Silêncio no barramento: a ${lm.tag} (Link Master) assume como LAS.` })
        las = lm.addr
      }
    } else if (las !== 0x10 && no(0x10).ligado) {
      evs.push({ tipo: 'LM', de: 0x10, para: 'todos', texto: 'O host voltou e reassume como LAS principal.' })
      las = 0x10
      no(0x10).naLista = true
      no(0x10).falhas = 0
    }
    const L = las
    evs.push({ tipo: 'TD', de: L, para: 'todos', texto: `TD: o LAS (${hex(L)}) distribui a hora do link; todos sincronizam o relógio.` })
    evs.push({ tipo: 'CD', de: L, para: 0x16, texto: 'CD: “FT-103, publique agora”. Hora marcada no macrociclo (tráfego escalonado).' })
    const lista = nos.filter((n) => n.naLista && n.addr !== L).sort((a, b) => a.addr - b.addr)
    for (const n of lista)
      evs.push({ tipo: 'PT', de: L, para: n.addr, texto: `PT: o LAS passa o token para ${n.tag} (${hex(n.addr)}): vez de mandar alarmes e respostas.` })
    // endereços que saíram da lista são sondados primeiro; depois os livres, em rodízio
    const voltando = nos.find((n) => n.tipo !== 'novo' && n.tipo !== 'visit' && !n.naLista && n.ligado && n.addr !== L)
    const alvo = voltando ? voltando.addr : PN_ALVOS[pnIndice++ % PN_ALVOS.length]
    evs.push({ tipo: 'PN', de: L, para: alvo, texto: `PN: o LAS pergunta se há alguém novo no endereço ${hex(alvo)}.` })
    return evs
  }

  function anotar(t: string) {
    registro = [t, ...registro].slice(0, 4)
  }

  /** Efeitos quando um evento termina; pode inserir respostas logo depois dele. */
  function concluir(ev: Ev) {
    const inserir = (e: Ev) => fila.splice(pos + 1, 0, e)
    if (ev.tipo === 'CD') {
      const ft = no(0x16)
      if (ft.ligado && ft.conectado) inserir({ tipo: 'PUB', de: 0x16, para: 'todos', texto: 'O FT-103 publica a vazão com status. A FV-104 assina e o PID recebe no IN.' })
      else inserir({ tipo: 'SEM', de: 0x16, para: las, texto: 'O FT-103 não publicou: o PID da FV-104 recebe status Bad (No Communication).' })
    } else if (ev.tipo === 'PT' && typeof ev.para === 'number') {
      const n = no(ev.para)
      if (n.ligado && n.conectado) {
        n.falhas = 0
        inserir({ tipo: 'RT', de: n.addr, para: las, texto: `${n.tag} usa o token (se tiver o que mandar) e devolve ao LAS.` })
      } else {
        n.falhas++
        if (n.falhas >= 3) {
          n.naLista = false
          anotar(`${n.tag} não respondeu 3 vezes: saiu da live list.`)
          inserir({ tipo: 'SEM', de: n.addr, para: las, texto: `${n.tag} não respondeu ao token pela 3ª vez: o LAS tira da live list.` })
        } else inserir({ tipo: 'SEM', de: n.addr, para: las, texto: `${n.tag} não respondeu ao token (falha ${n.falhas} de 3).` })
      }
    } else if (ev.tipo === 'PN' && typeof ev.para === 'number') {
      const n = nos.find((x) => x.addr === ev.para)
      if (n && n.conectado && n.ligado && !n.naLista)
        inserir({ tipo: 'PR', de: n.addr, para: las, texto: `${n.tag} respondeu ao Probe Node: entra na live list em ${hex(n.addr)}.` })
    } else if (ev.tipo === 'PR' && typeof ev.de === 'number') {
      const n = no(ev.de)
      n.naLista = true
      n.falhas = 0
      anotar(`${n.tag} entrou na live list (${hex(n.addr)}).`)
    }
  }

  const DUR = 1.25
  const relogio = usarTempo(0)
  const idx = $derived(Math.floor(relogio.t / DUR))
  const fase = $derived((relogio.t % DUR) / (DUR * 0.8))
  let ultimoIdx = -1
  $effect(() => {
    const i = idx
    untrack(() => {
      if (i === ultimoIdx) return
      if (ultimoIdx >= 0 && fila[pos]) {
        concluir(fila[pos])
        pos++
      }
      ultimoIdx = i
      // LAS caiu no meio do ciclo: o resto do ciclo não acontece
      if (pos >= fila.length || !no(las).ligado) {
        fila = gerarCiclo()
        pos = 0
      }
    })
  })
  const ev = $derived(fila[pos])

  // nós alternam acima e abaixo do barramento para caber caixas maiores no celular
  const YB = 96
  const ALTO = 30
  const lado = (a: number) => (nos.findIndex((n) => n.addr === a) % 2 === 0 ? -1 : 1)
  /** y da borda da caixa voltada para o barramento */
  const yBorda = (a: number) => YB + lado(a) * 32
  /** y do topo da caixa */
  const yCaixa = (a: number) => (lado(a) < 0 ? YB - 32 - ALTO : YB + 32)
  const xDe = (a: number) => nos.find((n) => n.addr === a)?.x ?? 30
  const caminho = (de: number, para: number): Ponto[] => [
    [xDe(de), yBorda(de)],
    [xDe(de), YB],
    [xDe(para), YB],
    [xDe(para), yBorda(para)],
  ]
  const pacotes = $derived.by(() => {
    if (!ev) return []
    const k = Math.min(1, fase)
    const r: { p: Ponto; classe: string; rotulo: string }[] = []
    const rot = ev.tipo === 'PUB' ? 'OUT' : ev.tipo === 'SEM' ? '×' : ev.tipo === 'LM' ? 'LAS' : ev.tipo
    if (ev.para === 'todos') {
      const x0 = xDe(ev.de)
      const sobe = Math.min(1, k * 3)
      if (k < 0.33) r.push({ p: [x0, yBorda(ev.de) + (YB - yBorda(ev.de)) * sobe], classe: ev.tipo, rotulo: rot })
      else {
        const k2 = (k - 0.33) / 0.67
        r.push({ p: [x0 + (392 - x0) * k2, YB], classe: ev.tipo, rotulo: rot })
        r.push({ p: [x0 - (x0 - 10) * k2, YB], classe: ev.tipo, rotulo: rot })
      }
    } else if (ev.tipo === 'SEM') {
      r.push({ p: [xDe(ev.de), yBorda(ev.de) + lado(ev.de) * -10], classe: 'SEM', rotulo: '×' })
    } else r.push({ p: pontoNaPoligonal(caminho(ev.de, ev.para), k), classe: ev.tipo, rotulo: rot })
    return r
  })

  function alternar(a: number) {
    const n = no(a)
    if (n.tipo === 'novo' || n.tipo === 'visit') {
      n.conectado = !n.conectado
      if (!n.conectado) {
        n.naLista = false
        anotar(`${n.tag} desconectado do segmento.`)
      } else anotar(`${n.tag} conectado em ${hex(n.addr)}. Espere o Probe Node achar.`)
    } else {
      n.ligado = !n.ligado
      if (n.ligado) anotar(`${n.tag} religado: volta quando o Probe Node achar.`)
      else anotar(`${n.tag} desligado.`)
    }
  }
  const ehLas = (a: number) => a === las
</script>

<div class="las-cena">
  <svg viewBox="0 8 400 178" role="img" aria-label="Segmento com LAS em {hex(las)} e {nos.filter((n) => n.naLista).length} equipamentos na live list">
    <line class="barra" x1="10" y1={YB} x2="392" y2={YB} />
    <text class="rot esq" x="6" y={YB + 16}>H1</text>
    {#each nos as n (n.addr)}
      {#if n.conectado}
        <line class="spur" x1={n.x} y1={YB} x2={n.x} y2={yBorda(n.addr)} />
      {/if}
      <g class="no {n.tipo}" class:desligado={!n.ligado || !n.conectado} class:fora={!n.naLista} class:las={ehLas(n.addr)}>
        <rect x={n.x - 35} y={yCaixa(n.addr)} width="70" height={ALTO} rx="6" />
        <text class="tag" x={n.x} y={yCaixa(n.addr) + 13}>{n.tag.replace(' (novo)', '').replace('Comunicador', 'Comunic.')}</text>
        <text class="end" x={n.x} y={yCaixa(n.addr) + 25}>{hex(n.addr)}</text>
      </g>
      {#if ehLas(n.addr)}
        {@const ys = lado(n.addr) < 0 ? yCaixa(n.addr) - 17 : yCaixa(n.addr) + ALTO + 4}
        <g class="selo"><rect x={n.x - 16} y={ys} width="32" height="14" rx="7" /><text x={n.x} y={ys + 10.5}>LAS</text></g>
      {:else if n.lm && n.ligado}
        <text class="lm" x={n.x} y={lado(n.addr) < 0 ? yCaixa(n.addr) - 5 : yCaixa(n.addr) + ALTO + 12}>Link Master</text>
      {/if}
    {/each}
    {#each pacotes as pk, i (i)}
      <g class="pacote {pk.classe}" transform="translate({pk.p[0]} {pk.p[1]})">
        <rect x="-15" y="-9" width="30" height="18" rx="9" />
        <text y="3.5">{pk.rotulo}</text>
      </g>
    {/each}
  </svg>

  <p class="passo" aria-live="polite">{ev?.texto ?? ''}</p>

  <div class="controles">
    <button class="botao botao-secundario" onclick={() => alternar(0xf8)}>{no(0xf8).conectado ? 'Desconectar' : 'Conectar'} transmissor novo</button>
    <button class="botao botao-secundario" onclick={() => alternar(0xfc)}>{no(0xfc).conectado ? 'Tirar' : 'Ligar'} comunicador</button>
    <button class="botao botao-secundario" onclick={() => alternar(0x15)}>{no(0x15).ligado ? 'Desligar' : 'Religar'} TT-102</button>
    <button class="botao botao-secundario" onclick={() => alternar(0x10)}>{no(0x10).ligado ? 'Derrubar' : 'Religar'} o host</button>
  </div>

  <div class="lista">
    <h4>Live list</h4>
    <ul>
      {#each nos.filter((n) => n.conectado) as n (n.addr)}
        <li class:fora={!n.naLista}>
          <code>{hex(n.addr)}</code>
          <span>{n.tag}</span>
          <small>
            {#if !n.naLista}{n.ligado ? 'aguardando Probe Node' : 'fora da lista'}
            {:else if !n.ligado}sem resposta ({n.falhas}/3)
            {:else if ehLas(n.addr)}LAS
            {:else}ok{/if}
          </small>
        </li>
      {/each}
    </ul>
    {#if registro.length}
      <ul class="registro">
        {#each registro as r, i (i + r)}<li>{r}</li>{/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .las-cena {
    width: 100%;
    max-width: 620px;
    margin: 0 auto;
    display: grid;
    gap: 0.6rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .barra {
    stroke: var(--fluido);
    stroke-width: 5;
    stroke-linecap: round;
  }
  .spur {
    stroke: var(--fluido);
    stroke-width: 2;
  }
  .no rect {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.4;
    transition: opacity 0.3s;
  }
  .no.host rect {
    fill: var(--superficie-2);
  }
  .no.valv rect {
    stroke: var(--p-diesel);
  }
  .no.novo rect,
  .no.visit rect {
    stroke-dasharray: 4 2;
  }
  .no.las rect {
    stroke: var(--destaque);
    stroke-width: 2.6;
  }
  .no.fora {
    opacity: 0.5;
  }
  .no.desligado {
    opacity: 0.25;
  }
  .tag {
    font: 700 12px var(--fonte-mono);
    fill: var(--texto);
    text-anchor: middle;
  }
  .end {
    font: 10px var(--fonte-mono);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .selo rect {
    fill: var(--destaque);
  }
  .selo text {
    font: 700 9.5px var(--fonte);
    fill: #0f1720;
    text-anchor: middle;
  }
  .lm {
    font: 9px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .rot {
    font: 9px var(--fonte);
    fill: var(--texto-2);
  }
  .pacote rect {
    stroke: #0f1720;
  }
  .pacote text {
    font: 700 9px var(--fonte);
    fill: #0f1720;
    text-anchor: middle;
  }
  .TD rect,
  .LM rect {
    fill: #a78bfa;
  }
  .CD rect {
    fill: var(--destaque);
  }
  .PUB rect {
    fill: var(--fluido);
  }
  .PT rect,
  .RT rect {
    fill: var(--ok);
  }
  .PN rect,
  .PR rect {
    fill: #f0abfc;
  }
  .SEM rect {
    fill: var(--perigo);
  }
  .passo {
    margin: 0;
    min-height: 2.8em;
    font-size: 0.92rem;
    text-align: center;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    justify-content: center;
  }
  .controles .botao {
    padding: 0.45rem 0.8rem;
    font-size: 0.86rem;
  }
  .lista {
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie-2);
  }
  .lista h4 {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
  }
  .lista ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.2rem;
  }
  .lista li {
    display: grid;
    grid-template-columns: 3.2rem 1fr auto;
    gap: 0.5rem;
    font-size: 0.86rem;
    line-height: 1.5;
  }
  .lista li.fora {
    color: var(--texto-2);
  }
  .lista small {
    color: var(--texto-2);
  }
  .registro {
    margin-top: 0.6rem !important;
    padding-top: 0.5rem !important;
    border-top: 1px solid var(--borda);
  }
  .registro li {
    display: block !important;
    color: var(--texto-2);
    font-size: 0.82rem !important;
  }
</style>
