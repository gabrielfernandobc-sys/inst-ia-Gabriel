<script lang="ts">
  // Um balão isolado num <svg> próprio: usado nas aulas e nas perguntas do quiz.
  import Balao from './Balao.svelte'
  import type { LocalInstrumento, TipoFuncao } from './tipos'

  let {
    letras,
    numero = '',
    local = 'campo',
    funcao = 'discreto',
    tamanho = 96,
    legenda = '',
  }: {
    letras: string
    numero?: string
    local?: LocalInstrumento
    funcao?: TipoFuncao
    tamanho?: number
    legenda?: string
  } = $props()
</script>

<figure class="simbolo">
  <svg viewBox="-26 -26 52 52" width={tamanho} height={tamanho} role="img" aria-label={legenda || `${letras}-${numero}`}>
    <Balao r={22} {letras} {numero} {local} {funcao} />
  </svg>
  {#if legenda}<figcaption>{legenda}</figcaption>{/if}
</figure>

<style>
  .simbolo {
    margin: 0;
    display: inline-grid;
    justify-items: center;
    gap: 0.35rem;
    color: var(--texto);
  }
  figcaption {
    max-width: 14ch;
    text-align: center;
    font-size: 0.8rem;
    line-height: 1.3;
    color: var(--texto-2);
  }
</style>
