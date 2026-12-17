<script lang="ts">
  // Cena de nível: tanque enchendo de 0% a 100% com o instrumento de cada tecnologia.
  import type { CenaTanque } from '../../lib/calculos/tipos'
  import { num } from '../../lib/calculos/unidades'
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { cena, t }: { cena: CenaTanque; t: number } = $props()
  const relogio = usarRelogio()

  const X0 = 50
  const X1 = 190
  const XC = 120
  const v = $derived(cena.variante)
  const pelotopo = $derived(['radar', 'onda-guiada', 'ultrassom', 'laser', 'capacitivo', 'borbulhador', 'deslocador'].includes(v))
  const yTop = $derived(pelotopo ? 58 : 22)
  const yBot = $derived(v === 'pesagem' ? 236 : 276)
  const hMin = $derived(Math.min(0, cena.tx ?? 0))
  const k = $derived((yBot - yTop) / Math.max(1e-9, cena.altura - hMin))
  const y = (h: number) => yBot - (h - hMin) * k

  const L = $derived(cena.nivelDe + (cena.nivelAte - cena.nivelDe) * t)
  const yL = $derived(y(L))
  const yF = $derived(y(0))
  const yT = $derived(y(cena.altura))
  const aberto = $derived(cena.pernaBaixa === 'atm' || v === 'borbulhador')
  const corrente = $derived(4 + 16 * t)

  // Linhas de impulso / capilares
  const yA = $derived(y(cena.tomadaAlta ?? 0))
  const yB = $derived(y(cena.tomadaBaixa ?? cena.altura * 0.95))
  const yTx = $derived(y(cena.tx ?? cena.tomadaAlta ?? 0))
  const temTx = $derived(v === 'dp' || v === 'selo-duplo' || v === 'selo-simples' || v === 'interface')
  const capilar = (p?: string) => p === 'capilar'

  // Pulsos (radar, ultrassom, onda guiada)
  const fase = $derived((relogio.s % 1.4) / 1.4)
  const yPulso = $derived(fase < 0.5 ? yT + (yL - yT) * (fase / 0.5) : yL - (yL - yT) * ((fase - 0.5) / 0.5))

  // Borbulhador
  const yPonta = $derived(y(cena.ponta ?? 0))
  const bolhas = $derived(
    [0, 1, 2, 3, 4].map((i) => {
      const f = ((relogio.s * 0.6 + i / 5) % 1 + 1) % 1
      return { y: yPonta - (yPonta - yL) * f, x: 150 + Math.sin((f + i) * 6) * 4, r: 2 + f * 2.5 }
    }),
  )

  // Deslocador
  const LdDesl = $derived(cena.nivelAte - cena.nivelDe)
  const submerso = $derived(Math.max(0, Math.min(1, (L - cena.nivelDe) / Math.max(1e-9, LdDesl))))

  // Radiométrico
  const raios = [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88]
  const deslocRaio = $derived(-(relogio.s * 30) % 12)

  const nivelTexto = $derived(`${num(L - (cena.tomadaAlta ?? 0), 2)} m`)
</script>

