<script lang="ts">
  import type { IconeId } from '../lib/modulos'

  let { nome, tamanho = 28 }: { nome: IconeId; tamanho?: number } = $props()
</script>

<svg
  width={tamanho}
  height={tamanho}
  viewBox="0 0 32 32"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if nome === 'pid'}
    <circle cx="16" cy="16" r="9" /><line x1="7" y1="16" x2="25" y2="16" />
    <line x1="2" y1="27" x2="30" y2="27" /><line x1="16" y1="25" x2="16" y2="27" />
  {:else if nome === 'malha'}
    <rect x="4" y="5" width="9" height="7" rx="1.5" /><rect x="19" y="20" width="9" height="7" rx="1.5" />
    <path d="M13 8.5h8a4 4 0 0 1 4 4V20" /><path d="M19 23.5h-8a4 4 0 0 1-4-4V12" />
    <path d="m22.5 17 2.5 3 2.5-3" /><path d="m9.5 15-2.5-3-2.5 3" />
  {:else if nome === 'pressao'}
    <circle cx="16" cy="15" r="10" /><path d="M16 15l5-5" /><path d="M10 21h12" /><line x1="16" y1="25" x2="16" y2="30" />
  {:else if nome === 'nivel'}
    <rect x="8" y="3" width="16" height="26" rx="3" /><path d="M8 17c3-2 5 2 8 0s5 2 8 0" />
    <path d="M12 22h8" /><path d="M12 25.5h8" />
  {:else if nome === 'vazao'}
    <path d="M2 11h28" /><path d="M2 21h28" /><path d="M7 16h12" /><path d="m16 13 3 3-3 3" />
    <path d="M22 16h3" />
  {:else if nome === 'temperatura'}
    <path d="M13 5a3 3 0 0 1 6 0v13.5a6 6 0 1 1-6 0Z" /><circle cx="16" cy="23" r="2" fill="currentColor" />
    <line x1="16" y1="10" x2="16" y2="21" />
  {:else if nome === 'valvula'}
    <path d="M4 13v10l12-5Z" /><path d="M28 13v10l-12-5Z" />
    <line x1="16" y1="18" x2="16" y2="9" /><path d="M10 9a6 5 0 0 1 12 0Z" />
  {:else if nome === 'analisador'}
    <path d="M12 3h8" /><path d="M14 3v9L6.5 25a2.5 2.5 0 0 0 2.2 4h14.6a2.5 2.5 0 0 0 2.2-4L18 12V3" />
    <path d="M9.5 20h13" />
  {:else if nome === 'sis'}
    <path d="M16 3 5 7v8c0 7 5 12 11 14 6-2 11-7 11-14V7Z" /><path d="m11 16 3.5 3.5L21 13" />
  {:else if nome === 'norma'}
    <path d="M8 3h11l6 6v20H8Z" /><path d="M19 3v6h6" /><path d="M12 15h9" /><path d="M12 19.5h9" /><path d="M12 24h6" />
  {:else if nome === 'duvida'}
    <path d="M5 6h22v15H14l-6 5v-5H5Z" /><path d="M13.5 11a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
    <circle cx="16" cy="18" r=".6" fill="currentColor" />
  {:else if nome === 'glossario'}
    <path d="M6 5a2 2 0 0 1 2-2h17v22H8a2 2 0 0 0-2 2Z" /><path d="M6 27a2 2 0 0 0 2 2h17v-4" />
    <path d="M11 9h9" /><path d="M11 13h6" />
  {/if}
</svg>
