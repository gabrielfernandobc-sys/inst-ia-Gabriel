<script lang="ts">
  // Caixa de destaque dentro de uma aula.
  import type { Snippet } from 'svelte'

  type Tipo = 'dica' | 'campo' | 'atencao' | 'norma'
  let { tipo = 'dica', titulo = '', children }: { tipo?: Tipo; titulo?: string; children: Snippet } = $props()

  const PADRAO: Record<Tipo, { icone: string; titulo: string }> = {
    dica: { icone: '💡', titulo: 'Dica' },
    campo: { icone: '🔧', titulo: 'Na prática de campo' },
    atencao: { icone: '⚠️', titulo: 'Atenção' },
    norma: { icone: '📘', titulo: 'O que a norma pede' },
  }
</script>

<aside class="destaque {tipo}">
  <p class="titulo"><span aria-hidden="true">{PADRAO[tipo].icone}</span> {titulo || PADRAO[tipo].titulo}</p>
  <div class="corpo">{@render children()}</div>
</aside>

<style>
  .destaque {
    margin: 1.25rem 0;
    padding: 0.9rem 1rem;
    border-radius: 12px;
    border: 1px solid var(--borda);
    border-left: 4px solid var(--cor);
    background: color-mix(in srgb, var(--cor) 8%, var(--superficie));
    --cor: var(--destaque);
  }
  .campo {
    --cor: var(--fluido);
  }
  .atencao {
    --cor: var(--perigo);
  }
  .norma {
    --cor: var(--ok);
  }
  .titulo {
    margin: 0 0 0.35rem;
    font-weight: 700;
  }
  .corpo :global(p) {
    margin: 0.3rem 0;
  }
  .corpo :global(p:last-child) {
    margin-bottom: 0;
  }
</style>
