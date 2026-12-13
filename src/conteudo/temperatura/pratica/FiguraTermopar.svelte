<script lang="ts">
  // Termopar tipo K com junta quente ajustável e tensão aproximada (≈ 41 µV/°C).
  let quente = $state(400)
  const ref = 25
  const mv = $derived(((quente - ref) * 41) / 1000)
</script>

<div class="tp">
  <svg viewBox="0 0 400 140" role="img" aria-label="Termopar: junta quente, fios e junta de referência no transmissor">
    <circle cx="50" cy="70" r="26" class="chama" style:opacity={0.2 + (quente / 1200) * 0.8} />
    <circle cx="50" cy="70" r="5" class="junta" />
    <text x="50" y="118" class="t">junta quente</text>
    <text x="50" y="132" class="v">{quente} °C</text>
    <path d="M55 66 C120 40 200 40 300 58" class="fio pos" />
    <path d="M55 74 C120 100 200 100 300 82" class="fio neg" />
    <rect x="300" y="40" width="80" height="60" rx="6" class="tx" />
    <text x="340" y="64" class="t">transmissor</text>
    <text x="340" y="82" class="v">{mv.toFixed(1)} mV</text>
    <text x="340" y="118" class="t">referência ≈ {ref} °C</text>
  </svg>
  <label class="controle-faixa"><span>Temperatura da junta quente: <strong>{quente} °C</strong></span>
    <input type="range" min="0" max="1200" step="10" bind:value={quente} /></label>
  <p class="nota">Valores aproximados (sensibilidade média do tipo K). O transmissor usa as tabelas da norma do termopar.</p>
</div>

<style>
  .tp { display: grid; gap: 0.5rem; width: 100%; }
  svg { width: 100%; height: auto; }
  .chama { fill: var(--p-quente); transition: opacity 0.2s; }
  .junta { fill: var(--texto); }
  .fio { fill: none; stroke-width: 3; }
  .pos { stroke: var(--ok); }
  .neg { stroke: var(--perigo); }
  .tx { fill: var(--superficie-2); stroke: var(--texto-2); }
  .t { fill: var(--texto-2); font: 10px var(--fonte); text-anchor: middle; }
  .v { fill: var(--texto); font: 700 13px var(--fonte-mono); text-anchor: middle; }
  .nota { margin: 0; font-size: 0.8rem; color: var(--texto-2); text-align: center; }
</style>
