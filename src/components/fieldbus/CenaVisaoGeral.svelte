<script lang="ts">
  // Visão geral de um segmento H1: host com LAS, condicionador, tronco com dois terminadores,
  // caixa de junção com spurs e quatro equipamentos. Mensagens andam pelo cabo em ciclo.
  import { pontoNaPoligonal, type Ponto } from '../../lib/fieldbus/anim'
  import { usarTempo } from '../../lib/tempo.svelte'

  const PASSOS = [
    { texto: '1. O LAS (no host) manda o Compel Data (CD) para o FT-103: “publique agora”.', rotulo: 'CD' },
    { texto: '2. O FT-103 publica a vazão com status. Todos ouvem; quem assina (a FV-104) guarda.', rotulo: 'OUT' },
    { texto: '3. O PID e a AO rodam dentro do posicionador da FV-104 e a válvula se move.', rotulo: '' },
    { texto: '4. Sobrou tempo no macrociclo: o LAS passa o token (PT) e o PT-101 manda um alarme ao host.', rotulo: 'PT' },
  ]
  const DUR = 3.2
  const relogio = usarTempo(1.2)
  const passo = $derived(Math.floor(relogio.t / DUR) % PASSOS.length)
  const f = $derived((relogio.t % DUR) / (DUR * 0.75))

  // geometria
  const YT = 78 // tronco
  const JB: Ponto = [330, YT]
  const equip = [
    { tag: 'PT-101', x: 214, tipo: 't' },
    { tag: 'TT-102', x: 268, tipo: 't' },
    { tag: 'FT-103', x: 322, tipo: 't' },
    { tag: 'FV-104', x: 384, tipo: 'v' },
  ] as const
  const YE = 186
  const spur = (x: number): Ponto[] => [[JB[0], YT + 14], [JB[0], 130], [x, 130], [x, YE - 18]]
  const doHost: Ponto[] = [[76, YT], JB]

  const pacotes = $derived.by(() => {
    const r: { p: Ponto; texto: string; classe: string }[] = []
    const k = Math.min(1, f)
    if (passo === 0) {
      const rota = [...doHost, ...spur(322).slice(1)]
      r.push({ p: pontoNaPoligonal(rota, k), texto: 'CD', classe: 'cd' })
    } else if (passo === 1) {
      const sobe = [...spur(322)].reverse()
      if (k < 0.45) r.push({ p: pontoNaPoligonal(sobe, k / 0.45), texto: 'OUT', classe: 'dado' })
      else {
        const k2 = (k - 0.45) / 0.55
        r.push({ p: pontoNaPoligonal(spur(384), k2), texto: 'OUT', classe: 'dado' })
        r.push({ p: pontoNaPoligonal([JB, [76, YT]], k2), texto: 'OUT', classe: 'dado' })
        r.push({ p: pontoNaPoligonal(spur(214), k2), texto: '', classe: 'dado eco' })
        r.push({ p: pontoNaPoligonal(spur(268), k2), texto: '', classe: 'dado eco' })
      }
    } else if (passo === 3) {
      const ida = [...doHost, ...spur(214).slice(1)]
      if (k < 0.5) r.push({ p: pontoNaPoligonal(ida, k / 0.5), texto: 'PT', classe: 'pt' })
      else r.push({ p: pontoNaPoligonal([...ida].reverse(), (k - 0.5) / 0.5), texto: 'alarme', classe: 'alarme' })
    }
    return r
  })
  const abertura = $derived(passo >= 2 ? 0.62 : 0.45)
</script>

