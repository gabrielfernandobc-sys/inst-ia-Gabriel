<script lang="ts">
  // Cena de vazão: tubulação com partículas que aceleram conforme a vazão sobe, e o medidor de cada tecnologia.
  import { untrack } from 'svelte'
  import type { CenaTubo } from '../../lib/calculos/tipos'
  import { num } from '../../lib/calculos/unidades'
  import { usarRelogio } from '../../lib/calculos/relogio.svelte'

  let { cena, t }: { cena: CenaTubo; t: number } = $props()
  const relogio = usarRelogio()

  const CY = 100
  const R = 30
  const v = $derived(cena.variante)
  const beta = $derived(Math.max(0.2, Math.min(0.85, cena.beta ?? 0.6)))
  const raiz = $derived(v === 'orificio' || v === 'venturi' || v === 'bocal' || v === 'pitot' || v === 'compensacao')
  const corrente = $derived(raiz ? 4 + 16 * t * t : 4 + 16 * t)

  // Integra o movimento para não "pular" quando a vazão muda no meio da animação
  let percorrido = $state(0)
  let vortices = $state(0)
  let angulo = $state(0)
  let sAnterior = 0
  $effect(() => {
    const s = relogio.s
    untrack(() => {
      const dt = Math.min(0.1, Math.max(0, s - sAnterior))
      sAnterior = s
      percorrido += dt * (8 + 170 * t)
      vortices += dt * (0.4 + 3.2 * t)
      angulo += dt * (0.5 + 14 * t)
    })
  })

  /** Raio local das linhas de corrente (contração na placa, garganta do Venturi…) */
  function raioLocal(x: number): number {
    const bR = beta * R
    if (v === 'venturi') {
      if (x < 120 || x > 270) return R
      if (x < 165) return R - (R - bR) * ((x - 120) / 45)
      if (x <= 195) return bR
      return bR + (R - bR) * ((x - 195) / 75)
    }
    if (v === 'orificio' || v === 'compensacao') return R - (R - bR * 0.92) * Math.exp(-(((x - 192) / 16) ** 2))
    if (v === 'bocal') {
      if (x >= 140 && x < 178) return R - (R - bR) * Math.sin(((x - 140) / 38) * (Math.PI / 2))
      return R - (R - bR) * Math.exp(-(((x - 178) / 18) ** 2))
    }
    return R * 0.95
  }

  const particulas = Array.from({ length: 30 }, (_, i) => ({ x0: (i * 83) % 380, faixa: ((i * 37) % 17) / 8.5 - 0.95 }))
  const pos = $derived(
    particulas.map((p) => {
      const x = ((p.x0 + percorrido) % 380) - 10
      return { x, y: CY + p.faixa * raioLocal(x) }
    }),
  )

  // Perfil de pressão ao longo do tubo (deprimogênios)
  const recupera = $derived(v === 'venturi' ? 0.88 : v === 'pitot' ? 1 : 1 - (1 - beta ** 1.9))
  const queda = $derived(42 * t * t)
  const xElem = $derived(v === 'venturi' ? 180 : 190)

  // Vórtex
  const listaVortices = $derived(
    Array.from({ length: 8 }, (_, i) => {
      const idx = Math.floor(vortices) - i
      const idade = (vortices - idx) / (0.4 + 3.2 * t)
      return { x: 165 + idade * (20 + 120 * t), lado: idx % 2 ? 1 : -1, r: 3 + idade * 5, idade }
    }).filter((x) => x.x < 355),
  )

  // Ultrassom e Coriolis
  const faseUs = $derived((relogio.s % 1.8) / 1.8)
  const fi = $derived(1.3 * t)
  const ampl = $derived(5 * Math.sin(relogio.s * 9))
  const ampl2 = $derived(5 * Math.sin(relogio.s * 9 - fi))
  const hVert = $derived(48 * t)
  const ondas = $derived(
    Array.from({ length: 61 }, (_, i) => {
      const x = 40 + i * 4.5
      return [x, Math.sin(i * 0.35), Math.sin(i * 0.35 - fi)] as const
    }),
  )
</script>

