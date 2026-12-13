<script lang="ts">
  // Um tag se montando letra a letra, com o significado de cada parte. Troca de tag a cada ciclo.
  import { usarTempo } from '../../../lib/tempo.svelte'

  type Parte = { txt: string; sig: string; cor: string }
  const TAGS: Parte[][] = [
    [{ txt: 'F', sig: 'Vazão (variável medida)', cor: 'var(--fluido)' }, { txt: 'I', sig: 'Indicador', cor: 'var(--ok)' }, { txt: 'C', sig: 'Controlador', cor: 'var(--ok)' }, { txt: '-101', sig: 'Número da malha', cor: 'var(--destaque)' }],
    [{ txt: 'L', sig: 'Nível (variável medida)', cor: 'var(--fluido)' }, { txt: 'T', sig: 'Transmissor', cor: 'var(--ok)' }, { txt: '-205', sig: 'Número da malha', cor: 'var(--destaque)' }],
    [{ txt: 'T', sig: 'Temperatura (variável medida)', cor: 'var(--fluido)' }, { txt: 'A', sig: 'Alarme', cor: 'var(--ok)' }, { txt: 'HH', sig: 'Muito alto (modificador)', cor: 'var(--perigo)' }, { txt: '-402', sig: 'Número da malha', cor: 'var(--destaque)' }],
    [{ txt: 'P', sig: 'Pressão (variável medida)', cor: 'var(--fluido)' }, { txt: 'D', sig: 'Diferencial (modificador)', cor: 'var(--perigo)' }, { txt: 'T', sig: 'Transmissor', cor: 'var(--ok)' }, { txt: '-110', sig: 'Número da malha', cor: 'var(--destaque)' }],
  ]
  const PASSO = 1.1
  const relogio = usarTempo(20)
  const ciclo = (t: Parte[]) => (t.length + 2.5) * PASSO
  const total = TAGS.reduce((s, t) => s + ciclo(t), 0)
  const estado = $derived.by(() => {
    let r = relogio.t % total
    for (const tag of TAGS) {
      if (r < ciclo(tag)) return { tag, vis: Math.min(tag.length, Math.floor(r / PASSO) + 1) }
      r -= ciclo(tag)
    }
    return { tag: TAGS[0], vis: TAGS[0].length }
  })
  const larg = (s: string) => s.length * 26
  const xs = $derived.by(() => {
    let x = 0
    return estado.tag.map((p) => { const a = x; x += larg(p.txt); return a })
  })
  const largTotal = $derived(estado.tag.reduce((s, p) => s + larg(p.txt), 0))
</script>

<svg viewBox="0 0 420 210" role="img" aria-label="Tag de instrumento sendo montado: cada letra e o número com seu significado">
  <g transform="translate({210 - largTotal / 2} 0)">
    {#each estado.tag as p, i (i + p.txt + estado.tag[0].sig)}
      {#if i < estado.vis}
        <text x={xs[i] + larg(p.txt) / 2} y="58" class="letra" style:fill={p.cor}>{p.txt}</text>
        <line x1={xs[i] + larg(p.txt) / 2} y1="68" x2={xs[i] + larg(p.txt) / 2} y2={90 + i * 28} class="guia" style:stroke={p.cor} />
      {/if}
    {/each}
  </g>
  {#each estado.tag as p, i (i + p.sig)}
    {#if i < estado.vis}
      {@const xl = 210 - largTotal / 2 + xs[i] + larg(p.txt) / 2}
      <line x1={xl} y1={90 + i * 28} x2="250" y2={90 + i * 28} class="guia" style:stroke={p.cor} />
      <text x="256" y={94 + i * 28} class="sig">{p.sig}</text>
    {/if}
  {/each}
</svg>

<style>
  .letra { font: 700 40px var(--fonte-mono); text-anchor: middle; animation: surgir 0.4s ease-out; }
  .guia { stroke-width: 1.5; stroke-dasharray: 3 3; }
  .sig { fill: var(--texto); font: 13px var(--fonte); animation: surgir 0.4s ease-out; }
  @keyframes surgir { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; } }
</style>
