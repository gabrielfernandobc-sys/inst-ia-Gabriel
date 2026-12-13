// Relógio para animações em SVG: devolve o tempo (s) desde a montagem do componente.
// Respeita "reduzir movimento": nesse caso o tempo fica parado em `congelado`.
// Use dentro do <script> de um componente: const relogio = usarTempo()

export function prefereMenosMovimento(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function usarTempo(congelado = 0) {
  let t = $state(congelado)
  $effect(() => {
    if (prefereMenosMovimento()) return
    let id = 0
    const inicio = performance.now() - congelado * 1000
    const laco = (agora: number) => {
      // o primeiro quadro pode ter carimbo um pouco anterior ao início: nunca deixar o tempo negativo
      t = Math.max(0, (agora - inicio) / 1000)
      id = requestAnimationFrame(laco)
    }
    id = requestAnimationFrame(laco)
    return () => cancelAnimationFrame(id)
  })
  return {
    get t() {
      return t
    },
  }
}
