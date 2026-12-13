<script lang="ts">
  // Contadores que acompanham a animação (nível, ΔP, mA…).
  import type { Mostrador } from '../../lib/calculos/tipos'
  import { num } from '../../lib/calculos/unidades'

  let { itens, t }: { itens: Mostrador[]; t: number } = $props()

  function valor(m: Mostrador): number {
    if (m.valor) return m.valor(t)
    const f = m.curva === 'quadrado' ? t * t : m.curva === 'raiz' ? Math.sqrt(t) : t
    return m.de + (m.ate - m.de) * f
  }
</script>

<div class="mostradores">
  {#each itens as m (m.rotulo)}
    {@const x = valor(m)}
    <div class="m">
      <small>{m.rotulo}</small>
      <strong>{num(x, m.casas)}<span>{m.unidade ? ` ${m.unidade}` : ''}</span></strong>
      {#if m.barra}
        <div class="barra" aria-hidden="true">
          <span style:width="{Math.max(0, Math.min(100, ((x - m.barra[0]) / (m.barra[1] - m.barra[0])) * 100))}%"></span>
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .mostradores {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
  }
  .m {
    display: grid;
    gap: 0.2rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--borda);
    border-radius: 10px;
    background: var(--fundo);
  }
  small {
    color: var(--texto-2);
    font-size: 0.75rem;
  }
  strong {
    font: 700 1.15rem var(--fonte-mono);
    font-variant-numeric: tabular-nums;
  }
  strong span {
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--texto-2);
  }
  .barra {
    height: 6px;
    border-radius: 3px;
    background: var(--superficie-2);
    overflow: hidden;
  }
  .barra span {
    display: block;
    height: 100%;
    background: var(--destaque);
  }
</style>