<div class="fig-anim visao">
  <svg viewBox="0 0 430 232" role="img" aria-label="Segmento Foundation Fieldbus com host, condicionador de energia, tronco, terminadores, caixa de junção e quatro equipamentos">
    <!-- host -->
    <rect class="caixa" x="4" y="30" width="72" height="96" rx="6" />
    <text class="rot forte" x="40" y="48">Host</text>
    <text class="rot" x="40" y="61">(SDCD)</text>
    <rect class="placa" x="11" y="68" width="58" height="22" rx="3" />
    <text class="rot mini" x="40" y="83">cartão H1</text>
    <rect class="las" class:ativo={passo === 0 || passo === 3} x="17" y="96" width="46" height="20" rx="10" />
    <text class="rot mini escuro" x="40" y="110">LAS</text>

    <!-- condicionador -->
    <rect class="cond" x="94" y="12" width="78" height="38" rx="5" />
    <text class="rot mini" x="133" y="28">condicionador</text>
    <text class="rot mini" x="133" y="41">de energia</text>
    <line class="alim" x1="133" y1="50" x2="133" y2={YT} />

    <!-- tronco -->
    <line class="tronco" x1="76" y1={YT} x2={JB[0]} y2={YT} />
    <text class="rot mini" x="232" y={YT - 8}>tronco (trunk)</text>
    <!-- terminadores -->
    <g class="term">
      <rect x="88" y={YT + 6} width="16" height="22" rx="3" />
      <text class="rot mini" x="96" y={YT + 42}>T</text>
      <line x1="96" y1={YT} x2="96" y2={YT + 6} />
    </g>
    <g class="term">
      <rect x={JB[0] + 40} y={YT - 11} width="16" height="22" rx="3" />
      <text class="rot mini" x={JB[0] + 48} y={YT - 16}>T</text>
    </g>
    <!-- caixa de junção / coupler -->
    <rect class="jb" x={JB[0] - 26} y={YT - 14} width="66" height="28" rx="4" />
    <text class="rot mini" x={JB[0] + 7} y={YT + 4}>couplers</text>

    <!-- spurs e equipamentos -->
    {#each equip as e (e.tag)}
      <path class="spur" d="M{JB[0]} {YT + 14} V130 H{e.x} V{YE - 18}" />
      {#if e.tipo === 't'}
        <circle class="inst" class:ativo={(passo === 1 && e.tag === 'FT-103') || (passo === 3 && f > 0.5 && e.tag === 'PT-101')} cx={e.x} cy={YE} r="18" />
        <text class="rot mini" x={e.x} y={YE + 4}>{e.tag.split('-')[0]}</text>
      {:else}
        <g class="valvula" class:ativo={passo === 2}>
          <rect x={e.x - 16} y={YE - 18} width="32" height="16" rx="3" />
          <text class="rot mini escuro" x={e.x} y={YE - 7}>PID AO</text>
          <line x1={e.x} y1={YE - 2} x2={e.x} y2={YE + 6} />
          <path d="M{e.x - 14} {YE + 6} L{e.x + 14} {YE + 26} V{YE + 6} L{e.x - 14} {YE + 26} Z" />
        </g>
        <rect class="haste" x={e.x - 1.5} y={YE + 6 + (1 - abertura) * 8} width="3" height="6" />
      {/if}
      <text class="rot tag" x={e.x} y={YE + 42}>{e.tag}</text>
    {/each}

    {#each pacotes as pk, i (i)}
      <g class="pacote {pk.classe}" transform="translate({pk.p[0]} {pk.p[1]})">
        <circle r={pk.texto ? 9 : 5} />
        {#if pk.texto}<text y="3">{pk.texto === 'alarme' ? '!' : pk.texto}</text>{/if}
      </g>
    {/each}
  </svg>
  <p class="passo" aria-live="polite">{PASSOS[passo].texto}</p>
</div>

<style>
  .visao {
    max-width: 560px;
  }
  .caixa {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .placa {
    fill: var(--superficie);
    stroke: var(--borda);
  }
  .las {
    fill: var(--destaque);
    opacity: 0.6;
    transition: opacity 0.3s;
  }
  .las.ativo {
    opacity: 1;
  }
  .cond {
    fill: var(--superficie-2);
    stroke: var(--ok);
  }
  .alim {
    stroke: var(--ok);
    stroke-width: 2;
  }
  .tronco {
    stroke: var(--fluido);
    stroke-width: 5;
    stroke-linecap: round;
  }
  .spur {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 2.5;
    opacity: 0.85;
  }
  .term rect {
    fill: var(--superficie);
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .term line {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .jb {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .inst {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.6;
    transition: stroke 0.3s;
  }
  .inst.ativo {
    stroke: var(--fluido);
    stroke-width: 3;
  }
  .valvula rect {
    fill: var(--p-diesel);
    opacity: 0.75;
  }
  .valvula.ativo rect {
    opacity: 1;
    filter: drop-shadow(0 0 5px var(--p-diesel));
  }
  .valvula line {
    stroke: var(--texto-2);
    stroke-width: 2;
  }
  .valvula path {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.6;
  }
  .haste {
    fill: var(--destaque);
    transition: y 0.8s;
  }
  .rot {
    fill: var(--texto-2);
    font: 11px var(--fonte);
    text-anchor: middle;
  }
  .rot.forte {
    fill: var(--texto);
    font-weight: 700;
    font-size: 11px;
  }
  .mini {
    font-size: 9.5px;
  }
  .escuro {
    fill: #0f1720;
    font-weight: 700;
  }
  .tag {
    font: 600 10.5px var(--fonte-mono);
    fill: var(--texto);
  }
  .pacote circle {
    stroke: #0f1720;
    stroke-width: 1;
  }
  .pacote text {
    font: 700 7.5px var(--fonte);
    text-anchor: middle;
    fill: #0f1720;
  }
  .cd circle {
    fill: var(--destaque);
  }
  .dado circle {
    fill: var(--fluido);
  }
  .eco {
    opacity: 0.5;
  }
  .pt circle {
    fill: #a78bfa;
  }
  .alarme circle {
    fill: var(--perigo);
  }
  .passo {
    margin: 0.4rem 0 0;
    min-height: 2.6em;
    font-size: 0.92rem;
    text-align: center;
  }
</style>
