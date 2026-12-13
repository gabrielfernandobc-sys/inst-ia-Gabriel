<script lang="ts">
  // Resposta a um degrau de SP com P, PI e PID no mesmo processo (1ª ordem + tempo morto), desenhada aos poucos.
  import { usarTempo } from '../../../lib/tempo.svelte'

  const DT = 0.05
  const FIM = 40
  function simular(kc: number, ti: number, td: number) {
    const n = Math.round(FIM / DT)
    const atraso = Math.round(2 / DT)
    const fila: number[] = Array(atraso).fill(0)
    let pv = 0, integral = 0, pvAnt = 0
    const pts: number[] = []
    for (let i = 0; i < n; i++) {
      const sp = i * DT >= 2 ? 1 : 0
      const e = sp - pv
      if (ti > 0) integral += (kc * e * DT) / ti
      const u = kc * e + integral - (kc * td * (pv - pvAnt)) / DT
      pvAnt = pv
      fila.push(u)
      pv += (((fila.shift() ?? 0) - pv) / 8) * DT
      pts.push(pv)
    }
    return pts
  }
  const CURVAS = [
    { nome: 'Só P', cor: 'var(--perigo)', pts: simular(1.5, 0, 0) },
    { nome: 'PI', cor: 'var(--destaque)', pts: simular(1.5, 6, 0) },
    { nome: 'PID', cor: 'var(--ok)', pts: simular(2.2, 7, 0.8) },
  ]
  const W = 420, H = 200
  const px = (t: number) => 34 + (t / FIM) * (W - 44)
  const py = (v: number) => H - 30 - v * 110
  const relogio = usarTempo(FIM)
  const agora = $derived(Math.min(FIM, (relogio.t % (FIM / 4 + 3)) * 4))
  const caminho = (pts: number[]) =>
    pts.filter((_, i) => i * DT <= agora && i % 4 === 0).map((v, i) => `${i ? 'L' : 'M'}${px(i * 4 * DT).toFixed(1)} ${py(v).toFixed(1)}`).join(' ')
</script>

<svg viewBox="0 0 {W} {H}" role="img" aria-label="Respostas ao degrau de setpoint: só P fica com offset, PI elimina o offset com sobressinal, PID responde mais rápido">
  <line x1={px(0)} y1={py(0)} x2={px(FIM)} y2={py(0)} class="eixo" />
  <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(1.45)} class="eixo" />
  <path d="M{px(0)} {py(0)} H{px(2)} V{py(1)} H{px(FIM)}" class="sp" />
  <text x={px(FIM)} y={py(1) - 6} class="rot fim">SP</text>
  <text x={px(FIM / 2)} y={H - 8} class="rot">tempo</text>
  {#each CURVAS as c (c.nome)}
    <path d={caminho(c.pts)} class="curva" style:stroke={c.cor} />
  {/each}
  {#each CURVAS as c, i (c.nome)}
    <rect x={44 + i * 70} y="12" width="12" height="4" style:fill={c.cor} />
    <text x={60 + i * 70} y="18" class="rot esq">{c.nome}</text>
  {/each}
  {#if agora > 30}
    <text x={px(30)} y={py(CURVAS[0].pts[600]) + 16} class="rot aviso">offset</text>
  {/if}
</svg>

<style>
  .eixo { stroke: var(--texto-2); stroke-width: 1.5; }
  .sp { fill: none; stroke: var(--texto-2); stroke-dasharray: 6 4; stroke-width: 1.5; }
  .curva { fill: none; stroke-width: 2.5; }
  .rot { fill: var(--texto-2); font: 11px var(--fonte); text-anchor: middle; }
  .esq { text-anchor: start; }
  .fim { text-anchor: end; }
  .aviso { fill: var(--perigo); font-weight: 700; }
</style>
