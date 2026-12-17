<script lang="ts">
  // "No transmissor × no SDCD": o que o transmissor mede, a corrente na malha e o que o SDCD lê com o
  // range dele, mais a malha de controle (modo, saída, válvula e tendência) e experimentos guiados de
  // re-range, unidade e amortecimento para ver o efeito de cada configuração na malha.
  import { bloco, equipamento, modoReal, statusSaidaAi } from '../../lib/comunicadores/ff'
  import { paraUnidade, simboloUnidade } from '../../lib/comunicadores/hart'
  import type { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { FAIXA } from '../../lib/simulacao/catalogo'
  import { ligadoEm, medidoPor, textoTag } from '../../lib/simulacao/diagrama'
  import { deBase, lcdHart, protocoloDe, UNIDADE_EDITOR } from '../../lib/simulacao/instrumentos'
  import type { Motor } from '../../lib/simulacao/motor'
  import type { Diagrama, Peca } from '../../lib/simulacao/tipos'
  import Tendencia from './Tendencia.svelte'

  let { d, motor, tick, campo, peca }: { d: Diagrama; motor: Motor | null; tick: number; campo: CampoMalha; peca: Peca } = $props()

  const f = (n: number, c = 1) => (Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—')
  const v = $derived(peca.variavel ?? 'F')
  const fx = $derived(FAIXA[v])
  const ff = $derived(protocoloDe(peca) === 'ff')
  const tag = $derived(textoTag(d, peca))
  const ctrl = $derived(d.pecas.find((c) => c.tipo === 'controlador' && ligadoEm(d, c.id, 'pv')?.id === peca.id))
  const indicador = $derived(d.pecas.find((c) => c.tipo === 'indicador' && ligadoEm(d, c.id, 'pv')?.id === peca.id))
  const valvula = $derived(ctrl ? d.pecas.find((x) => x.tipo === 'valvula-controle' && ligadoEm(d, x.id, 'sinal')?.id === ctrl.id) : undefined)
  const dev = $derived(campo.hart[peca.id])
  const pd = $derived(campo.tagFF[peca.id])

  const estado = $derived.by(() => {
    void tick
    if (!motor) return undefined
    const alvo = medidoPor(d, peca)
    const real = alvo ? motor.valorReal(d, alvo, v) : NaN
    const e = ctrl ? motor.ctrl.get(ctrl.id) : undefined
    return {
      real,
      sdcd: motor.medida.get(peca.id) ?? NaN,
      ruim: motor.qualidade.get(peca.id) === 'Bad',
      incerta: motor.qualidade.get(peca.id) === 'Uncertain',
      ma: motor.ma.get(peca.id) ?? NaN,
      mv: e?.mv ?? NaN,
      sp: e && Number.isFinite(e.sp) ? fx.min + (e.sp / 100) * (fx.max - fx.min) : NaN,
      historico: e?.historico.slice() ?? [],
      posicao: valvula ? (motor.posicao.get(valvula.id) ?? 0) * 100 : NaN,
      t: motor.t,
    }
  })

  // ---------- HART: range, unidade e amortecimento ----------
  const hart = $derived.by(() => {
    void tick
    if (ff || !dev) return undefined
    const lrv = deBase(v, dev.lrvKpa)
    const urv = deBase(v, dev.urvKpa)
    const tol = (fx.max - fx.min) * 0.005
    return {
      lcd: lcdHart(dev, campo.fisicoDe(peca.id).cabo),
      faixa: `${f(paraUnidade(dev.lrvKpa, dev.unidade), 2)} a ${f(paraUnidade(dev.urvKpa, dev.unidade), 2)} ${simboloUnidade(dev.unidade)}`,
      rangeDiferente: Math.abs(lrv - fx.min) > tol || Math.abs(urv - fx.max) > tol,
      fator: (fx.max - fx.min) / (urv - lrv),
      lrv,
      urv,
      unidadeDiferente: dev.unidade !== UNIDADE_EDITOR[v],
      unidade: simboloUnidade(dev.unidade),
      damp: dev.amortecimento,
      raiz: dev.transferencia === 'raiz',
      fixa: dev.correnteFixa,
    }
  })

  // ---------- FF: escalas, filtro e modos ----------
  const fieldbus = $derived.by(() => {
    void tick
    if (!ff || !pd) return undefined
    const eq = equipamento(campo.seg, pd)
    const ai = bloco(eq, 'ai')
    const tol = (fx.max - fx.min) * 0.005
    return {
      out: Number(ai.p.OUT),
      unidade: String(ai.p.OUT_UNIT),
      status: statusSaidaAi(campo.seg, pd),
      xd: `${f(Number(ai.p.XD_MIN), fx.casas)} a ${f(Number(ai.p.XD_MAX), fx.casas)} ${ai.p.XD_UNIT}`,
      os: `${f(Number(ai.p.OUT_MIN), fx.casas)} a ${f(Number(ai.p.OUT_MAX), fx.casas)} ${ai.p.OUT_UNIT}`,
      escalaDiferente:
        Math.abs(Number(ai.p.XD_MAX) - Number(ai.p.OUT_MAX)) > tol ||
        Math.abs(Number(ai.p.XD_MIN) - Number(ai.p.OUT_MIN)) > tol ||
        Math.abs(Number(ai.p.OUT_MAX) - fx.max) > tol ||
        Math.abs(Number(ai.p.OUT_MIN) - fx.min) > tol ||
        ai.p.OUT_UNIT !== fx.unidade,
      ftime: Number(ai.p.PV_FTIME),
      modos: eq.blocos.map((b) => ({ tag: b.tipo, alvo: b.alvo, real: modoReal(eq, b, campo.seg), normal: b.normal })),
    }
  })

  // ---------- Experimentos (ficam marcados depois de feitos) ----------
  let feitos = $state<string[]>([])
  const marcar = (id: string) => {
    if (!feitos.includes(id)) feitos = [...feitos, id]
  }
  $effect(() => {
    void tick
    const h = hart
    const b = fieldbus
    if (h) {
      if (h.rangeDiferente) marcar('range')
      if (h.unidadeDiferente) marcar('unidade')
      if (h.damp >= 5) marcar('damp')
      if (['range', 'unidade', 'damp'].every((x) => feitos.includes(x)) && !h.rangeDiferente && !h.unidadeDiferente && h.damp <= 1) marcar('normal')
    }
    if (b) {
      const ai = b.modos.find((m) => m.tag === 'AI')
      if (ai?.real === 'OOS') marcar('ff-oos')
      if (b.ftime >= 5) marcar('ff-ftime')
      if (b.escalaDiferente) marcar('ff-escala')
      if (['ff-oos', 'ff-ftime', 'ff-escala'].every((x) => feitos.includes(x)) && !b.escalaDiferente && b.ftime <= 1 && b.modos.every((m) => m.real === m.normal))
        marcar('ff-normal')
    }
  })

  const leitor = $derived(ctrl ? textoTag(d, ctrl) : indicador ? textoTag(d, indicador) : 'o SDCD')
  const experimentos = $derived(
    ff
      ? [
          { id: 'ff-oos', texto: `No AI do ${tag}, ponha o MODE_BLK Target em OOS: o status vai para Bad e ${leitor} perde a medição.` },
          { id: 'ff-ftime', texto: 'Mude o PV_FTIME do AI para 10 s (pode ser em Auto) e veja a PV ficar lenta na tendência.' },
          { id: 'ff-escala', texto: 'Com o AI em OOS, mude o XD_SCALE EU at 100% e volte o AI para Auto: o SDCD passa a ler outro valor.' },
          { id: 'ff-normal', texto: 'Volte tudo ao normal: escalas iguais ao range do SDCD, PV_FTIME 0,4 s e blocos no modo normal.' },
        ]
      : [
          {
            id: 'range',
            texto: `Mude o PV URV do ${tag} para ${f(fx.min + (fx.max - fx.min) / 2, fx.casas)} ${fx.unidade} e envie: ${leitor} passa a ver o dobro${ctrl ? ' e corrige a malha para o lado errado' : ''}.`,
          },
          { id: 'unidade', texto: 'Troque a PV Unit e envie: o display e o comunicador mudam, a corrente e o SDCD não.' },
          { id: 'damp', texto: 'Ponha 10 s no PV Damp: a PV fica lisa, mas atrasada, e a malha pode oscilar.' },
          { id: 'normal', texto: `Volte tudo ao normal: range igual ao do SDCD (${fx.min} a ${fx.max} ${fx.unidade}), unidade ${fx.unidade} e PV Damp 0,4 s.` },
        ],
  )

  function trocarModo() {
    if (!ctrl || !estado) return
    if (ctrl.auto !== false && Number.isFinite(estado.mv)) ctrl.mvManual = Math.round(estado.mv)
    ctrl.auto = ctrl.auto === false
  }
</script>

<section class="cartao painel-sdcd">
  <p class="sobretitulo">No transmissor × no SDCD</p>
  {#if estado}
    <div class="tres">
      <div>
        <small>{tag} mostra</small>
        {#if hart}
          <strong class:alarme={hart.lcd.estado === 'alarme'}>{hart.lcd.estado === 'apagado' ? 'apagado' : `${hart.lcd.valor} ${hart.lcd.unidade}`}</strong>
        {:else if fieldbus}
          <strong class:alarme={fieldbus.status.qualidade === 'Bad'}>{f(fieldbus.out, fx.casas)} {fieldbus.unidade}</strong>
        {/if}
      </div>
      <div>
        <small>{ff ? 'Status no barramento' : 'Corrente na malha'}</small>
        {#if ff && fieldbus}
          <strong class:alarme={fieldbus.status.qualidade === 'Bad'}>{fieldbus.status.qualidade}</strong>
        {:else}
          <strong class:alarme={estado.ruim}>{f(estado.ma, 2)} mA</strong>
        {/if}
      </div>
      <div>
        <small>{leitor === 'o SDCD' ? 'SDCD lê' : `${leitor} lê`}</small>
        <strong class:alarme={estado.ruim}>{estado.ruim ? 'BAD' : `${f(estado.sdcd, fx.casas)} ${fx.unidade}`}</strong>
      </div>
    </div>
    <p class="real">Valor real no processo: <strong>{f(estado.real, fx.casas)} {fx.unidade}</strong>{estado.incerta ? ' · status Uncertain' : ''}</p>

    <dl class="config">
      {#if hart}
        <div class:diferente={hart.rangeDiferente}>
          <dt>Range</dt>
          <dd>
            Transmissor: {hart.faixa} · SDCD: {fx.min} a {fx.max} {fx.unidade}
            {#if hart.rangeDiferente}
              <small>
                Diferentes! O SDCD converte a corrente com o range dele: cada mA vale {f(hart.fator, 2)}× o que o transmissor quis dizer.
                {ctrl ? `O ${textoTag(d, ctrl)} controla um valor errado.` : ''}
              </small>
            {/if}
          </dd>
        </div>
        <div class:diferente={hart.unidadeDiferente}>
          <dt>Unidade</dt>
          <dd>
            Transmissor: {hart.unidade} · SDCD: {fx.unidade}
            {#if hart.unidadeDiferente}<small>Só muda o display e o que o comunicador mostra. O range foi convertido junto e a corrente é a mesma.</small>{/if}
          </dd>
        </div>
        <div class:diferente={hart.damp > 2}>
          <dt>Amortecimento</dt>
          <dd>
            {f(hart.damp, 1)} s
            {#if hart.damp > 2}<small>A PV leva uns {f(hart.damp * 3, 0)} s para chegar a 95% de uma mudança: o controle reage atrasado.</small>{/if}
          </dd>
        </div>
        {#if hart.raiz}
          <div class="diferente">
            <dt>Transferência</dt>
            <dd>Raiz quadrada<small>Este sinal já é linear em {fx.unidade}: com a raiz no transmissor, o SDCD lê alto em vazões baixas.</small></dd>
          </div>
        {/if}
        {#if hart.fixa !== null}
          <div class="diferente">
            <dt>Saída</dt>
            <dd>Fixada em {f(hart.fixa, 2)} mA<small>O SDCD vê esse valor como se fosse o processo.</small></dd>
          </div>
        {/if}
      {:else if fieldbus}
        <div>
          <dt>Modos</dt>
          <dd class="modos">
            {#each fieldbus.modos as m (m.tag)}
              <span class:fora={m.real !== m.normal}>{m.tag}: {m.real}{m.alvo !== m.real ? ` (Target ${m.alvo})` : ''}</span>
            {/each}
          </dd>
        </div>
        <div class:diferente={fieldbus.escalaDiferente}>
          <dt>Escalas do AI</dt>
          <dd>
            XD_SCALE {fieldbus.xd} · OUT_SCALE {fieldbus.os}
            {#if fieldbus.escalaDiferente}<small>O SDCD espera o OUT em {fx.min} a {fx.max} {fx.unidade}. Com outra escala, ele lê outro valor.</small>{/if}
          </dd>
        </div>
        <div class:diferente={fieldbus.ftime > 2}>
          <dt>PV_FTIME</dt>
          <dd>{f(fieldbus.ftime, 1)} s</dd>
        </div>
      {/if}
    </dl>

    {#if ctrl}
      <div class="malha-ctrl">
        <p>
          <strong>{textoTag(d, ctrl)}</strong>
          <span class="selo" class:manual={ctrl.auto === false}>{ctrl.auto === false ? 'MAN' : 'AUTO'}</span>
          SP {f(estado.sp, fx.casas)} · MV {f(estado.mv, 0)}%{valvula ? ` · ${textoTag(d, valvula)} ${f(estado.posicao, 0)}% aberta` : ''}
        </p>
        <button class="botao botao-secundario" onclick={trocarModo}>{ctrl.auto === false ? 'Voltar para automático' : 'Passar para manual'}</button>
      </div>
      <Tendencia pontos={estado.historico} agora={estado.t} />
    {/if}
  {/if}

  <details class="experimentos" open>
    <summary>Experimentos · {experimentos.filter((x) => feitos.includes(x.id)).length}/{experimentos.length}</summary>
    <ol>
      {#each experimentos as x (x.id)}
        <li class:feito={feitos.includes(x.id)}><span class="marca" aria-hidden="true">{feitos.includes(x.id) ? '✓' : ''}</span>{x.texto}</li>
      {/each}
    </ol>
  </details>
  <div class="restaurar">
    <button class="botao botao-secundario" onclick={() => campo.restaurar(d, peca.id)}>Voltar o {tag} ao padrão de fábrica</button>
    <small>Como trocar por um transmissor novo, configurado com o range do SDCD. Desfaz também o defeito em treino.</small>
  </div>
</section>

<style>
  .painel-sdcd {
    display: grid;
    gap: 0.6rem;
  }
  .sobretitulo {
    margin: 0;
    color: var(--destaque);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .tres {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.4rem;
  }
  .tres div {
    display: grid;
    gap: 0.15rem;
    padding: 0.45rem 0.55rem;
    border-radius: 8px;
    background: var(--superficie-2);
  }
  .tres small {
    color: var(--texto-2);
    font-size: 0.75rem;
  }
  .tres strong {
    font-family: var(--fonte-mono);
    font-size: clamp(0.85rem, 2.6vw, 1.05rem);
    overflow-wrap: anywhere;
  }
  .alarme {
    color: var(--perigo);
  }
  .real {
    margin: 0;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  .config {
    display: grid;
    gap: 0.35rem;
    margin: 0;
  }
  .config > div {
    display: grid;
    grid-template-columns: 7.5rem minmax(0, 1fr);
    gap: 0.5rem;
    padding: 0.35rem 0.5rem;
    border-left: 3px solid var(--borda);
    border-radius: 4px;
    font-size: 0.88rem;
  }
  .config > div.diferente {
    border-left-color: var(--perigo);
    background: color-mix(in srgb, var(--perigo) 8%, transparent);
  }
  dt {
    color: var(--texto-2);
    font-weight: 650;
  }
  dd {
    margin: 0;
  }
  dd small {
    display: block;
    margin-top: 0.15rem;
    color: var(--texto-2);
  }
  .modos {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.7rem;
  }
  .modos .fora {
    color: var(--perigo);
    font-weight: 700;
  }
  .malha-ctrl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
  }
  .malha-ctrl p {
    margin: 0;
    font-size: 0.9rem;
  }
  .selo {
    display: inline-block;
    margin: 0 0.3rem;
    padding: 0 0.4rem;
    border-radius: 5px;
    background: var(--ok);
    color: #052e1f;
    font-size: 0.75rem;
    font-weight: 800;
  }
  .selo.manual {
    background: var(--destaque);
    color: var(--sobre-destaque);
  }
  .restaurar {
    display: grid;
    gap: 0.3rem;
    justify-items: start;
    margin-top: 0.4rem;
  }
  .restaurar small {
    color: var(--texto-2);
  }
  .experimentos summary {
    cursor: pointer;
    font-weight: 700;
  }
  .experimentos ol {
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.35rem;
  }
  .experimentos li {
    display: flex;
    gap: 0.5rem;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .experimentos li.feito {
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
  .feito .marca {
    border-color: var(--ok);
    background: var(--ok);
  }
  @media (max-width: 520px) {
    .config > div {
      grid-template-columns: 1fr;
      gap: 0.1rem;
    }
  }
</style>
