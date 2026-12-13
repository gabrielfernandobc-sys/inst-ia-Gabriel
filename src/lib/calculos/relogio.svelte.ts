// Relógio contínuo para os movimentos das cenas (partículas, pulsos, vórtices).
// Fica parado quando o sistema pede para reduzir movimento.

export function reduzMovimento(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Chame na inicialização do componente. `relogio.s` são os segundos desde a montagem. */
export function usarRelogio() {
  const relogio = $state({ s: 0 })
  $effect(() => {
    if (reduzMovimento()) return
    let id = 0
    const inicio = performance.now()
    const passo = (agora: number) => {
      relogio.s = (agora - inicio) / 1000
      id = requestAnimationFrame(passo)
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  })
  return relogio
}

/** Cor de incandescência aproximada para uma temperatura em °C */
export function corTemperatura(t: number): string {
  const pontos: [number, [number, number, number]][] = [
    [0, [96, 165, 250]],
    [80, [148, 163, 184]],
    [400, [127, 29, 29]],
    [650, [220, 38, 38]],
    [900, [249, 115, 22]],
    [1200, [250, 204, 21]],
    [1600, [254, 249, 195]],
  ]
  if (t <= pontos[0][0]) return `rgb(${pontos[0][1].join(' ')})`
  for (let i = 1; i < pontos.length; i++) {
    const [t1, c1] = pontos[i]
    const [t0, c0] = pontos[i - 1]
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0)
      return `rgb(${c0.map((x, k) => Math.round(x + (c1[k] - x) * f)).join(' ')})`
    }
  }
  return `rgb(${pontos[pontos.length - 1][1].join(' ')})`
}