<svg viewBox="0 0 360 230" role="img" aria-label="Tubulação com medidor de vazão: a vazão sobe de zero até o máximo">
  {#if v === 'vertedouro'}
    <!-- canal aberto com vertedouro -->
    {@const yCrista = 140}
    {@const ySup = yCrista - hVert}
    <rect x="0" y={ySup} width="240" height={182 - ySup} fill="var(--fluido)" opacity="0.45" />
    <path d="M240 {ySup + 2} Q262 {ySup + 4} 272 {ySup + 26 + (1 - t) * 10} T 300 212" fill="none" stroke="var(--fluido)" stroke-width={2 + 10 * t} opacity={t > 0.03 ? 0.6 : 0} />
    <rect x="236" y={yCrista} width="8" height="44" fill="var(--texto-2)" />
    <path d="M0 182 H244 M244 214 H360" stroke="var(--texto-2)" stroke-width="3" fill="none" />
    <rect x="250" y="206" width="110" height="8" fill="var(--fluido)" opacity="0.45" />
    <line x1="60" y1={yCrista} x2="230" y2={yCrista} class="cota" />
    <line x1="210" y1={ySup} x2="210" y2={yCrista} stroke="var(--destaque)" stroke-width="1.5" />
    <text x="196" y={(ySup + yCrista) / 2 + 4} class="rot-f">h</text>
    <rect x="96" y="22" width="48" height="26" rx="5" class="instr" />
    <text x="120" y="33" class="instr-t">LT</text>
    <text x="120" y="44" class="instr-t">{num(4 + 16 * t, 1)} mA</text>
    {@const fp = (relogio.s % 1.2) / 1.2}
    <path d="M106 {48 + (ySup - 48) * (fp < 0.5 ? fp * 2 : 2 - fp * 2)} q14 6 28 0" fill="none" stroke="var(--destaque)" stroke-width="2" />
    <text x="150" y="38" class="rot">ultrassom mede h</text>
  {:else if v === 'coriolis'}
    <!-- tubo em U vibrando: a vazão defasa os dois lados -->
    <path d="M0 150 H100 L{110 + ampl} 60 Q{112 + ampl} 34 140 34 H220 Q{248 + ampl2} 34 {250 + ampl2} 60 L260 150 H360" fill="none" stroke="var(--texto-2)" stroke-width="16" stroke-linejoin="round" />
    <path d="M0 150 H100 L{110 + ampl} 60 Q{112 + ampl} 34 140 34 H220 Q{248 + ampl2} 34 {250 + ampl2} 60 L260 150 H360" fill="none" stroke="var(--fluido)" stroke-width="10" stroke-linejoin="round" opacity="0.7" stroke-dasharray="6 10" stroke-dashoffset={-percorrido} />
    <circle cx={106 + ampl} cy="100" r="6" class="instr" />
    <circle cx={254 + ampl2} cy="100" r="6" class="instr" />
    <text x="72" y="104" class="rot">A</text>
    <text x="268" y="104" class="rot">B</text>
    <rect x="156" y="70" width="48" height="30" rx="5" class="instr" />
    <text x="180" y="83" class="instr-t">FT</text>
    <text x="180" y="95" class="instr-t">{num(corrente, 1)} mA</text>
    <polyline points={ondas.map(([x, a]) => `${x},${195 + a * 12}`).join(' ')} fill="none" stroke="var(--destaque)" stroke-width="1.5" />
    <polyline points={ondas.map(([x, , b]) => `${x},${195 + b * 12}`).join(' ')} fill="none" stroke="var(--ok)" stroke-width="1.5" />
    <text x="40" y="176" class="rot">sinais A e B: defasagem Δt ∝ vazão mássica</text>
  {:else}
    <!-- tubulação -->
    {#if v === 'venturi'}
      {@const pts = Array.from({ length: 73 }, (_, i) => i * 5)}
      <path d={`M0 ${CY - R - 6} ` + pts.map((x) => `L${x} ${CY - raioLocal(x) - 6}`).join(' ') + ` V${CY + R + 6} ` + pts.slice().reverse().map((x) => `L${x} ${CY + raioLocal(x) + 6}`).join(' ') + ' Z'} fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="2" />
    {:else if v === 'deslocamento'}
      <rect x="0" y={CY - 16} width="360" height="32" fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="2" />
      <rect x="130" y="52" width="100" height="96" rx="40" fill="var(--superficie-2)" stroke="var(--texto-2)" stroke-width="2" />
    {:else}
      <rect x="0" y={CY - R - 6} width="360" height={2 * R + 12} fill="var(--superficie-2)" />
      <line x1="0" y1={CY - R - 6} x2="360" y2={CY - R - 6} stroke="var(--texto-2)" stroke-width="2" />
      <line x1="0" y1={CY + R + 6} x2="360" y2={CY + R + 6} stroke="var(--texto-2)" stroke-width="2" />
    {/if}

    <!-- partículas do fluido -->
    {#if v !== 'deslocamento'}
      {#each pos as p, i (i)}<circle cx={p.x} cy={p.y} r="2.6" fill="var(--fluido)" opacity="0.85" />{/each}
    {/if}

    <!-- elementos -->
    {#if v === 'orificio' || v === 'compensacao'}
      <rect x="183" y={CY - R - 12} width="5" height={R - beta * R + 6} fill="var(--texto)" />
      <rect x="183" y={CY + beta * R} width="5" height={R - beta * R + 6} fill="var(--texto)" />
    {:else if v === 'bocal'}
      <path d="M140 {CY - R - 6} Q172 {CY - R} 178 {CY - beta * R} V{CY - R - 6} Z M140 {CY + R + 6} Q172 {CY + R} 178 {CY + beta * R} V{CY + R + 6} Z" fill="var(--texto)" opacity="0.85" />
    {:else if v === 'pitot'}
      <path d="M196 34 V{CY} H166" fill="none" stroke="var(--texto)" stroke-width="4" stroke-linecap="round" />
      <circle cx="165" cy={CY} r="2.5" fill="var(--destaque)" />
      <text x="118" y={CY - 6} class="rot">impacto</text>
    {:else if v === 'magnetico'}
      <ellipse cx="180" cy={CY - R - 16} rx="30" ry="9" fill="none" stroke="var(--destaque)" stroke-width="3" />
      <ellipse cx="180" cy={CY + R + 16} rx="30" ry="9" fill="none" stroke="var(--destaque)" stroke-width="3" />
      {#each [158, 180, 202] as x (x)}
        <line x1={x} y1={CY - R + 2} x2={x} y2={CY + R - 8} stroke="var(--destaque)" stroke-dasharray="4 4" opacity="0.7" />
        <path d="M{x - 4} {CY + R - 10} l4 6 l4 -6" fill="var(--destaque)" opacity="0.7" />
      {/each}
      <circle cx="180" cy={CY} r="7" fill="var(--superficie)" stroke="var(--ok)" stroke-width="2" />
      <circle cx="180" cy={CY} r="2" fill="var(--ok)" />
      <text x="10" y={CY + R + 34} class="rot">bobinas criam B; os eletrodos (verde) medem E = B·D·v</text>
    {:else if v === 'vortex'}
      <path d="M150 {CY - 16} L162 {CY - 9} V{CY + 9} L150 {CY + 16} Z" fill="var(--texto)" />
      {#each listaVortices as vo, i (i)}
        <circle cx={vo.x} cy={CY + vo.lado * 11} r={vo.r} fill="none" stroke="var(--destaque)" stroke-width="2" opacity={Math.max(0, 1 - vo.x / 360)} />
        <path d="M{vo.x - vo.r} {CY + vo.lado * 11} a{vo.r} {vo.r} 0 0 {vo.lado > 0 ? 1 : 0} {vo.r} {vo.r * 0.9}" fill="none" stroke="var(--destaque)" stroke-width="1.5" opacity={Math.max(0, 1 - vo.x / 360)} />
      {/each}
    {:else if v === 'turbina'}
      <rect x="166" y={CY - 5} width="28" height="10" rx="3" fill="var(--texto-2)" />
      {#each [0, 1, 2, 3, 4, 5] as i (i)}
        {@const a = angulo + (i * Math.PI) / 3}
        <line x1="173" y1={CY + Math.cos(a) * R * 0.85} x2="187" y2={CY + Math.cos(a) * R * 0.85 - 7} stroke="var(--texto)" stroke-width="3" opacity={Math.sin(a) > 0 ? 1 : 0.3} />
      {/each}
      <rect x="170" y={CY - R - 22} width="20" height="14" rx="3" class="instr" />
      <circle cx="180" cy={CY - R - 30} r="3" fill="var(--destaque)" opacity={Math.cos(angulo * 3) > 0.7 ? 1 : 0.15} />
      <text x="196" y={CY - R - 12} class="rot">pickup magnético</text>
    {:else if v === 'ultrassom'}
      {@const ax = 120}
      {@const bx = 240}
      <line x1={ax} y1={CY - R} x2={bx} y2={CY + R} stroke="var(--texto-2)" stroke-dasharray="4 4" />
      <rect x={ax - 12} y={CY - R - 16} width="24" height="12" rx="3" class="instr" />
      <rect x={bx - 12} y={CY + R + 4} width="24" height="12" rx="3" class="instr" />
      {@const u1 = Math.min(1, faseUs * (1.15 + 0.25 * t))}
      {@const u2 = Math.min(1, faseUs * (1.15 - 0.25 * t))}
      <circle cx={ax + (bx - ax) * u1} cy={CY - R + 2 * R * u1} r="4" fill="var(--ok)" />
      <circle cx={bx - (bx - ax) * u2} cy={CY + R - 2 * R * u2} r="4" fill="var(--destaque)" />
      <text x="40" y={CY + R + 26} class="rot">verde: a favor (chega antes) · laranja: contra</text>
    {:else if v === 'deslocamento'}
      <ellipse cx="166" cy={CY} rx="24" ry="12" fill="var(--superficie)" stroke="var(--texto)" stroke-width="2" transform="rotate({(angulo * 180) / Math.PI} 166 {CY})" />
      <ellipse cx="194" cy={CY} rx="24" ry="12" fill="var(--superficie)" stroke="var(--texto)" stroke-width="2" transform="rotate({90 - (angulo * 180) / Math.PI} 194 {CY})" />
      {#each pos.filter((p) => p.x < 128 || p.x > 232) as p, i (i)}<circle cx={p.x} cy={CY + (p.y - CY) * 0.45} r="2.4" fill="var(--fluido)" />{/each}
    {/if}

    <!-- transmissor -->
    {#if raiz}
      {@const xa = v === 'pitot' ? 196 : v === 'venturi' ? 100 : 160}
      {@const xb = v === 'venturi' ? 180 : v === 'pitot' ? 222 : 214}
      {#if v !== 'pitot'}<line x1={xa} y1={CY - R - 6} x2={xa} y2="42" stroke="var(--texto-2)" stroke-width="3" />{/if}
      <line x1={xb} y1={v === 'venturi' ? CY - beta * R - 6 : CY - R - 6} x2={xb} y2="42" stroke="var(--texto-2)" stroke-width="3" />
      <text x={xa - 12} y="58" class="rot">H</text>
      <text x={xb + 5} y="58" class="rot">L</text>
      <rect x="164" y="14" width="44" height="30" rx="5" class="instr" />
      <text x="186" y="27" class="instr-t">FT</text>
      <text x="186" y="39" class="instr-t">{num(corrente, 1)} mA</text>
      {#if v === 'compensacao'}
        <rect x="70" y="16" width="34" height="22" rx="11" class="instr" />
        <text x="87" y="31" class="instr-t">PT</text>
        <line x1="87" y1="38" x2="87" y2={CY - R - 6} stroke="var(--texto-2)" stroke-width="2" />
        <rect x="254" y="16" width="34" height="22" rx="11" class="instr" />
        <text x="271" y="31" class="instr-t">TT</text>
        <line x1="271" y1="38" x2="271" y2={CY - R - 6} stroke="var(--texto-2)" stroke-width="2" />
        <rect x="296" y="150" width="56" height="30" rx="4" class="instr" />
        <text x="324" y="163" class="instr-t">FY</text>
        <text x="324" y="175" class="instr-t">√(P·T₀/P₀·T)</text>
      {/if}

      <!-- perfil de pressão -->
      {#if v !== 'compensacao'}
        {@const y0 = 166}
        <text x="10" y={y0 - 4} class="rot">pressão ao longo do tubo</text>
        <polyline
          points="10,{y0 + 6} {xElem - 34},{y0 + 6} {xElem},{y0 + 6 + queda} {xElem + 70},{y0 + 6 + queda * (1 - recupera)} 350,{y0 + 8 + queda * (1 - recupera)}"
          fill="none" stroke="var(--destaque)" stroke-width="2" />
        {#if t > 0.15}
          <line x1={xElem + 4} y1={y0 + 6} x2={xElem + 4} y2={y0 + 6 + queda} stroke="var(--texto-2)" />
          <text x={xElem + 8} y={y0 + 10 + queda / 2} class="rot">ΔP</text>
          {#if recupera < 0.99}<text x="300" y={y0 + 22 + queda * (1 - recupera)} class="rot">perda</text>{/if}
        {/if}
      {/if}
    {:else if v !== 'deslocamento'}
      <rect x="290" y="14" width="44" height="30" rx="5" class="instr" />
      <text x="312" y="27" class="instr-t">FT</text>
      <text x="312" y="39" class="instr-t">{num(corrente, 1)} mA</text>
      <path d="M312 44 V{CY - R - 10} H{v === 'ultrassom' ? 132 : 196}" fill="none" stroke="var(--destaque)" stroke-dasharray="4 3" />
    {:else}
      <rect x="290" y="14" width="44" height="30" rx="5" class="instr" />
      <text x="312" y="27" class="instr-t">FQ</text>
      <text x="312" y="39" class="instr-t">pulsos</text>
    {/if}

    <path d="M14 {CY - R - 14} h40 l-6 -4 m6 4 l-6 4" fill="none" stroke="var(--texto-2)" stroke-width="1.5" />
    <text x="14" y={CY - R - 20} class="rot">fluxo</text>
  {/if}
</svg>
