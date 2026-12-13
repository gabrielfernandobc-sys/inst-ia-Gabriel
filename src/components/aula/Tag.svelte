<script lang="ts">
  // Tag de instrumento no texto corrido, em fonte monoespaçada.
  let { children }: { children: import('svelte').Snippet } = $props()
</script>

<code class="tag">{@render children()}</code>

<style>
  .tag {
    padding: 0.05rem 0.35rem;
    border-radius: 6px;
    background: var(--superficie-2);
    font-family: var(--fonte-mono);
    font-size: 0.92em;
    font-weight: 650;
    white-space: nowrap;
  }
</style>
