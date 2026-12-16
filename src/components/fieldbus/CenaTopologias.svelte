<script lang="ts">
  // Topologias H1: árvore (pé de galinha), barramento com spurs, encadeada (daisy chain) e ponto a ponto.
  import { pontoNaPoligonal, poligonal, type Ponto } from '../../lib/fieldbus/anim'
  import { usarTempo } from '../../lib/tempo.svelte'

  type Topo = 'arvore' | 'barramento' | 'encadeada' | 'ponto'
  const TOPOS: { id: Topo; nome: string; texto: string }[] = [
    {
      id: 'arvore',
      nome: 'Árvore (pé de galinha)',
      texto: 'Tronco até uma caixa de campo com couplers; cada equipamento num spur. A mais usada em refinaria: fácil de manter e com proteção de curto por spur.',
    },
    {
      id: 'barramento',
      nome: 'Barramento com spurs',
      texto: 'O tronco passa perto dos equipamentos e cada um desce por um spur curto (couplers ao longo do tronco). Bom quando os equipamentos estão espalhados numa linha.',
    },
    {
      id: 'encadeada',
      nome: 'Encadeada (daisy chain)',
      texto: 'O cabo entra e sai de cada equipamento. Simples, mas desligar um equipamento para manutenção pode cortar os que vêm depois. Evite em planta.',
    },
    {
      id: 'ponto',
      nome: 'Ponto a ponto',
      texto: 'Um equipamento por segmento. Máxima disponibilidade, mas usa um canal H1 inteiro por equipamento.',
    },
  ]
  let topo = $state<Topo>('arvore')
  const info = $derived(TOPOS.find((t) => t.id === topo)!)

  const H: Ponto = [30, 50]
  const T1: Ponto = [70, 50]
  const linhas = $derived.by((): { cabos: Ponto[][]; equip: Ponto[]; terms: Ponto[]; caixas: Ponto[] } => {
    if (topo === 'arvore')
      return {
        cabos: [[T1, [250, 50]], ...[180, 230, 280, 330].map((x): Ponto[] => [[250, 62], [250, 92], [x, 92], [x, 118]])],
        equip: [[180, 128], [230, 128], [280, 128], [330, 128]],
        terms: [[300, 50]],
        caixas: [[250, 50]],
      }
    if (topo === 'barramento')
      return {
        cabos: [[T1, [360, 50]], ...[120, 190, 260, 330].map((x): Ponto[] => [[x, 50], [x, 118]])],
        equip: [[120, 128], [190, 128], [260, 128], [330, 128]],
        terms: [[370, 50]],
        caixas: [[120, 50], [190, 50], [260, 50], [330, 50]],
      }
    if (topo === 'encadeada')
      return {
        cabos: [[T1, [120, 50], [120, 118], [190, 118], [190, 50], [260, 50], [260, 118], [330, 118], [330, 50], [360, 50]]],
        equip: [[120, 118], [190, 118], [260, 118], [330, 118]],
        terms: [[370, 50]],
        caixas: [],
      }
    return { cabos: [[T1, [250, 50], [250, 118]]], equip: [[250, 128]], terms: [[262, 118]], caixas: [] }
  })
  const relogio = usarTempo(0)
  const f = $derived((relogio.t * 0.4) % 1)
</script>

<div class="topologias">
  <div class="opcoes" role="group" aria-label="Topologia">
    {#each TOPOS as t (t.id)}
      <button aria-pressed={topo === t.id} onclick={() => (topo = t.id)}>{t.nome}</button>
    {/each}
  </div>
  <svg viewBox="0 0 400 150" role="img" aria-label="Topologia {info.nome}">
    <rect class="host" x={H[0] - 24} y={H[1] - 18} width="40" height="36" rx="5" />
    <text class="rot" x={H[0] - 4} y={H[1] + 4}>host</text>
    <line class="cabo" x1={H[0] + 16} y1={H[1]} x2={T1[0]} y2={T1[1]} />
    <rect class="term" x="56" y="58" width="12" height="10" rx="2" />
    {#each linhas.cabos as c, i (i)}
      <path class="cabo" class:spur={i > 0 && topo !== 'encadeada'} d={poligonal(c)} />
    {/each}
    {#each linhas.caixas as [x, y], i (i)}
      <rect class="caixa" x={x - 12} y={y - 12} width="24" height="24" rx="3" />
    {/each}
    {#each linhas.terms as [x, y], i (i)}
      <rect class="term" x={x - 6} y={y - 5} width="12" height="10" rx="2" />
    {/each}
    {#each linhas.equip as [x, y], i (i)}
      <circle class="equip" cx={x} cy={y} r="9" />
    {/each}
    {#each linhas.cabos.slice(0, topo === 'arvore' ? 1 : linhas.cabos.length) as c, i (i)}
      {@const p = pontoNaPoligonal(c, f)}
      <circle class="pulso" cx={p[0]} cy={p[1]} r="3.5" />
    {/each}
    <text class="rot leg" x="62" y="82">T</text>
  </svg>
  <p class="passo">{info.texto}</p>
</div>

<style>
  .topologias {
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    display: grid;
    gap: 0.6rem;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .host {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .cabo {
    fill: none;
    stroke: var(--fluido);
    stroke-width: 4;
    stroke-linejoin: round;
  }
  .cabo.spur {
    stroke-width: 2;
  }
  .caixa {
    fill: var(--superficie-2);
    stroke: var(--texto-2);
  }
  .term {
    fill: var(--destaque);
  }
  .equip {
    fill: var(--superficie);
    stroke: var(--texto-2);
    stroke-width: 1.6;
  }
  .pulso {
    fill: var(--destaque);
  }
  .rot {
    font: 10px var(--fonte);
    fill: var(--texto-2);
    text-anchor: middle;
  }
  .leg {
    font-size: 8px;
  }
  .passo {
    margin: 0;
    min-height: 3.9em;
    font-size: 0.92rem;
  }
</style>
