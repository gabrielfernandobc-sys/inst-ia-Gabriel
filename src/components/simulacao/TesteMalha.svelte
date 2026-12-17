<script lang="ts">
  // Roteiro de teste de malha: controlador em manual, o comunicador fixa 4, 12 e 20 mA e o SDCD tem de
  // mostrar 0, 50 e 100 % da escala; depois a saída do controlador em 0, 50 e 100 % e a válvula acompanha.
  // Cada passo se marca sozinho quando o estado da planta confirma.
  import type { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { FAIXA } from '../../lib/simulacao/catalogo'
  import { ligadoEm, textoTag } from '../../lib/simulacao/diagrama'
  import { protocoloDe } from '../../lib/simulacao/instrumentos'
  import type { Motor } from '../../lib/simulacao/motor'
  import type { Diagrama, Peca } from '../../lib/simulacao/tipos'

  let { d, motor, tick, campo, peca }: { d: Diagrama; motor: Motor | null; tick: number; campo: CampoMalha; peca: Peca } = $props()

  const f = (n: number, c = 1) => (Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—')
  const fx = $derived(FAIXA[peca.variavel ?? 'F'])
  const tag = $derived(textoTag(d, peca))
  const ff = $derived(protocoloDe(peca) === 'ff')
  const ctrl = $derived(d.pecas.find((c) => c.tipo === 'controlador' && ligadoEm(d, c.id, 'pv')?.id === peca.id))
  const leitor = $derived(ctrl ?? d.pecas.find((c) => c.tipo === 'indicador' && ligadoEm(d, c.id, 'pv')?.id === peca.id))
  const valvula = $derived(ctrl ? d.pecas.find((x) => x.tipo === 'valvula-controle' && ligadoEm(d, x.id, 'sinal')?.id === ctrl.id) : undefined)
  const dev = $derived(campo.hart[peca.id])

  let feitos = $state<string[]>([])
  let reagiu = $state(false)
  const marcar = (id: string) => {
    if (!feitos.includes(id)) feitos = [...feitos, id]
  }

  const PONTOS_MA = [
    { id: 'ma4', ma: 4, pct: 0 },
    { id: 'ma12', ma: 12, pct: 50 },
    { id: 'ma20', ma: 20, pct: 100 },
  ]
  const PONTOS_VALV = [
    { id: 'v0', mv: 0 },
    { id: 'v50', mv: 50 },
    { id: 'v100', mv: 100 },
  ]

  const leitura = $derived.by(() => {
    void tick
    if (!motor) return undefined
    return {
      sdcd: motor.medida.get(peca.id) ?? NaN,
      ma: motor.ma.get(peca.id) ?? NaN,
      posicao: valvula ? (motor.posicao.get(valvula.id) ?? 0) * 100 : NaN,
    }
  })

  $effect(() => {
    void tick
    const l = leitura
    if (!l || !dev) return
    const span = fx.max - fx.min
    const manual = !ctrl || ctrl.auto === false
    if (ctrl && ctrl.auto === false) marcar('manual')
    if (dev.correnteFixa !== null) {
      if (ctrl && ctrl.auto !== false) reagiu = true
      for (const p of PONTOS_MA)
        if (Math.abs(dev.correnteFixa - p.ma) < 0.01 && Math.abs(l.sdcd - (fx.min + (p.pct / 100) * span)) <= span * 0.01) marcar(p.id)
    }
    if (PONTOS_MA.every((p) => feitos.includes(p.id)) && dev.correnteFixa === null) marcar('fim')
    if (valvula && manual && ctrl)
      for (const p of PONTOS_VALV) if ((ctrl.mvManual ?? -1) === p.mv && Math.abs(l.posicao - p.mv) <= 2) marcar(p.id)
    if (ctrl && ctrl.auto !== false && PONTOS_VALV.every((p) => feitos.includes(p.id)) && feitos.includes('fim')) marcar('auto')
  })

  function manual() {
    if (!ctrl || !motor) return
    if (ctrl.auto !== false) ctrl.mvManual = Math.round(motor.mv(ctrl.id) ?? 50)
    ctrl.auto = false
  }

  const passosMa = $derived(
    PONTOS_MA.map((p) => ({
      id: p.id,
      texto: `Loop test em ${p.ma} mA: ${leitor ? textoTag(d, leitor) : 'o SDCD'} deve mostrar ${f(fx.min + (p.pct / 100) * (fx.max - fx.min), fx.casas)} ${fx.unidade} (${p.pct} %).`,
    })),
  )
  const total = $derived(1 + (ctrl ? 1 : 0) + PONTOS_MA.length + (valvula ? PONTOS_VALV.length + 1 : 0))
  const contagem = $derived(feitos.filter((x) => x !== 'manual' || ctrl).length)
</script>

<section class="cartao teste">
  <p class="sobretitulo">Teste de malha · {Math.min(contagem, total)}/{total}</p>
  {#if ff}
    <p class="nota">
      No Foundation Fieldbus não há 4–20 mA para fixar: o teste é conferir no SDCD o valor e o status do AI do {tag} e, na válvula, o modo
      dos blocos. Mude o protocolo para HART para fazer o teste com 4, 12 e 20 mA.
    </p>
  {:else}
    <p class="nota">Confere a malha inteira: transmissor, cabo, cartão do SDCD e a indicação na tela{valvula ? ', e depois a válvula' : ''}.</p>
    <ol>
      {#if ctrl}
        <li class:feito={feitos.includes('manual')}>
          <span class="marca" aria-hidden="true">{feitos.includes('manual') ? '✓' : ''}</span>
          <span>
            Combine com a operação e passe o {textoTag(d, ctrl)} para manual.
            {#if ctrl.auto !== false}<button class="mini" onclick={manual}>Passar para manual</button>{/if}
          </span>
        </li>
      {/if}
      {#each passosMa as p (p.id)}
        <li class:feito={feitos.includes(p.id)}><span class="marca" aria-hidden="true">{feitos.includes(p.id) ? '✓' : ''}</span><span>{p.texto}</span></li>
      {/each}
      <li class:feito={feitos.includes('fim')}>
        <span class="marca" aria-hidden="true">{feitos.includes('fim') ? '✓' : ''}</span>
        <span>Termine o teste (End): a saída volta a seguir o processo.</span>
      </li>
      {#if valvula && ctrl}
        <li class:feito={PONTOS_VALV.every((p) => feitos.includes(p.id))}>
          <span class="marca" aria-hidden="true">{PONTOS_VALV.every((p) => feitos.includes(p.id)) ? '✓' : ''}</span>
          <span>
            Válvula: com o {textoTag(d, ctrl)} em manual, ponha a saída em 0, 50 e 100 % e confira a posição da {textoTag(d, valvula)}
            ({f(leitura?.posicao ?? NaN, 0)}% agora).
            <span class="botoes">
              {#each PONTOS_VALV as p (p.id)}
                <button class="mini" class:ok={feitos.includes(p.id)} disabled={ctrl.auto !== false} onclick={() => (ctrl.mvManual = p.mv)}>
                  {feitos.includes(p.id) ? '✓ ' : ''}{p.mv}%
                </button>
              {/each}
            </span>
          </span>
        </li>
        <li class:feito={feitos.includes('auto')}>
          <span class="marca" aria-hidden="true">{feitos.includes('auto') ? '✓' : ''}</span>
          <span>Devolva o {textoTag(d, ctrl)} para automático.</span>
        </li>
      {/if}
    </ol>
    {#if dev?.correnteFixa !== null && dev?.correnteFixa !== undefined}
      <p class="agora">Saída fixada em {f(dev.correnteFixa, 2)} mA · multímetro {f(leitura?.ma ?? NaN, 2)} mA · SDCD {f(leitura?.sdcd ?? NaN, fx.casas)} {fx.unidade}</p>
    {/if}
    {#if reagiu && ctrl}
      <p class="aviso">
        O {textoTag(d, ctrl)} estava em automático durante o teste: ele achou que a PV fixada era o processo e mexeu a válvula. É por isso que
        o comunicador manda tirar a malha de automático antes.
      </p>
    {/if}
  {/if}
</section>

<style>
  .teste {
    display: grid;
    gap: 0.5rem;
  }
  .teste p {
    margin: 0;
  }
  .sobretitulo {
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .nota {
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.4rem;
  }
  li {
    display: flex;
    gap: 0.5rem;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  li.feito {
    color: var(--texto);
  }
  .marca {
    flex: none;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border: 1.5px solid var(--borda);
    border-radius: 50%;
    color: #0b2a18;
    font-size: 0.75rem;
    font-weight: 800;
  }
  .feito > .marca {
    border-color: var(--ok);
    background: var(--ok);
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-top: 0.3rem;
  }
  .mini {
    margin-left: 0.3rem;
    padding: 0.2rem 0.55rem;
    border: 1px solid var(--borda);
    border-radius: 7px;
    background: var(--superficie-2);
    color: var(--texto);
    font: inherit;
    font-size: 0.82rem;
    cursor: pointer;
  }
  .botoes .mini {
    margin-left: 0;
  }
  .mini:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .mini.ok {
    border-color: var(--ok);
  }
  .agora {
    font-family: var(--fonte-mono);
    font-size: 0.85rem;
  }
  .aviso {
    padding: 0.5rem 0.7rem;
    border-left: 3px solid var(--perigo);
    border-radius: 6px;
    background: color-mix(in srgb, var(--perigo) 10%, transparent);
    font-size: 0.88rem;
  }
</style>
