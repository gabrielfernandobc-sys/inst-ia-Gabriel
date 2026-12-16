<script lang="ts">
  // Bancada fixa para ilustrar um erro: cria a própria simulação já montada do jeito errado.
  import { onDestroy } from 'svelte'
  import type { Aparelho } from '../../lib/comunicadores/ligacao'
  import { Simulacao } from '../../lib/comunicadores/simulacao.svelte'
  import Bancada from './Bancada.svelte'

  let { aparelho, configurar }: { aparelho: Aparelho; configurar: (s: Simulacao) => void } = $props()

  // svelte-ignore state_referenced_locally (cada erro monta a cena uma vez)
  const sim = new Simulacao(aparelho)
  sim.ligado = true
  // svelte-ignore state_referenced_locally
  configurar(sim)
  const id = setInterval(() => !document.hidden && sim.tick(0.1), 100)
  onDestroy(() => clearInterval(id))
</script>

<Bancada {sim} interativo={false} />