<svg viewBox="0 0 360 300" role="img" aria-label="Tanque com medição de nível: o nível sobe de 0% a 100% da faixa">
  <defs>
    <clipPath id="clip-tanque"><rect x={X0} y={yT} width={X1 - X0} height={yF - yT} rx={aberto ? 0 : 14} /></clipPath>
    <pattern id="hachura" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="var(--perigo)" stroke-width="2" />
    </pattern>
  </defs>

  <!-- corpo do tanque e líquido -->
  {#if aberto}
    <rect x={X0} y={yT} width={X1 - X0} height={yF - yT} fill="var(--superficie-2)" />
  {:else}
    <rect x={X0} y={yT} width={X1 - X0} height={yF - yT} rx="14" fill="var(--superficie-2)" />
  {/if}
  <g clip-path="url(#clip-tanque)">
    {#if v === 'interface' || (v === 'deslocador' && cena.topo !== undefined)}
      <rect x={X0} y={y(cena.topo ?? cena.altura)} width={X1 - X0} height={Math.max(0, yL - y(cena.topo ?? cena.altura))} fill="var(--p-querosene)" opacity="0.55" />
      <rect x={X0} y={yL} width={X1 - X0} height={Math.max(0, yF - yL)} fill="var(--fluido)" opacity="0.6" />
    {:else}
      <rect x={X0} y={yL} width={X1 - X0} height={Math.max(0, yF - yL)} fill="var(--p-diesel)" opacity="0.7" />
    {/if}
  </g>
  {#if aberto}
    <path d="M{X0} {yT} V{yF} H{X1} V{yT}" fill="none" stroke="var(--texto-2)" stroke-width="2" />
  {:else}
    <rect x={X0} y={yT} width={X1 - X0} height={yF - yT} rx="14" fill="none" stroke="var(--texto-2)" stroke-width="2" />
  {/if}

  <!-- ===== Pressão diferencial, selos e interface ===== -->
  {#if temTx}
    <!-- lado de alta -->
    {#if capilar(cena.pernaAlta)}
      <rect x={X1} y={yA - 9} width="7" height="18" fill="var(--p-nafta)" stroke="var(--texto-2)" />
      <path d="M{X1 + 7} {yA} C 240 {yA}, 230 {yTx}, 268 {yTx}" fill="none" stroke="var(--p-nafta)" stroke-width="2.5" />
    {:else}
      <path d="M{X1} {yA} H252 V{yTx} H268" fill="none" stroke="var(--texto-2)" stroke-width="7" />
      <path d="M{X1} {yA} H252 V{yTx} H268" fill="none" stroke={cena.pernaAlta === 'selagem' ? 'var(--fluido)' : 'var(--p-diesel)'} stroke-width="4" opacity="0.85" />
    {/if}
    <text x="246" y={Math.min(yA, yTx) - 6} class="rot">alta</text>

    <!-- lado de baixa -->
    {#if cena.pernaBaixa === 'atm'}
      <path d="M312 {yTx} H334" stroke="var(--texto-2)" stroke-width="3" />
      <text x="314" y={yTx - 8} class="rot">baixa: atm</text>
    {:else if capilar(cena.pernaBaixa)}
      <rect x={X1} y={yB - 9} width="7" height="18" fill="var(--p-nafta)" stroke="var(--texto-2)" />
      <path d="M{X1 + 7} {yB} C 330 {yB}, 330 {yTx}, 312 {yTx}" fill="none" stroke="var(--p-nafta)" stroke-width="2.5" />
      <text x="318" y={(yB + yTx) / 2} class="rot">baixa</text>
    {:else}
      <path d="M{X1} {yB} H326 V{yTx} H312" fill="none" stroke="var(--texto-2)" stroke-width="7" />
      {#if cena.pernaBaixa === 'molhada'}
        <path d="M{X1} {yB} H326 V{yTx} H312" fill="none" stroke="var(--fluido)" stroke-width="4" />
      {:else}
        <path d="M{X1} {yB} H326 V{yTx} H312" fill="none" stroke="var(--superficie-2)" stroke-width="4" />
      {/if}
      <text x="330" y={(yB + yTx) / 2} class="rot">baixa</text>
    {/if}

    <!-- cotas -->
    {#if cena.tomadaBaixa !== undefined}
      <line x1="200" y1={yA} x2="200" y2={yB} class="cota" />
      <text x="203" y={(yA + yB) / 2 + 4} class="rot">H</text>
    {/if}
    {#if Math.abs(yTx - yA) > 8 && !capilar(cena.pernaAlta)}
      <line x1="240" y1={yA} x2="240" y2={yTx} class="cota" />
      <text x="228" y={(yA + yTx) / 2 + 4} class="rot">h₀</text>
    {/if}

    <!-- transmissor -->
    <rect x="268" y={yTx - 15} width="44" height="30" rx="5" class="instr" />
    <text x="290" y={yTx - 2} class="instr-t">LT</text>
    <text x="290" y={yTx + 10} class="instr-t">{num(corrente, 1)} mA</text>
  {/if}

  <!-- cota do nível (todas as variantes de pressão) -->
  {#if temTx || v === 'borbulhador'}
    {@const base = v === 'borbulhador' ? yF : yA}
    <line x1="34" y1={base} x2="34" y2={yL} stroke="var(--destaque)" stroke-width="1.5" />
    <path d="M30 {yL + 6} L34 {yL} L38 {yL + 6}" fill="none" stroke="var(--destaque)" stroke-width="1.5" />
    <text x="6" y={(base + yL) / 2} class="rot-f" transform="rotate(-90 14 {(base + yL) / 2})">{v === 'interface' ? 'I' : 'L'} = {v === 'borbulhador' ? `${num(L, 2)} m` : nivelTexto}</text>
  {/if}

  <!-- ===== Tempo de voo ===== -->
  {#if v === 'radar' || v === 'ultrassom' || v === 'laser' || v === 'onda-guiada'}
    {#if cena.zonaMorta}
      <rect x={X0 + 2} y={yT + 2} width={X1 - X0 - 4} height={Math.max(0, y(cena.altura - cena.zonaMorta) - yT)} fill="url(#hachura)" opacity="0.35" />
      <text x={X0 + 6} y={yT + 12} class="rot">zona morta</text>
    {/if}
    <rect x={XC - 22} y={yT - 48} width="44" height="26" rx="5" class="instr" />
    <text x={XC} y={yT - 37} class="instr-t">LT</text>
    <text x={XC} y={yT - 26} class="instr-t">{num(corrente, 1)} mA</text>
    <rect x={XC - 5} y={yT - 22} width="10" height="14" fill="var(--superficie)" stroke="var(--texto-2)" />
    {#if v === 'radar'}
      <path d="M{XC - 6} {yT - 8} L{XC - 16} {yT + 10} H{XC + 16} L{XC + 6} {yT - 8} Z" fill="var(--superficie)" stroke="var(--texto-2)" stroke-width="1.5" />
      <path d="M{XC - 18} {yPulso} Q{XC} {yPulso + (fase < 0.5 ? 8 : -8)} {XC + 18} {yPulso}" fill="none" stroke="var(--destaque)" stroke-width="2.5" />
    {:else if v === 'ultrassom'}
      <rect x={XC - 14} y={yT - 8} width="28" height="10" rx="3" fill="var(--superficie)" stroke="var(--texto-2)" stroke-width="1.5" />
      {#each [0, 7, 14] as d (d)}
        <path d="M{XC - 22 + d / 2} {yPulso - d} Q{XC} {yPulso - d + (fase < 0.5 ? 9 : -9)} {XC + 22 - d / 2} {yPulso - d}" fill="none" stroke="var(--destaque)" stroke-width="1.8" opacity={1 - d / 20} />
      {/each}
    {:else if v === 'laser'}
      <line x1={XC} y1={yT - 8} x2={XC} y2={yL} stroke="var(--perigo)" stroke-width="1.5" />
      <circle cx={XC} cy={yL} r="3" fill="var(--perigo)" />
    {:else}
      <line x1={XC} y1={yT - 8} x2={XC} y2={yF - 8} stroke="var(--texto-2)" stroke-width="4" />
      <circle cx={XC} cy={yPulso} r="5" fill="var(--destaque)" />
    {/if}
    <line x1="205" y1={yT} x2="205" y2={yL} class="cota" />
    <text x="209" y={(yT + yL) / 2 + 4} class="rot">d</text>
    <line x1="34" y1={yF} x2="34" y2={yL} stroke="var(--destaque)" stroke-width="1.5" />
    <text x="6" y={(yF + yL) / 2} class="rot-f" transform="rotate(-90 14 {(yF + yL) / 2})">nível {num(L, 2)} m</text>
    <line x1="230" y1={yT} x2="230" y2={yF} class="cota" />
    <text x="234" y={(yT + yF) / 2} class="rot">Href</text>
  {/if}

  <!-- ===== Borbulhador ===== -->
  {#if v === 'borbulhador'}
    <path d="M150 {yT - 34} V{yPonta}" stroke="var(--texto-2)" stroke-width="4" fill="none" />
    {#if L > (cena.ponta ?? 0)}
      {#each bolhas as b, i (i)}<circle cx={b.x} cy={b.y} r={b.r} fill="none" stroke="var(--texto)" stroke-width="1.2" opacity="0.8" />{/each}
    {/if}
    <path d="M150 {yT - 34} H250" stroke="var(--texto-2)" stroke-width="2.5" fill="none" />
    <text x="252" y={yT - 40} class="rot">N₂ / ar</text>
    <rect x="186" y={yT - 50} width="40" height="26" rx="5" class="instr" />
    <text x="206" y={yT - 39} class="instr-t">LT</text>
    <text x="206" y={yT - 28} class="instr-t">{num(corrente, 1)} mA</text>
  {/if}

  <!-- ===== Capacitivo ===== -->
  {#if v === 'capacitivo'}
    <rect x={XC - 20} y={yT - 46} width="40" height="26" rx="5" class="instr" />
    <text x={XC} y={yT - 35} class="instr-t">LT</text>
    <text x={XC} y={yT - 24} class="instr-t">{num(corrente, 1)} mA</text>
    <line x1={XC - 13} y1={yT - 20} x2={XC - 13} y2={yF - 3} stroke="var(--texto-2)" stroke-dasharray="4 3" />
    <line x1={XC + 13} y1={yT - 20} x2={XC + 13} y2={yF - 3} stroke="var(--texto-2)" stroke-dasharray="4 3" />
    <line x1={XC} y1={yT - 20} x2={XC} y2={yF - 5} stroke="var(--texto)" stroke-width="4" />
    {#each Array.from({ length: Math.floor((yF - yT - 12) / 9) }, (_, i) => yT + 8 + i * 9) as yy (yy)}
      <path d="M{XC - 12} {yy} H{XC - 3} M{XC + 3} {yy} H{XC + 12}" stroke={yy > yL ? 'var(--destaque)' : 'var(--texto-2)'} stroke-width={yy > yL ? 2 : 1} opacity={yy > yL ? 1 : 0.5} />
    {/each}
    <text x={XC + 18} y={yF - 10} class="rot">tubo de referência</text>
  {/if}

  <!-- ===== Deslocador ===== -->
  {#if v === 'deslocador'}
    <rect x={XC - 22} y={yT - 46} width="44" height="26" rx="5" class="instr" />
    <text x={XC} y={yT - 35} class="instr-t">LT</text>
    <text x={XC} y={yT - 24} class="instr-t">{num(corrente, 1)} mA</text>
    <line x1={XC} y1={yT - 20} x2={XC} y2={y(cena.nivelAte)} stroke="var(--texto-2)" stroke-width="2" />
    <rect x={XC - 11} y={y(cena.nivelAte)} width="22" height={y(cena.nivelDe) - y(cena.nivelAte)} rx="4" fill="var(--superficie)" stroke="var(--texto)" stroke-width="1.5" />
    {#if submerso > 0.02}
      <line x1={XC} y1={y(cena.nivelDe) - 6} x2={XC} y2={y(cena.nivelDe) - 6 - submerso * (y(cena.nivelDe) - y(cena.nivelAte) - 16)} stroke="var(--ok)" stroke-width="3" />
      <path d="M{XC - 5} {y(cena.nivelDe) - 2 - submerso * (y(cena.nivelDe) - y(cena.nivelAte) - 16)} l5 -7 l5 7" fill="var(--ok)" />
    {/if}
    <text x={XC + 16} y={y(cena.nivelDe) - 8} class="rot">empuxo</text>
  {/if}

  <!-- ===== Boia com régua magnética ===== -->
  {#if v === 'boia'}
    {@const yN = yL}
    <path d="M{X1} {y(cena.altura * 0.92)} H218 M{X1} {y(cena.altura * 0.06)} H218" stroke="var(--texto-2)" stroke-width="5" />
    <rect x="216" y={y(cena.altura * 0.95)} width="18" height={y(cena.altura * 0.03) - y(cena.altura * 0.95)} rx="6" fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="1.5" />
    <rect x="218" y={yN} width="14" height={y(cena.altura * 0.03) - yN - 1} fill="var(--p-diesel)" opacity="0.7" />
    <ellipse cx="225" cy={yN} rx="6" ry="11" fill="var(--superficie)" stroke="var(--texto)" stroke-width="1.5" />
    {#each Array.from({ length: 26 }, (_, i) => y(cena.altura * (0.06 + (i * 0.86) / 25))) as yy, i (i)}
      <rect x="242" y={yy - 3} width="16" height="5" rx="1" fill={yy >= yN ? 'var(--destaque)' : 'var(--superficie)'} stroke="var(--borda)" />
    {/each}
    <text x="262" y={yN + 4} class="rot">régua</text>
  {/if}

  <!-- ===== Pesagem ===== -->
  {#if v === 'pesagem'}
    {#each [X0 + 10, XC, X1 - 10] as x (x)}
      <line x1={x} y1={yF} x2={x} y2={yF + 26} stroke="var(--texto-2)" stroke-width="4" />
      <rect x={x - 9} y={yF + 26} width="18" height="10" rx="2" class="instr" />
    {/each}
    <line x1="20" y1={yF + 38} x2="220" y2={yF + 38} stroke="var(--texto-2)" stroke-width="2" />
    <text x={XC} y={yF + 54} class="rot" text-anchor="middle">células de carga</text>
    <rect x="250" y="120" width="56" height="32" rx="5" class="instr" />
    <text x="278" y="133" class="instr-t">WT</text>
    <text x="278" y="146" class="instr-t">{num(corrente, 1)} mA</text>
    <path d="M{X1 + 10} {yF + 31} H278 V152" fill="none" stroke="var(--destaque)" stroke-dasharray="4 3" />
  {/if}

  <!-- ===== Radiométrico ===== -->
  {#if v === 'radiometrico'}
    {@const yN = yL}
    <rect x="12" y="130" width="28" height="34" rx="4" fill="var(--superficie)" stroke="var(--perigo)" stroke-width="2" />
    <text x="26" y="178" class="rot" text-anchor="middle">fonte</text>
    <rect x="204" y={y(cena.altura * 0.92)} width="10" height={y(cena.altura * 0.08) - y(cena.altura * 0.92)} rx="3" class="instr" />
    <text x="218" y={y(cena.altura * 0.92) + 10} class="rot">detector</text>
    {#each raios as r (r)}
      {@const yd = y(cena.altura * r)}
      <line x1="40" y1="147" x2="204" y2={yd} stroke="var(--perigo)" stroke-width="1.5" stroke-dasharray="5 7" stroke-dashoffset={deslocRaio} opacity={yd > yN ? 0.18 : 0.9} />
    {/each}
    <rect x="250" y="120" width="56" height="32" rx="5" class="instr" />
    <text x="278" y="133" class="instr-t">LT</text>
    <text x="278" y="146" class="instr-t">{num(corrente, 1)} mA</text>
  {/if}
</svg>
